import { CHRISTMAS_BANK } from './christmasBank';
import { CLASSIC_BANK } from './classicBank';
import { CHRISTMAS_HINTS } from './christmasHints';
import { CLASSIC_HINTS } from './classicHints';

export type LevelKey = 1 | 2 | 3 | 4 | 5 | 'random';

export interface QuestionItem {
  id: string;
  initials: string[];
  category: string;
  hint: string;
  hints?: string[];
  answers: string[];
  origin?: 'christmas' | 'classic';
}

export type WordBankByLevel = Record<1 | 2 | 3 | 4 | 5, QuestionItem[]>;

export const LEVEL_LABELS: Record<
  LevelKey,
  { short: string; detail: string; points?: number }
> = {
  1: { short: 'Lv.1', detail: '2字·2分', points: 2 },
  2: { short: 'Lv.2', detail: '3字·3分', points: 3 },
  3: { short: 'Lv.3', detail: '4字·4分', points: 4 },
  4: { short: 'Lv.4', detail: '5字·5分', points: 5 },
  5: { short: 'Lv.5', detail: '6字·6分', points: 6 },
  random: { short: '🎲 純隨機', detail: '2~6字自由抽牌' },
};

/**
 * 常用高頻注音聲符與零聲母開頭（供純隨機抽牌模式使用，避免冷僻難聯想的組合）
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
  const levels: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];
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

export { CHRISTMAS_BANK, CLASSIC_BANK };
