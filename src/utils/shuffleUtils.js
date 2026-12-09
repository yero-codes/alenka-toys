// src/utils/shuffleUtils.js
export function shuffleArray(array) {
  // Создаем копию, чтобы не мутировать исходный массив (хорошая практика)
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}