export interface Devotional {
  day: number;
  theme: string;
  verse: {
    text: string;
    reference: string;
  };
  reflection: string;
  questions: string[];
  prayer: string;
}

let DEVOTIONALS_CACHE: Devotional[] | null = null;

function getDevotionalsData(): Devotional[] {
  if (!DEVOTIONALS_CACHE) {
    DEVOTIONALS_CACHE = require('./daily-devotionals.json');
  }
  return DEVOTIONALS_CACHE!;
}

function getDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

export async function getTodayDevotional(): Promise<Devotional> {
  const devotionals = getDevotionalsData();
  const today = new Date();
  const todayString = getDateString(today);
  
  const dayOfYear = getDayOfYear(today);
  const index = dayOfYear % devotionals.length;
  const devotional = devotionals[index];
  
  console.debug('[Devotional] Today devotional:', {
    date: todayString,
    dayOfYear,
    index,
    theme: devotional.theme,
    verse: devotional.verse.reference
  });
  
  return devotional;
}

export function getTodayVerseFromDevotional(): { text: string; reference: string } {
  const devotionals = getDevotionalsData();
  const today = new Date();
  const dayOfYear = getDayOfYear(today);
  const index = dayOfYear % devotionals.length;
  return devotionals[index].verse;
}

export async function getTodayVerseAndDevotionalSync(): Promise<{
  verse: { text: string; reference: string };
  devotional: Devotional;
}> {
  const devotional = await getTodayDevotional();
  return {
    verse: devotional.verse,
    devotional
  };
}
