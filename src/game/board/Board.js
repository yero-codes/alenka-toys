import Phaser from 'phaser';

export default class Board {
  constructor(scene, x, y, tileSize, boardSize, tileTypes) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.tileSize = tileSize;
    this.boardSize = boardSize;
    this.tileTypes = tileTypes;
    this.tiles = [];
    this.hud = null;
  }

  setHUD(hud) {
    this.hud = hud;
    this.obstacles = []; // Массив для хранения препятствий { row, col, type, sprite }
    this.gazonTiles = []; // массив { row, col, sprite }
  }

  create() {
    for (let row = 0; row < this.boardSize; row++) {
      this.tiles[row] = [];
      for (let col = 0; col < this.boardSize; col++) {
        const tileX = this.x + col * this.tileSize + this.tileSize / 2;
        const tileY = this.y + row * this.tileSize + this.tileSize / 2;
        const type = this.getSafeTileType(col, row);

        const tile = this.scene.add.image(tileX, tileY, type)
        .setDisplaySize(this.tileSize - 10, this.tileSize - 10)
        .setDepth(2); //  фишки над газоном
        tile.setInteractive({ useHandCursor: true });
        tile.gridX = col;
        tile.gridY = row;

        tile.on('pointerdown', (pointer) => {
          this.scene.startX = pointer.x;
          this.scene.startY = pointer.y;
          this.scene.dragTile = tile;
        });

        this.tiles[row][col] = tile;
      }
    }
  }

  swapTiles(tile1, tile2) {
    // Проверяем, не являются ли обе фишки бонусами
    const isBonus1 = tile1.getData('bonusType');
    const isBonus2 = tile2.getData('bonusType');

    if (isBonus1 && isBonus2) {
      // Если оба бонусы — активируем комбинацию и НЕ меняем их местами
      this.activateBonusCombo(tile1, tile2);
      return;
    }

    const tempX = tile1.gridX;
    const tempY = tile1.gridY;
    tile1.gridX = tile2.gridX;
    tile1.gridY = tile2.gridY;
    tile2.gridX = tempX;
    tile2.gridY = tempY;

    this.tiles[tile1.gridY][tile1.gridX] = tile1;
    this.tiles[tile2.gridY][tile2.gridX] = tile2;

    this.scene.tweens.add({
      targets: tile1,
      x: this.x + tile1.gridX * this.tileSize + this.tileSize / 2,
      y: this.y + tile1.gridY * this.tileSize + this.tileSize / 2,
      duration: 200,
    });

    this.scene.tweens.add({
      targets: tile2,
      x: this.x + tile2.gridX * this.tileSize + this.tileSize / 2,
      y: this.y + tile2.gridY * this.tileSize + this.tileSize / 2,
      duration: 200,
    });

    this.scene.time.delayedCall(200, () => {
      const hasMatches = this.checkMatches();

      if (!hasMatches) {
        // Откат
        this.tiles[tile1.gridY][tile1.gridX] = tile2;
        this.tiles[tile2.gridY][tile2.gridX] = tile1;

        const tempX2 = tile1.gridX;
        const tempY2 = tile1.gridY;
        tile1.gridX = tile2.gridX;
        tile1.gridY = tile2.gridY;
        tile2.gridX = tempX2;
        tile2.gridY = tempY2;

        this.scene.tweens.add({
          targets: tile1,
          x: this.x + tile1.gridX * this.tileSize + this.tileSize / 2,
          y: this.y + tile1.gridY * this.tileSize + this.tileSize / 2,
          duration: 200,
        });

        this.scene.tweens.add({
          targets: tile2,
          x: this.x + tile2.gridX * this.tileSize + this.tileSize / 2,
          y: this.y + tile2.gridY * this.tileSize + this.tileSize / 2,
          duration: 200,
        });
      } else {
        if (this.hud) {
          this.hud.updateMoves(this.hud.moves - 1);
        }
      }
    });
  }

  checkMatches() {
    if (this.scene.isGameOver) return false;

    const matches = new Set();

    // Горизонтальные (код не меняем)
    for (let row = 0; row < this.boardSize; row++) {
      let count = 1;
      for (let col = 1; col < this.boardSize; col++) {
        const prevTile = this.tiles[row][col - 1];
        const currTile = this.tiles[row][col];

        const prevIsObs = prevTile && prevTile.getData('isObstacle');
        const currIsObs = currTile && currTile.getData('isObstacle');

        if (prevTile && currTile && !prevIsObs && !currIsObs && prevTile.texture.key === currTile.texture.key) {
          count++;
        } else {
          if (count >= 3) {
            const startCol = col - count;
            if (count === 4) {
              const bonusTile = this.tiles[row][startCol + 1];
              this.createBonus(bonusTile, 'scissors');
            } else if (count >= 5) {
              const bonusTile = this.tiles[row][startCol + 2];
              this.createBonus(bonusTile, 'palette');
            }
            for (let i = startCol; i < col; i++) {
              const t = this.tiles[row][i];
              if (t && !t.getData('isObstacle')) matches.add(t);
            }
          }
          count = 1;
        }
      }
      if (count >= 3) {
        const startCol = this.boardSize - count;
        if (count === 4) {
          const bonusTile = this.tiles[row][startCol + 1];
          this.createBonus(bonusTile, 'scissors');
        } else if (count >= 5) {
          const bonusTile = this.tiles[row][startCol + 2];
          this.createBonus(bonusTile, 'palette');
        }
        for (let i = startCol; i < this.boardSize; i++) {
          const t = this.tiles[row][i];
          if (t && !t.getData('isObstacle')) matches.add(t);
        }
      }
    }

    // Вертикальные (код не меняем)
    for (let col = 0; col < this.boardSize; col++) {
      let count = 1;
      for (let row = 1; row < this.boardSize; row++) {
        const prevTile = this.tiles[row - 1][col];
        const currTile = this.tiles[row][col];

        const prevIsObs = prevTile && prevTile.getData('isObstacle');
        const currIsObs = currTile && currTile.getData('isObstacle');

        if (prevTile && currTile && !prevIsObs && !currIsObs && prevTile.texture.key === currTile.texture.key) {
          count++;
        } else {
          if (count >= 3) {
            const startRow = row - count;
            if (count === 4) {
              const bonusTile = this.tiles[startRow + 1][col];
              this.createBonus(bonusTile, 'umbrella');
            } else if (count >= 5) {
              const bonusTile = this.tiles[startRow + 2][col];
              this.createBonus(bonusTile, 'palette');
            }
            for (let i = startRow; i < row; i++) {
              const t = this.tiles[i][col];
              if (t && !t.getData('isObstacle')) matches.add(t);
            }
          }
          count = 1;
        }
      }
      if (count >= 3) {
        const startRow = this.boardSize - count;
        if (count === 4) {
          const bonusTile = this.tiles[startRow + 1][col];
          this.createBonus(bonusTile, 'umbrella');
        } else if (count >= 5) {
          const bonusTile = this.tiles[startRow + 2][col];
          this.createBonus(bonusTile, 'palette');
        }
        for (let i = startRow; i < this.boardSize; i++) {
          const t = this.tiles[i][col];
          if (t && !t.getData('isObstacle')) matches.add(t);
        }
      }
    }

    // Удаление
    if (matches.size > 0) {
      if (this.hud) {
        this.hud.updateScore(this.hud.score + matches.size * 10);

        let currentCoins = parseInt(localStorage.getItem('coins')) || 0;
        const earnedCoins = matches.size * 10;
        currentCoins += earnedCoins;
        localStorage.setItem('coins', currentCoins);
        this.hud.updateCoins(currentCoins);

        // Сообщаем HUD о каждой собранной фишке
        matches.forEach(tile => {
          if (!tile.getData('bonusType')) {
            this.hud.collectTile(tile.texture.key);
          }
        });
      }

               //  УДАЛЕНИЕ ГАЗОНА + запоминаем координаты
      const removedGazonCoords = new Set();
      const gazonToRemove = [];
      matches.forEach(tile => {
        const g = this.gazonTiles.find(g => g.row === tile.gridY && g.col === tile.gridX);
        if (g) {
          gazonToRemove.push(g);
          removedGazonCoords.add(`${tile.gridY},${tile.gridX}`);
        }
      });

      gazonToRemove.forEach(g => {
        g.sprite.destroy();
        this.gazonTiles = this.gazonTiles.filter(x => x !== g);
        if (this.hud) this.hud.collectTile('gazon');
      });

      // 👇 2. РОСТ ГАЗОНА (только там, где газон НЕ был удалён в этом ходе)
      const startGrass = this.obstacles.filter(o => o.type === 'grass');
      if (startGrass.length > 0) {
        matches.forEach(tile => {
          if (tile.getData('isObstacle')) return;
          // Не создаём газон на координатах, где он только что был удалён
          if (removedGazonCoords.has(`${tile.gridY},${tile.gridX}`)) return;
          const nearGrass = startGrass.some(g =>
            Math.abs(g.row - tile.gridY) <= 1 && Math.abs(g.col - tile.gridX) <= 1
          );
          if (nearGrass) {
            this.createGazon(tile.gridY, tile.gridX);
          }
        });
      }

      matches.forEach(tile => {
        if (tile.getData('bonusType')) return;
        // ДОБАВЛЯЕМ POP-ЭФФЕКТ
        this.scene.tweens.add({
          targets: tile,
          scaleX: 1.5, // Увеличиваем
          scaleY: 1.5,
          alpha: 0,    // Делаем прозрачным
          duration: 200, // За 0.2 секунды
          onComplete: () => {
            tile.destroy();
            this.tiles[tile.gridY][tile.gridX] = null;
          }
        });
      });

      this.scene.time.delayedCall(250, () => {
        this.dropTiles();
        this.refillBoard();
        this.scene.time.delayedCall(300, () => this.checkMatches());
      });

      return true;
    }

    //ДОБАВЛЯЕМ ПРОВЕРКУ ЕСТЬ ЛИ ВОЗМОЖНОСТЬ СДЕЛАТЬ ХОД
    if (!this.hasPossibleMoves()) {
      this.shuffleBoard();
    }

    return false;
  }

  dropTiles() {
    for (let col = 0; col < this.boardSize; col++) {
      for (let row = this.boardSize - 1; row >= 0; row--) {
        if (this.tiles[row][col] === null) {
          for (let r = row - 1; r >= 0; r--) {
                        if (this.tiles[r][col] !== null) {
              const tileToMove = this.tiles[r][col];
              // Если это препятствие — прерываем поиск (оно блокирует падение)
              if (tileToMove.getData('isObstacle')) break;
              
              this.tiles[row][col] = tileToMove;
              this.tiles[r][col] = null;
              tileToMove.gridY = row;
              this.scene.tweens.add({
                targets: tileToMove,
                y: this.y + row * this.tileSize + this.tileSize / 2,
                duration: 200,
              });
              break;
            }
          }
        }
      }
    }
  }

  refillBoard() {
    for (let col = 0; col < this.boardSize; col++) {
      for (let row = 0; row < this.boardSize; row++) {
        if (this.tiles[row][col] === null) {

          // Проверяем, нет ли здесь препятствия
          const hasObstacle = this.obstacles.some(o => o.row === row && o.col === col);
          if (hasObstacle) continue;

          const tileX = this.x + col * this.tileSize + this.tileSize / 2;
          const tileY = this.y + row * this.tileSize + this.tileSize / 2;
          const type = this.getSafeTileType(col, row);

          const tile = this.scene.add.image(tileX, tileY, type)
          .setDisplaySize(this.tileSize - 10, this.tileSize - 10)
          .setDepth(2); // фишки над газоном
          tile.setInteractive({ useHandCursor: true });
          tile.gridX = col;
          tile.gridY = row;

          tile.on('pointerdown', (pointer) => {
            this.scene.startX = pointer.x;
            this.scene.startY = pointer.y;
            this.scene.dragTile = tile;
          });

          this.tiles[row][col] = tile;
        }
      }
    }
  }

  // Новый метод: выбирает фишку, которая не создает линию из 3-х при старте
  getSafeTileType(col, row) {
    let availableTypes = [...this.tileTypes];

    // Проверяем 2 фишки слева
    if (col >= 2) {
      const left1 = this.tiles[row][col - 1];
      const left2 = this.tiles[row][col - 2];
      if (left1 && left2 && left1.texture.key === left2.texture.key) {
        // Убираем этот тип из доступных, чтобы не было тройки по горизонтали
        availableTypes = availableTypes.filter(t => t !== left1.texture.key);
      }
    }

    // Проверяем 2 фишки сверху
    if (row >= 2) {
      const top1 = this.tiles[row - 1][col];
      const top2 = this.tiles[row - 2][col];
      if (top1 && top2 && top1.texture.key === top2.texture.key) {
        // Убираем этот тип из доступных, чтобы не было тройки по вертикали
        availableTypes = availableTypes.filter(t => t !== top1.texture.key);
      }
    }

    // Если вдруг все типы отфильтровались (маловероятно, но бывает), берем любую
    if (availableTypes.length === 0) {
      availableTypes = this.tileTypes;
    }

    return availableTypes[Math.floor(Math.random() * availableTypes.length)];
  }

  // СОЗДАНИЕ БОНУСОВ
  createBonus(tile, type) {
    const x = tile.x;
    const y = tile.y;
    const gridX = tile.gridX;
    const gridY = tile.gridY;

    tile.destroy();

    const bonusImg = this.scene.add.image(x, y, `bonus-${type}`)
      .setDisplaySize(this.tileSize - 10, this.tileSize - 10)
      .setDepth(10); //ДОБАВЛЯЕМ ГЛУБИНУ (чтобы был поверх)

    bonusImg.setInteractive({ useHandCursor: true });
    bonusImg.gridX = gridX;
    bonusImg.gridY = gridY;
    bonusImg.setData('bonusType', type);

    this.tiles[gridY][gridX] = bonusImg;

    bonusImg.on('pointerdown', (pointer) => {
      this.scene.startX = pointer.x;
      this.scene.startY = pointer.y;
      this.scene.dragTile = bonusImg;
    });
  }

  // АКТИВАЦИЯ КОМБО БОНУС
  activateBonusCombo(tile1, tile2) {
    const type1 = tile1.getData('bonusType');
    const type2 = tile2.getData('bonusType');

    // Удаляем обе фишки
    tile1.destroy();
    tile2.destroy();
    this.tiles[tile1.gridY][tile1.gridX] = null;
    this.tiles[tile2.gridY][tile2.gridX] = null;
    if (this.hud) {
      this.hud.updateMoves(this.hud.moves - 1);
    }

    // Воспроизводим звук
    if (this.scene.audioManager) {
      this.scene.audioManager.playSound('explosion');
    }

    // Определяем комбинацию
    if (type1 === 'palette' && type2 === 'palette') {
      // Палитра + Палитра = Уничтожаем ВСЁ поле

      //  СОБИРАЕМ ВСЕ ФИШКИ ПЕРЕД ОЧИСТКОЙ
      let allTiles = [];
      for (let r = 0; r < this.boardSize; r++) {
        for (let c = 0; c < this.boardSize; c++) {
          const tile = this.tiles[r][c];
          if (tile && !tile.getData('bonusType')) {
            allTiles.push(tile);
          }
        }
      }

      // Отправляем их в HUD (как при обычном сборе)
      if (this.hud && allTiles.length > 0) {
        this.hud.updateScore(this.hud.score + allTiles.length * 10);

        let currentCoins = parseInt(localStorage.getItem('coins')) || 0;
        currentCoins += allTiles.length * 10;
        localStorage.setItem('coins', currentCoins);
        this.hud.updateCoins(currentCoins);

        allTiles.forEach(tile => {
          this.hud.collectTile(tile.texture.key);
        });
      }
      // КОНЕЦ СБОРА

      // ДОБАВЛЯЕМ ВСПЫШКУ
      const flash = this.scene.add.rectangle(
        this.x + this.boardSize * this.tileSize / 2,
        this.y + this.boardSize * this.tileSize / 2,
        this.boardSize * this.tileSize + 50, // Чуть больше поля
        this.boardSize * this.tileSize + 50,
        0xFFFFFF, // Белый цвет
        1.0 // Полная непрозрачность
      ).setDepth(100);

      // Анимация: сначала вспышка появляется, потом плавно исчезает
      this.scene.tweens.add({
        targets: flash,
        alpha: 0,       // Уходим в прозрачность
        scaleX: 1.2,    // Немного увеличиваем
        scaleY: 1.2,
        duration: 600,  // Чуть дольше (0.6 сек)
        ease: 'Power2',
        onComplete: () => flash.destroy()
      });

      // Добавляем звук (если у вас есть explosion.mp3, используйте его)
      if (this.scene.audioManager) {
        this.scene.audioManager.playSound('palette', 1.0); // Или 'explosion'
      }
      // КОНЕЦ ВСПЫШКИ

      this.clearAllBoard();
    }

    else if (
      (type1 === 'palette' && type2 === 'scissors') ||
      (type1 === 'scissors' && type2 === 'palette')
    ) {
      // Палитра + Ножницы = Очищаем 3 строки (или крест)
      // Для простоты сделаем крест на месте палитры
      const targetX = type1 === 'palette' ? tile1.gridX : tile2.gridX;
      const targetY = type1 === 'palette' ? tile1.gridY : tile2.gridY;
      this.clearCross(targetX, targetY); // Очищает строку и столбец
    }

    else if (
      (type1 === 'palette' && type2 === 'umbrella') ||
      (type1 === 'umbrella' && type2 === 'palette')
    ) {
      // Палитра + Зонтик = Очищаем 3 столбца (или крест)
      // Для простоты сделаем крест
      const targetX = type1 === 'palette' ? tile1.gridX : tile2.gridX;
      const targetY = type1 === 'palette' ? tile1.gridY : tile2.gridY;
      this.clearCross(targetX, targetY);
    }

    else if (
      (type1 === 'scissors' && type2 === 'umbrella') ||
      (type1 === 'umbrella' && type2 === 'scissors')
    ) {
      // Ножницы + Зонтик = Крест по диагонали и вертикали (на самом деле просто крест)
      this.clearCross(tile1.gridX, tile1.gridY);
    } else if (
      (type1 === 'scissors' && type2 === 'scissors') ||
      (type1 === 'umbrella' && type2 === 'umbrella')
    ) {


      // Ножницы + Ножницы ИЛИ Зонтик + Зонтик = Создаем Палитру
      // Создаем палитру на месте первой фишки
      this.createBonusAt(tile1.gridX, tile1.gridY, 'palette');
    }

    // Запускаем каскад (падение фишек и проверку на новые совпадения)
    this.scene.time.delayedCall(300, () => {
      this.dropTiles();
      this.refillBoard();
      this.scene.time.delayedCall(300, () => this.checkMatches());
    });
  }

  // АКТИВАЦИЯ БОНУСА
  activateBonus(bonusTile) {
    const type = bonusTile.getData('bonusType');
    const gridX = bonusTile.gridX;
    const gridY = bonusTile.gridY;
    if (this.hud) {
      this.hud.updateMoves(this.hud.moves - 1);
    }

    // ЗВУКИ ДЛЯ БОНУСОВ
    if (type === 'scissors') {
      this.scene.audioManager.playSound('scissors');
    } else if (type === 'umbrella') {
      this.scene.audioManager.playSound('umbrella');
    } else if (type === 'palette') {
      this.scene.audioManager.playSound('palette'); // или 'explosion'
    }

    // ДОБАВЛЯЕМ ВИЗУАЛЬНЫЙ ЭФФЕКТ (ЛУЧИ)
    if (type === 'scissors') {
      // Горизонтальная линия
      const line = this.scene.add.rectangle(
        this.x + this.boardSize * this.tileSize / 2, // центр по X
        this.y + gridY * this.tileSize + this.tileSize / 2, // Y строки
        this.boardSize * this.tileSize, // ширина
        10, // толщина
        0xFFFF00, // желтый
        0.8
      ).setDepth(100);

      this.scene.tweens.add({
        targets: line,
        alpha: 0,
        duration: 300,
        onComplete: () => line.destroy()
      });
    } else if (type === 'umbrella') {
      // Вертикальная линия
      const line = this.scene.add.rectangle(
        this.x + gridX * this.tileSize + this.tileSize / 2, // X столбца
        this.y + this.boardSize * this.tileSize / 2, // центр по Y
        10, // толщина
        this.boardSize * this.tileSize, // высота
        0x00FFF, // голубой
        0.8
      ).setDepth(100);

      this.scene.tweens.add({
        targets: line,
        alpha: 0,
        duration: 300,
        onComplete: () => line.destroy()
      });
    }
    //  КОНЕЦ ВИЗУАЛЬНОГО ЭФФЕКТА

    bonusTile.destroy();
    this.tiles[gridY][gridX] = null;

    //  СОБИРАЕМ ВСЕ УНИЧТОЖЕННЫЕ ФИШКИ В МАССИВ
    let destroyedTiles = [];

    if (type === 'scissors') {
      for (let col = 0; col < this.boardSize; col++) {
        const tile = this.tiles[gridY][col];
        if (tile) {
          destroyedTiles.push(tile);
          tile.destroy();
          this.tiles[gridY][col] = null;
        }
      }
    } else if (type === 'umbrella') {
      for (let row = 0; row < this.boardSize; row++) {
        const tile = this.tiles[row][gridX];
        if (tile) {
          destroyedTiles.push(tile);
          tile.destroy();
          this.tiles[row][gridX] = null;
        }
      }
    } else if (type === 'palette') {
      for (let r = gridY - 1; r <= gridY + 1; r++) {
        for (let c = gridX - 1; c <= gridX + 1; c++) {
          if (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize) {
            const tile = this.tiles[r][c];
            if (tile) {
              destroyedTiles.push(tile);
              tile.destroy();
              this.tiles[r][c] = null;
            }
          }
        }
      }
    }

    // ОТПРАВЛЯЕМ ВСЕ УНИЧТОЖЕННЫЕ ФИШКИ В HUD
    if (this.hud && destroyedTiles.length > 0) {
      this.hud.updateScore(this.hud.score + destroyedTiles.length * 10);
      destroyedTiles.forEach(tile => {
        if (!tile.getData('bonusType')) { // Игнорируем сами бонусы
          this.hud.collectTile(tile.texture.key);
        }
      });
    }
    
        // УДАЛЕНИЕ ТУЧКИ БОНУСОМ
    this.obstacles = this.obstacles.filter(obs => {
      if (obs.type !== 'tile-cloud') return true;
      let hit = false;
      if (type === 'scissors' && obs.row === gridY) hit = true;
      if (type === 'umbrella' && obs.col === gridX) hit = true;
      if (type === 'palette' && Math.abs(obs.row - gridY) <= 1 && Math.abs(obs.col - gridX) <= 1) hit = true;
      if (hit) {
        obs.sprite.destroy();
        this.tiles[obs.row][obs.col] = null;
        if (this.hud) this.hud.collectTile('tile-cloud'); //засчитывается в цели
        return false;
      }
      return true;
    });
    // КОНЕЦ УДАЛЕНИЯ ТУЧКИ

    this.scene.time.delayedCall(250, () => {
      this.dropTiles();
      this.refillBoard();
      this.scene.time.delayedCall(300, () => this.checkMatches());
    });
  }

  // Проверка, есть ли на доске хотя бы один возможный ход
  hasPossibleMoves() {
    // Перебираем все фишки, меняем их местами с соседями и проверяем, не создается ли тройка
    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize; col++) {
        // Проверяем свап вправо
        if (col < this.boardSize - 1) {
          if (this.isSwapValid(row, col, row, col + 1)) return true;
        }
        // Проверяем свап вниз
        if (row < this.boardSize - 1) {
          if (this.isSwapValid(row, col, row + 1, col)) return true;
        }
      }
    }
    return false;
  }

  // Вспомогательный метод: проверяет, создает ли свап двух фишек тройку
  isSwapValid(row1, col1, row2, col2) {
    const tile1 = this.tiles[row1][col1];
    const tile2 = this.tiles[row2][col2];
    if (!tile1 || !tile2) return false;
    // Препятствия не участвуют в свапах
    if (tile1.getData('isObstacle') || tile2.getData('isObstacle')) return false;

    // Временно меняем местами (только в массиве)
    this.tiles[row1][col1] = tile2;
    this.tiles[row2][col2] = tile1;

    // Проверяем, есть ли теперь совпадения (вызываем логику поиска, но без удаления)
    const hasMatch = this.checkMatchesTemporary();

    // Возвращаем всё как было
    this.tiles[row1][col1] = tile1;
    this.tiles[row2][col2] = tile2;

    return hasMatch;
  }

  // Временная проверка на совпадения (упрощенная копия checkMatches, только для проверки)
  checkMatchesTemporary() {
    // Горизонтальные
    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize - 2; col++) {
        const t1 = this.tiles[row][col];
        const t2 = this.tiles[row][col + 1];
        const t3 = this.tiles[row][col + 2];
        if (t1 && t2 && t3 && t1.texture.key === t2.texture.key && t2.texture.key === t3.texture.key) {
          return true;
        }
      }
    }
    // Вертикальные
    for (let col = 0; col < this.boardSize; col++) {
      for (let row = 0; row < this.boardSize - 2; row++) {
        const t1 = this.tiles[row][col];
        const t2 = this.tiles[row + 1][col];
        const t3 = this.tiles[row + 2][col];
        if (t1 && t2 && t3 && t1.texture.key === t2.texture.key && t2.texture.key === t3.texture.key) {
          return true;
        }
      }
    }
    return false;
  }

  // ПЕРЕМЕШИВАНИЕ ПОЛЯ
  shuffleBoard() {
    console.log("Перемешиваем поле!");

    // ДОБАВЛЯЕМ ПАУЗУ ПЕРЕД ПЕРЕМЕШИВАНИЕМ
    // Сначала показываем сообщение (опционально)
    this.scene.add.text(215, 466, 'НЕТ ХОДОВ! ПЕРЕМЕШИВАЕМ...', {
      fontSize: '24px', color: '#ffffff', backgroundColor: '#000000', padding: { x: 10, y: 5 }
    }).setOrigin(0.5).setDepth(200);

    this.scene.time.delayedCall(500, () => { // Ждем 0.5 сек


      // 1. Собираем все текущие типы фишек в массив
      let allTypes = [];
      for (let row = 0; row < this.boardSize; row++) {
        for (let col = 0; col < this.boardSize; col++) {
                  const tile = this.tiles[row][col];
        if (tile && !tile.getData('isObstacle')) {
          allTypes.push(tile.texture.key);
        }
        }
      }

      // 2. Перемешиваем массив (алгоритм Фишера-Йетса)
      for (let i = allTypes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allTypes[i], allTypes[j]] = [allTypes[j], allTypes[i]];
      }

      // 3. Присваиваем фишкам новые типы и ДОБАВЛЯЕМ АНИМАЦИЮ
      let index = 0;
      for (let row = 0; row < this.boardSize; row++) {
        for (let col = 0; col < this.boardSize; col++) {
                  const tile = this.tiles[row][col];
        if (tile && !tile.getData('isObstacle')) {
          tile.setTexture(allTypes[index]);

            // АНИМАЦИЯ: легкое покачивание и вспышка
            this.scene.tweens.add({
              targets: tile,
              scaleX: 0.5,
              scaleY: 0.5,
              duration: 300,
              yoyo: true, // Возвращаем обратно
              ease: 'Sine.easeInOut'
            });

            // Вспышка (белый круг, который быстро исчезает)
            const flash = this.scene.add.circle(tile.x, tile.y, this.tileSize / 2, 0xFFFFFF, 0.5)
              .setDepth(5);
            this.scene.tweens.add({
              targets: flash,
              alpha: 0,
              scale: 2.0,
              duration: 500,
              onComplete: () => flash.destroy()
            });

            index++;
          }
        }
      }

      // 4. После перемешивания нужно проверить, не собрались ли случайные тройки
      this.scene.time.delayedCall(300, () => {
        this.checkMatches();
      });
    });
  }

  // Очищает всё поле
  clearAllBoard() {
    // Удаляем все тучки при очистке поля
    this.obstacles = this.obstacles.filter(obs => {
      if (obs.type === 'tile-cloud') {
        obs.sprite.destroy();
        this.tiles[obs.row][obs.col] = null;
        if (this.hud) this.hud.collectTile('tile-cloud'); // 👈 засчитываем в цель
        return false;
      }
      return true;
    });

    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize; col++) {
        const tile = this.tiles[row][col];
        if (tile) {
          tile.destroy();
          this.tiles[row][col] = null;
        }
      }
    }
  }

  // Очищает крест (строку и столбец) начиная от указанных координат
  clearCross(startX, startY) {
    // Очищаем строку
    for (let col = 0; col < this.boardSize; col++) {
      const tile = this.tiles[startY][col];
      if (tile) {
        tile.destroy();
        this.tiles[startY][col] = null;
      }
    }
    // Очищаем столбец
    for (let row = 0; row < this.boardSize; row++) {
      const tile = this.tiles[row][startX];
      if (tile) {
        tile.destroy();
        this.tiles[row][startX] = null;
      }
    }
    
           // Удаляем тучки на пересечении строки и столбца
    this.obstacles = this.obstacles.filter(obs => {
      if (obs.type === 'tile-cloud' && (obs.row === startY || obs.col === startX)) {
        obs.sprite.destroy();
        this.tiles[obs.row][obs.col] = null;
        if (this.hud) this.hud.collectTile('tile-cloud'); // засчитываем в цель
        return false;
      }
      return true;
    });

  }

  // Создает бонус в указанной ячейке (для комбинации ножницы+ножницы)
  createBonusAt(gridX, gridY, bonusType) {
    // Убедимся, что ячейка пуста
    if (this.tiles[gridY][gridX]) {
      this.tiles[gridY][gridX].destroy();
      this.tiles[gridY][gridX] = null;
    }
    const x = this.x + gridX * this.tileSize + this.tileSize / 2;
    const y = this.y + gridY * this.tileSize + this.tileSize / 2;

    const bonusImg = this.scene.add.image(x, y, `bonus-${bonusType}`)
      .setDisplaySize(this.tileSize - 10, this.tileSize - 10)
      .setDepth(10); // бонусы поверх всего

    bonusImg.setInteractive({ useHandCursor: true });
    bonusImg.gridX = gridX;
    bonusImg.gridY = gridY;
    bonusImg.setData('bonusType', bonusType);

    this.tiles[gridY][gridX] = bonusImg;
    //  ОБРАБОТЧИК ДЛЯ СВАЙПА
    bonusImg.on('pointerdown', (pointer) => {
      this.scene.startX = pointer.x;
      this.scene.startY = pointer.y;
      this.scene.dragTile = bonusImg;
    });
  }

  // ПРЕПЯТСТВИЯ
  createObstacles(obstaclesData) {
    if (!obstaclesData || obstaclesData.length === 0) return;

    obstaclesData.forEach(obs => {
      const tileX = this.x + obs.col * this.tileSize + this.tileSize / 2;
      const tileY = this.y + obs.row * this.tileSize + this.tileSize / 2;
      const textureKey = obs.type === 'cloud' ? 'tile-cloud' : 'tile-grass';

      // Если в клетке уже что-то есть — уничтожаем
      if (this.tiles[obs.row][obs.col]) {
        this.tiles[obs.row][obs.col].destroy();
      }

      const sprite = this.scene.add.image(tileX, tileY, textureKey)
        .setDisplaySize(this.tileSize - 10, this.tileSize - 10)
        .setDepth(5); // Чуть ниже бонусов (они на 10), но выше фишек

      sprite.gridX = obs.col;
      sprite.gridY = obs.row;
      sprite.setData('isObstacle', true);
      sprite.setData('obstacleType', obs.type);

      // Тучка «живая» — покачивается вверх-вниз
      if (obs.type === 'cloud') {
        this.scene.tweens.add({
          targets: sprite,
          y: sprite.y - 3,
          duration: 900,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }

      // Важно: НЕ вызываем setInteractive, чтобы нельзя было перетащить!
      this.tiles[obs.row][obs.col] = sprite;
      this.obstacles.push({ row: obs.row, col: obs.col, type: obs.type, sprite });
    });
  }

    // Создаёт газон под фишкой в клетке (row, col)
  createGazon(row, col) {
    // Если газон уже есть — не создаём
    if (this.gazonTiles.some(g => g.row === row && g.col === col)) return;
    // Под стартовой травкой газон не нужен
    const tile = this.tiles[row][col];
    if (tile && tile.getData('obstacleType') === 'grass') return;

    const x = this.x + col * this.tileSize + this.tileSize / 2;
    const y = this.y + row * this.tileSize + this.tileSize / 2;

    const sprite = this.scene.add.image(x, y, 'gazon')
      .setDisplaySize(this.tileSize - 10, this.tileSize - 10)
      .setDepth(1); // 👈 над доской (0), но ПОД фишками (2)

    this.gazonTiles.push({ row, col, sprite });
  }
}