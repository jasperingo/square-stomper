import { Scene } from 'phaser';

export class MainMenuScene extends Scene {
    constructor() {
        super('MainMenuScene');
    }

    create() {
    const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 1. Add Title Text
        this.add.text(width / 2, height / 3, 'SQUARE STOMPER', {
            fontSize: '64px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000',
            strokeThickness: 4,
        }).setOrigin(0.5);

        // 2. Create the Start Button
        // We create a container (Rectangle + Text) to act as a button
        this.add.rectangle(width / 2, height / 2 + 50, 200, 60, 0x00ff00)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => {
                this.scene.start('PlayScene'); // Switches to the game
            })
            .on('pointerover', function(this: Phaser.GameObjects.Rectangle) {
                this.setFillStyle(0x00cc00);
            })
            .on('pointerout', function(this: Phaser.GameObjects.Rectangle) {
                this.setFillStyle(0x00ff00);
            });

        this.add.text(width / 2, height / 2 + 50, 'START GAME', {
            fontSize: '28px',
            color: '#000',
            fontStyle: 'bold',
        }).setOrigin(0.5);
    }
}
