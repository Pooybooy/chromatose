const Environment = {
    noiseOffset: 0,
    interferenceTimer: 0,
    interferenceFlash: 0,
    moralInfluence: { r: 0, g: 0, b: 0 },

    init() {
        this.noiseOffset = 0;
        this.interferenceTimer = 0;
        this.interferenceFlash = 0;
        this.moralInfluence = { r: 0, g: 0, b: 0 };
    },

    update() {
        this.noiseOffset += 0.002;

        // Moral state affects environment behavior
        const path = Moral.getPath();
        const strength = Moral.getStrength();

        // Smooth moral influence transitions
        if (path === 'devourer') {
            this.moralInfluence.r += (0.15 * strength - this.moralInfluence.r) * 0.02;
            this.moralInfluence.g += (0.03 - this.moralInfluence.g) * 0.02;
            this.moralInfluence.b += (0.05 - this.moralInfluence.b) * 0.02;
        } else if (path === 'restorer') {
            this.moralInfluence.r += (0.03 - this.moralInfluence.r) * 0.02;
            this.moralInfluence.g += (0.05 - this.moralInfluence.g) * 0.02;
            this.moralInfluence.b += (0.12 * strength - this.moralInfluence.b) * 0.02;
        } else {
            this.moralInfluence.r += (0 - this.moralInfluence.r) * 0.01;
            this.moralInfluence.g += (0 - this.moralInfluence.g) * 0.01;
            this.moralInfluence.b += (0 - this.moralInfluence.b) * 0.01;
        }

        // Interference frequency affected by moral state
        // Devourer: more frequent interference
        // Restorer: less frequent interference
        const interferenceMod = path === 'devourer' ? 0.7 : (path === 'restorer' ? 1.5 : 1);
        this.interferenceTimer++;
        if (this.interferenceTimer > (300 + Math.random() * 600) * interferenceMod) {
            this.interferenceFlash = 0.5 + Math.random() * 0.5;
            this.interferenceTimer = 0;
        }
        if (this.interferenceFlash > 0) {
            this.interferenceFlash *= 0.92;
            if (this.interferenceFlash < 0.01) this.interferenceFlash = 0;
        }
    },

    draw(ctx, width, height, playerWorldX) {
        // Base void — slightly warm tint from moral influence
        const baseR = 2 + this.moralInfluence.r * 40;
        const baseG = 2 + this.moralInfluence.g * 20;
        const baseB = 4 + this.moralInfluence.b * 30;
        ctx.fillStyle = `rgb(${Math.floor(baseR)}, ${Math.floor(baseG)}, ${Math.floor(baseB)})`;
        ctx.fillRect(0, 0, width, height);

        // Noise field
        this.drawNoise(ctx, width, height, playerWorldX);

        // Interference lines
        this.drawInterference(ctx, width, height);

        // Void breathing
        this.drawVoidBreathing(ctx, width, height);

        // Consciousness glow
        this.drawConsciousnessGlow(ctx, width, height, playerWorldX);

        // Moral atmosphere overlay (not just tint — affects the void itself)
        this.drawMoralAtmosphere(ctx, width, height);
    },

    drawNoise(ctx, width, height, playerWorldX) {
        const consciousness = Player.getConsciousnessRatio();

        // Consciousness makes noise slightly more visible
        const baseAlpha = 0.015 + consciousness * 0.01;
        const density = 0.002 + consciousness * 0.001;
        const count = Math.floor(width * height * density);

        // Moral state affects noise color
        const path = Moral.getPath();
        let noiseR = 80, noiseG = 100, noiseB = 130;
        if (path === 'devourer') {
            noiseR = 120; noiseG = 70; noiseB = 90;
        } else if (path === 'restorer') {
            noiseR = 70; noiseG = 110; noiseB = 160;
        }

        ctx.fillStyle = `rgba(${noiseR}, ${noiseG}, ${noiseB}, ${baseAlpha})`;
        for (let i = 0; i < count; i++) {
            const x = ((i * 7919 + playerWorldX * 0.1) % width + width) % width;
            const y = ((i * 6271 + this.noiseOffset * 100) % height);
            const size = (i % 5 === 0) ? 2 : 1;
            ctx.fillRect(x, y, size, size);
        }
    },

    drawInterference(ctx, width, height) {
        if (this.interferenceFlash <= 0) return;

        // Horizontal scan line
        const y = (Math.sin(this.noiseOffset * 3) * 0.5 + 0.5) * height;
        const interferenceColor = Moral.getPath() === 'devourer' 
            ? `rgba(140, 80, 100, ${this.interferenceFlash * 0.1})`
            : `rgba(100, 140, 180, ${this.interferenceFlash * 0.1})`;
        ctx.fillStyle = interferenceColor;
        ctx.fillRect(0, y - 1, width, 2);

        // Secondary line
        const y2 = y + 20;
        ctx.fillStyle = interferenceColor.replace(/[\d.]+\)$/, `${this.interferenceFlash * 0.05})`);
        ctx.fillRect(0, y2, width, 1);
    },

    drawVoidBreathing(ctx, width, height) {
        const breath = Math.sin(Date.now() * 0.0008) * 0.5 + 0.5;

        // Radial gradient from center
        const breathColor = Moral.getPath() === 'devourer'
            ? `rgba(30, 15, 20, ${0.02 + breath * 0.015})`
            : `rgba(20, 25, 40, ${0.03 + breath * 0.02})`;

        const grd = ctx.createRadialGradient(
            width / 2, height / 2, 0,
            width / 2, height / 2, width * 0.6
        );
        grd.addColorStop(0, breathColor);
        grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, width, height);
    },

    drawConsciousnessGlow(ctx, width, height, playerWorldX) {
        const consciousness = Player.getConsciousnessRatio();
        if (consciousness <= 0) return;

        const glowAlpha = consciousness * 0.025;
        const glowSize = 80 + consciousness * 180;

        const grd = ctx.createRadialGradient(
            width / 2, height / 2, 0,
            width / 2, height / 2, glowSize
        );
        grd.addColorStop(0, `rgba(120, 160, 200, ${glowAlpha})`);
        grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, width, height);
    },

    drawMoralAtmosphere(ctx, width, height) {
        const strength = Moral.getStrength();
        if (strength <= 0) return;

        const path = Moral.getPath();
        const normalizedStrength = Math.min(strength / 3, 1);

        if (path === 'devourer') {
            // Devourer: dark vignette, void edges
            const vignetteAlpha = normalizedStrength * 0.12;
            const grd = ctx.createRadialGradient(
                width / 2, height / 2, width * 0.3,
                width / 2, height / 2, width * 0.7
            );
            grd.addColorStop(0, 'rgba(0, 0, 0, 0)');
            grd.addColorStop(1, `rgba(30, 10, 15, ${vignetteAlpha})`);
            ctx.fillStyle = grd;
            ctx.fillRect(0, 0, width, height);
        } else if (path === 'restorer') {
            // Restorer: subtle warmth in center
            const warmthAlpha = normalizedStrength * 0.04;
            const grd = ctx.createRadialGradient(
                width / 2, height / 2, 0,
                width / 2, height / 2, width * 0.4
            );
            grd.addColorStop(0, `rgba(100, 130, 180, ${warmthAlpha})`);
            grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grd;
            ctx.fillRect(0, 0, width, height);
        }
    }
};
