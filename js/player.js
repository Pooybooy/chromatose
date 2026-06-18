const Player = {
    worldX: 0,
    worldY: 0,
    y: 0,
    speed: 3,
    trail: [],
    trailLength: 20,

    velocityY: 0,
    isGrounded: false,
    gravity: 0.4,
    jumpForce: -9,
    coyoteTime: 8,
    coyoteTimer: 0,
    jumpBufferTime: 6,
    jumpBufferTimer: 0,
    width: 10,
    height: 10,

    isYielding: false,
    yieldTimer: 0,
    normalWidth: 10,
    normalHeight: 10,
    yieldWidth: 4,
    yieldHeight: 16,

    isDrifting: false,
    driftTimer: 0,
    driftTarget: null,

    init(gameWidth, gameHeight) {
        this.worldX = 0;
        this.y = gameHeight / 2;
    },

    init2D(gameWidth, gameHeight) {
        const spawn = Level.getSpawnPosition();
        this.worldX = spawn.x;
        this.worldY = spawn.y;
        this.velocityY = 0;
        this.isGrounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.isYielding = false;
        this.yieldTimer = 0;
        this.isDrifting = false;
        this.driftTimer = 0;
    },

    update() {
        if (Game.phase === '1D') {
            if (Input.isDown('KeyA') || Input.isDown('ArrowLeft')) {
                this.worldX -= this.speed;
            }
            if (Input.isDown('KeyD') || Input.isDown('ArrowRight')) {
                this.worldX += this.speed;
            }
            if (this.worldX < 0) this.worldX = 0;
        }

        if (Game.phase === '2D') {
            if (this.isDrifting) {
                this.driftTimer--;
                if (this.driftTimer <= 0) {
                    this.isDrifting = false;
                    const spawn = Level.getSpawnPosition();
                    this.worldX = spawn.x;
                    this.worldY = spawn.y;
                    this.velocityY = 0;
                }
                return;
            }

            let moveX = 0;
            if (Input.isDown('KeyA') || Input.isDown('ArrowLeft')) moveX -= 1;
            if (Input.isDown('KeyD') || Input.isDown('ArrowRight')) moveX += 1;

            this.worldX += moveX * this.speed;
            Level.resolveHorizontal(this);

            this.velocityY += this.gravity;
            this.worldY += this.velocityY;
            Level.resolveVertical(this);

            if (this.worldY > Level.height + 100) {
                this.startDrift();
                return;
            }

            if (this.isGrounded) {
                this.coyoteTimer = this.coyoteTime;
            } else {
                if (this.coyoteTimer > 0) this.coyoteTimer--;
            }

            const jumpPressed = Input.isDown('KeyW') || Input.isDown('Space') || Input.isDown('ArrowUp');
            if (jumpPressed) {
                this.jumpBufferTimer = this.jumpBufferTime;
            } else {
                if (this.jumpBufferTimer > 0) this.jumpBufferTimer--;
            }

            if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
                this.velocityY = this.jumpForce;
                this.isGrounded = false;
                this.coyoteTimer = 0;
                this.jumpBufferTimer = 0;
            }

            if (!jumpPressed && this.velocityY < -3) {
                this.velocityY = -3;
            }

            this.updateYielding(moveX);
        }

        this.trail.push({ x: this.worldX, y: this.worldY });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }
    },

    startDrift() {
        this.isDrifting = true;
        this.driftTimer = 60;
        this.velocityY = 0;
    },

    updateYielding(moveX) {
        const gap = Level.getWallGapPosition();
        const playerLeft = this.worldX - this.width / 2;
        const playerRight = this.worldX + this.width / 2;
        const playerTop = this.worldY - this.height / 2;
        const playerBottom = this.worldY + this.height / 2;

        const inGapVertical = playerBottom > gap.y && playerTop < gap.y + gap.height;
        const pressingLeft = moveX < 0 && Math.abs(playerRight - gap.x) < 4;
        const pressingRight = moveX > 0 && Math.abs(playerLeft - (gap.x + gap.width)) < 4;

        if (inGapVertical && (pressingLeft || pressingRight)) {
            this.yieldTimer++;
            if (this.yieldTimer > 15) {
                this.isYielding = true;
                this.width = this.yieldWidth;
                this.height = this.yieldHeight;
            }
        } else {
            if (this.isYielding) {
                this.isYielding = false;
                this.width = this.normalWidth;
                this.height = this.normalHeight;
            }
            this.yieldTimer = 0;
        }
    },

    draw(ctx, camera) {
        const screenX = this.worldX - camera.x;
        const screenY = Game.phase === '2D' ? this.worldY - camera.y : this.y;

        for (let i = 0; i < this.trail.length; i++) {
            const alpha = (i / this.trail.length) * 0.3;
            const trailScreenX = this.trail[i].x - camera.x;
            const trailScreenY = Game.phase === '2D' ? this.trail[i].y - camera.y : this.y;
            ctx.fillStyle = `rgba(120, 160, 200, ${alpha})`;
            ctx.fillRect(trailScreenX - 1, trailScreenY - 1, 2, 2);
        }

        if (this.isDrifting) {
            const alpha = this.driftTimer / 60;
            ctx.fillStyle = `rgba(160, 200, 240, ${alpha * 0.9})`;
            ctx.fillRect(screenX - this.width / 2, screenY - this.height / 2, this.width, this.height);
            return;
        }

        ctx.fillStyle = 'rgba(160, 200, 240, 0.9)';
        ctx.fillRect(screenX - this.width / 2, screenY - this.height / 2, this.width, this.height);

        ctx.fillStyle = 'rgba(160, 200, 240, 0.15)';
        ctx.fillRect(screenX - this.width, screenY - this.height, this.width * 2, this.height * 2);
    }
};
