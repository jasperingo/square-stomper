import { Scene } from 'phaser';

export class Game extends Scene {
    private player!: Phaser.GameObjects.Rectangle;
    private playerBody!: Phaser.Physics.Arcade.Body;
    private background!:  Phaser.GameObjects.TileSprite;

    constructor() {
        super('Game');
    }

    preload() {
        this.load.setPath('assets');
        
        this.load.image('background', 'bg.png');
        this.load.image('logo', 'logo.png');
        this.load.spritesheet('warrior', 'warrior2.png', { frameWidth: 100, frameHeight: 110 });
    }

    create() {
        this.physics.world.setBounds(0, 0, Infinity, this.scale.height);

        
        // this.add.image(512, 384, 'background');

        this.background = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'background').setOrigin(0).setScrollFactor(0);

        this.add.image(512, 350, 'logo').setDepth(100);

        // this.physics.add.sprite(100, 450, 'warrior', 5);

        this.player = this.add.rectangle(0, 490, 20, 30, 0xFF0000).setOrigin(0.5).setDepth(100);

        this.physics.add.existing(this.player);

        this.playerBody = this.player.body as Phaser.Physics.Arcade.Body;

        this.playerBody.setBounce(0.2).setCollideWorldBounds(true);

        this.cameras.main.setBounds(0, 0, Infinity, this.scale.height);
        this.cameras.main.startFollow(this.player, true, 1, 0);
    }

    update() {

        // this.player.x = this.player.getBounds().right >= this.scale.width ? 0 : (this.player.x + 1);

        this.playerBody.setVelocityX(100);
        
        this.background.tilePositionX = this.cameras.main.scrollX * 0.5;
    }
}
