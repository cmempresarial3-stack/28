import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Share, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../contexts/ThemeContext';
import { getTodayDevotional, Devotional } from '../data/devotional-service';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DevotionalView() {
  const { themeColors } = useTheme();
  const router = useRouter();
  const [devotional, setDevotional] = useState<Devotional | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    loadDevotional();
  }, []);

  const loadDevotional = async () => {
    try {
      const todayDevotional = await getTodayDevotional();
      setDevotional(todayDevotional);
      
      console.debug('[DevotionalView] Loaded devotional:', {
        theme: todayDevotional.theme,
        verse: todayDevotional.verse.reference
      });
      
      await checkFavorite(todayDevotional);
    } catch (error) {
      console.error('[DevotionalView] Error loading devotional:', error);
    }
  };

  const checkFavorite = async (dev: Devotional) => {
    try {
      const stored = await AsyncStorage.getItem('favoriteDevotionals');
      if (stored) {
        const favorites = JSON.parse(stored);
        const devotionalId = `devotional_${new Date().toISOString().split('T')[0]}`;
        setIsFavorite(favorites.some((d: any) => d.id === devotionalId));
      }
    } catch (error) {
      console.error('Error checking favorite:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!devotional) return;
    
    try {
      const devotionalId = `devotional_${new Date().toISOString().split('T')[0]}`;
      const stored = await AsyncStorage.getItem('favoriteDevotionals');
      let favorites = stored ? JSON.parse(stored) : [];
      
      if (isFavorite) {
        favorites = favorites.filter((d: any) => d.id !== devotionalId);
      } else {
        favorites.push({
          id: devotionalId,
          title: devotional.theme,
          content: devotional.reflection,
          verse: devotional.verse,
          questions: devotional.questions,
          prayer: devotional.prayer,
          date: new Date().toISOString(),
        });
      }
      
      await AsyncStorage.setItem('favoriteDevotionals', JSON.stringify(favorites));
      
      const notesStored = await AsyncStorage.getItem('notes');
      let notes = notesStored ? JSON.parse(notesStored) : [];
      
      if (isFavorite) {
        notes = notes.filter((n: any) => !(n.category === 'devotionals' && n.id === devotionalId));
      } else {
        notes.push({
          id: devotionalId,
          title: devotional.theme,
          content: `${devotional.reflection}\n\nVersículo: "${devotional.verse.text}" - ${devotional.verse.reference}`,
          category: 'devotionals',
          reference: devotional.verse.reference,
          createdAt: new Date().toISOString(),
        });
      }
      
      await AsyncStorage.setItem('notes', JSON.stringify(notes));
      setIsFavorite(!isFavorite);
      
      Alert.alert(
        isFavorite ? 'Removido' : 'Salvo!',
        isFavorite ? 'Devocional removido dos favoritos.' : 'Devocional salvo em Anotações > Devocionais'
      );
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const shareDevotional = async () => {
    if (!devotional) return;
    
    try {
      await Share.share({
        message: `📖 ${devotional.theme}\n\n"${devotional.verse.text}"\n${devotional.verse.reference}\n\n${devotional.reflection.substring(0, 200)}...\n\n🕊️ Verso Diário`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (!devotional) {
    return (
      <View style={[styles.container, { backgroundColor: themeColors.background }]}>
        <View style={[styles.header, { backgroundColor: themeColors.card, borderBottomColor: themeColors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={themeColors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>
            Devocional do Dia
          </Text>
          <View style={{ width: 80 }} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Carregando devocional...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <View style={[styles.header, { backgroundColor: themeColors.card, borderBottomColor: themeColors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Devocional do Dia
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggleFavorite} style={styles.headerBtn}>
            <Ionicons 
              name={isFavorite ? 'heart' : 'heart-outline'} 
              size={24} 
              color={isFavorite ? '#EF4444' : themeColors.textSecondary} 
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={shareDevotional} style={styles.headerBtn}>
            <Ionicons name="share-outline" size={24} color={themeColors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={[styles.verseCard, { backgroundColor: themeColors.card, borderLeftColor: themeColors.primary }]}>
          <Text style={[styles.verseText, { color: themeColors.textSecondary }]}>
            "{devotional.verse.text}"
          </Text>
          <Text style={[styles.verseReference, { color: themeColors.textSecondary }]}>
            {devotional.verse.reference}
          </Text>
        </View>

        <View style={[styles.contentCard, { backgroundColor: themeColors.card }]}>
          <Text style={[styles.title, { color: themeColors.text }]}>
            📖 {devotional.theme}
          </Text>
          <Text style={[styles.content, { color: themeColors.textSecondary }]}>
            {devotional.reflection}
          </Text>
        </View>

        <View style={[styles.questionsCard, { backgroundColor: themeColors.card }]}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Perguntas para Reflexão
          </Text>
          {devotional.questions.map((question, index) => (
            <View key={index} style={styles.questionItem}>
              <Text style={[styles.questionNumber, { backgroundColor: themeColors.primary }]}>{index + 1}</Text>
              <Text style={[styles.questionText, { color: themeColors.textSecondary }]}>
                {question}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.prayerCard, { backgroundColor: themeColors.primary + '15' }]}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Oração
          </Text>
          <Text style={[styles.prayerText, { color: themeColors.textSecondary }]}>
            {devotional.prayer}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.favoriteButton, { backgroundColor: isFavorite ? '#EF4444' : themeColors.primary }]}
          onPress={toggleFavorite}
        >
          <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={20} color="#FFFFFF" />
          <Text style={styles.favoriteButtonText}>
            {isFavorite ? 'Remover dos Favoritos' : 'Salvar nos Favoritos'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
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
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 4,
  },
  headerBtn: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  verseCard: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  verseText: {
    fontSize: 16,
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  verseReference: {
    fontSize: 14,
  },
  contentCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
  },
  questionsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  questionItem: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  questionNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: 'bold',
    fontSize: 12,
  },
  questionText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  prayerCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
  },
  prayerText: {
    fontSize: 15,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  favoriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  favoriteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
