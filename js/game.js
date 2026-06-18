const Game = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    camera: { x: 0 },
    phase: '1D',

    // Player intent tracking
    isPressing: false,

    // Transition
    transitioning: false,
    transitionTimer: 0,
    transitionDuration: 120,

    init() {
        this.canvas = document.getElementById('game');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());

        Player.init(this.width, this.height);
        Fragments.init();
        Moral.init();
        Voice.init();
        Environment.init();

        // Start audio on first interaction
        const startAudio = () => {
            Audio.init();
            Audio.startNoise();
        };
        document.addEventListener('click', startAudio, { once: true });
        document.addEventListener('keydown', startAudio, { once: true });

        this.loop();
    },

    resize() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
    },

    updateCamera() {
        const targetX = Player.worldX - this.width / 2;
        this.camera.x += (targetX - this.camera.x) * 0.05;
        if (this.camera.x < 0) this.camera.x = 0;
    },

    updatePlayerIntent() {
        const holdingA = Input.isDown('KeyA') || Input.isDown('ArrowLeft');
        const holdingD = Input.isDown('KeyD') || Input.isDown('ArrowRight');
        this.isPressing = holdingA || holdingD;
    },

    updateInteraction() {
        const proximity = Fragments.getProximity(Player.worldX);
        Audio.updateStaticDensity(proximity, this.isPressing);

        // Update fragment contact
        Fragments.update(Player.worldX, this.isPressing);
    },

    updateTransition() {
        if (!this.transitioning) return;

        this.transitionTimer++;

        if (this.transitionTimer >= this.transitionDuration) {
            this.transitioning = false;
            this.transitionTimer = 0;
        }
    },

    drawTransition(ctx) {
        if (!this.transitioning) return;

        const progress = this.transitionTimer / this.transitionDuration;

        const flashAlpha = Math.sin(progress * Math.PI) * 0.8;
        ctx.fillStyle = `rgba(200, 220, 255, ${flashAlpha})`;
        ctx.fillRect(0, 0, this.width, this.height);

        const shakeX = (Math.random() - 0.5) * 10 * (1 - progress);
        const shakeY = (Math.random() - 0.5) * 10 * (1 - progress);
        ctx.translate(shakeX, shakeY);
    },

    loop() {
        this.ctx.fillStyle = '#020204';
        this.ctx.fillRect(0, 0, this.width, this.height);

        if (this.phase === '1D') {
            Environment.update();
            Player.update();
            this.updateCamera();
            this.updatePlayerIntent();
            this.updateInteraction();
            Voice.update(Player.worldX);
            this.updateTransition();

            Environment.draw(this.ctx, this.width, this.height, Player.worldX);
            Fragments.draw(this.ctx, this.camera, Player.worldX, this.isPressing);
            Player.draw(this.ctx, this.camera);
            Voice.draw(this.ctx, this.height, this.camera.x);
            this.drawTransition(this.ctx);
        }

        requestAnimationFrame(() => this.loop());
    }
};

Game.init();
