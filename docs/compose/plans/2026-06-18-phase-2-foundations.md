# Phase 2 "2D Flatland" Foundations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use compose:subagent (recommended) or compose:execute to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Phase 2 foundations — gravity, tilemap collision, camera, parallax, moral system, voice cipher, new audio layers, and one showcase room.

**Architecture:** Extend existing Phase 1 files (game.js, player.js, audio.js, voice.js) with Phase 2 state and capabilities. Add two new files (level.js, moral.js) for tilemap/collision and moral tracking. Modular plain `<script>` tags, no ES modules, no build step.

**Tech Stack:** HTML5 Canvas, vanilla JavaScript, WebAudio API

---

## File Structure

### Files to Modify
- `js/game.js` — Add phase state, camera Y-axis, parallax background rendering, level integration
- `js/player.js` — Add gravity, jump, ground collision, worldY, velocityY, isGrounded
- `js/audio.js` — Add startDrone(), playGlassRing() for Phase 2 ambient audio
- `js/voice.js` — Add vowelCipher() function, swap to cipher mode in Phase 2
- `index.html` — Add script tags for level.js and moral.js

### Files to Create
- `js/level.js` — Tilemap array, tile collision detection, camera follows player (X and Y), 2-layer parallax background
- `js/moral.js` — Moral score integer, addRestorer(), addDevourer(), applyEnvironmentState()

---

## Task 1: Add Phase State to game.js

**Covers:** Phase transition management

**Files:**
- Modify: `js/game.js`

- [ ] **Step 1: Add phase property to Game object**

```javascript
const Game = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    camera: { x: 0, y: 0 },
    phase: '1D', // '1D' or '2D'
    // ... rest of existing properties
```

- [ ] **Step 2: Add phase transition method**

```javascript
    transitionTo2D() {
        this.phase = '2D';
        Player.init2D(this.width, this.height);
        Audio.startDrone();
        Voice.setCipherMode(true);
        Level.init();
        document.title = 'CHROMATOSE — 2D Flatland';
    },
```

- [ ] **Step 3: Update loop to handle both phases**

```javascript
    loop() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        if (this.phase === '1D') {
            // Existing 1D rendering
            this.ctx.strokeStyle = 'rgba(50, 70, 100, 0.3)';
            this.ctx.beginPath();
            this.ctx.moveTo(0, this.height / 2);
            this.ctx.lineTo(this.width, this.height / 2);
            this.ctx.stroke();

            Player.update();
            this.updateCamera();
            Player.draw(this.ctx, this.camera.x);

            Voice.update(Player.worldX);
            Voice.draw(this.ctx, this.height, this.camera.x);
        } else {
            // Phase 2 rendering
            Level.drawParallax(this.ctx, this.camera, this.width, this.height);
            Moral.applyEnvironmentState(this.ctx, this);
            Level.draw(this.ctx, this.camera);
            Player.update();
            this.updateCamera();
            Player.draw(this.ctx, this.camera);
            Voice.update(Player.worldX);
            Voice.draw(this.ctx, this.height, this.camera);
        }

        requestAnimationFrame(() => this.loop());
    }
```

- [ ] **Step 4: Update camera to follow Y in 2D**

```javascript
    updateCamera() {
        this.camera.x = Player.worldX - this.width / 2;
        if (this.camera.x < 0) this.camera.x = 0;

        if (this.phase === '2D') {
            this.camera.y = Player.worldY - this.height / 2;
            if (this.camera.y < 0) this.camera.y = 0;
        }
    },
```

- [ ] **Step 5: Test Phase 1 still works**

Open index.html. Player should move left/right on horizontal axis. No gravity. Phase displays as '1D' in console.

- [ ] **Step 6: Commit**

```bash
git add js/game.js
git commit -m "feat: add phase state management to game.js"
```

---

## Task 2: Add Gravity and Jump to player.js

**Covers:** Platforming feel, floaty jump, generous coyote time

**Files:**
- Modify: `js/player.js`

- [ ] **Step 1: Add 2D properties to Player object**

```javascript
const Player = {
    worldX: 0,
    worldY: 0,
    y: 0,
    speed: 4,
    trail: [],
    trailLength: 20,

    // Phase 2 properties
    velocityY: 0,
    isGrounded: false,
    gravity: 0.35,
    jumpForce: -8.5,
    coyoteTime: 8,
    coyoteTimer: 0,
    jumpBufferTime: 6,
    jumpBufferTimer: 0,
    width: 12,
    height: 12,
```

- [ ] **Step 2: Add init2D method**

```javascript
    init2D(gameWidth, gameHeight) {
        this.worldY = gameHeight / 2;
        this.velocityY = 0;
        this.isGrounded = false;
    },
```

- [ ] **Step 3: Add gravity and jump logic to update()**

```javascript
    update() {
        // Horizontal movement (existing)
        if (Input.isDown('a') || Input.isDown('ArrowLeft')) {
            this.worldX -= this.speed;
        }
        if (Input.isDown('d') || Input.isDown('ArrowRight')) {
            this.worldX += this.speed;
        }

        if (Game.phase === '2D') {
            // Gravity
            this.velocityY += this.gravity;
            this.worldY += this.velocityY;

            // Ground collision (will be replaced by tilemap collision)
            const groundY = Game.height - 50;
            if (this.worldY + this.height / 2 >= groundY) {
                this.worldY = groundY - this.height / 2;
                this.velocityY = 0;
                this.isGrounded = true;
                this.coyoteTimer = this.coyoteTime;
            } else {
                this.isGrounded = false;
                if (this.coyoteTimer > 0) this.coyoteTimer--;
            }

            // Jump buffer
            if (Input.isDown('w') || Input.isDown(' ') || Input.isDown('ArrowUp')) {
                this.jumpBufferTimer = this.jumpBufferTime;
            } else {
                if (this.jumpBufferTimer > 0) this.jumpBufferTimer--;
            }

            // Jump execution
            if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
                this.velocityY = this.jumpForce;
                this.isGrounded = false;
                this.coyoteTimer = 0;
                this.jumpBufferTimer = 0;
            }

            // Variable jump height (release early = lower jump)
            if (!(Input.isDown('w') || Input.isDown(' ') || Input.isDown('ArrowUp')) && this.velocityY < -2) {
                this.velocityY = -2;
            }
        }

        // Clamp to bounds
        if (this.worldX < 0) this.worldX = 0;

        // Store trail positions (world-space)
        this.trail.push({ x: this.worldX, y: this.worldY });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }
    },
```

- [ ] **Step 4: Update draw() for 2D rendering**

```javascript
    draw(ctx, camera) {
        const screenX = this.worldX - camera.x;
        const screenY = this.worldY - camera.y;

        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            const trailScreenX = this.trail[i].x - camera.x;
            const trailScreenY = this.trail[i].y - camera.y;
            ctx.fillStyle = `rgba(180, 220, 255, ${alpha * 0.5})`;
            ctx.fillRect(trailScreenX - 1, trailScreenY - 1, 2, 2);
        }

        // Draw player pixel
        ctx.fillStyle = '#b4dcff';
        ctx.fillRect(screenX - this.width / 2, screenY - this.height / 2, this.width, this.height);
    }
```

- [ ] **Step 5: Test jump feel**

Set Game.phase = '2D' temporarily. Player should fall with gravity, jump with floaty feel, have coyote time and jump buffering.

- [ ] **Step 6: Commit**

```bash
git add js/player.js
git commit -m "feat: add gravity, jump, and coyote time to player.js"
```

---

## Task 3: Build level.js with Tilemap and Collision

**Covers:** Tilemap collision, camera following, parallax background

**Files:**
- Create: `js/level.js`
- Modify: `index.html` (add script tag)

- [ ] **Step 1: Create level.js with tilemap structure**

```javascript
const Level = {
    tileSize: 32,
    tiles: [],
    width: 0,
    height: 0,

    init() {
        // Showcase room tilemap (0 = air, 1 = solid, 2 = platform)
        this.tiles = [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        ];
        this.width = this.tiles[0].length * this.tileSize;
        this.height = this.tiles.length * this.tileSize;
    },

    getTile(x, y) {
        const col = Math.floor(x / this.tileSize);
        const row = Math.floor(y / this.tileSize);
        if (row < 0 || row >= this.tiles.length || col < 0 || col >= this.tiles[0].length) {
            return 1; // Out of bounds = solid
        }
        return this.tiles[row][col];
    },

    isSolid(x, y) {
        return this.getTile(x, y) === 1;
    },

    draw(ctx, camera) {
        const startCol = Math.floor(camera.x / this.tileSize);
        const endCol = startCol + Math.ceil(ctx.canvas.width / this.tileSize) + 1;
        const startRow = Math.floor(camera.y / this.tileSize);
        const endRow = startRow + Math.ceil(ctx.canvas.height / this.tileSize) + 1;

        for (let row = startRow; row <= endRow; row++) {
            for (let col = startCol; col <= endCol; col++) {
                const tile = this.getTile(col * this.tileSize, row * this.tileSize);
                if (tile === 1) {
                    ctx.fillStyle = '#1a1a2e';
                    ctx.fillRect(
                        col * this.tileSize - camera.x,
                        row * this.tileSize - camera.y,
                        this.tileSize,
                        this.tileSize
                    );
                } else if (tile === 2) {
                    ctx.fillStyle = '#16213e';
                    ctx.fillRect(
                        col * this.tileSize - camera.x,
                        row * this.tileSize - camera.y,
                        this.tileSize,
                        this.tileSize
                    );
                }
            }
        }
    },

    drawParallax(ctx, camera, screenWidth, screenHeight) {
        // Layer 1 - slow
        const layer1Offset = camera.x * 0.2;
        ctx.fillStyle = 'rgba(20, 20, 40, 0.5)';
        for (let i = -1; i < screenWidth / 200 + 2; i++) {
            ctx.fillRect(i * 200 - (layer1Offset % 200), screenHeight * 0.3, 100, screenHeight * 0.7);
        }

        // Layer 2 - faster
        const layer2Offset = camera.x * 0.5;
        ctx.fillStyle = 'rgba(30, 30, 60, 0.3)';
        for (let i = -1; i < screenWidth / 150 + 2; i++) {
            ctx.fillRect(i * 150 - (layer2Offset % 150), screenHeight * 0.5, 80, screenHeight * 0.5);
        }
    }
};
```

- [ ] **Step 2: Add collision method to Level**

```javascript
    checkCollision(x, y, width, height) {
        // Check all corners and edges of the player
        const left = x - width / 2;
        const right = x + width / 2;
        const top = y - height / 2;
        const bottom = y + height / 2;

        // Check tile at each corner
        if (this.isSolid(left, top) || this.isSolid(right, top) ||
            this.isSolid(left, bottom) || this.isSolid(right, bottom)) {
            return true;
        }
        return false;
    },

    resolveCollision(player) {
        const left = player.worldX - player.width / 2;
        const right = player.worldX + player.width / 2;
        const top = player.worldY - player.height / 2;
        const bottom = player.worldY + player.height / 2;

        // Check vertical collision
        if (player.velocityY > 0) {
            // Falling
            if (this.isSolid(left, bottom) || this.isSolid(right, bottom)) {
                const tileY = Math.floor(bottom / this.tileSize) * this.tileSize;
                player.worldY = tileY - player.height / 2;
                player.velocityY = 0;
                player.isGrounded = true;
                player.coyoteTimer = player.coyoteTime;
            }
        } else if (player.velocityY < 0) {
            // Jumping
            if (this.isSolid(left, top) || this.isSolid(right, top)) {
                const tileY = (Math.floor(top / this.tileSize) + 1) * this.tileSize;
                player.worldY = tileY + player.height / 2;
                player.velocityY = 0;
            }
        }

        // Check horizontal collision
        if (Input.isDown('a') || Input.isDown('ArrowLeft')) {
            if (this.isSolid(left, top) || this.isSolid(left, bottom)) {
                const tileX = (Math.floor(left / this.tileSize) + 1) * this.tileSize;
                player.worldX = tileX + player.width / 2;
            }
        }
        if (Input.isDown('d') || Input.isDown('ArrowRight')) {
            if (this.isSolid(right, top) || this.isSolid(right, bottom)) {
                const tileX = Math.floor(right / this.tileSize) * this.tileSize;
                player.worldX = tileX - player.width / 2;
            }
        }
    }
```

- [ ] **Step 3: Add level.js script tag to index.html**

```html
    <canvas id="game"></canvas>
    <script src="js/input.js"></script>
    <script src="js/player.js"></script>
    <script src="js/audio.js"></script>
    <script src="js/voice.js"></script>
    <script src="js/level.js"></script>
    <script src="js/moral.js"></script>
    <script src="js/game.js"></script>
```

- [ ] **Step 4: Update Player.update() to use Level collision**

Replace the hardcoded ground collision in player.js with:

```javascript
        if (Game.phase === '2D') {
            // Gravity
            this.velocityY += this.gravity;
            this.worldY += this.velocityY;

            // Tilemap collision
            Level.resolveCollision(this);

            // Coyote time
            if (!this.isGrounded) {
                if (this.coyoteTimer > 0) this.coyoteTimer--;
            }

            // Jump buffer
            if (Input.isDown('w') || Input.isDown(' ') || Input.isDown('ArrowUp')) {
                this.jumpBufferTimer = this.jumpBufferTime;
            } else {
                if (this.jumpBufferTimer > 0) this.jumpBufferTimer--;
            }

            // Jump execution
            if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
                this.velocityY = this.jumpForce;
                this.isGrounded = false;
                this.coyoteTimer = 0;
                this.jumpBufferTimer = 0;
            }

            // Variable jump height
            if (!(Input.isDown('w') || Input.isDown(' ') || Input.isDown('ArrowUp')) && this.velocityY < -2) {
                this.velocityY = -2;
            }
        }
```

- [ ] **Step 5: Test tilemap collision**

Set Game.phase = '2D'. Player should collide with tiles, stand on platforms, not pass through walls.

- [ ] **Step 6: Commit**

```bash
git add js/level.js index.html js/player.js
git commit -m "feat: add level.js with tilemap collision and parallax"
```

---

## Task 4: Update audio.js with Phase 2 Sounds

**Covers:** Hollow ambient drone, glass ringing tones, crystalline chime

**Files:**
- Modify: `js/audio.js`

- [ ] **Step 1: Add startDrone() method**

```javascript
    startDrone() {
        if (!this.ctx) return;

        // Create hollow ambient drone
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.value = 80;
        osc2.type = 'sine';
        osc2.frequency.value = 120;

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 2);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start();
        osc2.start();

        this.droneOscillators = [osc1, osc2];
        this.droneGain = gain;
    },
```

- [ ] **Step 2: Add stopDrone() method**

```javascript
    stopDrone() {
        if (this.droneGain) {
            this.droneGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1);
            setTimeout(() => {
                if (this.droneOscillators) {
                    this.droneOscillators.forEach(osc => osc.stop());
                    this.droneOscillators = null;
                }
            }, 1000);
        }
    },
```

- [ ] **Step 3: Add playGlassRing() method**

```javascript
    playGlassRing() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 800 + Math.random() * 400; // 800-1200Hz

        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 1.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 1.5);
    },
```

- [ ] **Step 4: Add playCrystallineChime() for Voice events**

```javascript
    playCrystallineChime() {
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 600; // Higher than Phase 1 30Hz

        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.8);
    },
```

- [ ] **Step 5: Update playVoicePulse() to use crystalline chime in Phase 2**

```javascript
    playVoicePulse() {
        if (!this.ctx) return;

        if (Game.phase === '2D') {
            this.playCrystallineChime();
            return;
        }

        // Phase 1 original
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

- [ ] **Step 6: Test audio**

Phase 1 should still play static. Phase 2 should play drone and crystalline chimes.

- [ ] **Step 7: Commit**

```bash
git add js/audio.js
git commit -m "feat: add Phase 2 audio layers to audio.js"
```

---

## Task 5: Update voice.js with Vowel Cipher

**Covers:** Vowel cipher system, Phase 2 Voice lines

**Files:**
- Modify: `js/voice.js`

- [ ] **Step 1: Add cipher mode property**

```javascript
const Voice = {
    triggers: [
        { worldX: 300, glyph: '◊∆◊', active: false },
        { worldX: 800, glyph: '∆◊◊∆', active: false },
        { worldX: 1400, glyph: '◊◊∆◊◊', active: false }
    ],
    activeGlyph: null,
    activeGlyphWorldX: 0,
    glyphTimer: 0,
    glyphDuration: 120,
    cipherMode: false,
```

- [ ] **Step 2: Add vowelCipher() function**

```javascript
    vowelCipher(text) {
        return text.replace(/[aeiouAEIOU]/g, '_');
    },
```

- [ ] **Step 3: Add setCipherMode() method**

```javascript
    setCipherMode(enabled) {
        this.cipherMode = enabled;
        if (enabled) {
            // Phase 2 Voice triggers with cipher text
            this.triggers = [
                { worldX: 400, text: 'The silence grows louder', active: false },
                { worldX: 900, text: 'Memory is a wound that never closes', active: false },
                { worldX: 1500, text: 'We are the space between moments', active: false },
            ];
        }
    },
```

- [ ] **Step 4: Update draw() to render cipher text**

```javascript
    draw(ctx, screenHeight, camera) {
        if (this.activeGlyph && this.glyphTimer > 0) {
            const alpha = Math.min(1, this.glyphTimer / 30);
            const screenX = this.activeGlyphWorldX - camera.x;

            if (this.cipherMode && this.activeText) {
                // Phase 2: Render cipher text
                const cipherText = this.vowelCipher(this.activeText);
                ctx.fillStyle = `rgba(180, 220, 255, ${alpha})`;
                ctx.font = '18px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(cipherText, screenX, screenHeight - 60);
            } else {
                // Phase 1: Render glyph
                ctx.fillStyle = `rgba(100, 180, 255, ${alpha})`;
                ctx.font = '24px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(this.activeGlyph, screenX, screenHeight / 2 - 40);
            }
        }
    }
```

- [ ] **Step 5: Update update() to handle text triggers**

```javascript
    update(playerWorldX) {
        for (const trigger of this.triggers) {
            if (!trigger.active && Math.abs(playerWorldX - trigger.worldX) < 20) {
                trigger.active = true;
                if (this.cipherMode) {
                    this.activeText = trigger.text;
                    this.activeGlyph = trigger.text; // For timer logic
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
```

- [ ] **Step 6: Test cipher**

Phase 1 should show glyphs. Phase 2 should show vowel-replaced text.

- [ ] **Step 7: Commit**

```bash
git add js/voice.js
git commit -m "feat: add vowel cipher system to voice.js"
```

---

## Task 6: Create moral.js for Score Tracking

**Covers:** Moral system, environment tinting

**Files:**
- Create: `js/moral.js`

- [ ] **Step 1: Create moral.js with score tracking**

```javascript
const Moral = {
    score: 0,
    restorerCount: 0,
    devourerCount: 0,

    addRestorer() {
        this.score += 1;
        this.restorerCount++;
    },

    addDevourer() {
        this.score -= 1;
        this.devourerCount++;
    },

    applyEnvironmentState(ctx, game) {
        if (game.phase !== '2D') return;

        // Calculate tint based on moral score
        const restorerStrength = Math.max(0, this.score) / 10;
        const devourerStrength = Math.max(0, -this.score) / 10;

        // Apply tint overlay
        if (restorerStrength > 0) {
            ctx.fillStyle = `rgba(255, 180, 50, ${restorerStrength * 0.15})`;
            ctx.fillRect(0, 0, game.width, game.height);
        } else if (devourerStrength > 0) {
            ctx.fillStyle = `rgba(100, 0, 150, ${devourerStrength * 0.15})`;
            ctx.fillRect(0, 0, game.width, game.height);
        }
    },

    getPath() {
        if (this.score > 3) return 'restorer';
        if (this.score < -3) return 'devourer';
        return 'neutral';
    }
};
```

- [ ] **Step 2: Add moral.js script tag to index.html**

Already added in Task 3.

- [ ] **Step 3: Test moral system**

Call Moral.addRestorer() or Moral.addDevourer() in console. Screen tint should change.

- [ ] **Step 4: Commit**

```bash
git add js/moral.js
git commit -m "feat: create moral.js for score tracking and environment tinting"
```

---

## Task 7: Build Showcase Room

**Covers:** Complete room with platforms, narrow gap, moral interaction, Voice trigger, Sentinel

**Files:**
- Modify: `js/level.js` (update tilemap)

- [ ] **Step 1: Design showcase room tilemap**

Replace the empty tilemap in level.js with:

```javascript
    init() {
        // Showcase room tilemap
        // 0 = air, 1 = solid, 2 = platform, 3 = breakable (restorer), 4 = void (devourer)
        this.tiles = [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,2,2,2,0,0,0,2,2,2,0,0,0,0,2,2,0,0,0,0,0,2,2,2,0,0,0,2,2,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        ];
        this.width = this.tiles[0].length * this.tileSize;
        this.height = this.tiles.length * this.tileSize;
    },
```

- [ ] **Step 2: Add narrow gap tile (type 5) for perspective puzzle**

Add to tilemap between platforms:

```javascript
            [1,2,2,2,0,0,0,2,2,2,0,0,5,5,2,2,0,0,0,0,0,2,2,2,0,0,0,2,2,1],
```

- [ ] **Step 3: Add breakable tile (type 3) for Restorer interaction**

```javascript
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,0,0,0,0,0,0,0,0,0,1],
```

- [ ] **Step 4: Add void tile (type 4) for Devourer interaction**

```javascript
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,0,1],
```

- [ ] **Step 5: Update getTile() to handle new tile types**

```javascript
    getTile(x, y) {
        const col = Math.floor(x / this.tileSize);
        const row = Math.floor(y / this.tileSize);
        if (row < 0 || row >= this.tiles.length || col < 0 || col >= this.tiles[0].length) {
            return 1;
        }
        return this.tiles[row][col];
    },

    isSolid(x, y) {
        const tile = this.getTile(x, y);
        return tile === 1 || tile === 2 || tile === 3 || tile === 5;
    },

    isNarrowGap(x, y) {
        return this.getTile(x, y) === 5;
    },

    isBreakable(x, y) {
        return this.getTile(x, y) === 3;
    },

    isVoid(x, y) {
        return this.getTile(x, y) === 4;
    },
```

- [ ] **Step 6: Add drawTiles() to render different tile types**

```javascript
    draw(ctx, camera) {
        const startCol = Math.floor(camera.x / this.tileSize);
        const endCol = startCol + Math.ceil(ctx.canvas.width / this.tileSize) + 1;
        const startRow = Math.floor(camera.y / this.tileSize);
        const endRow = startRow + Math.ceil(ctx.canvas.height / this.tileSize) + 1;

        for (let row = startRow; row <= endRow; row++) {
            for (let col = startCol; col <= endCol; col++) {
                const tile = this.getTile(col * this.tileSize, row * this.tileSize);
                const x = col * this.tileSize - camera.x;
                const y = row * this.tileSize - camera.y;

                switch (tile) {
                    case 1: // Solid wall
                        ctx.fillStyle = '#1a1a2e';
                        ctx.fillRect(x, y, this.tileSize, this.tileSize);
                        break;
                    case 2: // Platform
                        ctx.fillStyle = '#16213e';
                        ctx.fillRect(x, y, this.tileSize, this.tileSize);
                        break;
                    case 3: // Breakable (restorer target)
                        ctx.fillStyle = Moral.getPath() === 'restorer' ? '#2d4a2e' : '#3a1a1a';
                        ctx.fillRect(x, y, this.tileSize, this.tileSize);
                        break;
                    case 4: // Void (devourer target)
                        ctx.fillStyle = Moral.getPath() === 'devourer' ? '#1a0a2e' : '#2a1a3e';
                        ctx.fillRect(x, y, this.tileSize, this.tileSize);
                        break;
                    case 5: // Narrow gap
                        ctx.fillStyle = '#0a0a1e';
                        ctx.fillRect(x, y, this.tileSize, this.tileSize);
                        break;
                }
            }
        }
    }
```

- [ ] **Step 7: Add moral interaction zones**

Add to level.js:

```javascript
    moralZones: [
        { x: 500, y: 500, type: 'restorer', radius: 50, used: false },
        { x: 700, y: 500, type: 'devourer', radius: 50, used: false },
    ],

    checkMoralInteraction(playerX, playerY) {
        for (const zone of this.moralZones) {
            if (zone.used) continue;
            const dist = Math.sqrt((playerX - zone.x) ** 2 + (playerY - zone.y) ** 2);
            if (dist < zone.radius) {
                zone.used = true;
                if (zone.type === 'restorer') {
                    Moral.addRestorer();
                    // Break breakable tiles
                    this.tiles[17][17] = 0;
                    this.tiles[17][18] = 0;
                    this.tiles[17][19] = 0;
                } else {
                    Moral.addDevourer();
                    // Create void
                    this.tiles[17][25] = 0;
                    this.tiles[17][26] = 0;
                    this.tiles[17][27] = 0;
                }
                return zone.type;
            }
        }
        return null;
    }
```

- [ ] **Step 8: Add Sentinel patrol**

Add to level.js:

```javascript
    sentinels: [
        { x: 300, y: 520, speed: 1, direction: 1, range: 100, startX: 300 }
    ],

    updateSentinels() {
        for (const s of this.sentinels) {
            s.x += s.speed * s.direction;
            if (s.x > s.startX + s.range || s.x < s.startX - s.range) {
                s.direction *= -1;
            }
        }
    },

    drawSentinels(ctx, camera) {
        ctx.fillStyle = 'rgba(255, 50, 50, 0.6)';
        for (const s of this.sentinels) {
            ctx.fillRect(s.x - camera.x - 8, s.y - camera.y - 8, 16, 16);
        }
    },

    checkSentinelCollision(playerX, playerY) {
        for (const s of this.sentinels) {
            const dist = Math.sqrt((playerX - s.x) ** 2 + (playerY - s.y) ** 2);
            if (dist < 20) {
                return true;
            }
        }
        return false;
    }
```

- [ ] **Step 9: Update game.js loop to call new Level methods**

```javascript
        } else {
            // Phase 2 rendering
            Level.drawParallax(this.ctx, this.camera, this.width, this.height);
            Moral.applyEnvironmentState(this.ctx, this);
            Level.draw(this.ctx, this.camera);
            Level.updateSentinels();
            Level.drawSentinels(this.ctx, this.camera);
            Player.update();

            // Check moral interaction
            const moralResult = Level.checkMoralInteraction(Player.worldX, Player.worldY);
            if (moralResult) {
                Audio.playGlassRing();
            }

            // Check sentinel collision
            if (Level.checkSentinelCollision(Player.worldX, Player.worldY)) {
                // Reset player position
                Player.worldX = 100;
                Player.worldY = 500;
            }

            this.updateCamera();
            Player.draw(this.ctx, this.camera);
            Voice.update(Player.worldX);
            Voice.draw(this.ctx, this.height, this.camera);
        }
```

- [ ] **Step 10: Test showcase room**

- Player spawns at top left
- Jump across platforms (5-8 platforms of varying height)
- Slip through narrow gap (perspective puzzle)
- Approach Restorer zone → hold key to stabilize breakable tiles
- Approach Devourer zone → tap key to rip energy and create void
- Sentinel patrols middle area → avoid or get reset
- Voice trigger shows cipher text near bottom

- [ ] **Step 11: Commit**

```bash
git add js/level.js js/game.js
git commit -m "feat: build showcase room with all Phase 2 mechanics"
```

---

## Task 8: Final Integration and Testing

**Covers:** Phase 1 preservation, Phase 2 completeness

**Files:**
- All files

- [ ] **Step 1: Verify Phase 1 still works**

Set `Game.phase = '1D'` in console. Player should move on horizontal axis. No gravity. Glyphs appear.

- [ ] **Step 2: Verify Phase 2 works**

Set `Game.phase = '2D'` in console. Player should:
- Fall with gravity
- Jump with floaty feel
- Collide with tilemap
- See parallax background
- Hear ambient drone
- Interact with moral zones
- Avoid Sentinel
- See cipher text at Voice triggers

- [ ] **Step 3: Add phase transition trigger**

Add to game.js:

```javascript
    checkPhaseTransition() {
        if (this.phase === '1D' && Player.worldX > 1500) {
            this.transitionTo2D();
            Player.worldX = 100;
            Player.worldY = 500;
        }
    }
```

Call in loop() before rendering:

```javascript
    loop() {
        this.checkPhaseTransition();
        // ... rest of loop
    }
```

- [ ] **Step 4: Test full flow**

Start fresh. Move right in 1D. At x=1500, transition to 2D. Player spawns in showcase room. All mechanics work.

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: complete Phase 2 foundations with showcase room"
```

---

## Summary

**Files modified:** game.js, player.js, audio.js, voice.js, index.html
**Files created:** level.js, moral.js

**Phase 2 features implemented:**
- Phase state management (1D → 2D transition)
- Gravity, jump, coyote time, jump buffering
- Tilemap collision with camera following
- 2-layer parallax background
- Ambient drone and glass ringing audio
- Vowel cipher Voice system
- Moral score tracking with environment tinting
- Showcase room with:
  - 5-8 platforms of varying height
  - Narrow gap perspective puzzle
  - Restorer/Devourer moral interaction
  - Voice trigger with cipher text
  - Sentinel patrol hazard

**Phase 1 preserved:** All original functionality intact, reachable by setting phase to '1D'.
