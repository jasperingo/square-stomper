import { Scene } from 'phaser';

export class PlayScene extends Scene {
    private score = 0;
    private lives = 3;
    private comboCount = 0;
    private playerCanMove = true;
    private scoreText!: Phaser.GameObjects.Text;
    private comboText!: Phaser.GameObjects.Text;
    private livesIcons!: Phaser.GameObjects.Group;
    private player!: Phaser.GameObjects.Rectangle;
    private playerBody!: Phaser.Physics.Arcade.Body;
    private background!: Phaser.GameObjects.TileSprite;
    private ground!: Phaser.GameObjects.TileSprite;
    private enemies!: Phaser.Physics.Arcade.Group;
    private enterKey: Phaser.Input.Keyboard.Key | null = null;
    private backSpaceKey: Phaser.Input.Keyboard.Key | null = null;
    private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;

    constructor() {
        super('PlayScene');
    }

    preload() {
        this.load.setPath('assets');
        
        this.load.image('background', 'bg.png');
        this.load.image('logo', 'logo.png');
        this.load.spritesheet('warrior', 'warrior2.png', { frameWidth: 100, frameHeight: 110 });
    }

    create() {
        this.score = 0;

        this.lives = 3;

        this.comboCount = 0;

        this.playerCanMove = true;

        this.physics.world.setBounds(0, 0, Infinity, this.scale.height);

        // this.add.image(512, 384, 'background');

        this.background = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'background').setOrigin(0).setScrollFactor(0);

        this.add.image(512, 350, 'logo').setDepth(100);

        // this.physics.add.sprite(100, 450, 'warrior', 5);

        let graphics = this.make.graphics({ x: 0, y: 0 }, false);
        graphics.fillStyle(0x00ff00, 1);
        graphics.fillRect(0, 0, 32, 32);
        graphics.generateTexture('ground', 32, 32);

        // 2. Create a TileSprite using that texture
        // (x, y, width, height, key)
        this.ground = this.add.tileSprite(0, this.scale.height - 40, this.scale.width + 1000, 40, 'ground').setOrigin(0, 0).setScrollFactor(0);

        // 4. Add physics (Static)
        this.physics.add.existing(this.ground, true);

        this.enemies = this.physics.add.group();

        this.physics.add.collider(this.enemies, this.ground);

        this.player = this.add.rectangle(0, 490, 20, 30, 0xFF0000).setOrigin(0.5).setDepth(100);

        this.physics.add.existing(this.player);

        this.playerBody = this.player.body as Phaser.Physics.Arcade.Body;

        this.playerBody.setGravityY(600).setBounce(0.2).setCollideWorldBounds(true);

        this.physics.add.collider(this.player, this.ground);

        this.physics.add.collider(this.player, this.enemies, (_, enemy) => this.hitEnemy(enemy as Phaser.Types.Physics.Arcade.GameObjectWithBody));

        this.scoreText = this.add.text(16, 16, 'Score: 0', {
            fontSize: '32px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4,
        }).setScrollFactor(0);

        this.comboText = this.add.text(400, 100, '', {
            fontSize: '48px',
            color: '#ffcc00',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0);


        this.livesIcons = this.add.group();

        for (let i = 0; i < this.lives; i++) {
            const heart = this.add.graphics();
            
            // Draw the heart at (0, 0) relative to the graphics object
            this.drawHeart(heart, 0, 0, 25);
            
            // Position the heart on the screen
            heart.x = this.scale.width - ((i + 1) * 45);
            heart.y = 30;
            
            heart.setScrollFactor(0);
            this.livesIcons.add(heart);
        }

        this.cameras.main.setBounds(0, 0, Infinity, this.scale.height);
        this.cameras.main.startFollow(this.player, true, 1, 0);

        if (this.input.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
            this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
            this.backSpaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.BACKSPACE);
        }

        this.time.addEvent({
            delay: 2000,                // Spawn every 2 seconds
            callback: this.spawnEnemy,
            callbackScope: this,
            loop: true
        });
    }

    update() {
        if (this.enterKey !== null && Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this.gamePaused();
        }

        if (this.backSpaceKey !== null && Phaser.Input.Keyboard.JustDown(this.backSpaceKey)) {
            this.gameStopped();
        }

        this.background.tilePositionX = this.cameras.main.scrollX * 0.5;
        this.ground.tilePositionX = this.cameras.main.scrollX;
        (this.ground.body as Phaser.Physics.Arcade.Body).x = this.cameras.main.scrollX;
        
        if (this.playerCanMove) {
            this.playerBody.setVelocityX(100);

            if (this.cursors && (this.cursors.space.isDown || this.cursors.up.isDown) && this.playerBody.touching.down) {
                this.playerBody.setVelocityY(-500); // Negative Y is UP in Phaser
            }
        }

        if (this.player.getBounds().bottom >= this.ground.y) {
            this.comboCount = 0;
        }

        this.enemies.getChildren().forEach((enemy) => {
            if ((enemy as Phaser.GameObjects.Arc).x < this.cameras.main.scrollX - 100) {
                enemy.destroy(); 
            }
        });
    }

    hitEnemy(enemy: Phaser.Types.Physics.Arcade.GameObjectWithBody) {
        const playerBottom = this.player.y + (this.player.displayHeight / 2);
        const enemyTop = (enemy as Phaser.GameObjects.Arc).y - ((enemy as Phaser.GameObjects.Arc).displayHeight / 2);

        // Shakes the camera for impact effect
        if (playerBottom < (enemyTop + 5)) {
            this.playerBody.setVelocityY(-400);   // "Bounce" the player upward
            
            // Optional: Add a little juice
            this.cameras.main.flash(100, 255, 255, 255); 

            const pointsGained = (1 * (++this.comboCount));
            this.score += pointsGained;
            this.scoreText.setText('Score: ' + this.score);
            
            // Add a little juice: make the score "pop"
            this.tweens.add({
                targets: this.scoreText,
                scale: 1.2,
                duration: 100,
                yoyo: true,
            });

            const popupMessage = this.comboCount > 1 ? `+${pointsGained} (${this.comboCount}x COMBO!)` : `+${pointsGained}`;

            const popupText = this.add.text((enemy as Phaser.GameObjects.Arc).x, (enemy as Phaser.GameObjects.Arc).y - 30, popupMessage, { 
                fontSize: '32px', 
                color: '#0800ff',
                fontStyle: 'bold',
            });

            this.tweens.add({
                targets: popupText,
                y: popupText.y - 100,               // Float upwards
                x: popupText.x + Phaser.Math.Between(-50, 50), // Drift randomly left or right
                alpha: 0,                       // Fade out
                scale: 1.5,                     // Get slightly bigger as it floats
                duration: 1000,
                ease: 'Cubic.easeOut',
                onComplete: () => popupText.destroy()
            });

            if (this.comboCount > 1) {
                this.comboText.setText(this.comboCount + 'x COMBO!');
                this.comboText.setAlpha(1);
                this.comboText.setScale(0.5);

                // Zoom the text in and then fade it out
                this.tweens.add({
                    targets: this.comboText,
                    scale: 1.5,
                    alpha: 0,
                    duration: 2000,
                    ease: 'Back.easeOut'
                });
            }
        } else {
            this.cameras.main.shake(200, 0.02);

            this.lives--;

            const icons = this.livesIcons.getChildren();

            if (icons.length > 0) {
                const lastIcon = icons[icons.length - 1];
                
                // Add a "break" effect
                this.tweens.add({
                    targets: lastIcon,
                    scale: 2,
                    alpha: 0,
                    duration: 300,
                    onComplete: () => lastIcon.destroy(),
                });
            }

            this.playerBody.setVelocityX(-200);
            this.playerBody.setVelocityY(-200);

            this.playerCanMove = false;

            // 4. Clear the tint and restore control after 500ms
            this.time.delayedCall(500, () => {
                this.playerCanMove = true;
            });

            this.comboCount = 0;
        }

        this.tweens.add({
            targets: enemy,
            scale: 0,
            duration: 300,
            onComplete: () => {
                enemy.destroy();

                if (this.lives <= 0) {
                    this.gameOver();
                }
            },
        }); // Remove the enemy
    }

    spawnEnemy() {
        // Determine the right edge of the screen
        const spawnXMin = this.cameras.main.scrollX + this.scale.width; 
        
        // Random height (e.g., between 300 and 500)
        const spawnX = spawnXMin + Phaser.Math.Between(200, 500); 

        // Create a circle: x, y, radius, color
        let enemy = this.add.circle(spawnX, this.ground.y - 100, 20, 0x000000);
        
        // Add to physics group
        this.enemies.add(enemy);

        // Optional: Make it a circle hitbox (default is a square)
        (enemy.body as Phaser.Physics.Arcade.Body).setCircle(20).setVelocityX(-100).setMass(5).setBounce(0.2);
    }

    gameOver() {
        this.scene.pause();              // Freeze this scene entirely
        this.scene.launch('GameOverScene'); // Run the GameOverScene on top
    }

    gamePaused() {
        this.scene.pause();              // Freeze this scene entirely
        this.scene.launch('PausedScene'); // Run the PauseScene on top
    }

    gameStopped() {
        this.scene.stop();              // Stop this scene entirely
        this.scene.launch('MainMenuScene'); // Run the MainMenuScene on top
    }

    drawHeart(graphics: Phaser.GameObjects.Graphics, x: number, y: number, size: number) {
        graphics.fillStyle(0xff0000, 1);

        // Draw the two rounded "lobes" of the heart
        // fillCircle(x, y, radius)
        const circleY = y + 3;
        const circleRadius = size / 4;

        graphics.fillCircle(x - size / 4, circleY, circleRadius); // Left lobe
        graphics.fillCircle(x + size / 4, circleY, circleRadius); // Right lobe

        // Draw the bottom "point"
        // fillTriangle(x1, y1, x2, y2, x3, y3)
        const triangleSides = y + size / 6;

        graphics.fillTriangle(
            x - size / 2, triangleSides, // Left corner
            x + size / 2, triangleSides, // Right corner
            x, y + size                 // Bottom tip
        );
    }
}
