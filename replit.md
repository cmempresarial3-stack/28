# 🕊️ Verso Diário - Aplicativo Cristão Móvel

## Overview
"Verso Diário" is a React Native + Expo mobile application for Android, designed to provide a comprehensive spiritual experience. Its core message is "You are not alone, live with purpose," offering features like daily verses, a full Bible reader with Text-to-Speech (TTS), a hymnal with audio, note-taking, a spiritual activity calendar, customizable alarms, a Christian product store, and user settings. The project is 100% functional and ready for build, aiming to provide a rich spiritual journey for users.

## User Preferences
- **Coding Style**: Prefer React Native + Expo for mobile development.
- **Language**: All outputs should be in Portuguese.
- **Workflow**: Prefer clear, step-by-step instructions for tasks like APK generation.
- **Error Handling**: Implement robust error boundaries to prevent app crashes and provide a friendly user experience.
- **Local Development**: Detailed instructions for running on Windows are highly valued.
- **Pathing**: **NEVER USE @ PATHS!** Always use relative paths (e.g., `../../contexts/ThemeContext`).
- **Assets**: Ensure all assets are valid and have a size greater than 0 bytes.
- **Build Process**: Provide clear documentation for the build process, including common issues and solutions.
- **Dependencies**: Use pinned versions (exact versions without `^` or `~`) for critical dependencies to ensure consistency across environments, especially Windows.
- **Legacy Peer Deps**: Always use `--legacy-peer-deps` when installing npm packages.
- **Communication**: Prefer concise summaries of changes and issues.

## System Architecture
The application is built with **React Native + Expo SDK 51** and uses **TypeScript**.
- **Navigation**: Expo Router handles file-based routing.
- **State Management**: Achieved using React Hooks and the Context API.
- **Local Storage**: AsyncStorage is used for persisting user data like favorite verses, notes, highlights, and preferences.
- **UI/UX**:
    - **Theme System**: Multi-theme support with 4 color schemes (default purple, dark, pink, yellow), each defining primary, background, text, and accent colors.
    - **Typography**: Clear hierarchy with bold titles (24-28px), semi-bold subtitles (14-18px), regular body text (14-16px), and captions (12px).
    - **Design Patterns**: Utilizes tab navigation (5 tabs), cards for content display, and lists with search/filter.
- **Technical Implementations**:
    - **Performance Optimizations**: FlatList virtualization with memoized components, `initialNumToRender`, `windowSize`, `removeClippedSubviews`, global caching for Bible and Hymns data, `useCallback`, and `useMemo`.
    - **Alarm System**: Real-time alarm service with looping playback, snooze, stop, vibration, and sound preview. Supports morning/night presets and custom alarms with individual sound selection and repetition.
    - **Notification System**: Auto-scheduled motivational, spiritual reminder, and quiz notifications with personalized messages and unique IDs for cancellation.
    - **Devotional System**: Centralized service providing 150 daily devotionals loaded from JSON, selected deterministically based on the day of the year.
    - **Interactive Quiz System**: Screens for personalized quiz questions and results (themed verse, message), with options to share, retake, or return home.
- **Feature Specifications**:
    - **Home**: Daily verse, contextual greetings, sharing, navigation grid (Bible, Hymnal, Notes, Calendar), store card, social links.
    - **Bible**: Complete ACF Bible (66 books) with testament filtering, search, translation selector, verse highlighting (4 colors), font size control, and TTS for chapters.
    - **Hymnal**: Complete Harpa Cristã (640 hymns) with search, favorites, recents, ambient music player, and full lyrics display with verse numbers and chorus formatting.
    - **Notes**: Create, edit, delete notes across "Pessoais", "Versos" (auto-saved), and "Devocionais" categories, with search and filter.
    - **Calendar**: Interactive calendar for spiritual activities (Leitura, Devocional, Oração, Evento), event creation with notifications, and spiritual progress tracking (consecutive days, app days).
    - **Store**: Promotional banner, product categories, and Christian products display.
    - **Settings**: Theme selector, dark/light mode, automatic theme, profile management (photo/name edit), notification settings, and feedback.
- **Security & Privacy**: All user data is stored locally using AsyncStorage; no external server data transmission or tracking. Notifications are strictly local.

## External Dependencies
- **React Native**: Core framework.
- **Expo SDK 51**: Provides a comprehensive set of tools and APIs for React Native development.
    - **Expo Router**: For file-based navigation.
    - **expo-av**: For audio playback.
    - **expo-speech**: For Text-to-Speech functionality.
    - **expo-notifications**: For local notifications and alarms.
    - **expo-splash-screen**: For managing the splash screen.
- **AsyncStorage**: For local data persistence.
- **TypeScript**: For type safety.