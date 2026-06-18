const Player = {
    worldX: 0,
    y: 0,
    velocityX: 0,
    trail: [],
    trailLength: 25,

    // Drift physics — heavy, fluid-like
    driftAccel: 0.03,
    driftFriction: 0.993,
    driftMaxSpeed: 1.2,
    ambientDrift: 0,
    ambientDriftTimer: 0,
    ambientDriftStrength: 0.004,

    // Consciousness — controls responsiveness
    consciousness: 0,
    maxConsciousness: 5,

    init(gameWidth, gameHeight) {
        this.worldX = 0;
        this.y = gameHeight / 2;
        this.velocityX = 0;
        this.consciousness = 0;
        this.trailLength = 25;
    },

    addConsciousness() {
        if (this.consciousness < this.maxConsciousness) {
            this.consciousness++;
            // Consciousness makes trail longer
            this.trailLength = 25 + this.consciousness * 8;
        }
    },

    getConsciousnessRatio() {
        return this.consciousness / this.maxConsciousness;
    },

    update() {
        // Consciousness controls responsiveness
        const responsiveness = 0.2 + this.getConsciousnessRatio() * 0.8;
        const accel = this.driftAccel * responsiveness;
        const maxSpd = this.driftMaxSpeed * (0.7 + this.getConsciousnessRatio() * 0.3);

        // Check if player is actively pressing
        const pressingA = Input.isDown('KeyA') || Input.isDown('ArrowLeft');
        const pressingD = Input.isDown('KeyD') || Input.isDown('ArrowRight');
        const pressing = pressingA || pressingD;

        // Input applies force
        if (pressingA) {
            this.velocityX -= accel;
        }
        if (pressingD) {
            this.velocityX += accel;
        }

        // Ambient drift — only when NOT pressing
        // This ensures player input always wins
        if (!pressing) {
            this.ambientDriftTimer++;
            const driftInterval = 180 + this.getConsciousnessRatio() * 120;
            if (this.ambientDriftTimer > driftInterval) {
                const strength = this.ambientDriftStrength * (1 - this.getConsciousnessRatio() * 0.5);
                this.ambientDrift = (Math.random() - 0.5) * strength;
                this.ambientDriftTimer = 0;
            }
            this.velocityX += this.ambientDrift;
        } else {
            // When pressing, gradually reduce ambient drift
            this.ambientDrift *= 0.95;
        }

        // Friction
        this.velocityX *= this.driftFriction;

        // Clamp speed
        if (this.velocityX > maxSpd) this.velocityX = maxSpd;
        if (this.velocityX < -maxSpd) this.velocityX = -maxSpd;

        // Dead zone
        if (Math.abs(this.velocityX) < 0.003) this.velocityX = 0;

        this.worldX += this.velocityX;
        if (this.worldX < 0) {
            this.worldX = 0;
            this.velocityX = 0;
        }

        // Trail
        this.trail.push({ x: this.worldX, y: this.y });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }
    },

    draw(ctx, camera) {
        const screenX = this.worldX - camera.x;

        // Residue trail — diffuse, drifting particles
        for (let i = 0; i < this.trail.length; i++) {
            const age = i / this.trail.length;
            const alpha = age * 0.12;
            const trailScreenX = this.trail[i].x - camera.x;
            const drift = Math.sin(Date.now() * 0.0008 + i * 0.4) * (1 - age) * 5;
            const size = 0.8 + age * 2.5;
            ctx.fillStyle = `rgba(100, 140, 180, ${alpha})`;
            ctx.fillRect(trailScreenX - size / 2, this.y + drift - size / 2, size, size);
        }

        // Player — pulsing point of light
        const pulse = Math.sin(Date.now() * 0.002) * 0.25 + 0.75;
        const consciousness = this.getConsciousnessRatio();
        const glowSize = 4 + consciousness * 8;

        // Outer glow — consciousness-dependent
        // At low consciousness: almost invisible
        // At high consciousness: visible aura
        const outerAlpha = 0.03 + consciousness * 0.08;
        ctx.fillStyle = `rgba(120, 160, 200, ${outerAlpha * pulse})`;
        ctx.beginPath();
        ctx.arc(screenX, this.y, glowSize * 3, 0, Math.PI * 2);
        ctx.fill();

        // Mid glow
        const midAlpha = 0.06 + consciousness * 0.12;
        ctx.fillStyle = `rgba(140, 180, 220, ${midAlpha * pulse})`;
        ctx.beginPath();
        ctx.arc(screenX, this.y, glowSize, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = `rgba(180, 210, 240, ${0.8 * pulse})`;
        ctx.beginPath();
        ctx.arc(screenX, this.y, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Inner bright point
        ctx.fillStyle = `rgba(220, 235, 255, ${0.6 * pulse})`;
        ctx.beginPath();
        ctx.arc(screenX, this.y, 0.8, 0, Math.PI * 2);
        ctx.fill();
    }
};
