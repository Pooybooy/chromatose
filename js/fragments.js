const Fragments = {
    list: [],
    contactRadius: 40, // How close to begin contact

    // Visual residue from resolved fragments
    residues: [],

    // Current contact state
    contact: null, // The fragment being contacted
    contactProgress: 0, // -1 (fully releasing) to 1 (fully absorbing)
    contactActive: false,

    init() {
        this.list = [
            {
                worldX: 200,
                type: 'static',
                absorbed: false,
                letPass: false,
                active: true,
                glyph: '◊∆◊',
                story: 'A vibration in the void. The first sensation.',
                consciousnessGain: 1
            },
            {
                worldX: 500,
                type: 'static',
                absorbed: false,
                letPass: false,
                active: true,
                glyph: '∆◊◊∆',
                story: 'The static thickens. Something stirs beneath.',
                consciousnessGain: 1
            },
            {
                worldX: 800,
                type: 'signal',
                absorbed: false,
                letPass: false,
                active: true,
                glyph: '◊◊∆◊◊',
                story: 'A distant signal. Faint, ancient, patient.',
                consciousnessGain: 1
            },
            {
                worldX: 1200,
                type: 'signal',
                absorbed: false,
                letPass: false,
                active: true,
                glyph: '∆◊◊◊∆◊',
                story: 'The signal strengthens. You begin to understand.',
                consciousnessGain: 1
            },
            {
                worldX: 1500,
                type: 'signal',
                absorbed: false,
                letPass: false,
                active: true,
                glyph: '◊∆◊◊∆◊◊',
                story: 'The final signal. The void stretches before you.',
                consciousnessGain: 1,
                isTransition: true
            }
        ];
        this.residues = [];
        this.contact = null;
        this.contactProgress = 0;
        this.contactActive = false;
    },

    update(playerWorldX, isPressing) {
        // Find nearest active fragment
        let nearest = null;
        let nearestDist = Infinity;

        for (const frag of this.list) {
            if (!frag.active) continue;
            const dist = Math.abs(playerWorldX - frag.worldX);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearest = frag;
            }
        }

        // Contact logic
        if (nearest && nearestDist < this.contactRadius) {
            // In contact range
            if (this.contact !== nearest) {
                // New contact
                this.contact = nearest;
                this.contactProgress = 0;
                this.contactActive = true;
                Audio.playSubsonicPulse();
            }

            // Update progress based on force vs restraint
            if (isPressing) {
                // Pressing into fragment — absorb intent
                this.contactProgress = Math.min(1, this.contactProgress + 0.02);
            } else {
                // Not pressing — release intent
                this.contactProgress = Math.max(-1, this.contactProgress - 0.015);
            }

            // Check for completion
            if (this.contactProgress >= 1) {
                // Fully absorbed
                this.tryAbsorb(this.contact);
                this.contact = null;
                this.contactProgress = 0;
                this.contactActive = false;
            } else if (this.contactProgress <= -1) {
                // Fully released
                this.tryLetPass(this.contact);
                this.contact = null;
                this.contactProgress = 0;
                this.contactActive = false;
            }
        } else {
            // Not in contact range
            if (this.contact) {
                // Lost contact — fragment snaps back
                this.contact = null;
                this.contactProgress = 0;
                this.contactActive = false;
            }
        }

        // Update residues
        for (let i = this.residues.length - 1; i >= 0; i--) {
            this.residues[i].life--;
            if (this.residues[i].life <= 0) {
                this.residues.splice(i, 1);
            }
        }

        return { nearestDist, nearestFragment: nearest };
    },

    tryAbsorb(fragment) {
        if (!fragment || fragment.absorbed || fragment.letPass) return false;

        fragment.absorbed = true;
        fragment.active = false;
        Moral.addDevourer();
        Player.addConsciousness();
        Audio.playAbsorb();

        this.residues.push({
            worldX: fragment.worldX,
            type: 'devourer',
            life: 300,
            maxLife: 300
        });

        return true;
    },

    tryLetPass(fragment) {
        if (!fragment || fragment.absorbed || fragment.letPass) return false;

        fragment.letPass = true;
        fragment.active = false;
        Moral.addRestorer();
        Player.addConsciousness();
        Audio.playLetPass();

        this.residues.push({
            worldX: fragment.worldX,
            type: 'restorer',
            life: 300,
            maxLife: 300
        });

        return true;
    },

    getNearestActive(playerWorldX) {
        let nearest = null;
        let nearestDist = Infinity;

        for (const frag of this.list) {
            if (!frag.active) continue;
            const dist = Math.abs(playerWorldX - frag.worldX);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearest = frag;
            }
        }

        return { fragment: nearest, dist: nearestDist };
    },

    getProximity(playerWorldX) {
        const { dist } = this.getNearestActive(playerWorldX);
        if (dist > 200) return 0;
        return 1 - (dist / 200);
    },

    draw(ctx, camera, playerWorldX, isPressing) {
        this.drawResidues(ctx, camera);

        for (const frag of this.list) {
            if (!frag.active) continue;

            const screenX = frag.worldX - camera.x;
            const dist = Math.abs(playerWorldX - frag.worldX);

            if (dist > 300) continue;

            const proximity = Math.max(0, 1 - dist / 300);
            const time = Date.now();

            const isThisFragment = this.contact === frag;

            if (isThisFragment) {
                // Currently in contact — draw with interaction state
                this.drawContactFragment(ctx, screenX, frag, proximity, time);
            } else if (dist < 200) {
                // Near but not in contact — draw as approachable
                this.drawNearFragment(ctx, screenX, frag, proximity, time);
            } else {
                // Far away — faint disturbance
                this.drawDistantFragment(ctx, screenX, proximity, time, frag.worldX);
            }
        }
    },

    drawContactFragment(ctx, screenX, frag, proximity, time) {
        const y = Game.height / 2;
        const progress = this.contactProgress; // -1 to 1

        // Fragment behavior based on contact state
        const compression = Math.max(0, progress); // 0-1, absorbing
        const expansion = Math.max(0, -progress); // 0-1, releasing

        // Core size — shrinks when absorbing, grows when releasing
        const coreSize = 2 - compression * 1.2 + expansion * 1.5;

        // Core color — darkens when absorbing, brightens when releasing
        const coreR = 180 + compression * 60 - expansion * 40;
        const coreG = 210 - compression * 100 + expansion * 30;
        const coreB = 240 - compression * 140 + expansion * 40;

        // Core alpha — more intense when absorbing, softer when releasing
        const coreAlpha = 0.8 + compression * 0.2 - expansion * 0.3;

        // Glow behavior
        const glowSize = 8 + proximity * 15;
        const glowCompressed = glowSize * (1 - compression * 0.4);
        const glowExpanded = glowSize * (1 + expansion * 0.3);

        // Draw interference field
        this.drawInterferenceField(ctx, screenX, y, proximity, time, frag.worldX, compression, expansion);

        // Draw outer glow
        const glowAlpha = proximity * 0.15;
        ctx.fillStyle = `rgba(${coreR}, ${coreG}, ${coreB}, ${glowAlpha})`;
        ctx.beginPath();
        ctx.arc(screenX, y, glowExpanded, 0, Math.PI * 2);
        ctx.fill();

        // Draw compressed glow (when absorbing)
        if (compression > 0.1) {
            const compressAlpha = compression * 0.2;
            ctx.fillStyle = `rgba(${coreR + 20}, ${coreG - 20}, ${coreB - 40}, ${compressAlpha})`;
            ctx.beginPath();
            ctx.arc(screenX, y, glowCompressed * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw core
        const corePulse = Math.sin(time * 0.005) * 0.15 + 0.85;
        ctx.fillStyle = `rgba(${coreR}, ${coreG}, ${coreB}, ${coreAlpha * corePulse})`;
        ctx.beginPath();
        ctx.arc(screenX, y, coreSize, 0, Math.PI * 2);
        ctx.fill();

        // Draw glyph — fragmentary, responsive to state
        this.drawGlyph(ctx, screenX, y, frag.glyph, proximity, time, compression, expansion);
    },

    drawNearFragment(ctx, screenX, frag, proximity, time) {
        const y = Game.height / 2;
        const pulse = Math.sin(time * 0.003 + frag.worldX * 0.01) * 0.3 + 0.7;

        // Outer glow — neutral state
        const glowSize = 8 + proximity * 15;
        const glowAlpha = proximity * pulse * 0.12;
        ctx.fillStyle = `rgba(140, 180, 220, ${glowAlpha})`;
        ctx.beginPath();
        ctx.arc(screenX, y, glowSize, 0, Math.PI * 2);
        ctx.fill();

        // Core — neutral
        const coreAlpha = 0.5 + proximity * 0.3;
        ctx.fillStyle = `rgba(180, 210, 240, ${coreAlpha * pulse})`;
        ctx.beginPath();
        ctx.arc(screenX, y, 2, 0, Math.PI * 2);
        ctx.fill();

        // Glyph hint — faint
        if (proximity > 0.3) {
            const glyphAlpha = (proximity - 0.3) * 1.43 * 0.25;
            this.drawGlyphFaint(ctx, screenX, y, frag.glyph, glyphAlpha, time);
        }
    },

    drawDistantFragment(ctx, screenX, proximity, time, worldX) {
        const y = Game.height / 2;
        const pulse = Math.sin(time * 0.002 + worldX * 0.01) * 0.4 + 0.6;

        const alpha = proximity * pulse * 0.15;
        const size = 1 + proximity * 2;

        const jitterX = Math.sin(time * 0.003 + worldX) * 0.5;
        const jitterY = Math.cos(time * 0.004 + worldX) * 0.5;

        ctx.fillStyle = `rgba(100, 130, 170, ${alpha})`;
        ctx.beginPath();
        ctx.arc(screenX + jitterX, y + jitterY, size, 0, Math.PI * 2);
        ctx.fill();
    },

    drawInterferenceField(ctx, x, y, proximity, time, worldX, compression, expansion) {
        const lineCount = 3 + Math.floor(proximity * 3);
        const baseRadius = 15 + proximity * 20;

        for (let i = 0; i < lineCount; i++) {
            const angle = (time * 0.001 + i * 2.1 + worldX * 0.01) % (Math.PI * 2);
            const radius = baseRadius * (1 - compression * 0.3 + expansion * 0.3);
            const lineLength = 4 + proximity * 10;

            const startX = x + Math.cos(angle) * radius;
            const startY = y + Math.sin(angle) * radius;
            const endX = x + Math.cos(angle) * (radius + lineLength);
            const endY = y + Math.sin(angle) * (radius + lineLength);

            const alpha = proximity * (0.2 + Math.sin(time * 0.004 + i) * 0.1);

            ctx.strokeStyle = `rgba(120, 160, 200, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.stroke();
        }

        // Harsh interference when absorbing
        if (compression > 0.2) {
            const harshCount = Math.floor(compression * 5);
            for (let i = 0; i < harshCount; i++) {
                const angle = (time * 0.003 + i * 1.3) % (Math.PI * 2);
                const radius = baseRadius * (0.4 + Math.random() * 0.6);
                const length = 6 + compression * 10;

                const sx = x + Math.cos(angle) * radius;
                const sy = y + Math.sin(angle) * radius;
                const ex = x + Math.cos(angle + 0.1) * (radius + length);
                const ey = y + Math.sin(angle + 0.1) * (radius + length);

                ctx.strokeStyle = `rgba(180, 120, 80, ${compression * 0.25})`;
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(ex, ey);
                ctx.stroke();
            }
        }

        // Calm interference when releasing
        if (expansion > 0.2) {
            const calmCount = Math.floor(expansion * 3);
            for (let i = 0; i < calmCount; i++) {
                const angle = (time * 0.0005 + i * 1.57) % (Math.PI * 2);
                const radius = baseRadius * (1 + expansion * 0.3);
                const length = 10 + expansion * 6;

                const sx = x + Math.cos(angle) * radius;
                const sy = y + Math.sin(angle) * radius;
                const ex = x + Math.cos(angle) * (radius + length);
                const ey = y + Math.sin(angle) * (radius + length);

                ctx.strokeStyle = `rgba(100, 180, 220, ${expansion * 0.15})`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(ex, ey);
                ctx.stroke();
            }
        }
    },

    drawGlyph(ctx, x, y, glyph, proximity, time, compression, expansion) {
        // Glyph is fragmentary — characters appear at different times
        const baseAlpha = proximity * 0.5;

        for (let i = 0; i < glyph.length; i++) {
            const charPhase = Math.sin(time * 0.002 + i * 1.8) * 0.5 + 0.5;
            let charAlpha = baseAlpha * charPhase;

            // When absorbing — glyph chars distort and darken
            if (compression > 0.1) {
                charAlpha *= (1 - compression * 0.5);
                const jitterX = compression * Math.sin(time * 0.01 + i) * 2;
                const jitterY = compression * Math.cos(time * 0.012 + i) * 2;
                ctx.fillStyle = `rgba(180, 140, 100, ${charAlpha})`;
                ctx.font = '12px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(glyph[i], x + (i - glyph.length / 2) * 10 + jitterX, y - 25 + jitterY);
            }
            // When releasing — glyph chars soften and stabilize
            else if (expansion > 0.1) {
                charAlpha *= (0.7 + expansion * 0.3);
                ctx.fillStyle = `rgba(120, 180, 240, ${charAlpha})`;
                ctx.font = '12px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(glyph[i], x + (i - glyph.length / 2) * 10, y - 25);
            }
            // Neutral
            else {
                ctx.fillStyle = `rgba(140, 170, 200, ${charAlpha})`;
                ctx.font = '12px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(glyph[i], x + (i - glyph.length / 2) * 10, y - 25);
            }
        }
    },

    drawGlyphFaint(ctx, x, y, glyph, alpha, time) {
        // Very faint, distant glyph — just a trace
        for (let i = 0; i < glyph.length; i++) {
            const charPhase = Math.sin(time * 0.001 + i * 2) * 0.5 + 0.5;
            const charAlpha = alpha * charPhase * 0.5;
            ctx.fillStyle = `rgba(100, 130, 170, ${charAlpha})`;
            ctx.font = '11px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(glyph[i], x + (i - glyph.length / 2) * 10, y - 25);
        }
    },

    drawResidues(ctx, camera) {
        for (const residue of this.residues) {
            const screenX = residue.worldX - camera.x;
            const progress = residue.life / residue.maxLife;
            const alpha = progress * 0.35;

            if (residue.type === 'devourer') {
                const size = 20 * progress;
                const collapse = 1 - progress;

                ctx.fillStyle = `rgba(30, 10, 15, ${alpha * 0.6})`;
                ctx.beginPath();
                ctx.arc(screenX, Game.height / 2, size, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = `rgba(15, 5, 8, ${alpha * collapse})`;
                ctx.beginPath();
                ctx.arc(screenX, Game.height / 2, size * 0.5, 0, Math.PI * 2);
                ctx.fill();

            } else if (residue.type === 'restorer') {
                const size = 25 * (0.7 + progress * 0.3);

                ctx.fillStyle = `rgba(80, 110, 160, ${alpha * 0.3})`;
                ctx.beginPath();
                ctx.arc(screenX, Game.height / 2, size, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = `rgba(120, 160, 220, ${alpha * 0.5})`;
                ctx.beginPath();
                ctx.arc(screenX, Game.height / 2, size * 0.4, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    },

    allResolved() {
        return this.list.every(f => f.absorbed || f.letPass);
    },

    getTransitionFragment() {
        return this.list.find(f => f.isTransition);
    }
};
