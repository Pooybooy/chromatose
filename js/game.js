const Game = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    camera: { x: 0, y: 0 },
    phase: '1D',

    coreHoldTimer: 0,
    coreChannelingSoundPlayed: false,
    coreResistanceSoundPlayed: false,

    init() {
        this.canvas = document.getElementById('game');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        Player.init(this.width, this.height);

        const startAudio = () => {
            Audio.init();
            Audio.startNoise();
        };
        document.addEventListener('click', startAudio, { once: true });
        document.addEventListener('keydown', startAudio, { once: true });

        window.addEventListener('keydown', (e) => {
            if (e.code === 'Tab') {
                e.preventDefault();
                Debug.toggle();
            }
        });

        this.loop();
    },

    resize() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
    },

    transitionTo2D() {
        this.phase = '2D';
        Level.init();

        const spawn = Level.getSpawnPosition();
        Player.worldX = spawn.x;
        Player.worldY = spawn.y;
        Player.velocityY = 0;
        Player.isGrounded = false;
        Player.coyoteTimer = 0;
        Player.jumpBufferTimer = 0;

        this.camera.x = Player.worldX - this.width / 2;
        this.camera.y = Player.worldY - this.height / 2;
        if (this.camera.x < 0) this.camera.x = 0;
        if (this.camera.y < 0) this.camera.y = 0;

        Audio.stopNoise();
        Audio.startDrone();
        Voice.setCipherMode(true);

        document.title = 'CHROMATOSE — 2D Flatland';
    },

    updateCamera() {
        this.camera.x = Player.worldX - this.width / 2;
        this.camera.y = Player.worldY - this.height / 2;
        if (this.camera.x < 0) this.camera.x = 0;
        if (this.camera.y < 0) this.camera.y = 0;
    },

    checkPhaseTransition() {
        if (this.phase === '1D' && Player.worldX > 1500) {
            this.transitionTo2D();
        }
    },

    updateCoreInteraction() {
        if (Level.coreState !== 'dormant') return;

        const corePos = Level.getCorePosition();
        const dist = Math.sqrt((Player.worldX - corePos.x) ** 2 + (Player.worldY - corePos.y) ** 2);
        Level.coreProximity = dist < 48;

        const interactPressed = Input.isDown('KeyE') || (Input.isDown('Space') && Player.isGrounded);

        if (interactPressed && Level.coreProximity) {
            this.coreHoldTimer++;

            if (this.coreHoldTimer > 60 && !this.coreChannelingSoundPlayed) {
                Audio.playCoreChanneling();
                this.coreChannelingSoundPlayed = true;
            }

            if (this.coreHoldTimer > 120) {
                Level.coreState = 'waking';
            }

            if (this.coreHoldTimer > 120 && !this.coreResistanceSoundPlayed) {
                Audio.playCoreResistance();
                this.coreResistanceSoundPlayed = true;
            }

            if (this.coreHoldTimer > 210) {
                Level.coreState = 'alive';
                Moral.addRestorer();
                Audio.playCoreRestorer();
                this.coreHoldTimer = 0;
                this.coreChannelingSoundPlayed = false;
                this.coreResistanceSoundPlayed = false;
            }
        } else if (!interactPressed && this.coreHoldTimer > 0) {
            if (this.coreHoldTimer > 120 && this.coreHoldTimer < 210) {
                Level.coreState = 'shattering';
                Level.coreTimer = 60;
                Moral.addDevourer();
                Audio.playCoreDevourer();
            }
            this.coreHoldTimer = 0;
            this.coreChannelingSoundPlayed = false;
            this.coreResistanceSoundPlayed = false;
        }

        if (Level.coreState === 'shattering') {
            Level.coreTimer--;
            if (Level.coreTimer <= 0) {
                Level.coreState = 'void';
            }
        }
    },

    loop() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.checkPhaseTransition();

        if (this.phase === '1D') {
            this.ctx.strokeStyle = 'rgba(50, 70, 100, 0.3)';
            this.ctx.beginPath();
            this.ctx.moveTo(0, this.height / 2);
            this.ctx.lineTo(this.width, this.height / 2);
            this.ctx.stroke();

            Player.update();
            this.updateCamera();
            Player.draw(this.ctx, this.camera);

            Voice.update(Player.worldX);
            Voice.draw(this.ctx, this.height, this.camera.x);
        } else {
            Level.drawParallax(this.ctx, this.camera, this.width, this.height);
            Level.draw(this.ctx, this.camera);

            Debug.update(this.camera);
            Debug.draw(this.ctx, this.camera);

            Player.update();
            this.updateCamera();
            Player.draw(this.ctx, this.camera);

            Voice.update(Player.worldX);
            Voice.draw(this.ctx, this.height, this.camera.x);

            this.updateCoreInteraction();
        }

        requestAnimationFrame(() => this.loop());
    }
};

Game.init();
