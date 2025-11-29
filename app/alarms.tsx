import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Modal, Switch, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useTheme } from '../contexts/ThemeContext';
import { useUser } from '../contexts/UserContext';
import soundService, { ALARM_SOUNDS } from '../services/sound-service';
import alarmService, { RealAlarm } from '../services/alarm-service';

interface PresetAlarm {
  enabled: boolean;
  hour: number;
  minute: number;
  soundId: string;
}

const SOUNDS = ALARM_SOUNDS.map(s => ({ id: s.id, name: s.name }));

const DAYS = [
  { id: 0, name: 'Dom', fullName: 'Domingo' },
  { id: 1, name: 'Seg', fullName: 'Segunda' },
  { id: 2, name: 'Ter', fullName: 'Terça' },
  { id: 3, name: 'Qua', fullName: 'Quarta' },
  { id: 4, name: 'Qui', fullName: 'Quinta' },
  { id: 5, name: 'Sex', fullName: 'Sexta' },
  { id: 6, name: 'Sáb', fullName: 'Sábado' },
];

const MAX_CUSTOM_ALARMS = 2;

export default function AlarmsScreen() {
  const { themeColors } = useTheme();
  const { userName } = useUser();
  const router = useRouter();
  
  const [morningAlarm, setMorningAlarm] = useState<PresetAlarm>({
    enabled: false,
    hour: 7,
    minute: 0,
    soundId: 'suave',
  });
  
  const [nightAlarm, setNightAlarm] = useState<PresetAlarm>({
    enabled: false,
    hour: 21,
    minute: 0,
    soundId: 'manha',
  });
  
  const [customAlarms, setCustomAlarms] = useState<RealAlarm[]>([]);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [editingPreset, setEditingPreset] = useState<'morning' | 'night' | null>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [editingCustom, setEditingCustom] = useState<RealAlarm | null>(null);
  
  const [tempHour, setTempHour] = useState(7);
  const [tempMinute, setTempMinute] = useState(0);
  const [tempSoundId, setTempSoundId] = useState('suave');
  const [tempMessage, setTempMessage] = useState('');
  const [tempDays, setTempDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  
  const [testingSound, setTestingSound] = useState<string | null>(null);

  useEffect(() => {
    loadAllAlarms();
    requestPermissions();
    alarmService.initialize();
    
    return () => {
      soundService.stopPreview();
    };
  }, []);

  const requestPermissions = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permissão necessária',
          'Para que os alarmes funcionem, é necessário permitir notificações.'
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
    }
  };

  const loadAllAlarms = async () => {
    try {
      const morningStored = await AsyncStorage.getItem('morningPresetAlarm');
      const nightStored = await AsyncStorage.getItem('nightPresetAlarm');
      const customStored = await AsyncStorage.getItem('customAlarms');
      
      if (morningStored) {
        const parsed = JSON.parse(morningStored);
        if (parsed.time) {
          const [h, m] = parsed.time.split(':').map(Number);
          setMorningAlarm({
            enabled: parsed.enabled,
            hour: h,
            minute: m,
            soundId: parsed.soundId || 'suave',
          });
        } else {
          setMorningAlarm(parsed);
        }
      }
      
      if (nightStored) {
        const parsed = JSON.parse(nightStored);
        if (parsed.time) {
          const [h, m] = parsed.time.split(':').map(Number);
          setNightAlarm({
            enabled: parsed.enabled,
            hour: h,
            minute: m,
            soundId: parsed.soundId || 'manha',
          });
        } else {
          setNightAlarm(parsed);
        }
      }
      
      if (customStored) {
        setCustomAlarms(JSON.parse(customStored));
      }
    } catch (error) {
      console.error('Error loading alarms:', error);
    }
  };

  const savePresetAlarm = async (type: 'morning' | 'night', config: PresetAlarm) => {
    try {
      await AsyncStorage.setItem(`${type}PresetAlarm`, JSON.stringify(config));
      
      if (type === 'morning') {
        setMorningAlarm(config);
      } else {
        setNightAlarm(config);
      }
      
      const alarmId = `preset-${type}`;
      
      if (config.enabled) {
        await alarmService.cancelAlarm(alarmId);
        
        const firstName = userName?.split(' ')[0] || '';
        const message = type === 'morning' 
          ? `Bom dia${firstName ? `, ${firstName}` : ''}! Hora de começar o dia com a Palavra.` 
          : `Boa noite${firstName ? `, ${firstName}` : ''}! Hora de um momento de reflexão.`;
        
        const alarm: RealAlarm = {
          id: alarmId,
          time: `${config.hour.toString().padStart(2, '0')}:${config.minute.toString().padStart(2, '0')}`,
          enabled: true,
          message,
          soundId: config.soundId,
          days: [0, 1, 2, 3, 4, 5, 6],
        };
        
        await alarmService.scheduleAlarm(alarm);
        console.log(`Preset alarm ${type} scheduled at ${alarm.time} with sound ${config.soundId}`);
      } else {
        await alarmService.cancelAlarm(alarmId);
        console.log(`Preset alarm ${type} cancelled`);
      }
    } catch (error) {
      console.error('Error saving preset alarm:', error);
    }
  };

  const saveCustomAlarms = async (alarms: RealAlarm[]) => {
    try {
      await AsyncStorage.setItem('customAlarms', JSON.stringify(alarms));
      setCustomAlarms(alarms);
    } catch (error) {
      console.error('Error saving custom alarms:', error);
    }
  };

  const openPresetModal = (type: 'morning' | 'night') => {
    const alarm = type === 'morning' ? morningAlarm : nightAlarm;
    setEditingPreset(type);
    setTempHour(alarm.hour);
    setTempMinute(alarm.minute);
    setTempSoundId(alarm.soundId);
    setShowPresetModal(true);
  };

  const savePresetFromModal = async () => {
    if (!editingPreset) return;
    
    const config: PresetAlarm = {
      enabled: true,
      hour: tempHour,
      minute: tempMinute,
      soundId: tempSoundId,
    };
    
    await savePresetAlarm(editingPreset, config);
    setShowPresetModal(false);
    setEditingPreset(null);
    Alert.alert('Sucesso', 'Alarme configurado e ativado!');
  };

  const togglePresetAlarm = async (type: 'morning' | 'night') => {
    const alarm = type === 'morning' ? morningAlarm : nightAlarm;
    
    if (!alarm.enabled) {
      openPresetModal(type);
    } else {
      const newConfig = { ...alarm, enabled: false };
      await savePresetAlarm(type, newConfig);
    }
  };

  const openCustomModal = (alarm?: RealAlarm) => {
    if (alarm) {
      setEditingCustom(alarm);
      const [h, m] = alarm.time.split(':').map(Number);
      setTempHour(h);
      setTempMinute(m);
      setTempSoundId(alarm.soundId);
      setTempMessage(alarm.message);
      setTempDays(alarm.days);
    } else {
      if (customAlarms.length >= MAX_CUSTOM_ALARMS) {
        Alert.alert('Limite atingido', `Você pode criar no máximo ${MAX_CUSTOM_ALARMS} alarmes personalizados.`);
        return;
      }
      setEditingCustom(null);
      setTempHour(8);
      setTempMinute(0);
      setTempSoundId('suave');
      setTempMessage('Hora da sua reflexão espiritual!');
      setTempDays([1, 2, 3, 4, 5]);
    }
    setShowCustomModal(true);
  };

  const saveCustomFromModal = async () => {
    if (!tempMessage.trim()) {
      Alert.alert('Atenção', 'Digite uma mensagem para o alarme.');
      return;
    }
    
    if (tempDays.length === 0) {
      Alert.alert('Atenção', 'Selecione pelo menos um dia da semana.');
      return;
    }
    
    const timeStr = `${tempHour.toString().padStart(2, '0')}:${tempMinute.toString().padStart(2, '0')}`;
    
    const newAlarm: RealAlarm = {
      id: editingCustom?.id || `custom-${Date.now()}`,
      time: timeStr,
      enabled: true,
      message: tempMessage.trim(),
      soundId: tempSoundId,
      days: tempDays,
    };
    
    let updatedAlarms: RealAlarm[];
    
    if (editingCustom) {
      await alarmService.cancelAlarm(editingCustom.id);
      updatedAlarms = customAlarms.map(a => a.id === editingCustom.id ? newAlarm : a);
    } else {
      updatedAlarms = [...customAlarms, newAlarm];
    }
    
    await saveCustomAlarms(updatedAlarms);
    await alarmService.scheduleAlarm(newAlarm);
    
    setShowCustomModal(false);
    setEditingCustom(null);
    Alert.alert('Sucesso', editingCustom ? 'Alarme atualizado!' : 'Alarme criado!');
  };

  const toggleCustomAlarm = async (alarm: RealAlarm) => {
    const newEnabled = !alarm.enabled;
    const updatedAlarm = { ...alarm, enabled: newEnabled };
    
    const updatedAlarms = customAlarms.map(a => a.id === alarm.id ? updatedAlarm : a);
    await saveCustomAlarms(updatedAlarms);
    
    if (newEnabled) {
      await alarmService.scheduleAlarm(updatedAlarm);
    } else {
      await alarmService.cancelAlarm(alarm.id);
    }
  };

  const deleteCustomAlarm = async (alarmId: string) => {
    Alert.alert(
      'Excluir Alarme',
      'Deseja realmente excluir este alarme?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await alarmService.cancelAlarm(alarmId);
            const updatedAlarms = customAlarms.filter(a => a.id !== alarmId);
            await saveCustomAlarms(updatedAlarms);
          },
        },
      ]
    );
  };

  const testSound = async (soundId: string) => {
    try {
      if (testingSound === soundId) {
        await soundService.stopPreview();
        setTestingSound(null);
        return;
      }
      
      await soundService.stopPreview();
      setTestingSound(soundId);
      await soundService.previewAlarmSound(soundId);
      
      setTimeout(() => {
        setTestingSound(null);
      }, 3000);
    } catch (error) {
      console.error('Error testing sound:', error);
    }
  };

  const toggleDay = (day: number) => {
    if (tempDays.includes(day)) {
      setTempDays(tempDays.filter(d => d !== day));
    } else {
      setTempDays([...tempDays, day].sort());
    }
  };

  const formatDays = (days: number[]) => {
    if (days.length === 7) return 'Todos os dias';
    if (days.length === 0) return 'Nunca';
    if (days.length === 5 && !days.includes(0) && !days.includes(6)) return 'Dias úteis';
    if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Finais de semana';
    return days.map(d => DAYS[d].name).join(', ');
  };

  const formatTime = (hour: number, minute: number) => {
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };

  const renderTimePicker = () => (
    <View style={styles.timePickerContainer}>
      <View style={[styles.timePickerBox, { backgroundColor: themeColors.background }]}>
        <TouchableOpacity 
          style={styles.timeArrow} 
          onPress={() => setTempHour((tempHour + 1) % 24)}
        >
          <Ionicons name="chevron-up" size={32} color={themeColors.primary} />
        </TouchableOpacity>
        <Text style={[styles.timeValue, { color: themeColors.text }]}>
          {tempHour.toString().padStart(2, '0')}
        </Text>
        <TouchableOpacity 
          style={styles.timeArrow} 
          onPress={() => setTempHour((tempHour - 1 + 24) % 24)}
        >
          <Ionicons name="chevron-down" size={32} color={themeColors.primary} />
        </TouchableOpacity>
      </View>
      
      <Text style={[styles.timeSeparator, { color: themeColors.text }]}>:</Text>
      
      <View style={[styles.timePickerBox, { backgroundColor: themeColors.background }]}>
        <TouchableOpacity 
          style={styles.timeArrow} 
          onPress={() => setTempMinute((tempMinute + 5) % 60)}
        >
          <Ionicons name="chevron-up" size={32} color={themeColors.primary} />
        </TouchableOpacity>
        <Text style={[styles.timeValue, { color: themeColors.text }]}>
          {tempMinute.toString().padStart(2, '0')}
        </Text>
        <TouchableOpacity 
          style={styles.timeArrow} 
          onPress={() => setTempMinute((tempMinute - 5 + 60) % 60)}
        >
          <Ionicons name="chevron-down" size={32} color={themeColors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSoundSelector = () => (
    <View style={styles.soundSelector}>
      {SOUNDS.map(s => (
        <TouchableOpacity
          key={s.id}
          style={[
            styles.soundButton,
            { backgroundColor: tempSoundId === s.id ? themeColors.primary : themeColors.background }
          ]}
          onPress={() => setTempSoundId(s.id)}
        >
          <Text style={[
            styles.soundButtonText,
            { color: tempSoundId === s.id ? '#FFFFFF' : themeColors.text }
          ]}>
            {s.name}
          </Text>
          <TouchableOpacity onPress={() => testSound(s.id)} style={styles.testBtn}>
            <Ionicons 
              name={testingSound === s.id ? "stop" : "play"} 
              size={16} 
              color={tempSoundId === s.id ? '#FFFFFF' : themeColors.primary} 
            />
          </TouchableOpacity>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <View style={[styles.header, { backgroundColor: themeColors.card, borderBottomColor: themeColors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Alarmes
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={[styles.sectionTitle, { color: themeColors.textSecondary }]}>
          Alarmes Rápidos
        </Text>

        <View style={[styles.presetCard, { backgroundColor: themeColors.card }]}>
          <View style={styles.presetHeader}>
            <View style={[styles.presetIcon, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="sunny" size={28} color="#F59E0B" />
            </View>
            <View style={styles.presetInfo}>
              <Text style={[styles.presetTitle, { color: themeColors.text }]}>
                Alarme da Manhã
              </Text>
              <Text style={[styles.presetSubtitle, { color: themeColors.textSecondary }]}>
                Comece o dia com a Palavra
              </Text>
            </View>
            <Switch
              value={morningAlarm.enabled}
              onValueChange={() => togglePresetAlarm('morning')}
              trackColor={{ false: '#D1D5DB', true: themeColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
          
          <TouchableOpacity 
            style={[styles.presetTimeRow, { borderTopColor: themeColors.border }]}
            onPress={() => openPresetModal('morning')}
          >
            <View style={styles.presetTimeInfo}>
              <Ionicons name="time-outline" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.presetTimeText, { color: themeColors.text }]}>
                {formatTime(morningAlarm.hour, morningAlarm.minute)}
              </Text>
            </View>
            <View style={styles.presetSoundInfo}>
              <Ionicons name="musical-notes" size={16} color={themeColors.textSecondary} />
              <Text style={[styles.presetSoundText, { color: themeColors.textSecondary }]}>
                {SOUNDS.find(s => s.id === morningAlarm.soundId)?.name || 'Suave'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={themeColors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.presetCard, { backgroundColor: themeColors.card }]}>
          <View style={styles.presetHeader}>
            <View style={[styles.presetIcon, { backgroundColor: '#E0E7FF' }]}>
              <Ionicons name="moon" size={28} color="#6366F1" />
            </View>
            <View style={styles.presetInfo}>
              <Text style={[styles.presetTitle, { color: themeColors.text }]}>
                Alarme da Noite
              </Text>
              <Text style={[styles.presetSubtitle, { color: themeColors.textSecondary }]}>
                Reflexão antes de dormir
              </Text>
            </View>
            <Switch
              value={nightAlarm.enabled}
              onValueChange={() => togglePresetAlarm('night')}
              trackColor={{ false: '#D1D5DB', true: themeColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
          
          <TouchableOpacity 
            style={[styles.presetTimeRow, { borderTopColor: themeColors.border }]}
            onPress={() => openPresetModal('night')}
          >
            <View style={styles.presetTimeInfo}>
              <Ionicons name="time-outline" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.presetTimeText, { color: themeColors.text }]}>
                {formatTime(nightAlarm.hour, nightAlarm.minute)}
              </Text>
            </View>
            <View style={styles.presetSoundInfo}>
              <Ionicons name="musical-notes" size={16} color={themeColors.textSecondary} />
              <Text style={[styles.presetSoundText, { color: themeColors.textSecondary }]}>
                {SOUNDS.find(s => s.id === nightAlarm.soundId)?.name || 'Manhã'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={themeColors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.customSection}>
          <View style={styles.customHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.textSecondary }]}>
              Alarmes Personalizados
            </Text>
            <Text style={[styles.customLimit, { color: themeColors.textSecondary }]}>
              {customAlarms.length}/{MAX_CUSTOM_ALARMS}
            </Text>
          </View>
        </View>

        {customAlarms.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="alarm-outline" size={48} color={themeColors.textSecondary} />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              Nenhum alarme personalizado
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textSecondary }]}>
              Toque no + para criar (máx. 2)
            </Text>
          </View>
        ) : (
          customAlarms.map(alarm => (
            <View key={alarm.id} style={[styles.alarmCard, { backgroundColor: themeColors.card }]}>
              <View style={styles.alarmHeader}>
                <View style={styles.alarmTimeContainer}>
                  <Text style={[styles.alarmTime, { color: themeColors.text }]}>
                    {alarm.time}
                  </Text>
                  <Text style={[styles.alarmDays, { color: themeColors.textSecondary }]}>
                    {formatDays(alarm.days)}
                  </Text>
                </View>
                <Switch
                  value={alarm.enabled}
                  onValueChange={() => toggleCustomAlarm(alarm)}
                  trackColor={{ false: '#D1D5DB', true: themeColors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
              
              <Text style={[styles.alarmMessage, { color: themeColors.textSecondary }]} numberOfLines={2}>
                {alarm.message}
              </Text>
              
              <View style={styles.alarmFooter}>
                <View style={styles.alarmSound}>
                  <Ionicons name="musical-notes" size={16} color={themeColors.textSecondary} />
                  <Text style={[styles.alarmSoundText, { color: themeColors.textSecondary }]}>
                    {SOUNDS.find(s => s.id === alarm.soundId)?.name || 'Padrão'}
                  </Text>
                </View>
                
                <View style={styles.alarmActions}>
                  <TouchableOpacity onPress={() => openCustomModal(alarm)} style={styles.actionButton}>
                    <Ionicons name="create-outline" size={20} color={themeColors.textSecondary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteCustomAlarm(alarm.id)} style={styles.actionButton}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {customAlarms.length < MAX_CUSTOM_ALARMS && (
        <TouchableOpacity 
          style={[styles.fab, { backgroundColor: themeColors.primary }]} 
          onPress={() => openCustomModal()}
        >
          <Ionicons name="add" size={32} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      <Modal visible={showPresetModal} animationType="slide" transparent onRequestClose={() => setShowPresetModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: themeColors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: themeColors.text }]}>
                {editingPreset === 'morning' ? 'Alarme da Manhã' : 'Alarme da Noite'}
              </Text>
              <TouchableOpacity onPress={() => setShowPresetModal(false)}>
                <Ionicons name="close" size={24} color={themeColors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.label, { color: themeColors.textSecondary }]}>Horário</Text>
              {renderTimePicker()}

              <Text style={[styles.label, { color: themeColors.textSecondary }]}>Som do Alarme</Text>
              {renderSoundSelector()}

              <TouchableOpacity 
                style={[styles.saveButton, { backgroundColor: themeColors.primary }]}
                onPress={savePresetFromModal}
              >
                <Text style={styles.saveButtonText}>Salvar e Ativar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={showCustomModal} animationType="slide" transparent onRequestClose={() => setShowCustomModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: themeColors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: themeColors.text }]}>
                {editingCustom ? 'Editar Alarme' : 'Novo Alarme'}
              </Text>
              <TouchableOpacity onPress={() => setShowCustomModal(false)}>
                <Ionicons name="close" size={24} color={themeColors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.label, { color: themeColors.textSecondary }]}>Horário</Text>
              {renderTimePicker()}

              <Text style={[styles.label, { color: themeColors.textSecondary }]}>Mensagem</Text>
              <TextInput
                style={[styles.textArea, { backgroundColor: themeColors.background, color: themeColors.text }]}
                placeholder="Ex: Hora de orar!"
                placeholderTextColor={themeColors.textSecondary}
                value={tempMessage}
                onChangeText={setTempMessage}
                multiline
                numberOfLines={2}
              />

              <Text style={[styles.label, { color: themeColors.textSecondary }]}>Som do Alarme</Text>
              {renderSoundSelector()}

              <Text style={[styles.label, { color: themeColors.textSecondary }]}>Repetir</Text>
              <View style={styles.daysSelector}>
                {DAYS.map(day => (
                  <TouchableOpacity
                    key={day.id}
                    style={[
                      styles.dayButton,
                      { backgroundColor: tempDays.includes(day.id) ? themeColors.primary : themeColors.background }
                    ]}
                    onPress={() => toggleDay(day.id)}
                  >
                    <Text style={[
                      styles.dayButtonText,
                      { color: tempDays.includes(day.id) ? '#FFFFFF' : themeColors.text }
                    ]}>
                      {day.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.snoozeInfo, { color: themeColors.textSecondary }]}>
                Soneca: 5 minutos (fixo)
              </Text>

              <TouchableOpacity 
                style={[styles.saveButton, { backgroundColor: themeColors.primary }]}
                onPress={saveCustomFromModal}
              >
                <Text style={styles.saveButtonText}>
                  {editingCustom ? 'Salvar Alterações' : 'Criar Alarme'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  presetCard: {
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  presetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  presetIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  presetInfo: {
    flex: 1,
  },
  presetTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  presetSubtitle: {
    fontSize: 13,
  },
  presetTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  presetTimeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  presetTimeText: {
    fontSize: 24,
    fontWeight: '600',
    marginLeft: 8,
  },
  presetSoundInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  presetSoundText: {
    fontSize: 13,
    marginLeft: 4,
  },
  customSection: {
    marginTop: 12,
  },
  customHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customLimit: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 13,
    marginTop: 4,
  },
  alarmCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  alarmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  alarmTimeContainer: {
    flex: 1,
  },
  alarmTime: {
    fontSize: 32,
    fontWeight: '600',
  },
  alarmDays: {
    fontSize: 13,
    marginTop: 2,
  },
  alarmMessage: {
    fontSize: 14,
    marginBottom: 12,
  },
  alarmFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alarmSound: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alarmSoundText: {
    fontSize: 13,
    marginLeft: 4,
  },
  alarmActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  timePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  timePickerBox: {
    borderRadius: 16,
    padding: 8,
    alignItems: 'center',
    width: 100,
  },
  timeArrow: {
    padding: 8,
  },
  timeValue: {
    fontSize: 48,
    fontWeight: '700',
    marginVertical: 8,
  },
  timeSeparator: {
    fontSize: 48,
    fontWeight: '700',
    marginHorizontal: 8,
  },
  textArea: {
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  soundSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  soundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginBottom: 4,
  },
  soundButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 8,
  },
  testBtn: {
    padding: 4,
  },
  daysSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  dayButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  snoozeInfo: {
    fontSize: 13,
    marginTop: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  saveButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
