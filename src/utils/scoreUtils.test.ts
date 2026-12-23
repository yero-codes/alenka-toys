// src/utils/scoreUtils.test.js
import { describe, test, expect } from 'vitest';
import { calculateCoins } from './scoreUtils';

describe('calculateCoins', () => {
  test('начисляет 10 монет за одну фишку', () => {
    expect(calculateCoins(1)).toBe(10);
  });

  test('начисляет 30 монет за тройку', () => {
    expect(calculateCoins(3)).toBe(30);
  });

  test('начисляет 40 монет за четверку', () => {
    expect(calculateCoins(4)).toBe(40);
  });
});

 