import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Platform, AppState, AppStateStatus } from 'react-native';
import soundService from './sound-service';

export interface RealAlarm {
  id: string;
  time: string;
  enabled: boolean;
  message: string;
  soundId: string;
  days: number[];
  isSnooze?: boolean;
  originalAlarmId?: string;
}

interface ActiveAlarm {
  alarmId: string;
  triggeredAt: Date;
  soundId: string;
  message: string;
}

const ALARM_CHANNEL_ID = 'alarm_channel';

class AlarmService {
  private activeAlarm: ActiveAlarm | null = null;
  private snoozeMinutes: number = 5;
  private notificationReceivedSubscription: Notifications.Subscription | null = null;
  private notificationResponseSubscription: Notifications.Subscription | null = null;
  private appStateSubscription: any = null;
  private pendingAlarmData: { alarmId: string; soundId: string; message: string } | null = null;

  async initialize(): Promise<void> {
    await soundService.initialize();
    await this.setupAlarmChannel();
    this.setupNotificationHandler();
    this.setupAppStateListener();
    await this.checkPendingAlarm();
  }

  private async setupAlarmChannel(): Promise<void> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ALARM_CHANNEL_ID, {
        name: 'Alarmes',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 500, 250, 500, 250, 500],
        lightColor: '#6A0DAD',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
        enableLights: true,
        enableVibrate: true,
      });
    }
  }

  private setupAppStateListener(): void {
    this.appStateSubscription = AppState.addEventListener('change', async (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && this.pendingAlarmData) {
        const { alarmId, soundId, message } = this.pendingAlarmData;
        this.pendingAlarmData = null;
        await this.triggerAlarm(alarmId, soundId, message);
      }
    });
  }

  private async checkPendingAlarm(): Promise<void> {
    try {
      const pending = await AsyncStorage.getItem('pendingAlarm');
      if (pending) {
        const alarmData = JSON.parse(pending);
        const triggeredAt = new Date(alarmData.triggeredAt);
        const now = new Date();
        const diffMinutes = (now.getTime() - triggeredAt.getTime()) / (1000 * 60);
        
        if (diffMinutes < 5) {
          await this.triggerAlarm(alarmData.alarmId, alarmData.soundId, alarmData.message);
        }
        await AsyncStorage.removeItem('pendingAlarm');
      }
    } catch (error) {
      console.error('Error checking pending alarm:', error);
    }
  }

  private setupNotificationHandler(): void {
    Notifications.setNotificationHandler({
      handleNotification: async (notification) => {
        const data = notification.request.content.data;
        if (data?.type === 'alarm') {
          return {
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: true,
            priority: Notifications.AndroidNotificationPriority.MAX,
          };
        }
        return {
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        };
      },
    });

    if (this.notificationReceivedSubscription) {
      this.notificationReceivedSubscription.remove();
    }
    if (this.notificationResponseSubscription) {
      this.notificationResponseSubscription.remove();
    }

    this.notificationReceivedSubscription = Notifications.addNotificationReceivedListener(async (notification) => {
      const data = notification.request.content.data;
      if (data?.type === 'alarm') {
        console.log('Alarm notification received!', data);
        
        if (AppState.currentState === 'active') {
          await this.triggerAlarm(data.alarmId as string, data.soundId as string, data.message as string);
        } else {
          await AsyncStorage.setItem('pendingAlarm', JSON.stringify({
            alarmId: data.alarmId,
            soundId: data.soundId,
            message: data.message,
            triggeredAt: new Date().toISOString(),
          }));
          this.pendingAlarmData = {
            alarmId: data.alarmId as string,
            soundId: data.soundId as string,
            message: data.message as string,
          };
        }
      }
    });

    this.notificationResponseSubscription = Notifications.addNotificationResponseReceivedListener(async (response) => {
      const data = response.notification.request.content.data;
      if (data?.type === 'alarm') {
        console.log('Alarm notification tapped!', data);
        await this.triggerAlarm(data.alarmId as string, data.soundId as string, data.message as string);
      }
    });
  }

  async triggerAlarm(alarmId: string, soundId: string, message: string): Promise<void> {
    this.activeAlarm = {
      alarmId,
      triggeredAt: new Date(),
      soundId,
      message,
    };

    await soundService.playAlarmSound(soundId, true);
    
    try {
      router.push('/alarm-ringing');
    } catch (error) {
      console.error('Error navigating to alarm screen:', error);
    }
  }

  async stopAlarm(): Promise<void> {
    await soundService.stopSound();
    this.activeAlarm = null;
  }

  async snoozeAlarm(): Promise<void> {
    if (!this.activeAlarm) return;

    await soundService.stopSound();
    
    const snoozeSeconds = this.snoozeMinutes * 60;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Alarme (Adiado)',
        body: this.activeAlarm.message || 'Hora de sua reflexão espiritual!',
        data: {
          type: 'alarm',
          alarmId: this.activeAlarm.alarmId + '_snooze',
          soundId: this.activeAlarm.soundId,
          message: this.activeAlarm.message,
        },
        sound: true,
        ...(Platform.OS === 'android' && { 
          channelId: ALARM_CHANNEL_ID,
          priority: 'max',
        }),
      },
      trigger: {
        seconds: snoozeSeconds,
        repeats: false,
      },
    });

    console.log(`Alarm snoozed for ${this.snoozeMinutes} minutes`);
    this.activeAlarm = null;
  }

  getActiveAlarm(): ActiveAlarm | null {
    return this.activeAlarm;
  }

  async scheduleAlarm(alarm: RealAlarm): Promise<void> {
    if (!alarm.enabled) return;

    await this.cancelAlarm(alarm.id);

    const [hours, minutes] = alarm.time.split(':').map(Number);
    const scheduledIds: string[] = [];

    for (const day of alarm.days) {
      const weekday = day + 1;

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Alarme - Verso Diário',
          body: alarm.message || 'Hora de sua reflexão espiritual!',
          data: {
            type: 'alarm',
            alarmId: alarm.id,
            soundId: alarm.soundId,
            message: alarm.message || 'Hora de sua reflexão espiritual!',
          },
          sound: true,
          ...(Platform.OS === 'android' && { 
            channelId: ALARM_CHANNEL_ID,
            priority: 'max',
          }),
        },
        trigger: {
          weekday: weekday,
          hour: hours,
          minute: minutes,
          repeats: true,
        },
      });
      
      scheduledIds.push(notificationId);
      console.log(`Alarm scheduled: ${alarm.id} for day ${weekday} at ${hours}:${minutes}, notificationId: ${notificationId}`);
    }

    await AsyncStorage.setItem(`alarm_ids_${alarm.id}`, JSON.stringify(scheduledIds));
  }

  async cancelAlarm(alarmId: string): Promise<void> {
    try {
      const storedIds = await AsyncStorage.getItem(`alarm_ids_${alarmId}`);
      if (storedIds) {
        const ids: string[] = JSON.parse(storedIds);
        for (const id of ids) {
          try {
            await Notifications.cancelScheduledNotificationAsync(id);
          } catch (e) {
            console.log(`Could not cancel notification ${id}:`, e);
          }
        }
        await AsyncStorage.removeItem(`alarm_ids_${alarmId}`);
      }
    } catch (error) {
      console.error('Error canceling alarm:', error);
    }
  }

  async saveAlarms(alarms: RealAlarm[]): Promise<void> {
    try {
      await AsyncStorage.setItem('realAlarms', JSON.stringify(alarms));
    } catch (error) {
      console.error('Error saving alarms:', error);
    }
  }

  async loadAlarms(): Promise<RealAlarm[]> {
    try {
      const stored = await AsyncStorage.getItem('realAlarms');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading alarms:', error);
    }
    return [];
  }

  async testAlarm(soundId: string): Promise<void> {
    await this.triggerAlarm('test', soundId, 'Teste de Alarme');
  }
}

export const alarmService = new AlarmService();
export default alarmService;
