import Phaser from 'phaser';
import bgRoomImg from '../assets/bg-room.png'; // Используем фон из меню
import btnBackImg from '../assets/btn-back.png';
import AudioManager from './AudioManager';
import clickSnd from '../assets/click.mp3';

export default class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  preload() {
    // Загружаем то, что нужно только для этой сцены
    this.load.image('bg-room', bgRoomImg);
    this.load.image('btn-back', btnBackImg);
    this.load.audio('click', clickSnd);
  }

  create() {
    // Создание аудиоплеера
    this.audioManager = new AudioManager(this);

    // Фон
    this.add.image(215, 466, 'bg-room').setDisplaySize(430, 932);

        // Заголовок
    this.add.text(215, 100, 'НАСТРОЙКИ', {
      fontSize: '36px', 
      fontFamily: 'Arial', 
      color: '#003366', // Темно-синий цвет (виден на белом)
      fontStyle: 'bold',
      stroke: '#ffffff', // Белая обводка
      strokeThickness: 4
    }).setOrigin(0.5);

    // Кнопка Назад
    const backBtn = this.add.image(50, 50, 'btn-back')
      .setDisplaySize(60, 60)
      .setInteractive({ useHandCursor: true });
    
    backBtn.on('pointerdown', () => {
      this.audioManager.playSound('click');
      this.scene.start('MainMenu');
    });

        // --- Блок музыки ---
    this.add.text(50, 200, 'Музыка:', { fontSize: '24px', color: '#003366', fontStyle: 'bold' }).setOrigin(0, 0.5);
    
    this.musicToggle = this.add.text(250, 200, this.getMusicLabel(), { 
      fontSize: '24px', 
      color: '#ffffff', 
      backgroundColor: '#009379', // Зеленый фон кнопки
      padding: { x: 15, y: 5 } 
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.musicToggle.on('pointerdown', () => {
      this.audioManager.playSound('click');
      let isMuted = localStorage.getItem('musicMuted') === 'true';
      localStorage.setItem('musicMuted', !isMuted);
      this.musicToggle.setText(this.getMusicLabel());
    

    //  ДОБАВЛЯЕМ МГНОВЕННОЕ ПРИМЕНЕНИЕ ВКЛ ВЫКЛ
      if (this.audioManager) {
        if (!isMuted) {
          // Если только что выключили (было false, стало true)
          this.audioManager.stopBackgroundMusic();
        } else {
          // Если только что включили
          this.audioManager.playBackgroundMusic('menu-music');
        }
      }
    });

    // --- Блок звуков ---
    this.add.text(50, 280, 'Звуки:', { fontSize: '24px', color: '#003366', fontStyle: 'bold' }).setOrigin(0, 0.5);
    
    this.sfxToggle = this.add.text(250, 280, this.getSfxLabel(), { 
      fontSize: '24px', 
      color: '#ffffff', 
      backgroundColor: '#009379', 
      padding: { x: 15, y: 5 } 
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.sfxToggle.on('pointerdown', () => {
      this.audioManager.playSound('click');
      let isMuted = localStorage.getItem('sfxMuted') === 'true';
      localStorage.setItem('sfxMuted', !isMuted);
      this.sfxToggle.setText(this.getSfxLabel());
    });

        // --- Профиль ---
    this.add.text(215, 400, 'Выбери иконку профиля:', { 
      fontSize: '20px', 
      color: '#003366', 
      fontStyle: 'bold' 
    }).setOrigin(0.5);
    
     const icons = ['🐱', '🐶', '🐰'];
    icons.forEach((icon, index) => {
      const x = 150 + index * 60;
      const iconBtn = this.add.text(x, 460, icon, { fontSize: '40px' })
        .setInteractive({ useHandCursor: true });
      
      iconBtn.on('pointerdown', () => {
        this.audioManager.playSound('click');
        localStorage.setItem('playerAvatar', icon); // Сохраняем выбранную иконку
        this.showToast('Иконка сохранена!');
      });
    });

    // --- Юридические ссылки ---
        this.add.text(215, 800, 'Политика конфиденциальности', { 
      fontSize: '20px', color: '#003366', underline: true 
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.audioManager.playSound('click');
        this.showLegalModal('Политика конфиденциальности', 'Здесь будет текст политики конфиденциальности.');
      });
    this.add.text(215, 840, 'Условия использования', { 
      fontSize: '20px', color: '#003366', underline: true 
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.audioManager.playSound('click');
        this.showLegalModal('Условия использования', 'Здесь будет текст условий использования.');
      });
          // Кнопка Войти через ВК
    const vkBtn = this.add.text(215, 760, 'Войти через ВК', {
      fontSize: '20px', color: '#ffffff', backgroundColor: '#4C75A3', padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    vkBtn.on('pointerdown', () => {
      this.audioManager.playSound('click');
      this.showToast('Вход через ВК появится позже');
    });
  }

  // Вспомогательные функции для отображения состояния кнопок
  getMusicLabel() {
    const isMuted = localStorage.getItem('musicMuted') === 'true';
    return isMuted ? 'ВЫКЛ' : 'ВКЛ';
  }
  
  getSfxLabel() {
    const isMuted = localStorage.getItem('sfxMuted') === 'true';
    return isMuted ? 'ВЫКЛ' : 'ВКЛ';
  }

  // Всплывающее сообщение
  showToast(message) {
    const toast = this.add.text(215, 600, message, {
      fontSize: '18px', color: '#fff', backgroundColor: '#009379', padding: { x: 15, y: 10 }
    }).setOrigin(0.5).setDepth(1000).setAlpha(1);

    this.tweens.add({
      targets: toast,
      alpha: 0,
      y: 550,
      duration: 2000,
      onComplete: () => toast.destroy()
    });
  }
    showLegalModal(title, text) {
    // Затемнение фона
    const overlay = this.add.rectangle(215, 466, 430, 932, 0x000000, 0.8).setDepth(1000);
    
    // Окно
    const modalBg = this.add.rectangle(215, 466, 350, 500, 0xffffff).setDepth(1001).setStrokeStyle(2, 0x003366);
    
    // Заголовок
    this.add.text(215, 250, title, { 
      fontSize: '24px', color: '#003366', fontStyle: 'bold', wordWrap: { width: 300 } 
    }).setOrigin(0.5).setDepth(1002);
    
    // Текст
    this.add.text(215, 450, text, { 
      fontSize: '16px', color: '#333', wordWrap: { width: 300 }, align: 'center' 
    }).setOrigin(0.5).setDepth(1002);

    // Кнопка закрытия
    const closeBtn = this.add.text(215, 650, 'Закрыть', {
      fontSize: '24px', color: '#ffffff', backgroundColor: '#009379', padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setDepth(1002).setInteractive({ useHandCursor: true });

    closeBtn.on('pointerdown', () => {
      this.audioManager.playSound('click');
      overlay.destroy();
      modalBg.destroy();
      this.children.list.filter(child => child.depth >= 1001).forEach(child => child.destroy());
    });
    }
  }