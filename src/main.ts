import { AUTO, Game, Scale,Types } from 'phaser';
import { PlayScene } from './game/scenes/PlayScene';
import { MainMenuScene } from './game/MainMenuScene';
import { PausedScene } from './game/scenes/PausedScene';
import { GameOverScene } from './game/scenes/GameOverScene';

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Types.Core.GameConfig = {
    type: AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#028af8',
    scale: {
        mode: Scale.FIT,
        autoCenter: Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade', // or 'matter'
        arcade: {
            gravity: { x: 0, y: 300 },
            debug: true // Shows the purple hitbox outlines
        }
    },
    scene: [
        MainMenuScene,
        PlayScene,
        PausedScene,
        GameOverScene,
    ]
};

document.addEventListener('DOMContentLoaded', () => new Game(config));
