// src/utils/shuffleUtils.ts

/**
 * Перемешивает массив (алгоритм Фишера-Йетса), не мутируя исходный.
 * @param array — исходный массив любого типа
 * @returns новый массив с теми же элементами в случайном порядке
 */
export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}