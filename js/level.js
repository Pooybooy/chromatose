const Level = {
    tileSize: 32,
    tiles: [],
    width: 0,
    height: 0,
    dust: [],
    objectAngle: 0,
    coreState: 'dormant',
    coreTimer: 0,
    coreProximity: false,

    init() {
        this.tiles = [
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        ];
        this.width = this.tiles[0].length * this.tileSize;
        this.height = this.tiles.length * this.tileSize;

        this.dust = [];
        for (let i = 0; i < 40; i++) {
            this.dust.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height * 0.8,
                size: 0.5 + Math.random() * 1.5,
                speed: 0.1 + Math.random() * 0.3,
                alpha: 0.05 + Math.random() * 0.15
            });
        }

        this.coreState = 'dormant';
        this.coreTimer = 0;
        this.coreProximity = false;
    },

    getTile(x, y) {
        const col = Math.floor(x / this.tileSize);
        const row = Math.floor(y / this.tileSize);
        if (row < 0 || row >= this.tiles.length || col < 0 || col >= this.tiles[0].length) {
            if (row >= this.tiles.length - 1) return 1;
            return 0;
        }
        return this.tiles[row][col];
    },

    isSolid(x, y) {
        return this.getTile(x, y) === 1 || this.getTile(x, y) === 2;
    },

    resolveHorizontal(player) {
        const left = player.worldX - player.width / 2;
        const right = player.worldX + player.width / 2;
        const top = player.worldY - player.height / 2 + 1;
        const bottom = player.worldY + player.height / 2 - 1;

        if (this.isSolid(left, top) || this.isSolid(left, bottom)) {
            const tileRight = (Math.floor(left / this.tileSize) + 1) * this.tileSize;
            player.worldX = tileRight + player.width / 2;
        }

        const newRight = player.worldX + player.width / 2;
        if (this.isSolid(newRight, top) || this.isSolid(newRight, bottom)) {
            const tileLeft = Math.floor(newRight / this.tileSize) * this.tileSize;
            player.worldX = tileLeft - player.width / 2;
        }
    },

    resolveVertical(player) {
        const left = player.worldX - player.width / 2 + 1;
        const right = player.worldX + player.width / 2 - 1;
        const top = player.worldY - player.height / 2;
        const bottom = player.worldY + player.height / 2;

        player.isGrounded = false;

        if (player.velocityY > 0) {
            if (this.isSolid(left, bottom) || this.isSolid(right, bottom)) {
                const tileTop = Math.floor(bottom / this.tileSize) * this.tileSize;
                player.worldY = tileTop - player.height / 2;
                player.velocityY = 0;
                player.isGrounded = true;
            }
        } else if (player.velocityY < 0) {
            if (this.isSolid(left, top) || this.isSolid(right, top)) {
                const tileBottom = (Math.floor(top / this.tileSize) + 1) * this.tileSize;
                player.worldY = tileBottom + player.height / 2;
                player.velocityY = 0;
            }
        }
    },

    updateDust() {
        for (const d of this.dust) {
            d.y -= d.speed;
            if (d.y < -10) {
                d.y = this.height * 0.8;
                d.x = Math.random() * this.width;
            }
        }
        this.objectAngle += 0.003;
    },

    drawParallax(ctx, camera, screenWidth, screenHeight) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, screenWidth, screenHeight);

        const grd = ctx.createRadialGradient(
            screenWidth * 0.5, screenHeight * 0.4, 0,
            screenWidth * 0.5, screenHeight * 0.4, screenWidth * 0.8
        );
        grd.addColorStop(0, 'rgba(15, 12, 25, 1)');
        grd.addColorStop(1, 'rgba(0, 0, 0, 1)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, screenWidth, screenHeight);

        const layer1X = camera.x * 0.03;
        ctx.strokeStyle = 'rgba(20, 18, 35, 0.6)';
        ctx.lineWidth = 2;
        for (let i = -1; i < 4; i++) {
            const x = i * 400 - (layer1X % 400);
            ctx.beginPath();
            ctx.moveTo(x, screenHeight * 0.1);
            ctx.lineTo(x, screenHeight * 0.9);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x + 200, screenHeight * 0.2);
            ctx.lineTo(x + 200, screenHeight * 0.7);
            ctx.stroke();
        }

        const layer2X = camera.x * 0.08;
        ctx.strokeStyle = 'rgba(25, 22, 45, 0.4)';
        ctx.lineWidth = 1;
        for (let i = -1; i < 6; i++) {
            const x = i * 250 - (layer2X % 250);
            const h = 100 + (i * 37 % 150);
            ctx.beginPath();
            ctx.moveTo(x, screenHeight * 0.5);
            ctx.lineTo(x, screenHeight * 0.5 - h);
            ctx.stroke();
        }

        ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
        for (let i = 0; i < 50; i++) {
            const sx = ((i * 7919 + camera.x * 0.01) % screenWidth + screenWidth) % screenWidth;
            const sy = ((i * 6271) % (screenHeight * 0.7));
            const size = (i % 3 === 0) ? 2 : 1;
            ctx.fillRect(sx, sy, size, size);
        }
    },

    draw(ctx, camera) {
        this.updateDust();

        for (const d of this.dust) {
            const sx = d.x - camera.x;
            const sy = d.y - camera.y;
            ctx.fillStyle = `rgba(100, 120, 160, ${d.alpha})`;
            ctx.fillRect(sx, sy, d.size, d.size);
        }

        const startCol = Math.floor(camera.x / this.tileSize);
        const endCol = startCol + Math.ceil(ctx.canvas.width / this.tileSize) + 1;
        const startRow = Math.floor(camera.y / this.tileSize);
        const endRow = startRow + Math.ceil(ctx.canvas.height / this.tileSize) + 1;

        for (let row = startRow; row <= endRow; row++) {
            for (let col = startCol; col <= endCol; col++) {
                const tile = this.getTile(col * this.tileSize, row * this.tileSize);
                if (tile === 0) continue;

                const x = col * this.tileSize - camera.x;
                const y = row * this.tileSize - camera.y;

                if (tile === 1) {
                    ctx.fillStyle = '#08080f';
                    ctx.fillRect(x, y, this.tileSize, this.tileSize);
                } else if (tile === 2) {
                    ctx.fillStyle = '#0f0f1a';
                    ctx.fillRect(x, y, this.tileSize, this.tileSize);

                    ctx.strokeStyle = 'rgba(40, 50, 80, 0.3)';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(x + 0.5, y + 0.5, this.tileSize - 1, this.tileSize - 1);
                }
            }
        }

        this.drawWallGap(ctx, camera);
        this.drawDormantCore(ctx, camera);
        this.drawFocalObject(ctx, camera);
    },

    drawWallGap(ctx, camera) {
        const gapX = 640 - camera.x;
        const gapY = 528 - camera.y;
        const gapWidth = 4;
        const gapHeight = 64;

        ctx.strokeStyle = 'rgba(60, 80, 120, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(gapX, gapY, gapWidth, gapHeight);

        ctx.fillStyle = 'rgba(60, 80, 120, 0.08)';
        ctx.fillRect(gapX, gapY, gapWidth, gapHeight);
    },

    drawDormantCore(ctx, camera) {
        const coreX = 400 - camera.x;
        const coreY = 544 - camera.y;
        const radius = 12;

        if (this.coreState === 'dormant') {
            ctx.fillStyle = 'rgba(40, 50, 70, 0.4)';
            ctx.fillRect(coreX - radius, coreY - radius, radius * 2, radius * 2);

            if (this.coreProximity) {
                ctx.strokeStyle = 'rgba(60, 70, 90, 0.6)';
                ctx.lineWidth = 1;
                ctx.strokeRect(coreX - radius, coreY - radius, radius * 2, radius * 2);
            }
        } else if (this.coreState === 'waking') {
            const pulse = Math.sin(Date.now() * 0.005) * 0.2 + 0.3;
            ctx.fillStyle = `rgba(180, 140, 60, ${pulse})`;
            ctx.fillRect(coreX - radius, coreY - radius, radius * 2, radius * 2);
        } else if (this.coreState === 'alive') {
            ctx.fillStyle = 'rgba(180, 140, 60, 0.6)';
            ctx.fillRect(coreX - radius, coreY - radius, radius * 2, radius * 2);

            ctx.fillStyle = 'rgba(180, 140, 60, 0.15)';
            ctx.fillRect(coreX - radius * 2, coreY - radius * 2, radius * 4, radius * 4);
        } else if (this.coreState === 'shattering') {
            const t = this.coreTimer / 60;
            const alpha = 1 - t;
            ctx.fillStyle = `rgba(200, 200, 220, ${alpha * 0.5})`;
            ctx.fillRect(coreX - radius, coreY - radius, radius * 2, radius * 2);
        } else if (this.coreState === 'void') {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(coreX - radius, coreY - radius, radius * 2, radius * 2);
        }
    },

    drawFocalObject(ctx, camera) {
        const objX = 800 - camera.x;
        const objY = 400 - camera.y;
        const radius = 30;

        ctx.save();
        ctx.translate(objX, objY);
        ctx.rotate(this.objectAngle);

        ctx.strokeStyle = 'rgba(80, 100, 140, 0.3)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
            const a = (Math.PI * 2 / 6) * i;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * radius * 2, Math.sin(a) * radius * 2);
            ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(100, 130, 180, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(100, 130, 180, 0.3)';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.5, 0, Math.PI * 2);
        ctx.stroke();

        const pulse = Math.sin(Date.now() * 0.002) * 0.15 + 0.35;
        ctx.fillStyle = `rgba(120, 160, 220, ${pulse})`;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        ctx.fillStyle = 'rgba(80, 100, 140, 0.06)';
        ctx.beginPath();
        ctx.arc(objX, objY, radius * 3, 0, Math.PI * 2);
        ctx.fill();
    },

    getCorePosition() {
        return { x: 400, y: 544 };
    },

    getWallGapPosition() {
        return { x: 640, y: 528, width: 4, height: 64 };
    },

    getVoiceTriggerX() {
        return 800;
    },

    getSpawnPosition() {
        return { x: 140, y: 544 };
    },

    getObjects() {
        const objects = [];
        const ts = this.tileSize;

        for (let row = 0; row < this.tiles.length; row++) {
            for (let col = 0; col < this.tiles[row].length; col++) {
                const tile = this.tiles[row][col];
                if (tile === 0) continue;
                objects.push({
                    type: tile === 1 ? 'ground' : 'platform',
                    x: col * ts,
                    y: row * ts,
                    width: ts,
                    height: ts,
                    col: col,
                    row: row
                });
            }
        }

        const corePos = this.getCorePosition();
        objects.push({
            type: 'dormant-core',
            x: corePos.x - 12,
            y: corePos.y - 12,
            width: 24,
            height: 24,
            state: this.coreState
        });

        objects.push({
            type: 'focal-object',
            x: 800 - 30,
            y: 400 - 30,
            width: 60,
            height: 60
        });

        const gapPos = this.getWallGapPosition();
        objects.push({
            type: 'wall-gap',
            x: gapPos.x,
            y: gapPos.y,
            width: gapPos.width,
            height: gapPos.height
        });

        objects.push({
            type: 'voice-trigger',
            x: this.getVoiceTriggerX(),
            y: 0,
            width: 1,
            height: this.height
        });

        const spawnPos = this.getSpawnPosition();
        objects.push({
            type: 'spawn',
            x: spawnPos.x - 5,
            y: spawnPos.y - 5,
            width: 10,
            height: 10
        });

        return objects;
    }
};
