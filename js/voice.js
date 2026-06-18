const Voice = {
    triggers: [
        { worldX: 300, glyph: '◊∆◊', active: false },
        { worldX: 800, glyph: '∆◊◊∆', active: false },
        { worldX: 1400, glyph: '◊◊∆◊◊', active: false }
    ],
    activeGlyph: null,
    activeGlyphWorldX: 0,
    glyphTimer: 0,
    glyphDuration: 300,
    cipherMode: false,
    activeText: null,
    noiseLayers: [],

    vowelCipher(text) {
        return text.replace(/[aeiouAEIOU]/g, '_');
    },

    setCipherMode(enabled) {
        this.cipherMode = enabled;
        if (enabled) {
            this.triggers = [
                { worldX: 800, text: 'Y__ w_r_ n_t th_ f_rst', active: false }
            ];
            this.noiseLayers = [
                { fragments: ['w r', 'n t', 'f rst'], offsetX: 2, offsetY: -3, alpha: 0.2 },
                { fragments: ['th_', 'y__', 's l nc'], offsetX: -1, offsetY: 2, alpha: 0.15 }
            ];
        }
    },

    update(playerWorldX) {
        for (const trigger of this.triggers) {
            if (!trigger.active && Math.abs(playerWorldX - trigger.worldX) < 40) {
                trigger.active = true;
                if (this.cipherMode) {
                    this.activeText = trigger.text;
                    this.activeGlyph = trigger.text;
                } else {
                    this.activeGlyph = trigger.glyph;
                }
                this.activeGlyphWorldX = trigger.worldX;
                this.glyphTimer = this.glyphDuration;
                Audio.playVoicePulse();
            }
        }

        if (this.glyphTimer > 0) {
            this.glyphTimer--;
            if (this.glyphTimer <= 0) {
                this.activeGlyph = null;
                this.activeText = null;
            }
        }
    },

    draw(ctx, screenHeight, cameraX) {
        if (!this.activeGlyph || this.glyphTimer <= 0) return;

        const fadeIn = Math.min(1, (this.glyphDuration - this.glyphTimer) / 60);
        const fadeOut = Math.min(1, this.glyphTimer / 60);
        const alpha = Math.min(fadeIn, fadeOut);
        const screenX = this.activeGlyphWorldX - cameraX;
        const baseY = screenHeight - 100;

        if (this.cipherMode && this.activeText) {
            for (const layer of this.noiseLayers) {
                const jitterX = (Math.random() - 0.5) * 2;
                const jitterY = (Math.random() - 0.5) * 2;
                const layerAlpha = alpha * layer.alpha;

                ctx.fillStyle = `rgba(140, 170, 200, ${layerAlpha})`;
                ctx.font = '14px monospace';
                ctx.textAlign = 'center';

                for (let i = 0; i < layer.fragments.length; i++) {
                    const fragX = screenX + layer.offsetX + jitterX + (i * 40 - 40);
                    const fragY = baseY + layer.offsetY + jitterY;
                    ctx.fillText(layer.fragments[i], fragX, fragY);
                }
            }

            ctx.fillStyle = `rgba(140, 170, 200, ${alpha * 0.7})`;
            ctx.font = '14px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(this.activeText, screenX, baseY);
        } else {
            ctx.fillStyle = `rgba(100, 180, 255, ${alpha})`;
            ctx.font = '24px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(this.activeGlyph, screenX, screenHeight / 2 - 40);
        }
    }
};
