// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// odyssey.js: Systems 11 - 20
// 11. Abyssal Rift (Roguelike Waves)   16. Pet Training & Evolution
// 12. Bounty Board (Elite Hunts)       17. Forbidden Bloodline
// 13. Mystery Chests & Keys            18. Mailbox & Redeem Codes
// 14. Hall of Fame / Trophies          19. Interactive World Map
// 15. Idle Mining / Gathering          20. 3D Photo Mode
// ============================================================================

const RIFT_BUFF_CHOICES = [
    { id: "rb_fury", name: "โทสะแห่งอเวจี (ATK +25%)", stat: "atkPct", val: 0.25 },
    { id: "rb_edge", name: "คมดาบเฉียบขาด (CRIT +15%)", stat: "crit", val: 15 },
    { id: "rb_blood", name: "โลหิตดูดกลืน (ดูดเลือด +8%)", stat: "lifesteal", val: 0.08 }
];

const FORBIDDEN_PERKS = [
    { id: "fb_berserk", name: "สายเลือดคลั่ง", desc: "ATK +50% แต่ HP -20%", atkPct: 0.50, hpPct: -0.20 },
    { id: "fb_glass", name: "เนตรสังหาร", desc: "CRIT DMG +80% แต่ DEF -25%", critDmg: 80, defPct: -0.25 },
    { id: "fb_greed", name: "คำสาปแห่งความโลภ", desc: "Gold +75%, EXP +50% แต่ HP -15%", goldPct: 0.75, expPct: 0.50, hpPct: -0.15 }
];

const REDEEM_CODES = {
    ECLIPSE2026: { gold: 5000, gems: 50, stones: 8, keys: 3, msg: "โค้ดพิเศษ ECLIPSE2026" },
    DARKV4: { gold: 3000, gems: 35, stones: 5, rerolls: 2, msg: "โค้ดปลุกพลัง DARKV4" },
    ABYSS3D: { gold: 4000, gems: 40, stones: 6, keys: 2, msg: "โค้ดฉาก 3D ABYSS3D" }
};

const TROPHY_LIST = [
    { id: "tr_kill50", name: "ถ้วยนักล่าแห่งความมืด", req: "สังหาร 50 ตัว", check: () => state.stats.totalKills >= 50, bonus: "ATK +5%" },
    { id: "tr_boss5", name: "ถ้วยผู้ปราบบอส", req: "สังหารบอส 5 ตัว", check: () => state.stats.totalBossKills >= 5, bonus: "HP +8%" },
    { id: "tr_enh7", name: "ถ้วยช่างตีเหล็ก", req: "ตีบวก +7", check: () => state.stats.maxEnhance >= 7, bonus: "CRIT +4%" },
    { id: "tr_gold100k", name: "ถ้วยมหาเศรษฐี", req: "Gold รวม 100,000", check: () => state.stats.totalGoldEarned >= 100000, bonus: "Gold +10%" }
];

function ensureOdysseyState() {
    if (state.riftWave === undefined) state.riftWave = 1;
    if (!state.riftBuffs) state.riftBuffs = [];
    if (!state.bountyTarget) state.bountyTarget = { name: "อสูรเงาระดับ Elite", kills: 0, req: 5, rewardGold: 1500, rewardGems: 15 };
    if (state.chestKeys === undefined) state.chestKeys = 3;
    if (state.miners === undefined) state.miners = 0;
    if (state.lastMineTick === undefined) state.lastMineTick = Date.now();
    if (!state.petLevels) state.petLevels = {};
    if (!state.forbiddenActive) state.forbiddenActive = [];
    if (!state.redeemedCodes) state.redeemedCodes = [];
    if (!state.mailboxClaimed) state.mailboxClaimed = false;
}

function getOdysseyBonuses() {
    ensureOdysseyState();
    const b = { atkPct: 0, hpPct: 0, defPct: 0, crit: 0, critDmg: 0, lifesteal: 0, goldPct: 0, expPct: 0 };

    // 11. Rift temporary buffs
    state.riftBuffs.forEach(rbId => {
        const bf = RIFT_BUFF_CHOICES.find(x => x.id === rbId);
        if (bf) b[bf.stat] += bf.val;
    });

    // 14. Trophy permanent bonuses
    if (state.stats.totalKills >= 50) b.atkPct += 0.05;
    if (state.stats.totalBossKills >= 5) b.hpPct += 0.08;
    if (state.stats.maxEnhance >= 7) b.crit += 4;
    if (state.stats.totalGoldEarned >= 100000) b.goldPct += 0.10;

    // 16. Pet Training level bonus
    if (state.equippedPet) {
        const pLv = state.petLevels[state.equippedPet] || 1;
        b.atkPct += (pLv - 1) * 0.04;
        b.hpPct += (pLv - 1) * 0.04;
    }

    // 17. Forbidden Bloodline
    state.forbiddenActive.forEach(fbId => {
        const fb = FORBIDDEN_PERKS.find(x => x.id === fbId);
        if (!fb) return;
        if (fb.atkPct) b.atkPct += fb.atkPct;
        if (fb.hpPct) b.hpPct += fb.hpPct;
        if (fb.defPct) b.defPct += fb.defPct;
        if (fb.critDmg) b.critDmg += fb.critDmg;
        if (fb.goldPct) b.goldPct += fb.goldPct;
        if (fb.expPct) b.expPct += fb.expPct;
    });

    return b;
}

function onOdysseyKill() {
    ensureOdysseyState();
    if (state.bountyTarget && state.bountyTarget.kills < state.bountyTarget.req) {
        state.bountyTarget.kills++;
    }
    if (Math.random() < 0.08) state.chestKeys++;
}

// --- 11. Abyssal Rift ---
function fightRiftWave() {
    ensureOdysseyState();
    const pStats = getPlayerStats();
    const reqPower = state.riftWave * 45;
    if (pStats.atk * 1.4 + pStats.maxHp * 0.08 >= reqPower) {
        state.gold += 350 * state.riftWave;
        state.gems += 4;
        state.riftWave++;
        audioEngine.playUpgradeSuccess();
        showToast(`🌀 ผ่าน Abyssal Rift เวฟ ${state.riftWave - 1}!`);
    } else {
        audioEngine.playUpgradeFail();
        showToast("☠️ พลังยังไม่พอสำหรับเวฟนี้!");
    }
    saveGame(true);
    updateHeaderUI();
    renderOdysseyPanel();
}

function toggleRiftBuff(buffId) {
    ensureOdysseyState();
    if (state.riftBuffs.includes(buffId)) return;
    state.riftBuffs.push(buffId);
    audioEngine.playClick();
    saveGame(true);
    updateHeroUI();
    renderOdysseyPanel();
}

// --- 12. Bounty Board ---
function claimBounty() {
    ensureOdysseyState();
    const b = state.bountyTarget;
    if (b.kills < b.req) return;
    state.gold += b.rewardGold;
    state.gems += b.rewardGems;
    state.chestKeys += 1;
    state.bountyTarget = {
        name: "อสูรล่าค่าหัว Lv." + (state.level + 2),
        kills: 0,
        req: 6 + Math.floor(state.level / 5),
        rewardGold: 1500 + state.level * 120,
        rewardGems: 15 + Math.floor(state.level / 3)
    };
    audioEngine.playQuestClaim();
    showToast("🎯 รับรางวัลค่าหัวสำเร็จ! (+1 กุญแจกล่องสมบัติ)");
    saveGame(true);
    updateHeaderUI();
    renderOdysseyPanel();
}

// --- 13. Mystery Chests ---
function openMysteryChest() {
    ensureOdysseyState();
    if (state.chestKeys < 1) {
        showToast("ไม่มีกุญแจกล่องสมบัติ (ได้จากล่ามอน/ค่าหัว/โค้ด)!");
        return;
    }
    state.chestKeys--;
    const gold = 600 + Math.floor(Math.random() * 1400);
    const stones = 1 + Math.floor(Math.random() * 3);
    state.gold += gold;
    state.stones += stones;
    audioEngine.playGacha();
    if (Math.random() < 0.45) {
        const rarity = pickWeightedRarity({ common: 0, uncommon: 25, rare: 40, epic: 25, legendary: 8, mythic: 2 });
        const pool = GAME_DATA.equipment.filter(e => e.rarity === rarity);
        const item = pool[Math.floor(Math.random() * pool.length)];
        state.inventory.push(createItemInstance(item.id, 0));
        showToast(`📦 เปิดกล่องได้ ${item.name} + ${gold}G!`);
    } else {
        showToast(`📦 เปิดกล่องได้ +${gold}G และ +${stones} หินตีบวก!`);
    }
    saveGame(true);
    updateHeaderUI();
    renderInventory();
    renderOdysseyPanel();
}

// --- 15. Idle Mining ---
function hireMiner() {
    ensureOdysseyState();
    const cost = 500 * (state.miners + 1);
    if (state.gold < cost) {
        showToast(`ต้องใช้ ${formatNum(cost)} Gold จ้างคนงาน!`);
        return;
    }
    state.gold -= cost;
    state.miners++;
    audioEngine.playUpgradeSuccess();
    saveGame(true);
    updateHeaderUI();
    renderOdysseyPanel();
}

function collectIdleMining() {
    ensureOdysseyState();
    if (state.miners <= 0) return;
    const elapsedSec = Math.floor((Date.now() - state.lastMineTick) / 1000);
    if (elapsedSec < 5) {
        showToast("กำลังขุดแร่อยู่ รอสักครู่นะครับ");
        return;
    }
    const goldGain = elapsedSec * state.miners * 8;
    const ironGain = Math.floor((elapsedSec * state.miners) / 10);
    state.lastMineTick = Date.now();
    state.gold += goldGain;
    if (state.materials) state.materials.mat_iron_shard = (state.materials.mat_iron_shard || 0) + ironGain;
    audioEngine.playQuestClaim();
    showToast(`⛏️ เก็บผลผลิตเหมือง: +${formatNum(goldGain)}G, +${ironGain} เศษเหล็ก!`);
    saveGame(true);
    updateHeaderUI();
}

// --- 16. Pet Training ---
function trainCurrentPet() {
    ensureOdysseyState();
    if (!state.equippedPet) return;
    const lv = state.petLevels[state.equippedPet] || 1;
    const cost = 400 * lv;
    if (state.gold < cost) {
        showToast(`ต้องใช้ ${formatNum(cost)} Gold!`);
        return;
    }
    state.gold -= cost;
    state.petLevels[state.equippedPet] = lv + 1;
    audioEngine.playUpgradeSuccess();
    showToast(`🐉 ฝึกฝนคู่หูสำเร็จ! เลื่อนเป็น Lv.${lv + 1}`);
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderOdysseyPanel();
}

// --- 17. Forbidden Bloodline ---
function toggleForbiddenPerk(fbId) {
    ensureOdysseyState();
    const idx = state.forbiddenActive.indexOf(fbId);
    if (idx !== -1) state.forbiddenActive.splice(idx, 1);
    else state.forbiddenActive.push(fbId);
    audioEngine.playAwaken();
    saveGame(true);
    updateHeroUI();
    renderSocialPanel();
}

// --- 18. Mailbox & Redeem Code ---
function claimWelcomeMail() {
    ensureOdysseyState();
    if (state.mailboxClaimed) {
        showToast("รับจดหมายต้อนรับไปแล้ว!");
        return;
    }
    state.mailboxClaimed = true;
    state.gold += 2000;
    state.gems += 30;
    state.chestKeys += 2;
    audioEngine.playQuestClaim();
    showToast("📬 รับของขวัญต้อนรับ: +2,000G, +30💎, +2 กุญแจ!");
    saveGame(true);
    updateHeaderUI();
    renderSocialPanel();
}

function redeemPromoCode() {
    ensureOdysseyState();
    const inp = document.getElementById("redeem-code-input");
    const code = (inp?.value || "").trim().toUpperCase();
    const reward = REDEEM_CODES[code];
    if (!reward) {
        showToast("❌ โค้ดไม่ถูกต้อง! (ลอง ECLIPSE2026 / DARKV4 / ABYSS3D)");
        return;
    }
    if (state.redeemedCodes.includes(code)) {
        showToast("ใช้โค้ดนี้ไปแล้ว!");
        return;
    }
    state.redeemedCodes.push(code);
    state.gold += reward.gold || 0;
    state.gems += reward.gems || 0;
    state.stones += reward.stones || 0;
    state.chestKeys += reward.keys || 0;
    state.rerolls += reward.rerolls || 0;
    audioEngine.playQuestClaim();
    showToast(`🎁 แลกโค้ด ${code} สำเร็จ!`);
    saveGame(true);
    updateHeaderUI();
    renderSocialPanel();
}

// --- 20. 3D Photo Mode ---
function togglePhotoMode() {
    document.body.classList.toggle("photo-mode-active");
    const active = document.body.classList.contains("photo-mode-active");
    showToast(active ? "📸 โหมดถ่ายภาพ 3D เปิดใช้งาน (กดปุ่มอีกครั้งเพื่อออก)" : "ออกจากโหมดถ่ายภาพแล้ว");
}

// ----------------------------------------------------------------------------
// UI RENDERERS
// ----------------------------------------------------------------------------
function renderOdysseyPanel() {
    ensureOdysseyState();
    const el = document.getElementById("ui-odyssey-panel");
    if (!el) return;

    const b = state.bountyTarget;
    el.innerHTML = `
        <div class="sub-card">
            <h4>🌀 Abyssal Rift (เวฟปัจจุบัน: ${state.riftWave})</h4>
            <button class="btn btn-sm btn-crimson" onclick="fightRiftWave()">⚔️ ลุยเวฟที่ ${state.riftWave}</button>
            <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">
                ${RIFT_BUFF_CHOICES.map(bf => `<button class="btn btn-sm ${state.riftBuffs.includes(bf.id) ? "btn-emerald" : ""}" onclick="toggleRiftBuff('${bf.id}')">${bf.name}</button>`).join("")}
            </div>
        </div>
        <div class="sub-card">
            <h4>🎯 กระดานค่าหัว (Bounty Board)</h4>
            <p>${b.name}: <strong>${b.kills} / ${b.req}</strong> • รางวัล ${formatNum(b.rewardGold)}G, ${b.rewardGems}💎, 1🔑</p>
            <button class="btn btn-sm btn-gold" ${b.kills < b.req ? "disabled" : ""} onclick="claimBounty()">รับรางวัลค่าหัว</button>
        </div>
        <div class="sub-card">
            <h4>📦 กล่องสมบัติปริศนา (กุญแจ: ${state.chestKeys} 🔑)</h4>
            <button class="btn btn-sm btn-arcane" onclick="openMysteryChest()">เปิดกล่องสมบัติ (1 🔑)</button>
        </div>
        <div class="sub-card">
            <h4>⛏️ เหมืองแร่อัตโนมัติ (คนงาน: ${state.miners})</h4>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="btn btn-sm btn-gold" onclick="hireMiner()">จ้างคนงาน (${formatNum(500 * (state.miners + 1))}G)</button>
                <button class="btn btn-sm btn-emerald" onclick="collectIdleMining()">เก็บผลผลิตเหมือง</button>
            </div>
        </div>
        <div class="sub-card">
            <h4>🐉 ฝึกฝนคู่หู (Pet Training)</h4>
            <p>คู่หูปัจจุบัน Lv.${state.equippedPet ? (state.petLevels[state.equippedPet] || 1) : 0}</p>
            <button class="btn btn-sm btn-arcane" onclick="trainCurrentPet()">ฝึกฝนคู่หู</button>
        </div>
    `;
}

function renderSocialPanel() {
    ensureOdysseyState();
    const el = document.getElementById("ui-social-panel");
    if (!el) return;

    const mapBtns = GAME_DATA.zones.map(z =>
        `<button class="btn btn-sm ${state.currentZone === z.id ? "btn-gold" : ""}" onclick="selectZone('${z.id}')">🗺️ ${z.name} (Lv.${z.minLevel}+)</button>`
    ).join("");

    const trophiesHtml = TROPHY_LIST.map(t =>
        `<div style="font-size:0.75rem;">${t.check() ? "🏆" : "🔒"} ${t.name} (${t.req}) → ${t.bonus}</div>`
    ).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>🔥 สายเลือดต้องห้าม (Forbidden Bloodline)</h4>
            <div style="display:flex; flex-direction:column; gap:5px;">
                ${FORBIDDEN_PERKS.map(fb => `<button class="btn btn-sm ${state.forbiddenActive.includes(fb.id) ? "btn-crimson" : ""}" onclick="toggleForbiddenPerk('${fb.id}')">${fb.name}: ${fb.desc}</button>`).join("")}
            </div>
        </div>
        <div class="sub-card">
            <h4>📬 จดหมาย & โค้ดรางวัล (Redeem Code)</h4>
            <button class="btn btn-sm btn-emerald" style="margin-bottom:6px;" ${state.mailboxClaimed ? "disabled" : ""} onclick="claimWelcomeMail()">${state.mailboxClaimed ? "รับจดหมายแล้ว ✅" : "รับของขวัญต้อนรับ (2,000G + 30💎)"}</button>
            <div style="display:flex; gap:6px;">
                <input id="redeem-code-input" placeholder="ECLIPSE2026 / DARKV4" style="flex:1; padding:5px; background:#0b0b12; color:#fff; border:1px solid var(--border-dark); border-radius:6px;">
                <button class="btn btn-sm btn-gold" onclick="redeemPromoCode()">แลกโค้ด</button>
            </div>
        </div>
        <div class="sub-card">
            <h4>🏛️ พิพิธภัณฑ์ถ้วยรางวัล (Hall of Fame)</h4>
            ${trophiesHtml}
        </div>
        <div class="sub-card">
            <h4>🗺️ แผนที่โลก (Quick Warp)</h4>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">${mapBtns}</div>
        </div>
        <div class="sub-card">
            <h4>📸 โหมดถ่ายภาพ 3D</h4>
            <button class="btn btn-sm btn-arcane" onclick="togglePhotoMode()">เปิด/ปิดโหมดซ่อน HUD ถ่ายรูป</button>
        </div>
    `;
}
