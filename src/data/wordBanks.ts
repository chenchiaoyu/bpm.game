import { CHRISTMAS_BANK } from './christmasBank';
import { CLASSIC_BANK } from './classicBank';
import { CHRISTMAS_HINTS } from './christmasHints';
import { CLASSIC_HINTS } from './classicHints';

export type LevelKey = 1 | 2 | 3 | 4 | 'random';

export interface QuestionItem {
  id: string;
  initials: string[];
  category: string;
  hint: string;
  hints?: string[];
  answers: string[];
  origin?: 'christmas' | 'classic';
}

export type WordBankByLevel = Record<1 | 2 | 3 | 4, QuestionItem[]>;

export const LEVEL_LABELS: Record<
  LevelKey,
  { short: string; detail: string; points?: number }
> = {
  1: { short: 'Lv.1', detail: '2字·2分', points: 2 },
  2: { short: 'Lv.2', detail: '3字·3分', points: 3 },
  3: { short: 'Lv.3', detail: '4字·4分', points: 4 },
  4: { short: 'Lv.4', detail: '5字·5分', points: 5 },
  random: { short: '🎲 隨機', detail: '全等級混抽' },
};

/**
 * 常用高頻注音聲符與零聲母開頭（供隨機抽牌拉霸過場動畫使用）
 */
export const RANDOM_INITIALS_POOL: readonly string[] = [
  'ㄅ', 'ㄆ', 'ㄇ', 'ㄈ',
  'ㄉ', 'ㄊ', 'ㄋ', 'ㄌ',
  'ㄍ', 'ㄎ', 'ㄏ',
  'ㄐ', 'ㄑ', 'ㄒ',
  'ㄓ', 'ㄔ', 'ㄕ', 'ㄖ',
  'ㄗ', 'ㄘ', 'ㄙ',
  'ㄧ', 'ㄨ', 'ㄩ',
];

function mergePartyBanks(
  christmasBank: WordBankByLevel,
  classicBank: WordBankByLevel
): WordBankByLevel {
  const levels: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];
  const merged = {} as WordBankByLevel;

  for (const lv of levels) {
    const xList = christmasBank[lv];
    const cList = classicBank[lv];
    const combined: QuestionItem[] = [];
    const maxLen = Math.max(xList.length, cList.length);

    // Interleave Christmas and Classic questions evenly for variety in both sequential and shuffle modes
    for (let i = 0; i < maxLen; i++) {
      if (i < xList.length) {
        const item = xList[i];
        combined.push({
          ...item,
          hints: CHRISTMAS_HINTS[item.id] ?? [item.hint],
          origin: 'christmas',
        });
      }
      if (i < cList.length) {
        const item = cList[i];
        combined.push({
          ...item,
          hints: CLASSIC_HINTS[item.id] ?? [item.hint],
          origin: 'classic',
        });
      }
    }
    merged[lv] = combined;
  }

  return merged;
}

export const PARTY_BANK: WordBankByLevel = mergePartyBanks(
  CHRISTMAS_BANK,
  CLASSIC_BANK
);

/**
 * 全等級（Lv.1 ~ Lv.4，2~5 字）共 160 題合併池，供「🎲 隨機」模式混抽並完整支援提示與參考答案
 */
export const ALL_PARTY_QUESTIONS: QuestionItem[] = [
  ...PARTY_BANK[1],
  ...PARTY_BANK[2],
  ...PARTY_BANK[3],
  ...PARTY_BANK[4],
];

export { CHRISTMAS_BANK, CLASSIC_BANK };
