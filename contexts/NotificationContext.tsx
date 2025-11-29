import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import spiritualMessagesData from '../data/spiritual-messages.json';
import quizMessagesData from '../data/quiz-messages.json';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const setupAndroidNotificationChannel = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Notificações Gerais',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6A0DAD',
    });
    
    await Notifications.setNotificationChannelAsync('motivational', {
      name: 'Mensagens Motivacionais',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6A0DAD',
    });
    
    await Notifications.setNotificationChannelAsync('spiritual', {
      name: 'Lembretes Espirituais',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6A0DAD',
    });
    
    await Notifications.setNotificationChannelAsync('quiz', {
      name: 'Quiz Diário',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6A0DAD',
    });
  }
};

const NOTIFICATION_KEYS = {
  MOTIVATIONAL: 'notification_motivational_id',
  SPIRITUAL: 'notification_spiritual_id',
  QUIZ_EMOTIONAL: 'notification_quiz_emotional_ids',
  QUIZ_SPIRITUAL: 'notification_quiz_spiritual_ids',
};

type NotificationContextType = {
  scheduleDailyNotification: (hour: number, minute: number) => Promise<void>;
  cancelAllNotifications: () => Promise<void>;
  cancelNotificationById: (notificationId: string) => Promise<void>;
  isNotificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
  scheduleAllDefaultNotifications: () => Promise<void>;
  scheduleMotivationalNotification: () => Promise<void>;
  scheduleSpiritualNotification: () => Promise<void>;
  scheduleQuizNotifications: () => Promise<void>;
};

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [isNotificationsEnabled, setIsNotificationsEnabledState] = useState(false);
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    const initializeNotifications = async () => {
      await requestPermissions();
      await loadNotificationSettings();
      setupNotificationListeners();
      
      const enabled = await AsyncStorage.getItem('notificationsEnabled');
      if (enabled === null || enabled === 'true') {
        console.log('Auto-scheduling default notifications on app startup...');
        await scheduleAllDefaultNotifications();
        if (enabled === null) {
          await AsyncStorage.setItem('notificationsEnabled', 'true');
        }
      }
    };
    
    initializeNotifications();

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  const setupNotificationListeners = () => {
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      
      if (data?.type === 'quiz_emotional') {
        router.push({
          pathname: '/quiz',
          params: { type: 'emotional', quizId: data.quizId?.toString() },
        });
      } else if (data?.type === 'quiz_spiritual') {
        router.push({
          pathname: '/quiz',
          params: { type: 'spiritual', quizId: data.quizId?.toString() },
        });
      } else if (data?.type === 'devotional') {
        router.push('/(tabs)/home');
      }
    });
  };

  const requestPermissions = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      setIsNotificationsEnabledState(status === 'granted');
      
      if (status === 'granted') {
        await setupAndroidNotificationChannel();
      }
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      setIsNotificationsEnabledState(false);
    }
  };

  const loadNotificationSettings = async () => {
    try {
      const enabled = await AsyncStorage.getItem('notificationsEnabled');
      if (enabled !== null) {
        setIsNotificationsEnabledState(enabled === 'true');
      }
    } catch (error) {
      console.error('Error loading notification settings:', error);
    }
  };

  const setNotificationsEnabled = async (enabled: boolean) => {
    try {
      await AsyncStorage.setItem('notificationsEnabled', enabled.toString());
      setIsNotificationsEnabledState(enabled);
      
      if (enabled) {
        await scheduleAllDefaultNotifications();
      } else {
        await cancelAllNotifications();
      }
    } catch (error) {
      console.error('Error setting notifications:', error);
    }
  };

  const getUserName = async (): Promise<string> => {
    try {
      const name = await AsyncStorage.getItem('userName');
      return name || 'amigo';
    } catch (error) {
      return 'amigo';
    }
  };

  const getRandomMessage = (messages: string[], userName: string): string => {
    const randomIndex = Math.floor(Math.random() * messages.length);
    return messages[randomIndex].replace(/\[name\]/g, userName);
  };

  const saveNotificationId = async (key: string, id: string) => {
    try {
      await AsyncStorage.setItem(key, id);
    } catch (error) {
      console.error('Error saving notification ID:', error);
    }
  };

  const saveNotificationIds = async (key: string, ids: string[]) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(ids));
    } catch (error) {
      console.error('Error saving notification IDs:', error);
    }
  };

  const getNotificationId = async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error('Error getting notification ID:', error);
      return null;
    }
  };

  const getNotificationIds = async (key: string): Promise<string[]> => {
    try {
      const ids = await AsyncStorage.getItem(key);
      return ids ? JSON.parse(ids) : [];
    } catch (error) {
      console.error('Error getting notification IDs:', error);
      return [];
    }
  };

  const cancelNotificationById = async (notificationId: string) => {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  };

  const cancelNotificationByKey = async (key: string) => {
    try {
      const id = await getNotificationId(key);
      if (id) {
        await cancelNotificationById(id);
        await AsyncStorage.removeItem(key);
      }
    } catch (error) {
      console.error('Error canceling notification by key:', error);
    }
  };

  const cancelNotificationsByKey = async (key: string) => {
    try {
      const ids = await getNotificationIds(key);
      for (const id of ids) {
        await cancelNotificationById(id);
      }
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Error canceling notifications by key:', error);
    }
  };

  const scheduleMotivationalNotification = async () => {
    try {
      await cancelNotificationByKey(NOTIFICATION_KEYS.MOTIVATIONAL);
      
      const userName = await getUserName();
      const message = getRandomMessage(spiritualMessagesData.spiritual_messages, userName);
      
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Bom dia! 🌅',
          body: message,
          data: { type: 'motivational' },
          sound: true,
          ...(Platform.OS === 'android' && { channelId: 'motivational' }),
        },
        trigger: {
          hour: 7,
          minute: 0,
          repeats: true,
        },
      });
      
      await saveNotificationId(NOTIFICATION_KEYS.MOTIVATIONAL, id);
      console.log('Motivational notification scheduled:', id);
    } catch (error) {
      console.error('Error scheduling motivational notification:', error);
    }
  };

  const scheduleSpiritualNotification = async () => {
    try {
      await cancelNotificationByKey(NOTIFICATION_KEYS.SPIRITUAL);
      
      const userName = await getUserName();
      const prayerMessages = quizMessagesData.emotional_quiz_messages[1]?.messages || ['Hora de orar, [name]!'];
      const bibleMessages = quizMessagesData.emotional_quiz_messages[2]?.messages || ['Hora de ler a Bíblia, [name]!'];
      
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
      const usePrayer = dayOfYear % 2 === 0;
      const messages = usePrayer ? prayerMessages : bibleMessages;
      const message = getRandomMessage(messages, userName);
      
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: usePrayer ? 'Hora de Orar 🙏' : 'Leitura Bíblica 📖',
          body: message,
          data: { type: 'devotional' },
          sound: true,
          ...(Platform.OS === 'android' && { channelId: 'spiritual' }),
        },
        trigger: {
          hour: 17,
          minute: 0,
          repeats: true,
        },
      });
      
      await saveNotificationId(NOTIFICATION_KEYS.SPIRITUAL, id);
      console.log('Spiritual notification scheduled:', id);
    } catch (error) {
      console.error('Error scheduling spiritual notification:', error);
    }
  };

  const scheduleQuizNotifications = async () => {
    try {
      await cancelNotificationsByKey(NOTIFICATION_KEYS.QUIZ_EMOTIONAL);
      await cancelNotificationsByKey(NOTIFICATION_KEYS.QUIZ_SPIRITUAL);
      
      const userName = await getUserName();
      const emotionalIds: string[] = [];
      const spiritualIds: string[] = [];
      
      const emotionalDays = [2, 4, 6];
      for (const weekday of emotionalDays) {
        const emotionalMessages = quizMessagesData.emotional_quiz_messages[0]?.messages || ['Como você está se sentindo hoje, [name]?'];
        const message = getRandomMessage(emotionalMessages, userName);
        
        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Como você está? 💭',
            body: message,
            data: { type: 'quiz_emotional', quizId: Math.floor(Math.random() * 30) + 1 },
            sound: true,
            ...(Platform.OS === 'android' && { channelId: 'quiz' }),
          },
          trigger: {
            weekday: weekday,
            hour: 11,
            minute: 0,
            repeats: true,
          },
        });
        emotionalIds.push(id);
      }
      
      const spiritualDays = [1, 3, 5, 7];
      for (const weekday of spiritualDays) {
        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Conexão Espiritual 🙏',
            body: `${userName}, como está sua vida espiritual hoje?`,
            data: { type: 'quiz_spiritual', quizId: Math.floor(Math.random() * 5) + 1 },
            sound: true,
            ...(Platform.OS === 'android' && { channelId: 'quiz' }),
          },
          trigger: {
            weekday: weekday,
            hour: 11,
            minute: 0,
            repeats: true,
          },
        });
        spiritualIds.push(id);
      }
      
      await saveNotificationIds(NOTIFICATION_KEYS.QUIZ_EMOTIONAL, emotionalIds);
      await saveNotificationIds(NOTIFICATION_KEYS.QUIZ_SPIRITUAL, spiritualIds);
      console.log('Quiz notifications scheduled:', emotionalIds.length + spiritualIds.length);
    } catch (error) {
      console.error('Error scheduling quiz notifications:', error);
    }
  };

  const scheduleAllDefaultNotifications = async () => {
    try {
      console.log('Scheduling all default notifications...');
      await setupAndroidNotificationChannel();
      await scheduleMotivationalNotification();
      await scheduleSpiritualNotification();
      await scheduleQuizNotifications();
      console.log('All notifications scheduled successfully!');
    } catch (error) {
      console.error('Error scheduling all notifications:', error);
    }
  };

  const scheduleDailyNotification = async (hour: number, minute: number) => {
    try {
      const userName = await getUserName();
      const message = getRandomMessage(spiritualMessagesData.spiritual_messages, userName);
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Verso Diário 🕊️',
          body: message,
          sound: true,
          ...(Platform.OS === 'android' && { channelId: 'default' }),
        },
        trigger: {
          hour,
          minute,
          repeats: true,
        },
      });
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  };

  const cancelAllNotifications = async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      
      await AsyncStorage.removeItem(NOTIFICATION_KEYS.MOTIVATIONAL);
      await AsyncStorage.removeItem(NOTIFICATION_KEYS.SPIRITUAL);
      await AsyncStorage.removeItem(NOTIFICATION_KEYS.QUIZ_EMOTIONAL);
      await AsyncStorage.removeItem(NOTIFICATION_KEYS.QUIZ_SPIRITUAL);
    } catch (error) {
      console.error('Error canceling notifications:', error);
    }
  };

  return (
    <NotificationContext.Provider value={{
      scheduleDailyNotification,
      cancelAllNotifications,
      cancelNotificationById,
      isNotificationsEnabled,
      setNotificationsEnabled,
      scheduleAllDefaultNotifications,
      scheduleMotivationalNotification,
      scheduleSpiritualNotification,
      scheduleQuizNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
