// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY 3D RPG
// online.js: Real-Time Multiplayer Client (WebSocket)
// Features: World Chat, Live Global Leaderboard, Co-op World Boss, Online List
// ============================================================================

const OnlineClient = {
    ws: null,
    connected: false,
    onlineCount: 0,
    players: [],
    leaderboard: [],
    chatHistory: [],
    coopBoss: null,
    serverUrl: "",

    getDefaultUrl() {
        if (location.protocol === "http:" || location.protocol === "https:") {
            const proto = location.protocol === "https:" ? "wss:" : "ws:";
            return `${proto}//${location.host}`;
        }
        return "ws://localhost:8080";
    },

    connect(customUrl) {
        if (this.ws) {
            try { this.ws.close(); } catch {}
        }
        this.serverUrl = (customUrl || this.getDefaultUrl()).trim();

        try {
            this.ws = new WebSocket(this.serverUrl);
        } catch (e) {
            this.connected = false;
            renderOnlinePanel();
            return;
        }

        this.ws.addEventListener("open", () => {
            this.connected = true;
            this.syncProfile();
            showToast("🌐 เชื่อมต่อเซิร์ฟเวอร์ Multiplayer สำเร็จ!");
            renderOnlinePanel();
        });

        this.ws.addEventListener("message", (ev) => {
            let msg;
            try { msg = JSON.parse(ev.data); } catch { return; }

            if (msg.type === "welcome") {
                this.onlineCount = msg.onlineCount || 1;
                this.players = msg.players || [];
                this.leaderboard = msg.leaderboard || [];
                this.chatHistory = msg.chatHistory || [];
                this.coopBoss = msg.boss || null;
                if (window.arena3D && window.arena3D.ready && typeof window.arena3D.updateOnlineAllies === "function") {
                    window.arena3D.updateOnlineAllies(this.players, state.playerName);
                }
                renderOnlinePanel();
            } else if (msg.type === "state_update") {
                this.onlineCount = msg.onlineCount || 0;
                this.players = msg.players || [];
                this.leaderboard = msg.leaderboard || [];
                if (window.arena3D && window.arena3D.ready && typeof window.arena3D.updateOnlineAllies === "function") {
                    window.arena3D.updateOnlineAllies(this.players, state.playerName);
                }
                renderOnlinePanel();
            } else if (msg.type === "chat") {
                this.chatHistory.push(msg.entry);
                if (this.chatHistory.length > 50) this.chatHistory.shift();
                renderOnlinePanel();
            } else if (msg.type === "coop_boss_update") {
                this.coopBoss = msg.boss;
                renderOnlinePanel();
            } else if (msg.type === "coop_boss_defeated") {
                this.coopBoss = msg.boss;
                state.gold += 5000;
                state.gems += 25;
                state.stones += 4;
                audioEngine.playRaceV4();
                showToast(`🎉 [${msg.killer}] ปิดฉาก Co-op World Boss! ทุกคนรับ +5,000G, +25💎`);
                updateHeaderUI();
                renderOnlinePanel();
            }
        });

        this.ws.addEventListener("close", () => {
            this.connected = false;
            renderOnlinePanel();
        });

        this.ws.addEventListener("error", () => {
            this.connected = false;
            renderOnlinePanel();
        });
    },

    syncProfile() {
        if (!this.connected || !this.ws || this.ws.readyState !== 1) return;
        if (!state.playerName) state.playerName = "Hunter-" + Math.floor(1000 + Math.random() * 9000);
        const race = GAME_DATA.races.find(r => r.id === state.raceId) || GAME_DATA.races[0];
        const pStats = getPlayerStats();
        const power = Math.round(pStats.atk * 2 + pStats.def * 1.5 + pStats.maxHp * 0.1);

        this.ws.send(JSON.stringify({
            type: "sync_profile",
            name: state.playerName,
            level: state.level,
            race: race.icon,
            power,
            gold: state.gold
        }));
    },

    sendChat(text) {
        if (!this.connected || !this.ws || this.ws.readyState !== 1) {
            showToast("ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์ออนไลน์!");
            return;
        }
        this.ws.send(JSON.stringify({ type: "chat", text }));
    },

    attackCoopBoss() {
        if (!this.connected || !this.ws || this.ws.readyState !== 1) {
            showToast("ต้องเชื่อมต่อเซิร์ฟเวอร์ก่อนตี Co-op Boss!");
            return;
        }
        if (stamina < 15) {
            showToast("💨 Stamina ไม่พอ!");
            return;
        }
        stamina = Math.max(0, stamina - 15);
        const pStats = getPlayerStats();
        const dmg = Math.round(pStats.atk * pStats.bossDmgMult * (2.2 + Math.random()));
        this.ws.send(JSON.stringify({ type: "coop_boss_attack", dmg }));
        audioEngine.playCrit();
        if (window.arena3D && window.arena3D.ready) window.arena3D.triggerAttack(true, true);
        showToast(`🌍 โจมตี Co-op Boss: ${formatNum(dmg)} DMG`);
    }
};

function sendOnlineChatFromUI() {
    const inp = document.getElementById("online-chat-input");
    if (!inp || !inp.value.trim()) return;
    OnlineClient.sendChat(inp.value.trim());
    inp.value = "";
}

function saveOnlineName() {
    const inp = document.getElementById("online-player-name");
    if (!inp || !inp.value.trim()) return;
    state.playerName = inp.value.trim().slice(0, 22);
    saveGame(true);
    OnlineClient.syncProfile();
    showToast(`เปลี่ยนชื่อผู้เล่นเป็น ${state.playerName}`);
}

function reconnectOnlineCustom() {
    const inp = document.getElementById("online-server-url");
    OnlineClient.connect(inp ? inp.value : undefined);
}

function renderOnlinePanel() {
    const el = document.getElementById("ui-online-panel");
    if (!el) return;
    if (!state.playerName) state.playerName = "Hunter-" + Math.floor(1000 + Math.random() * 9000);

    const statusBadge = OnlineClient.connected
        ? `<span style="color:#4ade80; font-weight:700;">🟢 ออนไลน์ (${OnlineClient.onlineCount} คน)</span>`
        : `<span style="color:#fb7185; font-weight:700;">🔴 ออฟไลน์ (รัน node server.js หรือเชื่อม URL)</span>`;

    const bossHtml = OnlineClient.coopBoss ? `
        <div class="sub-card" style="border-color:var(--accent-crimson);">
            <h4>🌍 ${OnlineClient.coopBoss.name}</h4>
            <div class="bar-label"><span>HP ร่วมทั่วโลก (ปราบแล้ว ${OnlineClient.coopBoss.defeatedCount} ครั้ง)</span><span>${formatNum(OnlineClient.coopBoss.hp)} / ${formatNum(OnlineClient.coopBoss.maxHp)}</span></div>
            <div class="bar-track" style="height:10px; margin-bottom:6px;"><div class="bar-fill bar-boss" style="width:${(OnlineClient.coopBoss.hp / OnlineClient.coopBoss.maxHp) * 100}%"></div></div>
            <button class="btn btn-sm btn-crimson" onclick="OnlineClient.attackCoopBoss()">⚔️ ร่วมมือโจมตีบอสโลก (15 STM)</button>
            <div style="font-size:0.72rem; margin-top:6px; color:var(--text-muted);">
                ${(OnlineClient.coopBoss.topContributors || []).slice(0, 5).map((c, i) => `#${i + 1} ${c.name}: ${formatNum(c.dmg)}`).join(" • ") || "ยังไม่มีผู้โจมตี"}
            </div>
        </div>
    ` : "";

    const chatHtml = OnlineClient.chatHistory.slice(-20).map(c =>
        `<div style="font-size:0.76rem; margin-bottom:3px;"><span style="color:#9391a8;">[${c.time}]</span> <strong style="color:#fde68a;">${c.race} ${c.name} (Lv.${c.level}):</strong> ${c.text}</div>`
    ).join("") || `<div style="font-size:0.75rem; color:var(--text-muted);">ยังไม่มีข้อความแชท</div>`;

    const lbHtml = OnlineClient.leaderboard.slice(0, 10).map((p, i) =>
        `<div style="display:flex; justify-content:space-between; font-size:0.76rem; padding:3px 0; border-bottom:1px solid #1e1e2e;">
            <span><strong>#${i + 1}</strong> ${p.race} ${p.name}</span>
            <span>Lv.${p.level} • ⚡${formatNum(p.power)}</span>
        </div>`
    ).join("") || `<div style="font-size:0.75rem; color:var(--text-muted);">ยังไม่มีข้อมูลอันดับ</div>`;

    el.innerHTML = `
        <div class="sub-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <h4>🌐 ระบบเล่นหลายคน (Multiplayer)</h4>
                ${statusBadge}
            </div>
            <div style="display:flex; gap:6px; margin-bottom:6px;">
                <input id="online-player-name" value="${state.playerName}" placeholder="ชื่อผู้เล่น" style="flex:1; padding:5px; background:#0b0b12; color:#fff; border:1px solid var(--border-dark); border-radius:6px;">
                <button class="btn btn-sm btn-gold" onclick="saveOnlineName()">ตั้งชื่อ</button>
            </div>
            <div style="display:flex; gap:6px;">
                <input id="online-server-url" value="${OnlineClient.serverUrl || OnlineClient.getDefaultUrl()}" placeholder="ws://localhost:8080" style="flex:1; padding:5px; background:#0b0b12; color:#a5f3fc; border:1px solid var(--border-dark); border-radius:6px; font-size:0.74rem;">
                <button class="btn btn-sm btn-emerald" onclick="reconnectOnlineCustom()">เชื่อมต่อ</button>
            </div>
        </div>
        ${bossHtml}
        <div class="sub-card">
            <h4>💬 แชทโลก (World Chat)</h4>
            <div style="background:#0a0a11; border:1px solid var(--border-dark); border-radius:7px; padding:7px; height:120px; overflow-y:auto; margin-bottom:6px;">${chatHtml}</div>
            <div style="display:flex; gap:6px;">
                <input id="online-chat-input" placeholder="พิมพ์ข้อความ..." style="flex:1; padding:5px; background:#0b0b12; color:#fff; border:1px solid var(--border-dark); border-radius:6px;" onkeydown="if(event.key==='Enter') sendOnlineChatFromUI()">
                <button class="btn btn-sm btn-arcane" onclick="sendOnlineChatFromUI()">ส่ง</button>
            </div>
        </div>
        <div class="sub-card">
            <h4>🏆 อันดับผู้เล่นออนไลน์ (Leaderboard)</h4>
            ${lbHtml}
        </div>
    `;
}
