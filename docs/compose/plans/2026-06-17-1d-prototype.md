# 1D Prototype Implementation Plan

> [!NOTE]
> This document may not reflect the current implementation.
> See the final report for up-to-date state:
> [Final Report](../reports/1d-prototype.md)

> **For agentic workers:** REQUIRED SUB-SKILL: Use compose:subagent (recommended) or compose:execute to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable 1D phase of Chromatose — single pixel movement, cosmic static audio, and Voice trigger points with alien glyphs.

**Architecture:** Modular vanilla JS files loaded via `<script>` tags. No build tools, no server required — runs by double-clicking `index.html`.

**Tech Stack:** HTML5 Canvas, vanilla JavaScript, WebAudio API

---

## File Structure

```
chrome-hollow/
├── index.html          # Canvas element, script tags, minimal CSS
├── js/
│   ├── input.js        # Keyboard/touch handling
│   ├── player.js       # Single pixel position, movement, trail
│   ├── audio.js        # WebAudio oscillators, noise loop, Voice pulse
│   ├── voice.js        # Glyph display, trigger points
│   └── game.js         # Game loop, state management, initialization
```

---

### Task 1: Project Scaffold

**Covers:** [S1]

**Files:**
- Create: `index.html`
- Create: `js/game.js`

- [ ] **Step 1: Create index.html with canvas and script tags**

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CHROMATOSE — 1D Phase</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #000; overflow: hidden; }
        canvas { display: block; }
    </style>
</head>
<body>
    <canvas id="game"></canvas>
    <script src="js/input.js"></script>
    <script src="js/player.js"></script>
    <script src="js/audio.js"></script>
    <script src="js/voice.js"></script>
    <script src="js/game.js"></script>
</body>
</html>
```

- [ ] **Step 2: Create js/game.js with basic loop**

```js
const Game = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,

    init() {
        this.canvas = document.getElementById('game');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.loop();
    },

    resize() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
    },

    loop() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.width, this.height);
        requestAnimationFrame(() => this.loop());
    }
};

Game.init();
```

- [ ] **Step 3: Open index.html in browser, verify black screen with no errors**

Expected: Black canvas fills window, no console errors.

- [ ] **Step 4: Commit**

```bash
git add index.html js/game.js
git commit -m "feat: project scaffold with canvas and game loop"
```

---

### Task 2: Input System

**Covers:** [S1]

**Files:**
- Create: `js/input.js`

- [ ] **Step 1: Create js/input.js with keyboard handling**

```js
const Input = {
    keys: {},

    init() {
        window.addEventListener('keydown', (e) => this.keys[e.key] = true);
        window.addEventListener('keyup', (e) => this.keys[e.key] = false);
    },

    isDown(key) {
        return !!this.keys[key];
    }
};

Input.init();
```

- [ ] **Step 2: Add Input.update() call to game.js loop**

In `js/game.js`, inside `loop()` method, add before `requestAnimationFrame`:

```js
Input.update();
```

Also add `update()` method to Input:

```js
update() {
    // Reserved for future input processing
}
```

- [ ] **Step 3: Test — press keys, verify no errors**

Open console, verify `Input.keys` object updates on keypress.

- [ ] **Step 4: Commit**

```bash
git add js/input.js js/game.js
git commit -m "feat: keyboard input system"
```

---

### Task 3: Player Movement

**Covers:** [S1]

**Files:**
- Create: `js/player.js`
- Modify: `js/game.js`

- [ ] **Step 1: Create js/player.js with world-space position and camera**

```js
const Player = {
    worldX: 0,
    y: 0,
    speed: 4,
    trail: [],
    trailLength: 20,

    init(gameWidth, gameHeight) {
        this.worldX = 0;
        this.y = gameHeight / 2;
    },

    update() {
        if (Input.isDown('a') || Input.isDown('ArrowLeft')) {
            this.worldX -= this.speed;
        }
        if (Input.isDown('d') || Input.isDown('ArrowRight')) {
            this.worldX += this.speed;
        }

        // Clamp to bounds
        if (this.worldX < 0) this.worldX = 0;

        // Store trail positions (world-space)
        this.trail.push({ x: this.worldX, y: this.y });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }
    },

    getScreenX(cameraX) {
        return this.worldX - cameraX;
    },

    draw(ctx, cameraX) {
        const screenX = this.getScreenX(cameraX);

        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            const trailScreenX = this.trail[i].x - cameraX;
            ctx.fillStyle = `rgba(180, 220, 255, ${alpha * 0.5})`;
            ctx.fillRect(trailScreenX - 1, this.trail[i].y - 1, 2, 2);
        }

        // Draw player pixel
        ctx.fillStyle = '#b4dcff';
        ctx.fillRect(screenX - 1, this.y - 1, 2, 2);
    }
};
```

- [ ] **Step 2: Initialize and update Player in game.js**

In `js/game.js`, add Camera object and update init/loop:

```js
const Game = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    camera: { x: 0 },

    init() {
        this.canvas = document.getElementById('game');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        Player.init(this.width, this.height);
        this.loop();
    },

    resize() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
    },

    updateCamera() {
        this.camera.x = Player.worldX - this.width / 2;
        if (this.camera.x < 0) this.camera.x = 0;
    },

    loop() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        Player.update();
        this.updateCamera();
        Player.draw(this.ctx, this.camera.x);

        Voice.update(Player.worldX);
        Voice.draw(this.ctx, this.height, this.camera.x);

        requestAnimationFrame(() => this.loop());
    }
};

Game.init();
```

- [ ] **Step 3: Test — press A/D, verify pixel moves and world scrolls**

Player should move left/right, camera follows player, world scrolls. Trail should fade behind player.

- [ ] **Step 4: Commit**

```bash
git add js/player.js js/game.js
git commit -m "feat: player horizontal movement with trail"
```

---

### Task 4: Cosmic Static Audio

**Covers:** [S1]

**Files:**
- Create: `js/audio.js`

- [ ] **Step 1: Create js/audio.js with noise generator**

```js
const Audio = {
    ctx: null,
    noiseNode: null,
    gainNode: null,
    isPlaying: false,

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

        // Low-pass filter for muffled static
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
    }
};
```

- [ ] **Step 2: Start audio on first user interaction in game.js**

In `Game.init()`, add:

```js
const startAudio = () => {
    Audio.init();
    Audio.startNoise();
};
document.addEventListener('click', startAudio, { once: true });
document.addEventListener('keydown', startAudio, { once: true });
```

- [ ] **Step 3: Test — open page, press any key, verify static plays**

Cosmic static should start after first keypress. Click should also trigger.

- [ ] **Step 4: Commit**

```bash
git add js/audio.js js/game.js
git commit -m "feat: procedural cosmic static audio"
```

---

### Task 5: Voice Pulse Audio

**Covers:** [S1]

**Files:**
- Modify: `js/audio.js`

- [ ] **Step 1: Add Voice pulse method to Audio**

```js
playVoicePulse() {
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
```

- [ ] **Step 2: Test — call Audio.playVoicePulse() from console**

Open console, run `Audio.playVoicePulse()`, verify low frequency pulse plays.

- [ ] **Step 3: Commit**

```bash
git add js/audio.js
git commit -m "feat: Voice pulse audio effect"
```

---

### Task 6: Voice Trigger Points

**Covers:** [S1]

**Files:**
- Create: `js/voice.js`

- [ ] **Step 1: Create js/voice.js with world-space trigger zones**

```js
const Voice = {
    triggers: [
        { worldX: 300, glyph: '◊∆◊', active: false },
        { worldX: 800, glyph: '∆◊◊∆', active: false },
        { worldX: 1400, glyph: '◊◊∆◊◊', active: false }
    ],
    activeGlyph: null,
    glyphTimer: 0,
    glyphDuration: 120,

    update(playerWorldX) {
        // Check triggers
        for (const trigger of this.triggers) {
            if (!trigger.active && Math.abs(playerWorldX - trigger.worldX) < 20) {
                trigger.active = true;
                this.activeGlyph = trigger.glyph;
                this.glyphTimer = this.glyphDuration;
                Audio.playVoicePulse();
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
        if (this.activeGlyph && this.glyphTimer > 0) {
            const alpha = Math.min(1, this.glyphTimer / 30);
            ctx.fillStyle = `rgba(100, 180, 255, ${alpha})`;
            ctx.font = '24px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(this.activeGlyph, ctx.canvas.width / 2, screenHeight / 2 - 40);
        }
    }
};
```

- [ ] **Step 2: Update Voice in game.js loop**

In `Game.loop()`, add after Player.update():

```js
Voice.update(Player.x);
Voice.draw(this.ctx, this.height);
```

- [ ] **Step 3: Test — move player to trigger positions, verify glyphs appear and pulse plays**

Move to worldX=300, 800, 1400 — alien glyphs should appear briefly with low pulse sound.

- [ ] **Step 4: Commit**

```bash
git add js/voice.js js/game.js
git commit -m "feat: Voice trigger points with glyph display"
```

---

### Task 7: Polish & Final Test

**Covers:** [S1]

**Files:**
- Modify: `js/game.js`

- [ ] **Step 1: Add screen boundary visualization**

In `Game.loop()`, after drawing background, add:

```js
// Subtle horizontal axis line
this.ctx.strokeStyle = 'rgba(50, 70, 100, 0.3)';
this.ctx.beginPath();
this.ctx.moveTo(0, this.height / 2);
this.ctx.lineTo(this.width, this.height / 2);
this.ctx.stroke();
```

- [ ] **Step 2: Full integration test**

Open index.html, test complete flow:
1. Black screen with subtle axis line
2. Press key — static audio starts
3. Move left/right — pixel moves, trail follows
4. Pass trigger points — glyphs appear, pulse plays
5. No console errors

- [ ] **Step 3: Commit**

```bash
git add js/game.js
git commit -m "feat: 1D phase polish and axis visualization"
```

---

## Verification

1. Open `index.html` in browser (no server needed)
2. Press any key to start audio
3. Use A/D or Arrow keys to move
4. Verify: pixel moves, world scrolls, trail follows
5. Move to trigger positions (worldX=300, 800, 1400)
6. Verify: alien glyphs appear, low pulse plays
7. Check console for errors