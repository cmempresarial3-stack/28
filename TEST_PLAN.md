# Plano de Testes - Verso Diário

**Data:** Novembro 2025  
**Versão:** 1.0.0

---

## Pré-requisitos

1. Instale o Expo Go no seu dispositivo (Android ou iOS)
2. Execute `npm install` no projeto
3. Execute `npm start` para iniciar o servidor Expo
4. Escaneie o QR code com o Expo Go

---

## 1. Teste: Devocional e Verso do Dia Sincronizados

### Objetivo
Verificar se o Verso do Dia e o Devocional usam o mesmo versículo do arquivo `daily-devotionals.json`.

### Passos

1. Abra o app na aba **Início**
2. Observe o **Verso do Dia** exibido no card
3. Toque em **"Ler completo →"** no card do Devocional do Dia
4. Verifique se o versículo no topo do devocional é **exatamente igual** ao Verso do Dia

### Resultado Esperado
- O versículo (texto e referência) deve ser idêntico em ambos os lugares
- Console deve mostrar logs: `[Devotional] Selected new devotional: { date, index, theme, verse }`

### Teste Offline
1. Com o devocional já carregado, desligue o Wi-Fi/dados
2. Feche e reabra o app
3. O devocional do dia deve continuar sendo exibido

---

## 2. Teste: Mudança de Devocional por Data

### Objetivo
Confirmar que o devocional muda automaticamente a cada dia.

### Passos (Simulação)

1. Abra o app e anote o devocional exibido (tema e versículo)
2. Nas configurações do dispositivo, avance a data em 1 dia
3. Feche completamente o app e reabra
4. Verifique se um devocional diferente é exibido

### Resultado Esperado
- Devocional diferente a cada dia
- Índice calculado por: `dayOfYear % 150`

---

## 3. Teste: Ícone de Edição no Perfil (Configurações)

### Objetivo
Verificar a substituição do ícone de câmera pelo ícone de lápis na foto de perfil.

### Passos

1. Vá para a aba **Configurações**
2. Observe o ícone pequeno sobre a foto de perfil (canto inferior direito)
3. Toque no ícone de lápis ou na foto de perfil
4. Um modal deve aparecer com as opções:
   - "Trocar / Adicionar Foto"
   - "Alterar Nome"

### Resultado Esperado
- Ícone de câmera no canto direito do nome foi **removido**
- Ícone de lápis aparece discretamente sobre a borda da foto
- Modal de opções funciona corretamente

---

## 4. Teste: Alterar Nome do Usuário

### Objetivo
Verificar que é possível alterar o nome e que persiste após reiniciar.

### Passos

1. Toque no ícone de lápis sobre a foto de perfil
2. Selecione "Alterar Nome"
3. Digite um novo nome (ex: "Teste123")
4. Toque em "Salvar"
5. Verifique se o nome foi atualizado imediatamente na tela
6. Feche e reabra o app
7. Verifique se o nome permanece "Teste123"

### Resultado Esperado
- Nome atualiza instantaneamente na UI
- Nome persiste após reiniciar o app
- Alerta de sucesso é exibido

---

## 5. Teste: Salvamento Instantâneo em Anotações

### Objetivo
Verificar que versos e devocionais salvos aparecem imediatamente em Anotações.

### Passos - Verso

1. Na aba **Início**, toque no coração (favoritar) do Verso do Dia
2. Vá imediatamente para a aba **Anotações**
3. Selecione a categoria "Versos"
4. Verifique se o verso favoritado aparece na lista

### Passos - Devocional

1. Abra o Devocional do Dia
2. Toque em "Salvar nos Favoritos"
3. Vá imediatamente para **Anotações > Devocionais**
4. Verifique se o devocional aparece na lista

### Resultado Esperado
- O item aparece **instantaneamente** sem precisar fechar/reabrir o app
- Não há delay ou necessidade de navegar para outra tela primeiro

---

## 6. Teste: Tema Automático como Padrão

### Objetivo
Verificar que na primeira execução o tema automático está ativado.

### Passos

1. Limpe os dados do app (desinstale e reinstale ou limpe AsyncStorage)
2. Abra o app pela primeira vez
3. Vá para **Configurações > Aparência**
4. Verifique o toggle "Tema Automático"

### Resultado Esperado
- O toggle "Tema Automático" deve estar **ativado** por padrão
- O tema deve seguir a configuração do sistema (claro/escuro)

---

## 7. Teste: Cores Específicas de Texto

### Objetivo
Verificar que os textos "Alterar tradução" e "Fundo para Oração" têm as cores corretas.

### Passos

1. Vá para a aba **Bíblia**
2. Observe a cor do texto "Alterar tradução" (botão no canto superior direito)
3. Vá para a aba **Hinário**
4. Observe a cor do texto "Fundo para Oração" (botão no canto superior direito)
5. Ative o tema **Escuro** em Configurações
6. Repita a verificação

### Resultado Esperado
- **Modo Padrão (Claro):** Textos são **PRETOS**
- **Modo Escuro:** Textos são **BRANCOS**

---

## 8. Teste: Posição do Container de Feedback

### Objetivo
Verificar que o Feedback está abaixo das Redes Sociais em Configurações.

### Passos

1. Vá para a aba **Configurações**
2. Role a tela para baixo
3. Observe a ordem das seções

### Resultado Esperado
A ordem deve ser:
1. Perfil (foto e nome)
2. Aparência (Temas)
3. Alarmes e Lembretes
4. **Redes Sociais** (Instagram, YouTube, TikTok)
5. **Enviar Feedback** (abaixo das redes)
6. Mensagem inspiradora
7. Versão do app

---

## 9. Teste: Verso do Dia Clicável

### Objetivo
Verificar que clicar no Verso do Dia abre a tela detalhada.

### Passos

1. Na aba **Início**, localize o card "Verso do Dia"
2. Toque no texto do versículo ou na referência
3. A tela do Devocional deve abrir

### Resultado Esperado
- Clicar em qualquer área do card (exceto favoritos/compartilhar) abre o devocional
- Os botões de favoritar (coração) e compartilhar continuam funcionando individualmente
- A tela do devocional mostra o mesmo versículo

---

## 10. Teste: Funcionalidade de Notificações

### Objetivo
Verificar que as notificações usam o nome do usuário.

### Passos

1. Vá para **Configurações > Gerenciar Alarmes**
2. Adicione um alarme para daqui a 1 minuto
3. Saia do app (não feche completamente)
4. Aguarde a notificação

### Resultado Esperado
- Notificação é exibida no horário configurado
- Título: "Verso Diário 🕊️"
- Corpo inclui o nome do usuário (ex: "Oi João, já orou hoje?")

---

## Checklist Final

| Item | Status |
|------|--------|
| Devocional sincronizado com Verso do Dia | ☐ |
| Devocional muda a cada dia | ☐ |
| Devocional funciona offline | ☐ |
| Ícone lápis no perfil funcionando | ☐ |
| Alterar nome persiste | ☐ |
| Salvamento instantâneo em Anotações | ☐ |
| Tema automático como padrão | ☐ |
| Cores de texto corretas | ☐ |
| Feedback abaixo de Redes Sociais | ☐ |
| Verso do Dia clicável | ☐ |
| Notificações com nome do usuário | ☐ |
| App sem erros de console | ☐ |

---

## Erros Conhecidos

Se encontrar problemas:

1. **Expo não inicia:** Execute `npm install` novamente
2. **Notificações não aparecem:** Verifique permissões no dispositivo
3. **Tema não muda:** Limpe AsyncStorage e reinicie o app
