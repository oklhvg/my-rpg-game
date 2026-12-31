// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY 3D RPG
// server.js: Zero-Dependency Real-Time Multiplayer Server (HTTP + WebSocket)
// Features: World Chat, Live Global Leaderboard, Co-op World Boss, Online Users
// Run with: node server.js
// ============================================================================

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 8080;
const PUBLIC_DIR = __dirname;

// Shared Co-op World Boss State
const coopBoss = {
    name: "จอมมารแห่งสุริยคราส (Global Co-op Boss)",
    maxHp: 10000000,
    hp: 10000000,
    defeatedCount: 0,
    contributors: {} // playerId -> { name, dmg }
};

// Connected WebSocket clients & Global Leaderboard
const clients = new Map(); // socket -> { id, name, level, race, power, gold }
const chatHistory = [];
const leaderboard = new Map(); // name -> { name, level, race, power, gold, updatedAt }

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml"
};

// ----------------------------------------------------------------------------
// PURE RFC 6455 WEBSOCKET HELPERS (ZERO EXTERNAL DEPENDENCIES)
// ----------------------------------------------------------------------------
function sendWsFrame(socket, payloadObj) {
    if (!socket || socket.destroyed) return;
    const json = JSON.stringify(payloadObj);
    const data = Buffer.from(json, "utf8");
    const len = data.length;

    let header;
    if (len < 126) {
        header = Buffer.from([0x81, len]);
    } else if (len < 65536) {
        header = Buffer.alloc(4);
        header[0] = 0x81;
        header[1] = 126;
        header.writeUInt16BE(len, 2);
    } else {
        header = Buffer.alloc(10);
        header[0] = 0x81;
        header[1] = 127;
        header.writeBigUInt64BE(BigInt(len), 2);
    }
    try {
        socket.write(Buffer.concat([header, data]));
    } catch (e) {
        // Ignore broken pipe
    }
}

function broadcast(payloadObj) {
    for (const sock of clients.keys()) {
        sendWsFrame(sock, payloadObj);
    }
}

function decodeWsFrames(buffer) {
    const messages = [];
    let offset = 0;
    while (offset + 2 <= buffer.length) {
        const opcode = buffer[offset] & 0x0f;
        if (opcode === 0x08) return { messages, closed: true, rest: Buffer.alloc(0) }; // Close frame
        const masked = (buffer[offset + 1] & 0x80) !== 0;
        let len = buffer[offset + 1] & 0x7f;
        let headerLen = 2;

        if (len === 126) {
            if (offset + 4 > buffer.length) break;
            len = buffer.readUInt16BE(offset + 2);
            headerLen = 4;
        } else if (len === 127) {
            if (offset + 10 > buffer.length) break;
            len = Number(buffer.readBigUInt64BE(offset + 2));
            headerLen = 10;
        }

        const maskLen = masked ? 4 : 0;
        if (offset + headerLen + maskLen + len > buffer.length) break;

        let payload = buffer.subarray(offset + headerLen + maskLen, offset + headerLen + maskLen + len);
        if (masked) {
            const mask = buffer.subarray(offset + headerLen, offset + headerLen + 4);
            const unmasked = Buffer.alloc(len);
            for (let i = 0; i < len; i++) {
                unmasked[i] = payload[i] ^ mask[i % 4];
            }
            payload = unmasked;
        }

        if (opcode === 0x01) {
            messages.push(payload.toString("utf8"));
        }
        offset += headerLen + maskLen + len;
    }
    return { messages, closed: false, rest: buffer.subarray(offset) };
}

function getPublicLeaderboard() {
    return Array.from(leaderboard.values())
        .sort((a, b) => (b.level - a.level) || (b.power - a.power))
        .slice(0, 20);
}

function getOnlinePlayers() {
    return Array.from(clients.values()).map(p => ({
        id: p.id, name: p.name, level: p.level, race: p.race, power: p.power
    }));
}

function getBossSnapshot() {
    const topContributors = Object.values(coopBoss.contributors)
        .sort((a, b) => b.dmg - a.dmg)
        .slice(0, 10);
    return {
        name: coopBoss.name,
        maxHp: coopBoss.maxHp,
        hp: coopBoss.hp,
        defeatedCount: coopBoss.defeatedCount,
        topContributors
    };
}

function handleMessage(socket, msgStr) {
    let msg;
    try {
        msg = JSON.parse(msgStr);
    } catch {
        return;
    }
    const player = clients.get(socket);
    if (!player) return;

    if (msg.type === "sync_profile") {
        player.name = String(msg.name || "Hero").slice(0, 22);
        player.level = Number(msg.level) || 1;
        player.race = String(msg.race || "🧑").slice(0, 4);
        player.power = Math.max(0, Math.round(Number(msg.power) || 0));
        player.gold = Math.max(0, Math.round(Number(msg.gold) || 0));

        leaderboard.set(player.name, {
            name: player.name,
            level: player.level,
            race: player.race,
            power: player.power,
            gold: player.gold,
            updatedAt: Date.now()
        });

        broadcast({
            type: "state_update",
            onlineCount: clients.size,
            players: getOnlinePlayers(),
            leaderboard: getPublicLeaderboard()
        });
    } else if (msg.type === "chat") {
        const text = String(msg.text || "").trim().slice(0, 160);
        if (!text) return;
        const entry = {
            name: player.name,
            level: player.level,
            race: player.race,
            text,
            time: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
        };
        chatHistory.push(entry);
        if (chatHistory.length > 50) chatHistory.shift();
        broadcast({ type: "chat", entry });
    } else if (msg.type === "coop_boss_attack") {
        const dmg = Math.max(1, Math.min(5000000, Math.round(Number(msg.dmg) || 0)));
        coopBoss.hp = Math.max(0, coopBoss.hp - dmg);
        if (!coopBoss.contributors[player.name]) {
            coopBoss.contributors[player.name] = { name: player.name, dmg: 0 };
        }
        coopBoss.contributors[player.name].dmg += dmg;

        if (coopBoss.hp <= 0) {
            coopBoss.defeatedCount++;
            const killer = player.name;
            coopBoss.maxHp = Math.round(coopBoss.maxHp * 1.25);
            coopBoss.hp = coopBoss.maxHp;
            coopBoss.contributors = {};
            broadcast({
                type: "coop_boss_defeated",
                killer,
                defeatedCount: coopBoss.defeatedCount,
                boss: getBossSnapshot()
            });
        } else {
            broadcast({
                type: "coop_boss_update",
                attacker: player.name,
                dmg,
                boss: getBossSnapshot()
            });
        }
    }
}

// ----------------------------------------------------------------------------
// HTTP STATIC SERVER + WEBSOCKET UPGRADE
// ----------------------------------------------------------------------------
const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || "/").split("?")[0];
    const relPath = cleanUrl === "/" ? "index.html" : cleanUrl.replace(/^\/+/, "");
    const filePath = path.join(PUBLIC_DIR, relPath);

    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        return res.end("Forbidden");
    }

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404);
            return res.end("Not Found");
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        res.end(content);
    });
});

server.on("upgrade", (req, socket) => {
    const key = req.headers["sec-websocket-key"];
    if (!key) return socket.destroy();

    const accept = crypto
        .createHash("sha1")
        .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
        .digest("base64");

    socket.write(
        "HTTP/1.1 101 Switching Protocols\r\n" +
        "Upgrade: websocket\r\n" +
        "Connection: Upgrade\r\n" +
        `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
    );

    const id = "p_" + crypto.randomBytes(4).toString("hex");
    clients.set(socket, { id, name: "Hero-" + id.slice(-4), level: 1, race: "🧑", power: 0, gold: 0 });

    // Send initial state
    sendWsFrame(socket, {
        type: "welcome",
        id,
        onlineCount: clients.size,
        players: getOnlinePlayers(),
        leaderboard: getPublicLeaderboard(),
        chatHistory,
        boss: getBossSnapshot()
    });

    let buffer = Buffer.alloc(0);
    socket.on("data", (chunk) => {
        buffer = Buffer.concat([buffer, chunk]);
        const decoded = decodeWsFrames(buffer);
        buffer = decoded.rest;
        if (decoded.closed) {
            socket.end();
            return;
        }
        decoded.messages.forEach(m => handleMessage(socket, m));
    });

    const cleanup = () => {
        clients.delete(socket);
        broadcast({
            type: "state_update",
            onlineCount: clients.size,
            players: getOnlinePlayers(),
            leaderboard: getPublicLeaderboard()
        });
    };
    socket.on("close", cleanup);
    socket.on("error", cleanup);
});

server.listen(PORT, () => {
    console.log(`Eclipse of the Abyss Multiplayer Server running at http://localhost:${PORT}`);
});
