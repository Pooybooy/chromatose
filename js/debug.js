const Debug = {
    enabled: false,
    mouseX: 0,
    mouseY: 0,
    mouseWorldX: 0,
    mouseWorldY: 0,
    selectedObject: null,
    copiedFeedback: 0,

    init() {
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
        window.addEventListener('click', (e) => {
            if (this.enabled) {
                this.handleClick();
            }
        });
        window.addEventListener('keydown', (e) => {
            if (this.enabled && e.code === 'KeyC') {
                this.copySummary();
            }
        });
    },

    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.selectedObject = null;
        }
    },

    copySummary() {
        const objects = Level.getObjects();
        const tileSize = Level.tileSize;

        let summary = `CHROMATOSE Room Layout\n`;
        summary += `=======================\n\n`;
        summary += `Grid: ${Level.tiles[0].length}x${Level.tiles.length} tiles (${Level.width}x${Level.height} px)\n`;
        summary += `Tile size: ${tileSize}px\n\n`;

        summary += `Objects:\n`;
        summary += `--------\n`;

        const grouped = {};
        for (const obj of objects) {
            if (!grouped[obj.type]) grouped[obj.type] = [];
            grouped[obj.type].push(obj);
        }

        for (const [type, objs] of Object.entries(grouped)) {
            if (type === 'ground' || type === 'platform') {
                summary += `${type}: ${objs.length} tiles\n`;
                for (const obj of objs) {
                    summary += `  [${obj.col}, ${obj.row}] at (${obj.x}, ${obj.y})\n`;
                }
            } else {
                for (const obj of objs) {
                    summary += `${type}: pos(${obj.x}, ${obj.y})`;
                    if (obj.width) summary += ` size(${obj.width}x${obj.height})`;
                    if (obj.state) summary += ` state(${obj.state})`;
                    summary += `\n`;
                }
            }
        }

        summary += `\nControls:\n`;
        summary += `  A/D or arrows: move\n`;
        summary += `  Space: jump\n`;
        summary += `  E: interact (hold near Dormant Core)\n`;
        summary += `  Tab: toggle debug overlay\n`;
        summary += `  C: copy this summary\n`;

        summary += `\nWhat to look for:\n`;
        summary += `  - Void-heavy loneliness (70-80% empty space)\n`;
        summary += `  - Dormant Core (dark square, hold E to interact)\n`;
        summary += `  - Wall Gap (thin vertical crack, press against it)\n`;
        summary += `  - Focal Object (rotating geometric shape)\n`;
        summary += `  - Voice trigger at x=800 (cipher text appears)\n`;

        navigator.clipboard.writeText(summary).then(() => {
            this.copiedFeedback = 120;
        });
    },

    update(camera) {
        if (!this.enabled) return;
        this.mouseWorldX = this.mouseX + camera.x;
        this.mouseWorldY = this.mouseY + camera.y;
    },

    handleClick() {
        const objects = Level.getObjects();
        let closest = null;
        let closestDist = 32;

        for (const obj of objects) {
            const cx = obj.x + (obj.width || 0) / 2;
            const cy = obj.y + (obj.height || 0) / 2;
            const dist = Math.sqrt((this.mouseWorldX - cx) ** 2 + (this.mouseWorldY - cy) ** 2);

            if (dist < closestDist) {
                closestDist = dist;
                closest = obj;
            }
        }

        this.selectedObject = closest;
    },

    draw(ctx, camera) {
        if (!this.enabled) return;

        const tileSize = Level.tileSize;
        const screenWidth = ctx.canvas.width;
        const screenHeight = ctx.canvas.height;

        const startCol = Math.floor(camera.x / tileSize);
        const endCol = startCol + Math.ceil(screenWidth / tileSize) + 1;
        const startRow = Math.floor(camera.y / tileSize);
        const endRow = startRow + Math.ceil(screenHeight / tileSize) + 1;

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;

        for (let col = startCol; col <= endCol; col++) {
            const x = col * tileSize - camera.x;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, screenHeight);
            ctx.stroke();

            if (col % 2 === 0) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
                ctx.font = '10px monospace';
                ctx.textAlign = 'left';
                ctx.fillText(col.toString(), x + 2, 12);
            }
        }

        for (let row = startRow; row <= endRow; row++) {
            const y = row * tileSize - camera.y;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(screenWidth, y);
            ctx.stroke();

            if (row % 2 === 0) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
                ctx.font = '10px monospace';
                ctx.textAlign = 'left';
                ctx.fillText(row.toString(), 2, y + 12);
            }
        }

        this.drawObjectHighlights(ctx, camera);
        this.drawCursorInfo(ctx, camera);
        this.drawSelectedPanel(ctx, camera);
        this.drawCopiedFeedback(ctx);
    },

    drawObjectHighlights(ctx, camera) {
        const objects = Level.getObjects();

        for (const obj of objects) {
            const x = obj.x - camera.x;
            const y = obj.y - camera.y;
            const w = obj.width || 0;
            const h = obj.height || 0;

            let color = 'rgba(255, 255, 255, 0.3)';

            switch (obj.type) {
                case 'ground':
                    color = 'rgba(255, 100, 100, 0.2)';
                    break;
                case 'platform':
                    color = 'rgba(100, 150, 255, 0.3)';
                    break;
                case 'dormant-core':
                    color = 'rgba(255, 220, 100, 0.5)';
                    break;
                case 'focal-object':
                    color = 'rgba(100, 255, 255, 0.4)';
                    break;
                case 'wall-gap':
                    color = 'rgba(100, 255, 150, 0.4)';
                    break;
                case 'voice-trigger':
                    color = 'rgba(255, 100, 255, 0.4)';
                    break;
                case 'spawn':
                    color = 'rgba(255, 255, 255, 0.3)';
                    break;
            }

            ctx.strokeStyle = color;
            ctx.lineWidth = 2;

            if (obj.type === 'voice-trigger') {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, ctx.canvas.height);
                ctx.stroke();
            } else {
                ctx.strokeRect(x, y, w || tileSize, h || tileSize);
            }

            if (obj.type === 'dormant-core' || obj.type === 'focal-object' || obj.type === 'wall-gap' || obj.type === 'voice-trigger' || obj.type === 'spawn') {
                ctx.fillStyle = color;
                ctx.font = '10px monospace';
                ctx.textAlign = 'left';
                ctx.fillText(obj.type, x, y - 4);
            }
        }
    },

    drawCursorInfo(ctx, camera) {
        const tileSize = Level.tileSize;
        const col = Math.floor(this.mouseWorldX / tileSize);
        const row = Math.floor(this.mouseWorldY / tileSize);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '11px monospace';
        ctx.textAlign = 'left';

        const text = `(${Math.floor(this.mouseWorldX)}, ${Math.floor(this.mouseWorldY)})  [${col}, ${row}]`;
        const textX = this.mouseX + 16;
        const textY = this.mouseY - 8;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(textX - 2, textY - 10, ctx.measureText(text).width + 4, 14);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillText(text, textX, textY);
    },

    drawSelectedPanel(ctx, camera) {
        if (!this.selectedObject) return;

        const obj = this.selectedObject;
        const tileSize = Level.tileSize;

        const lines = [
            `TYPE: ${obj.type}`,
            `POS:  (${obj.x}, ${obj.y})`,
        ];

        if (obj.width !== undefined) {
            const tileW = Math.round(obj.width / tileSize);
            const tileH = Math.round(obj.height / tileSize);
            lines.push(`SIZE: ${obj.width}x${obj.height} (${tileW}x${tileH} tiles)`);
        }

        if (obj.col !== undefined) {
            lines.push(`TILE: col=${obj.col}, row=${obj.row}`);
        }

        if (obj.state !== undefined) {
            lines.push(`STATE: ${obj.state}`);
        }

        const panelX = (obj.x + (obj.width || 0)) - camera.x + 16;
        const panelY = obj.y - camera.y - 16;

        ctx.font = '11px monospace';
        let maxW = 0;
        for (const line of lines) {
            const w = ctx.measureText(line).width;
            if (w > maxW) maxW = w;
        }

        const lineH = 16;
        const padding = 8;
        const totalW = maxW + padding * 2;
        const totalH = lines.length * lineH + padding * 2;

        const clampedX = Math.min(panelX, ctx.canvas.width - totalW - 8);
        const clampedY = Math.max(panelY, 8);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(clampedX, clampedY, totalW, totalH);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(clampedX, clampedY, totalW, totalH);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.textAlign = 'left';
        for (let i = 0; i < lines.length; i++) {
            ctx.fillText(lines[i], clampedX + padding, clampedY + padding + (i + 1) * lineH - 4);
        }
    },

    drawCopiedFeedback(ctx) {
        if (this.copiedFeedback <= 0) return;
        this.copiedFeedback--;

        const alpha = Math.min(1, this.copiedFeedback / 30);
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha * 0.7})`;
        ctx.fillRect(ctx.canvas.width / 2 - 100, ctx.canvas.height / 2 - 20, 200, 40);

        ctx.fillStyle = `rgba(100, 255, 150, ${alpha})`;
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Summary copied to clipboard', ctx.canvas.width / 2, ctx.canvas.height / 2 + 5);
    }
};

Debug.init();
