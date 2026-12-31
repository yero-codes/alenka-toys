export interface Target {
  type: string;
  count: number;
}

export interface Obstacle {
  type: 'cloud' | 'grass';
  row: number;
  col: number;
}

export interface LevelData {
  moves: number;
  targets: Target[];
  obstacles?: Obstacle[];
}

export const LEVELS: Record<number, LevelData> = {
  // --- БЛОК 1: РАЗМИНКА (1-5 уровни) ---
  1: { moves: 20, targets: [{ type: 'tile-duck', count: 10 }] },
  2: { moves: 20, targets: [{ type: 'tile-pyramid', count: 12 }] },
  3: { moves: 18, targets: [{ type: 'tile-cube-blue', count: 15 }] },
  4: { moves: 18, targets: [{ type: 'tile-bow', count: 18 }] },
  5: { moves: 16, targets: [{ type: 'tile-cube-red', count: 20 }] },

  // --- БЛОК 2: ДВЕ ЦЕЛИ (6-15 уровни) ---
  6: { moves: 20, targets: [
    { type: 'tile-duck', count: 10 },
    { type: 'tile-pyramid', count: 10 }
  ]},
  7: { moves: 20, targets: [
    { type: 'tile-ball-green', count: 12 },
    { type: 'tile-bow', count: 12 }
  ]},
  8: { moves: 18, targets: [
    { type: 'tile-cube-blue', count: 15 },
    { type: 'tile-cube-red', count: 15 }
  ]},
  9: { moves: 18, targets: [
    { type: 'tile-duck', count: 15 },
    { type: 'tile-cube-blue', count: 15 }
  ]},
  10: { moves: 16, targets: [
    { type: 'tile-pyramid', count: 18 },
    { type: 'tile-ball-green', count: 18 }
  ]},
  11: { moves: 16, targets: [
    { type: 'tile-bow', count: 20 },
    { type: 'tile-cube-red', count: 20 }
  ]},
  12: { moves: 15, targets: [
    { type: 'tile-duck', count: 20 },
    { type: 'tile-pyramid', count: 20 }
  ]},
  13: { moves: 15, targets: [
    { type: 'tile-cube-blue', count: 22 },
    { type: 'tile-ball-green', count: 22 }
  ]},
  14: { moves: 14, targets: [
    { type: 'tile-bow', count: 25 },
    { type: 'tile-duck', count: 25 }
  ]},
  15: { moves: 14, targets: [
    { type: 'tile-cube-red', count: 28 },
    { type: 'tile-pyramid', count: 28 }
  ]},

  // --- БЛОК 3: ТРИ ЦЕЛИ (16-25 уровни) ---
  16: { moves: 20, targets: [
    { type: 'tile-duck', count: 12 },
    { type: 'tile-pyramid', count: 12 },
    { type: 'tile-bow', count: 12 }
  ]},
  17: { moves: 20, targets: [
    { type: 'tile-cube-blue', count: 15 },
    { type: 'tile-cube-red', count: 15 },
    { type: 'tile-ball-green', count: 15 }
  ]},
  18: { moves: 18, targets: [
    { type: 'tile-duck', count: 18 },
    { type: 'tile-bow', count: 18 },
    { type: 'tile-cube-blue', count: 18 }
  ]},
  19: { moves: 18, targets: [
    { type: 'tile-pyramid', count: 20 },
    { type: 'tile-ball-green', count: 20 },
    { type: 'tile-cube-red', count: 20 }
  ]},
  20: { moves: 16, targets: [
    { type: 'tile-duck', count: 22 },
    { type: 'tile-cube-blue', count: 22 },
    { type: 'tile-bow', count: 22 }
  ]},
  21: { moves: 16, targets: [
    { type: 'tile-pyramid', count: 25 },
    { type: 'tile-cube-red', count: 25 },
    { type: 'tile-ball-green', count: 25 }
  ]},
  22: { moves: 15, targets: [
    { type: 'tile-duck', count: 28 },
    { type: 'tile-pyramid', count: 28 },
    { type: 'tile-cube-blue', count: 28 }
  ]},
  23: { moves: 15, targets: [
    { type: 'tile-bow', count: 30 },
    { type: 'tile-cube-red', count: 30 },
    { type: 'tile-ball-green', count: 30 }
  ]},
  24: { moves: 14, targets: [
    { type: 'tile-duck', count: 35 },
    { type: 'tile-pyramid', count: 35 },
    { type: 'tile-bow', count: 35 }
  ]},
  25: { moves: 12, targets: [
    { type: 'tile-duck', count: 20 },
    { type: 'tile-pyramid', count: 20 },
    { type: 'tile-ball-orange', count: 20 },
    { type: 'tile-cube-yellow', count: 20 }
  ]},

  // --- БЛОК 4: ХАРДКОР (26-30 уровни) ---
  26: { moves: 12, targets: [
    { type: 'tile-duck', count: 30 },
    { type: 'tile-pyramid', count: 30 },
    { type: 'tile-cube-red', count: 30 }
  ]},
  27: { moves: 12, targets: [
    { type: 'tile-bow', count: 35 },
    { type: 'tile-cube-blue', count: 35 },
    { type: 'tile-ball-green', count: 35 }
  ]},
  28: { moves: 18, targets: [
    { type: 'tile-duck', count: 40 },
    { type: 'tile-pyramid', count: 40 },
    { type: 'tile-bow', count: 40 }
  ]},
  29: { moves: 20, targets: [
    { type: 'tile-cube-blue', count: 41 },
    { type: 'tile-cube-red', count: 38 },
    { type: 'tile-ball-green', count: 42 }
  ]},
  30: { moves: 20, targets: [
    { type: 'tile-duck', count: 29 },
    { type: 'tile-pyramid', count: 50 },
    { type: 'tile-bow', count: 45 }
  ]},

    // --- БЛОК 5: ПРЕПЯТСТВИЯ (31-35 уровни) ---
  31: { moves: 20, targets: [
    { type: 'tile-duck', count: 10 },
    { type: 'tile-pyramid', count: 10 },
    { type: 'gazon', count: 5 }
  ],
  obstacles: [
    { type: 'grass', row: 3, col: 3 } // стартовая травка (источник)
  ]},
  32: { moves: 18, targets: [
    { type: 'tile-cube-blue', count: 15 },
    { type: 'tile-bow', count: 15 },
    { type: 'gazon', count: 5 },
    { type: 'tile-cloud', count: 2 }
  ],
  obstacles: [
    { type: 'grass', row: 0, col: 3 },
    { type: 'grass', row: 7, col: 4 },
    { type: 'cloud', row: 3, col: 3 },
    { type: 'cloud', row: 4, col: 5 }
  ]},
  33: { moves: 18, targets: [
    { type: 'tile-duck', count: 20 },
    { type: 'tile-ball-green', count: 20 }
  ],
  obstacles: [
    { type: 'cloud', row: 2, col: 2 },
    { type: 'cloud', row: 5, col: 5 },
    { type: 'grass', row: 0, col: 0 },
    { type: 'grass', row: 7, col: 7 }
  ]},
  34: { moves: 16, targets: [
    { type: 'tile-pyramid', count: 25 },
    { type: 'tile-cube-red', count: 25 }
  ],
  obstacles: [
    { type: 'cloud', row: 1, col: 6 },
    { type: 'cloud', row: 6, col: 1 },
    { type: 'grass', row: 3, col: 0 },
    { type: 'grass', row: 4, col: 7 }
  ]},
  35: { moves: 14, targets: [
    { type: 'tile-duck', count: 30 },
    { type: 'tile-bow', count: 30 },
    { type: 'tile-cube-blue', count: 30 }
  ],
  obstacles: [
    { type: 'cloud', row: 2, col: 3 },
    { type: 'cloud', row: 5, col: 4 },
    { type: 'grass', row: 0, col: 0 },
    { type: 'grass', row: 0, col: 7 },
    { type: 'grass', row: 7, col: 0 },
    { type: 'grass', row: 7, col: 7 }
  ]}
};

export function getLevelData(levelId: number): LevelData {
  if (!LEVELS[levelId]) {
    console.warn(`Уровень ${levelId} не найден! Загружен последний доступный уровень.`);
    return LEVELS[35] || LEVELS[30] || LEVELS[1];
  }
  return LEVELS[levelId];
}