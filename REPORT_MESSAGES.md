# Relatório Técnico: Sistema de Mensagens e Notificações

**Data:** Novembro 2025  
**Projeto:** Verso Diário - App Mobile React Native

---

## 1. Visão Geral do Sistema de Notificações

### 1.1 Arquivos e Localização

O sistema de notificações está implementado em:

| Arquivo | Caminho | Descrição |
|---------|---------|-----------|
| NotificationContext.tsx | `contexts/NotificationContext.tsx` | Context provider para gerenciamento de notificações |
| alarms.tsx | `app/alarms.tsx` | Tela de configuração de alarmes |
| settings.tsx | `app/(tabs)/settings.tsx` | Tela com toggle de ativar/desativar notificações |

### 1.2 Dependências Utilizadas

- **expo-notifications**: Biblioteca principal para agendamento e exibição de notificações
- **@react-native-async-storage/async-storage**: Persistência das configurações

---

## 2. Análise do NotificationContext

### 2.1 Estrutura do Context

```typescript
type NotificationContextType = {
  scheduleDailyNotification: (hour: number, minute: number) => Promise<void>;
  cancelAllNotifications: () => Promise<void>;
  isNotificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
};
```

### 2.2 Configuração do Handler

O sistema configura o handler de notificações para:
- Mostrar alerta visual
- Tocar som
- Não alterar badge do app

```typescript
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
```

### 2.3 Permissões

O sistema solicita permissões automaticamente ao inicializar:

```typescript
const requestPermissions = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  setIsNotificationsEnabledState(status === 'granted');
};
```

---

## 3. Mensagens Personalizadas com Nome do Usuário

### 3.1 Implementação

**Localização:** `contexts/NotificationContext.tsx` - função `scheduleDailyNotification`

O nome do usuário é obtido do AsyncStorage e usado nas mensagens:

```typescript
const scheduleDailyNotification = async (hour: number, minute: number) => {
  const userName = await AsyncStorage.getItem('userName') || 'amigo';
  
  const messages = [
    `Oi ${userName}, já orou hoje?`,
    `${userName}, Deus conhece suas lutas, siga firme.`,
    `Que tal ler a Palavra hoje, ${userName}?`,
    `${userName}, você não está sozinho!`,
    `Deus tem um propósito para você, ${userName}.`
  ];
  
  const randomMessage = messages[Math.floor(Math.random() * messages.length)];
  
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Verso Diário 🕊️',
      body: randomMessage,
      sound: 'notification1.wav',
    },
    trigger: {
      hour,
      minute,
      repeats: true,
    },
  });
};
```

### 3.2 Exemplos de Payloads

```json
{
  "content": {
    "title": "Verso Diário 🕊️",
    "body": "Oi João, já orou hoje?",
    "sound": "notification1.wav"
  },
  "trigger": {
    "hour": 8,
    "minute": 0,
    "repeats": true
  }
}
```

### 3.3 Onde o Nome é Lido

O nome do usuário é armazenado e lido de:
- **UserContext** (`contexts/UserContext.tsx`): Gerencia o estado em memória
- **AsyncStorage** (chave: `userName`): Persistência permanente

---

## 4. Agendamento e Periodicidade

### 4.1 Mecanismo de Agendamento

O sistema usa o trigger do Expo Notifications com `repeats: true` para notificações diárias.

**Frequência:** Diária, no horário configurado pelo usuário

### 4.2 Gerenciamento de Alarmes

A tela `app/alarms.tsx` permite:
- Adicionar múltiplos alarmes
- Definir hora e minuto
- Ativar/desativar alarmes individuais
- Remover alarmes

### 4.3 Persistência

Os alarmes são salvos em AsyncStorage com a chave `alarms`:

```typescript
interface Alarm {
  id: string;
  hour: number;
  minute: number;
  enabled: boolean;
  label?: string;
}
```

---

## 5. Funcionalidade de Quiz

### Status: **NÃO IMPLEMENTADO**

Não existe funcionalidade de quiz ou mensagens inteligentes baseadas em interação do usuário no código atual.

---

## 6. Gaps e Recomendações

### 6.1 Gaps Identificados

1. **Persistência de IDs de notificação**: O sistema não armazena os IDs das notificações agendadas, dificultando o cancelamento individual.

2. **Cancelamento seletivo**: A função `cancelAllNotifications()` cancela todas as notificações. Não há função para cancelar uma notificação específica.

3. **Sem handler para recebimento**: Não há listener para quando a notificação é recebida ou clicada.

4. **Mensagem fixa**: A mensagem é selecionada aleatoriamente, mas não há rotação garantida (pode repetir).

### 6.2 Plano de Ação

**Prioridade Alta:**
1. Armazenar IDs de notificações agendadas para permitir cancelamento individual
2. Adicionar listener para cliques em notificação (navegar para devocional)

**Prioridade Média:**
3. Implementar rotação de mensagens sem repetição
4. Adicionar mensagens baseadas no dia da semana

**Prioridade Baixa:**
5. Implementar quiz interativo (se desejado)
6. Adicionar analytics de engajamento com notificações

---

## 7. Exemplo de Fluxo Completo

```
1. Usuário abre o app pela primeira vez
   ↓
2. NotificationContext solicita permissões
   ↓
3. Permissões concedidas → isNotificationsEnabled = true
   ↓
4. Usuário vai em Configurações > Gerenciar Alarmes
   ↓
5. Adiciona alarme para 08:00
   ↓
6. scheduleDailyNotification(8, 0) é chamado
   ↓
7. Notificação agendada com mensagem personalizada
   ↓
8. Todo dia às 08:00, notificação é exibida
```

---

## 8. Conclusão

O sistema de notificações está funcional e permite:
- Agendamento de lembretes diários
- Mensagens personalizadas com nome do usuário
- Toggle de ativar/desativar
- Múltiplos alarmes

Principais melhorias recomendadas:
- Persistência de IDs para cancelamento seletivo
- Handler para interação com notificações
- Rotação garantida de mensagens
