import { Audio } from 'expo-av';

export interface SoundOption {
  id: string;
  name: string;
  type: 'alarm' | 'notification';
  source: any;
}

export const ALARM_SOUNDS: SoundOption[] = [
  { id: 'suave', name: 'Suave', type: 'alarm', source: require('../assets/sounds/gentle.wav') },
  { id: 'manha', name: 'Manhã', type: 'alarm', source: require('../assets/sounds/chimes.wav') },
  { id: 'classico', name: 'Clássico', type: 'alarm', source: require('../assets/sounds/bells.wav') },
  { id: 'digital', name: 'Digital', type: 'alarm', source: require('../assets/sounds/piano.wav') },
  { id: 'beep', name: 'Beep Rápido', type: 'alarm', source: require('../assets/sounds/notification1.wav') },
  { id: 'sirene', name: 'Sirene Leve', type: 'alarm', source: require('../assets/sounds/notification2.wav') },
];

export const NOTIFICATION_SOUNDS: SoundOption[] = [
  { id: 'notif1', name: 'Notificação 1', type: 'notification', source: require('../assets/sounds/notification1.wav') },
  { id: 'notif2', name: 'Notificação 2', type: 'notification', source: require('../assets/sounds/notification2.wav') },
  { id: 'notif3', name: 'Notificação 3', type: 'notification', source: require('../assets/sounds/notification3.wav') },
  { id: 'curta', name: 'Notificação Curta', type: 'notification', source: require('../assets/sounds/gentle.wav') },
  { id: 'sino', name: 'Notificação Sino', type: 'notification', source: require('../assets/sounds/bells.wav') },
];

class SoundService {
  private currentSound: Audio.Sound | null = null;
  private isLooping: boolean = false;
  private previewSound: Audio.Sound | null = null;

  async initialize(): Promise<void> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Error initializing audio:', error);
    }
  }

  async playAlarmSound(soundId: string, loop: boolean = true): Promise<void> {
    try {
      await this.stopSound();
      
      const soundOption = ALARM_SOUNDS.find(s => s.id === soundId) || ALARM_SOUNDS[0];
      
      const { sound } = await Audio.Sound.createAsync(
        soundOption.source,
        { 
          shouldPlay: true, 
          isLooping: loop,
          volume: 1.0,
        }
      );
      
      this.currentSound = sound;
      this.isLooping = loop;

      if (loop) {
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish && this.isLooping) {
            sound.replayAsync();
          }
        });
      }
    } catch (error) {
      console.error('Error playing alarm sound:', error);
    }
  }

  async stopSound(): Promise<void> {
    try {
      this.isLooping = false;
      if (this.currentSound) {
        await this.currentSound.stopAsync();
        await this.currentSound.unloadAsync();
        this.currentSound = null;
      }
    } catch (error) {
      console.error('Error stopping sound:', error);
    }
  }

  async previewAlarmSound(soundId: string): Promise<void> {
    try {
      await this.stopPreview();
      
      const soundOption = ALARM_SOUNDS.find(s => s.id === soundId);
      if (!soundOption) return;
      
      const { sound } = await Audio.Sound.createAsync(
        soundOption.source,
        { shouldPlay: true, volume: 1.0 }
      );
      
      this.previewSound = sound;
      
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          this.stopPreview();
        }
      });
    } catch (error) {
      console.error('Error previewing sound:', error);
    }
  }

  async previewNotificationSound(soundId: string): Promise<void> {
    try {
      await this.stopPreview();
      
      const soundOption = NOTIFICATION_SOUNDS.find(s => s.id === soundId);
      if (!soundOption) return;
      
      const { sound } = await Audio.Sound.createAsync(
        soundOption.source,
        { shouldPlay: true, volume: 1.0 }
      );
      
      this.previewSound = sound;
      
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          this.stopPreview();
        }
      });
    } catch (error) {
      console.error('Error previewing notification sound:', error);
    }
  }

  async stopPreview(): Promise<void> {
    try {
      if (this.previewSound) {
        await this.previewSound.stopAsync();
        await this.previewSound.unloadAsync();
        this.previewSound = null;
      }
    } catch (error) {
      console.error('Error stopping preview:', error);
    }
  }

  getSoundName(soundId: string, type: 'alarm' | 'notification' = 'alarm'): string {
    const sounds = type === 'alarm' ? ALARM_SOUNDS : NOTIFICATION_SOUNDS;
    return sounds.find(s => s.id === soundId)?.name || 'Padrão';
  }
}

export const soundService = new SoundService();
export default soundService;
