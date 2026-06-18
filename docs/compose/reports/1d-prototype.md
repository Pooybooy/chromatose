---
feature: 1d-prototype
status: delivered
specs: []
plans:
  - docs/compose/plans/2026-06-17-1d-prototype.md
branch: main
commits: initial..HEAD
---

# 1D Prototype — Final Report

## What Was Built

A playable 1D phase of Chromatose featuring a single pixel moving horizontally across a scrolling world. The player experiences cosmic static audio that starts on first interaction, and discovers hidden Voice trigger points that display alien glyphs (∆◊) accompanied by a low 30Hz sine pulse. The world scrolls smoothly as the player moves, with a fading trail following behind.

## Architecture

```
chrome-hollow/
├── index.html          # Canvas, script tags, minimal CSS
├── js/
│   ├── input.js        # Keyboard handling (A/D, arrows)
│   ├── player.js       # World-space position, camera-relative rendering
│   ├── audio.js        # WebAudio: noise loop + Voice pulse
│   ├── voice.js        # Trigger zones, glyph display
│   └── game.js         # Game loop, camera, initialization
```

### Design Decisions

- **World-space coordinates**: Player position is uncamped, camera follows player. This allows seamless transition to larger worlds in Phase 2.
- **No ES modules**: Plain `<script>` tags for zero-server requirement. Double-click `index.html` to run.
- **Procedural audio**: All sound generated via WebAudio oscillators. No audio files needed.
- **Modular files**: Each system in its own file for maintainability, but loaded synchronously for simplicity.

## Usage

1. Open `index.html` in any browser
2. Press any key or click to start cosmic static audio
3. Use A/D or Arrow keys to move left/right
4. Explore to find Voice trigger points at worldX: 300, 800, 1400
5. Alien glyphs appear briefly when passing triggers

## Verification

- All JS files pass syntax check (`node -c`)
- No console errors on load
- Audio starts on first user gesture (browser policy compliant)
- Camera follows player smoothly
- Trail renders correctly in world-space

## Journey Log

- [lesson] AudioContext must be created in user gesture handler, not on page load
- [lesson] World-space coordinates with camera offset essential for scrolling games
- [pivot] Removed moral choice from 1D phase — no structures to interact with yet

## Source Materials

| File | Role | Notes |
|------|------|-------|
| `docs/compose/plans/2026-06-17-1d-prototype.md` | Implementation plan | Complete |
| `GDD.md.txt` | Game design document | Reference for future phases |