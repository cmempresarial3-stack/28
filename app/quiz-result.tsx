import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Share } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export default function QuizResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { themeColors } = useTheme();

  const theme = params.theme as string || 'Paz';
  const verseReference = params.verseReference as string || 'João 14:27';
  const verseText = params.verseText as string || '';
  const userName = params.userName as string || 'amigo';

  const getThemeIcon = (themeName: string) => {
    const themeIcons: Record<string, string> = {
      'Alegria': '😊',
      'Consolo': '🤗',
      'Força': '💪',
      'Gratidão': '🙏',
      'Esperança': '🌟',
      'Fortalecimento': '🛡️',
      'Inspiração': '✨',
      'Motivação': '🔥',
      'Paz': '🕊️',
      'Fé': '✝️',
      'Reaproximação': '❤️',
      'Constância': '⚓',
      'Confiança': '🌈',
      'Coragem': '🦁',
      'Resiliência': '🏔️',
      'Energia': '⚡',
      'Equilíbrio': '⚖️',
      'Renovação': '🌱',
      'Tranquilidade': '🌊',
      'Perdão': '💝',
      'Reflexão': '💭',
      'Esforço': '🎯',
      'Entrega': '🙌',
      'Sabedoria': '📖',
      'Direção': '🧭',
      'Serviço': '🤝',
      'Conexão': '🔗',
      'Paciência': '⏳',
      'Crescimento': '🌳',
      'Devoção': '📿',
      'Agradecimento': '🙏',
      'Felicidade': '🎉',
      'Autocontrole': '🧘',
    };
    return themeIcons[themeName] || '🕊️';
  };

  const getThemeMessage = (themeName: string) => {
    const messages: Record<string, string> = {
      'Alegria': `${userName}, que bom que você está alegre! Que essa alegria transborde e abençoe todos ao seu redor.`,
      'Consolo': `${userName}, Deus está perto de você. Ele conhece suas dores e quer te consolar.`,
      'Força': `${userName}, mesmo nos momentos difíceis, lembre-se: você não está sozinho. Deus é sua força.`,
      'Gratidão': `${userName}, a gratidão transforma nossa perspectiva. Continue agradecendo pelas bênçãos.`,
      'Esperança': `${userName}, mantenha a esperança viva! Deus tem planos maravilhosos para você.`,
      'Fortalecimento': `${userName}, sua vida de oração está forte! Continue firme na comunhão com Deus.`,
      'Inspiração': `${userName}, que o Espírito Santo te inspire a buscar mais a Deus através da oração.`,
      'Motivação': `${userName}, continue perseverando na oração. Deus ouve cada palavra sua.`,
      'Paz': `${userName}, a paz de Deus que excede todo entendimento guardará seu coração.`,
      'Fé': `${userName}, sua fé é preciosa. Continue crendo, mesmo quando não pode ver.`,
      'Reaproximação': `${userName}, Deus está de braços abertos esperando por você. Nunca é tarde para voltar.`,
      'Constância': `${userName}, continue firme e constante. Seu relacionamento com Deus é precioso.`,
      'Confiança': `${userName}, confie no Senhor de todo coração. Ele está no controle.`,
      'Coragem': `${userName}, não tenha medo! Deus está com você em cada passo.`,
      'Resiliência': `${userName}, sua paciência será recompensada. Continue firme nas promessas de Deus.`,
      'Energia': `${userName}, sua motivação é inspiradora! Continue caminhando rumo ao alvo.`,
      'Equilíbrio': `${userName}, há tempo para tudo. Confie no tempo de Deus.`,
      'Renovação': `${userName}, Deus renova nossas forças a cada dia. Deixe Ele transformar você.`,
      'Tranquilidade': `${userName}, que a paz do Senhor encha seu coração hoje e sempre.`,
      'Perdão': `${userName}, o perdão liberta. Você está no caminho certo.`,
      'Reflexão': `${userName}, reflita sobre o amor de Deus. Ele te perdoou primeiro.`,
      'Esforço': `${userName}, continue tentando. Deus vê seu esforço e te fortalece.`,
      'Entrega': `${userName}, entregue suas preocupações a Deus. Ele cuida de você.`,
      'Sabedoria': `${userName}, busque sabedoria em Deus. Ele é a fonte de todo conhecimento.`,
      'Direção': `${userName}, Deus está guiando seus passos. Confie no caminho que Ele preparou.`,
      'Serviço': `${userName}, servir ao próximo é servir a Deus. Continue espalhando amor.`,
      'Conexão': `${userName}, sua proximidade com Deus é uma bênção. Continue cultivando esse relacionamento.`,
      'Paciência': `${userName}, aguarde no Senhor. Ele responde no tempo perfeito.`,
      'Crescimento': `${userName}, a fé cresce pelo ouvir da Palavra. Continue buscando conhecer mais a Deus.`,
      'Devoção': `${userName}, sua disposição para a Palavra é linda. A Bíblia é lâmpada para nossos pés.`,
      'Agradecimento': `${userName}, um coração grato é um coração cheio de paz. Continue agradecendo!`,
      'Felicidade': `${userName}, que a alegria do Senhor seja sua força hoje!`,
      'Autocontrole': `${userName}, o fruto do Espírito inclui temperança. Deus te ajuda a crescer nisso.`,
    };
    return messages[themeName] || `${userName}, Deus tem uma mensagem especial para você hoje.`;
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${verseReference}\n\n"${verseText}"\n\n- Verso Diário App`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleGoHome = () => {
    router.replace('/(tabs)/home');
  };

  const handleNewQuiz = () => {
    router.back();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{getThemeIcon(theme)}</Text>
        </View>

        <Text style={[styles.themeName, { color: themeColors.primary }]}>
          {theme}
        </Text>

        <Text style={[styles.message, { color: themeColors.textSecondary }]}>
          {getThemeMessage(theme)}
        </Text>

        <View style={[styles.verseCard, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
          <Text style={[styles.verseReference, { color: themeColors.primary }]}>
            {verseReference}
          </Text>
          <Text style={[styles.verseText, { color: themeColors.text }]}>
            "{verseText}"
          </Text>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: themeColors.primary }]}
            onPress={handleShare}
          >
            <Ionicons name="share-social" size={20} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Compartilhar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton, { borderColor: themeColors.primary }]}
            onPress={handleNewQuiz}
          >
            <Ionicons name="refresh" size={20} color={themeColors.primary} />
            <Text style={[styles.actionButtonText, { color: themeColors.primary }]}>
              Novo Quiz
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.homeButton}
          onPress={handleGoHome}
        >
          <Ionicons name="home" size={20} color={themeColors.textSecondary} />
          <Text style={[styles.homeButtonText, { color: themeColors.textSecondary }]}>
            Ir para Home
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
    alignItems: 'center',
  },
  iconContainer: {
    marginTop: 24,
    marginBottom: 16,
  },
  icon: {
    fontSize: 72,
  },
  themeName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  verseCard: {
    width: '100%',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 32,
  },
  verseReference: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  verseText: {
    fontSize: 18,
    lineHeight: 28,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },
  homeButtonText: {
    fontSize: 14,
  },
});