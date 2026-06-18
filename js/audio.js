const Audio = {
    ctx: null,
    noiseNode: null,
    gainNode: null,
    filterNode: null,
    isPlaying: false,

    // Ambient interference
    interferenceOsc: null,
    interferenceGain: null,
    interferenceFilter: null,

    init() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    },

    startNoise() {
        if (this.isPlaying) return;

        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        this.noiseNode = this.ctx.createBufferSource();
        this.noiseNode.buffer = noiseBuffer;
        this.noiseNode.loop = true;

        this.filterNode = this.ctx.createBiquadFilter();
        this.filterNode.type = 'lowpass';
        this.filterNode.frequency.value = 300;

        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.value = 0.12;

        this.noiseNode.connect(this.filterNode);
        this.filterNode.connect(this.gainNode);
        this.gainNode.connect(this.ctx.destination);

        this.noiseNode.start();

        this.startInterference();
        this.isPlaying = true;
    },

    startInterference() {
        this.interferenceOsc = this.ctx.createOscillator();
        this.interferenceFilter = this.ctx.createBiquadFilter();
        this.interferenceGain = this.ctx.createGain();

        this.interferenceOsc.type = 'sine';
        this.interferenceOsc.frequency.value = 120;

        this.interferenceFilter.type = 'bandpass';
        this.interferenceFilter.frequency.value = 200;
        this.interferenceFilter.Q.value = 5;

        this.interferenceGain.gain.value = 0;

        this.interferenceOsc.connect(this.interferenceFilter);
        this.interferenceFilter.connect(this.interferenceGain);
        this.interferenceGain.connect(this.ctx.destination);

        this.interferenceOsc.start();
    },

    stopNoise() {
        if (this.noiseNode) {
            this.noiseNode.stop();
            this.noiseNode = null;
            this.isPlaying = false;
        }
        if (this.interferenceOsc) {
            this.interferenceOsc.stop();
            this.interferenceOsc = null;
        }
    },

    // Update based on proximity and player intent
    updateStaticDensity(proximity, isPressing) {
        if (!this.filterNode) return;

        const baseFreq = 300;
        const boost = proximity * 400;
        this.filterNode.frequency.value = baseFreq + boost;
        this.gainNode.gain.value = 0.12 + proximity * 0.08;

        // Interference response
        if (this.interferenceGain) {
            if (proximity > 0.15) {
                const interferenceVolume = proximity * 0.05;

                if (isPressing) {
                    // Pressing — harsher interference
                    this.interferenceFilter.frequency.value = 300 + proximity * 200;
                    this.interferenceFilter.Q.value = 8 + proximity * 4;
                    this.interferenceOsc.frequency.value = 150 + proximity * 50;
                } else {
                    // Not pressing — calmer interference
                    this.interferenceFilter.frequency.value = 180 + proximity * 100;
                    this.interferenceFilter.Q.value = 3;
                    this.interferenceOsc.frequency.value = 100 + proximity * 30;
                }

                this.interferenceGain.gain.linearRampToValueAtTime(
                    interferenceVolume,
                    this.ctx.currentTime + 0.1
                );
            } else {
                this.interferenceGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3);
            }
        }
    },

    playSubsonicPulse() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 25;

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.8);
    },

    playAbsorb() {
        if (!this.ctx) return;

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sawtooth';
        osc1.frequency.value = 200;
        osc1.frequency.linearRampToValueAtTime(600, this.ctx.currentTime + 0.15);
        osc1.frequency.linearRampToValueAtTime(150, this.ctx.currentTime + 0.4);

        osc2.type = 'square';
        osc2.frequency.value = 300;
        osc2.frequency.linearRampToValueAtTime(800, this.ctx.currentTime + 0.15);
        osc2.frequency.linearRampToValueAtTime(200, this.ctx.currentTime + 0.4);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.18, this.ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.18, this.ctx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start();
        osc2.start();
        osc1.stop(this.ctx.currentTime + 0.5);
        osc2.stop(this.ctx.currentTime + 0.5);

        setTimeout(() => this.playConsciousnessUnlock(), 200);
    },

    playLetPass() {
        if (!this.ctx) return;

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.value = 400;
        osc1.frequency.linearRampToValueAtTime(600, this.ctx.currentTime + 0.3);
        osc1.frequency.linearRampToValueAtTime(500, this.ctx.currentTime + 0.8);

        osc2.type = 'sine';
        osc2.frequency.value = 600;
        osc2.frequency.linearRampToValueAtTime(900, this.ctx.currentTime + 0.3);
        osc2.frequency.linearRampToValueAtTime(750, this.ctx.currentTime + 0.8);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start();
        osc2.start();
        osc1.stop(this.ctx.currentTime + 1.2);
        osc2.stop(this.ctx.currentTime + 1.2);

        setTimeout(() => this.playConsciousnessUnlock(), 300);
    },

    playVoiceSignal() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 180;

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 1.5);
    },

    playConsciousnessUnlock() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 800;
        osc.frequency.linearRampToValueAtTime(1200, this.ctx.currentTime + 0.2);
        osc.frequency.linearRampToValueAtTime(1000, this.ctx.currentTime + 0.5);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.06, this.ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.06, this.ctx.currentTime + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.6);
    },

    playTransition() {
        if (!this.ctx) return;

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sawtooth';
        osc1.frequency.value = 80;
        osc1.frequency.linearRampToValueAtTime(400, this.ctx.currentTime + 1.0);

        osc2.type = 'sine';
        osc2.frequency.value = 120;
        osc2.frequency.linearRampToValueAtTime(600, this.ctx.currentTime + 1.0);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start();
        osc2.start();
        osc1.stop(this.ctx.currentTime + 1.5);
        osc2.stop(this.ctx.currentTime + 1.5);
    }
};
