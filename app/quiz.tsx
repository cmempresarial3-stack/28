import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

import quizData from '../data/quiz-devotionals.json';

type QuizOption = {
  label: string;
  theme: string;
  verse_reference: string;
  verse_text: string;
};

type Quiz = {
  id: number;
  question_template: string;
  options: QuizOption[];
};

export default function QuizScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { themeColors, isDark } = useTheme();
  const [userName, setUserName] = useState('');
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [selectedOption, setSelectedOption] = useState<QuizOption | null>(null);

  const quizType = params.type as string || 'emotional';
  const quizId = params.quizId ? parseInt(params.quizId as string) : null;

  useEffect(() => {
    loadUserName();
    loadQuiz();
  }, [quizType, quizId]);

  const loadUserName = async () => {
    try {
      const name = await AsyncStorage.getItem('userName');
      setUserName(name || 'amigo');
    } catch (error) {
      console.error('Error loading user name:', error);
      setUserName('amigo');
    }
  };

  const loadQuiz = () => {
    let quizzes: Quiz[];
    
    if (quizType === 'spiritual') {
      quizzes = quizData.spiritual_quiz.quizzes;
    } else {
      quizzes = quizData.emotional_quiz.quizzes;
    }

    if (quizId !== null) {
      const quiz = quizzes.find(q => q.id === quizId);
      if (quiz) {
        setCurrentQuiz(quiz);
        return;
      }
    }

    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const quizIndex = dayOfYear % quizzes.length;
    setCurrentQuiz(quizzes[quizIndex]);
  };

  const handleOptionSelect = (option: QuizOption) => {
    setSelectedOption(option);
    
    setTimeout(() => {
      router.push({
        pathname: '/quiz-result',
        params: {
          theme: option.theme,
          verseReference: option.verse_reference,
          verseText: option.verse_text,
          userName: userName,
        },
      });
    }, 300);
  };

  const getPersonalizedQuestion = (template: string) => {
    return template.replace(/\[name\]/g, userName);
  };

  if (!currentQuiz) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: themeColors.text }]}>
            Carregando...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          {quizType === 'spiritual' ? 'Conexão Espiritual' : 'Como você está?'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>
            {quizType === 'spiritual' ? '🙏' : '💭'}
          </Text>
        </View>

        <Text style={[styles.question, { color: themeColors.text }]}>
          {getPersonalizedQuestion(currentQuiz.question_template)}
        </Text>

        <View style={styles.optionsContainer}>
          {currentQuiz.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionButton,
                { 
                  backgroundColor: selectedOption === option 
                    ? themeColors.primary 
                    : themeColors.card,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={() => handleOptionSelect(option)}
              disabled={selectedOption !== null}
            >
              <Text 
                style={[
                  styles.optionText, 
                  { 
                    color: selectedOption === option 
                      ? '#FFFFFF' 
                      : themeColors.text 
                  }
                ]}
              >
                {option.label}
              </Text>
              {selectedOption === option && (
                <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.hint, { color: themeColors.textSecondary }]}>
          Toque em uma opção para ver uma mensagem especial para você
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 64,
  },
  question: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 32,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  hint: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 24,
    fontStyle: 'italic',
  },
});