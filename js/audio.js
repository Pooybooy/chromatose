const Audio = {
    ctx: null,
    noiseNode: null,
    gainNode: null,
    isPlaying: false,
    droneOscillators: null,
    droneGain: null,
    glassInterval: null,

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

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;

        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.value = 0.15;

        this.noiseNode.connect(filter);
        filter.connect(this.gainNode);
        this.gainNode.connect(this.ctx.destination);

        this.noiseNode.start();
        this.isPlaying = true;
    },

    stopNoise() {
        if (this.noiseNode) {
            this.noiseNode.stop();
            this.noiseNode = null;
            this.isPlaying = false;
        }
    },

    startDrone() {
        if (!this.ctx || this.droneOscillators) return;

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.value = 55;
        osc2.type = 'sine';
        osc2.frequency.value = 82.5;

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.06, this.ctx.currentTime + 3);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start();
        osc2.start();

        this.droneOscillators = [osc1, osc2];
        this.droneGain = gain;

        this.startGlassTones();
    },

    stopDrone() {
        if (this.droneGain) {
            this.droneGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 2);
            setTimeout(() => {
                if (this.droneOscillators) {
                    this.droneOscillators.forEach(osc => osc.stop());
                    this.droneOscillators = null;
                }
            }, 2000);
        }
        if (this.glassInterval) {
            clearInterval(this.glassInterval);
            this.glassInterval = null;
        }
    },

    startGlassTones() {
        if (this.glassInterval) return;

        const playGlass = () => {
            if (!this.ctx) return;

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.value = 800 + Math.random() * 400;

            gain.gain.setValueAtTime(0, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 2);
        };

        const scheduleNext = () => {
            const delay = 4000 + Math.random() * 8000;
            this.glassInterval = setTimeout(() => {
                playGlass();
                scheduleNext();
            }, delay);
        };

        scheduleNext();
    },

    playCoreChanneling() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 55;
        osc.frequency.linearRampToValueAtTime(70, this.ctx.currentTime + 2);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime + 2);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 2.5);
    },

    playCoreResistance() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.value = 100;
        osc.frequency.linearRampToValueAtTime(150, this.ctx.currentTime + 1);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 1);
    },

    playCoreRestorer() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 800;

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.8);
    },

    playCoreDevourer() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.value = 1200;

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.3);

        setTimeout(() => {
            if (this.droneGain) {
                this.droneGain.gain.linearRampToValueAtTime(0.03, this.ctx.currentTime + 0.5);
                setTimeout(() => {
                    if (this.droneGain) {
                        this.droneGain.gain.linearRampToValueAtTime(0.06, this.ctx.currentTime + 1);
                    }
                }, 1000);
            }
        }, 300);
    },

    playVoicePulse() {
        if (!this.ctx) return;

        if (Game.phase === '2D') {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.value = 600;

            gain.gain.setValueAtTime(0, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 1.2);
            return;
        }

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 30;

        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.5);
    }
};
