import Phaser from 'phaser';

export default class MainHUD {
  constructor(scene) {
    this.scene = scene;
    this.lives = 5;
    this.coins = 0;
  }

  create() {
    // 1. Счетчик ЖИЗНЕЙ (в правом верхнем углу)
    this.scene.add.image(390, 50, 'icon-heart').setDisplaySize(50, 50);
    this.livesText = this.scene.add.text(390, 50, '5', {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5).setName('livesValue');


    // Таймер восстановления
    this.timerText = this.scene.add.text(390, 85, '', {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

        // Счетчик МОНЕТ
    this.scene.add.image(180, 50, 'icon-coin').setDisplaySize(50, 50); 
    
    // Рисуем текст рядом с монетой
    this.coinsText = this.scene.add.text(200, 50, '0', { 
      fontSize: '32px', // Увеличили размер шрифта
      color: '#FFD700', 
      fontStyle: 'bold',
      stroke: '#000000', 
      strokeThickness: 4
    }).setOrigin(0, 0.5).setName('coinsValue');
  }

  updateLives(lives) {
    this.lives = lives;
    this.livesText.setText(lives.toString());
  }

  //  метод для обновления монет
  updateCoins(coins) {
    this.coins = coins;
    this.coinsText.setText(coins.toString());
  }

  //Обновление таймера
  updateTimer(timeString) {
    if (this.timerText) {
      this.timerText.setText(timeString);
    }
  }
}

