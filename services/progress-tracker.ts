import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  FIRST_OPEN_DATE: 'app_first_open_date',
  LAST_OPEN_DATE: 'app_last_open_date',
  CONSECUTIVE_DAYS: 'app_consecutive_days',
  DAILY_OPENS: 'app_daily_opens',
};

interface DailyOpenRecord {
  date: string;
  timestamp: number;
}

class ProgressTrackerService {
  private firstOpenDate: Date | null = null;
  private lastOpenDate: Date | null = null;
  private consecutiveDays: number = 0;
  private isInitialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      await this.loadStoredData();
      await this.recordDailyOpen();
      this.isInitialized = true;
    } catch (error) {
      console.error('Error initializing progress tracker:', error);
    }
  }

  private async loadStoredData(): Promise<void> {
    try {
      const firstOpenStr = await AsyncStorage.getItem(STORAGE_KEYS.FIRST_OPEN_DATE);
      const lastOpenStr = await AsyncStorage.getItem(STORAGE_KEYS.LAST_OPEN_DATE);
      const consecutiveStr = await AsyncStorage.getItem(STORAGE_KEYS.CONSECUTIVE_DAYS);

      if (firstOpenStr) {
        this.firstOpenDate = new Date(firstOpenStr);
      }

      if (lastOpenStr) {
        this.lastOpenDate = new Date(lastOpenStr);
      }

      if (consecutiveStr) {
        this.consecutiveDays = parseInt(consecutiveStr, 10);
      }
    } catch (error) {
      console.error('Error loading stored data:', error);
    }
  }

  private async recordDailyOpen(): Promise<void> {
    const now = new Date();
    const todayStr = this.getDateString(now);

    if (!this.firstOpenDate) {
      this.firstOpenDate = now;
      await AsyncStorage.setItem(STORAGE_KEYS.FIRST_OPEN_DATE, now.toISOString());
    }

    const lastOpenStr = this.lastOpenDate ? this.getDateString(this.lastOpenDate) : null;

    if (lastOpenStr !== todayStr) {
      if (lastOpenStr) {
        const lastOpenDate = new Date(lastOpenStr);
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = this.getDateString(yesterday);

        if (lastOpenStr === yesterdayStr) {
          this.consecutiveDays += 1;
        } else {
          this.consecutiveDays = 1;
        }
      } else {
        this.consecutiveDays = 1;
      }

      this.lastOpenDate = now;
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_OPEN_DATE, now.toISOString());
      await AsyncStorage.setItem(STORAGE_KEYS.CONSECUTIVE_DAYS, this.consecutiveDays.toString());

      await this.saveDailyOpen(todayStr);
    }
  }

  private async saveDailyOpen(dateStr: string): Promise<void> {
    try {
      const storedOpens = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_OPENS);
      let dailyOpens: DailyOpenRecord[] = storedOpens ? JSON.parse(storedOpens) : [];

      const existingIndex = dailyOpens.findIndex(record => record.date === dateStr);
      if (existingIndex === -1) {
        dailyOpens.push({
          date: dateStr,
          timestamp: Date.now(),
        });
      }

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      dailyOpens = dailyOpens.filter(record => new Date(record.date) >= thirtyDaysAgo);

      await AsyncStorage.setItem(STORAGE_KEYS.DAILY_OPENS, JSON.stringify(dailyOpens));
    } catch (error) {
      console.error('Error saving daily open:', error);
    }
  }

  private getDateString(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  async getDaysSinceInstall(): Promise<number> {
    await this.ensureInitialized();

    if (!this.firstOpenDate) {
      return 0;
    }

    const now = new Date();
    const diffTime = Math.abs(now.getTime() - this.firstOpenDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  async getConsecutiveDays(): Promise<number> {
    await this.ensureInitialized();

    const now = new Date();
    const todayStr = this.getDateString(now);
    const lastOpenStr = this.lastOpenDate ? this.getDateString(this.lastOpenDate) : null;

    if (!lastOpenStr) {
      return 0;
    }

    if (lastOpenStr === todayStr) {
      return this.consecutiveDays;
    }

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = this.getDateString(yesterday);

    if (lastOpenStr === yesterdayStr) {
      return this.consecutiveDays;
    }

    this.consecutiveDays = 0;
    await AsyncStorage.setItem(STORAGE_KEYS.CONSECUTIVE_DAYS, '0');
    return 0;
  }

  async getFirstOpenDate(): Promise<Date | null> {
    await this.ensureInitialized();
    return this.firstOpenDate;
  }

  async getProgressStats(): Promise<{ daysSinceInstall: number; consecutiveDays: number; firstOpenDate: string | null }> {
    await this.ensureInitialized();

    const daysSinceInstall = await this.getDaysSinceInstall();
    const consecutiveDays = await this.getConsecutiveDays();
    const firstOpenDate = this.firstOpenDate ? this.firstOpenDate.toLocaleDateString('pt-BR') : null;

    return {
      daysSinceInstall,
      consecutiveDays,
      firstOpenDate,
    };
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }

  async resetProgress(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.FIRST_OPEN_DATE);
      await AsyncStorage.removeItem(STORAGE_KEYS.LAST_OPEN_DATE);
      await AsyncStorage.removeItem(STORAGE_KEYS.CONSECUTIVE_DAYS);
      await AsyncStorage.removeItem(STORAGE_KEYS.DAILY_OPENS);
      
      this.firstOpenDate = null;
      this.lastOpenDate = null;
      this.consecutiveDays = 0;
      this.isInitialized = false;
    } catch (error) {
      console.error('Error resetting progress:', error);
    }
  }
}

export const progressTracker = new ProgressTrackerService();
export default progressTracker;
