import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../contexts/ThemeContext';
import alarmService from '../services/alarm-service';

export default function AlarmRingingScreen() {
  const { themeColors } = useTheme();
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState('');
  const [message, setMessage] = useState('Hora de sua reflexão espiritual!');

  useEffect(() => {
    const activeAlarm = alarmService.getActiveAlarm();
    if (activeAlarm?.message) {
      setMessage(activeAlarm.message);
    }

    const vibrationPattern = [500, 500, 500, 500];
    const vibrationInterval = setInterval(() => {
      Vibration.vibrate(vibrationPattern);
    }, 2000);

    const timeInterval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    }, 1000);

    const now = new Date();
    setCurrentTime(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));

    return () => {
      clearInterval(vibrationInterval);
      clearInterval(timeInterval);
      Vibration.cancel();
    };
  }, []);

  const handleStop = async () => {
    await alarmService.stopAlarm();
    Vibration.cancel();
    router.replace('/(tabs)/home');
  };

  const handleSnooze = async () => {
    await alarmService.snoozeAlarm();
    Vibration.cancel();
    router.replace('/(tabs)/home');
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.primary }]}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="alarm" size={80} color="#FFFFFF" />
        </View>

        <Text style={styles.time}>{currentTime}</Text>
        
        <Text style={styles.title}>Alarme</Text>
        <Text style={styles.message}>{message}</Text>

        <View style={styles.pulseContainer}>
          <View style={[styles.pulse, styles.pulse1]} />
          <View style={[styles.pulse, styles.pulse2]} />
          <View style={[styles.pulse, styles.pulse3]} />
        </View>
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.snoozeButton} onPress={handleSnooze}>
          <Ionicons name="time-outline" size={32} color="#FFFFFF" />
          <Text style={styles.snoozeText}>Adiar 5 min</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.stopButton} onPress={handleStop}>
          <Ionicons name="stop-circle" size={48} color="#FFFFFF" />
          <Text style={styles.stopText}>Parar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  time: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  message: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 26,
  },
  pulseContainer: {
    position: 'absolute',
    top: '30%',
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: -1,
  },
  pulse: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  pulse1: {
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  pulse2: {
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  pulse3: {
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingBottom: 60,
    gap: 30,
  },
  snoozeButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  snoozeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  stopButton: {
    flex: 1,
    backgroundColor: '#EF4444',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  stopText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
});
