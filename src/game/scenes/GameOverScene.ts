import { Scene } from 'phaser';

export class GameOverScene extends Scene {
    private enterKey: Phaser.Input.Keyboard.Key | null = null;
    private backSpaceKey: Phaser.Input.Keyboard.Key | null = null;

    constructor() {
        super('GameOverScene');
    }

    create() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        this.add.rectangle(centerX, centerY, this.cameras.main.width, this.cameras.main.height, 0x000000, 0.7)
            .setScrollFactor(0)
            .setDepth(450); // Ensure it is on top of game objects
        
        this.add.text(centerX, centerY, 'GAME OVER\nPress Enter to Restart\nPress Backspace to Stop', {
            fontSize: '40px',
            color: '#fff',
            align: 'center',
            fontStyle: 'bold',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(500);

        if (this.input.keyboard) {
            this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
            this.backSpaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.BACKSPACE);
        }
    }

    update() {
        if (this.enterKey !== null && Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this.scene.stop();               // Close the pause menu
            this.scene.start('PlayScene');  // Unfreeze the game
        }

        if (this.backSpaceKey !== null && Phaser.Input.Keyboard.JustDown(this.backSpaceKey)) {
            this.scene.stop();               // Close the pause menu
            this.scene.stop('PlayScene');    // Close the play scene
            this.scene.start('MainMenuScene');  // Unfreeze the game
        }
    }
}
