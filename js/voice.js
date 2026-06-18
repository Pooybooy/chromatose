const Voice = {
    activeGlyph: null,
    activeGlyphWorldX: 0,
    glyphTimer: 0,
    glyphDuration: 180,
    lastSignalTime: 0,
    signalCooldown: 300,

    init() {
        this.activeGlyph = null;
        this.glyphTimer = 0;
        this.lastSignalTime = 0;
    },

    update(playerWorldX) {
        // Check if near any active fragment for signal
        const { fragment, dist } = Fragments.getNearestActive(playerWorldX);

        if (fragment && dist < Fragments.detectionRadius && fragment.type === 'signal') {
            // Near a signal fragment — show glyph
            if (!this.activeGlyph && Date.now() - this.lastSignalTime > this.signalCooldown * 16.67) {
                this.activeGlyph = fragment.glyph;
                this.activeGlyphWorldX = fragment.worldX;
                this.glyphTimer = this.glyphDuration;
                this.lastSignalTime = Date.now();
                Audio.playVoiceSignal();
            }
        }

        // Update glyph display
        if (this.glyphTimer > 0) {
            this.glyphTimer--;
            if (this.glyphTimer <= 0) {
                this.activeGlyph = null;
            }
        }
    },

    draw(ctx, screenHeight, cameraX) {
        if (!this.activeGlyph || this.glyphTimer <= 0) return;

        // Fade in/out
        const fadeIn = Math.min(1, (this.glyphDuration - this.glyphTimer) / 60);
        const fadeOut = Math.min(1, this.glyphTimer / 60);
        const alpha = Math.min(fadeIn, fadeOut);

        const screenX = this.activeGlyphWorldX - cameraX;
        const baseY = screenHeight - 80;

        // Draw glyph with subtle jitter
        const jitterX = (Math.random() - 0.5) * 2;
        const jitterY = (Math.random() - 0.5) * 2;

        // Main glyph
        ctx.fillStyle = `rgba(140, 170, 200, ${alpha * 0.7})`;
        ctx.font = '16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.activeGlyph, screenX + jitterX, baseY + jitterY);

        // Faint echo
        ctx.fillStyle = `rgba(100, 130, 170, ${alpha * 0.2})`;
        ctx.fillText(this.activeGlyph, screenX + jitterX + 3, baseY + jitterY + 3);
    }
};
