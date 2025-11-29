import { useEffect, useCallback, useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '../contexts/ThemeContext';
import { UserProvider } from '../contexts/UserContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import { ErrorBoundary } from '../components/ErrorBoundary';
import alarmService from '../services/alarm-service';
import progressTracker from '../services/progress-tracker';

function RootNavigator() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await alarmService.initialize();
        await progressTracker.initialize();
      } catch (error) {
        console.error('Error initializing services:', error);
      }
      setAppIsReady(true);
    };
    
    initializeApp();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <ErrorBoundary>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="devotional-view" />
          <Stack.Screen name="hymn-player" />
          <Stack.Screen name="bible-reader" />
          <Stack.Screen name="alarms" />
          <Stack.Screen name="quiz" />
          <Stack.Screen name="quiz-result" />
          <Stack.Screen 
            name="alarm-ringing" 
            options={{ 
              gestureEnabled: false,
              animation: 'fade',
            }} 
          />
        </Stack>
      </ErrorBoundary>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <UserProvider>
        <NotificationProvider>
          <RootNavigator />
        </NotificationProvider>
      </UserProvider>
    </ThemeProvider>
  );
}
