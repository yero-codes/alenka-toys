// src/utils/scoreUtils.ts

/**
 * Считает монеты за собранные фишки.
 * @param matchesCount — количество собранных фишек
 * @returns количество монет (matchesCount * 10)
 */
export function calculateCoins(matchesCount: number): number {
  return matchesCount * 10;
}