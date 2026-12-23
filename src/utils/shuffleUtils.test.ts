// src/utils/shuffleUtils.test.js
import { describe, test, expect } from 'vitest';
import { shuffleArray } from './shuffleUtils';

describe('shuffleArray', () => {
  test('возвращает массив той же длины', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffleArray(input);
    expect(result.length).toBe(input.length);
  });

  test('содержит те же элементы, что и исходный массив', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffleArray(input);
    // Сортируем оба массива и сравниваем
    expect(result.sort()).toEqual(input.sort());
  });

  test('не мутирует исходный массив', () => {
    const input = [1, 2, 3];
    const original = [...input];
    shuffleArray(input);
    expect(input).toEqual(original); // Исходный массив не изменился
  });
});