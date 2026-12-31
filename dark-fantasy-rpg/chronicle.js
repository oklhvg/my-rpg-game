// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// chronicle.js: Systems 1 - 10
// 1. Guild & Guild Tech           6. Alchemy Buff Potions
// 2. Dark Tarot & Set Bonus       7. Altar of Sacrifices
// 3. Dynamic 3D Weather           8. Gem Socketing
// 4. 7-Day Login & Season Pass    9. 3D Wings & Transmog Skins
// 5. Weapon Spirit / Ego          10. Dual Weapon Switch
// ============================================================================

const TAROT_CARDS = [
    { id: "tarot_fool", name: "The Fool", icon: "🃏", set: "fate", bonus: "EXP +10%", stat: { expPct: 0.10 } },
    { id: "tarot_magician", name: "The Magician", icon: "🪄", set: "arcane", bonus: "ATK +8%", stat: { atkPct: 0.08 } },
    { id: "tarot_death", name: "The Death", icon: "💀", set: "abyss", bonus: "CRIT DMG +20%", stat: { critDmg: 20 } },
    { id: "tarot_tower", name: "The Tower", icon: "🗼", set: "abyss", bonus: "ATK +12%", stat: { atkPct: 0.12 } },
    { id: "tarot_sun", name: "The Sun", icon: "☀️", set: "light", bonus: "HP +14%", stat: { hpPct: 0.14 } },
    { id: "tarot_moon", name: "The Moon", icon: "🌙", set: "arcane", bonus: "CRIT +6%", stat: { crit: 6 } },
    { id: "tarot_devil", name: "The Devil", icon: "😈", set: "abyss", bonus: "ดูดเลือด +4%", stat: { lifesteal: 0.04 } },
    { id: "tarot_star", name: "The Star", icon: "⭐", set: "light", bonus: "Gold +15%", stat: { goldPct: 0.15 } }
];

const WEATHER_OPTIONS = [
    { id: "clear", name: "ท้องฟ้ามืดปกติ", icon: "🌑", fogDensity: 0.045, tint: 0x0a0d14, particleColor: 0x94a3b8, dir: 1 },
    { id: "blood_moon", name: "จันทราสีเลือด", icon: "🔴", fogDensity: 0.055, tint: 0x2a060c, particleColor: 0xf43f5e, dir: 1 },
    { id: "blizzard", name: "พายุหิมะคลั่ง", icon: "❄️", fogDensity: 0.068, tint: 0x0b2238, particleColor: 0xe0f2fe, dir: -1 },
    { id: "ash_storm", name: "ฝนเถ้าถ่านอเวจี", icon: "🔥", fogDensity: 0.06, tint: 0x291109, particleColor: 0xfb923c, dir: -1 },
    { id: "arcane_storm", name: "พายุสายฟ้าอาร์เคน", icon: "⚡", fogDensity: 0.052, tint: 0x1b0b2e, particleColor: 0xc084fc, dir: 1 }
];

const ALCHEMY_POTIONS = [
    { id: "pot_atk", name: "ยาโทสะอสูร (+35% ATK)", icon: "🧪", costGold: 350, duration: 90, stat: "atkPct", val: 0.35 },
    { id: "pot_crit", name: "ยาเนตรเหยี่ยว (+18% CRIT)", icon: "🎯", costGold: 400, duration: 90, stat: "crit", val: 18 },
    { id: "pot_exp", name: "ยาปัญญาเรืองรอง (+50% EXP)", icon: "📘", costGold: 500, duration: 120, stat: "expPct", val: 0.50 },
    { id: "pot_gold", name: "ยาโชคลาภทองคำ (+50% Gold)", icon: "🪙", costGold: 500, duration: 120, stat: "goldPct", val: 0.50 }
];

const SOCKET_GEMS = [
    { id: "sg_ruby", name: "ทับทิมโลหิต (ATK +10%)", icon: "🔴", cost: 800, atkPct: 0.10 },
    { id: "sg_sapphire", name: "ไพลินเหมันต์ (HP +12%)", icon: "🔵", cost: 800, hpPct: 0.12 },
    { id: "sg_emerald", name: "มรกตพิฆาต (CRIT +6%)", icon: "🟢", cost: 900, crit: 6 },
    { id: "sg_obsidian", name: "ออบซิเดียน (C.DMG +25%)", icon: "⚫", cost: 1100, critDmg: 25 }
];

const TRANSMOG_SKINS = [
    { id: "skin_crimson", name: "ผ้าคลุมโลหิตทมิฬ", color: 0x991b1b, cost: 0 },
    { id: "skin_gold", name: "อัศวินทองคำศักดิ์สิทธิ์", color: 0xd97706, cost: 1500 },
    { id: "skin_frost", name: "ราชันย์เหมันต์", color: 0x0284c7, cost: 2500 },
    { id: "skin_void", name: "เงาแห่งความว่างเปล่า", color: 0x7e22ce, cost: 3500 },
    { id: "skin_emerald", name: "ผู้พิทักษ์พงไพร", color: 0x15803d, cost: 2000 }
];

const SPIRIT_QUOTES = [
    "เลือดของพวกมันช่างหอมหวาน...",
    "คมดาบของข้ากระหายศึก!",
    "จงฟันให้ลึกกว่านี้!",
    "ความมืดกำลังหลอมรวมกับข้า!"
];

const LOGIN_REWARDS = [
    { day: 1, label: "500G + 2🔮", gold: 500, gems: 5, stones: 2 },
    { day: 2, label: "800G + 10💎", gold: 800, gems: 10, stones: 2 },
    { day: 3, label: "1,200G + 3🔮", gold: 1200, gems: 10, stones: 3 },
    { day: 4, label: "1,500G + 15💎", gold: 1500, gems: 15, stones: 3 },
    { day: 5, label: "2,200G + 5🔮", gold: 2200, gems: 18, stones: 5 },
    { day: 6, label: "3,000G + 25💎", gold: 3000, gems: 25, stones: 5 },
    { day: 7, label: "5,000G + 50💎 + 10🔮", gold: 5000, gems: 50, stones: 10 }
];

function ensureChronicleState() {
    if (!state.guild) state.guild = { name: "Eclipse Order", level: 1, exp: 0, tech: { atk: 0, exp: 0, gold: 0 } };
    if (!state.ownedTarot) state.ownedTarot = ["tarot_fool", "tarot_magician"];
    if (!state.equippedTarot) state.equippedTarot = ["tarot_fool"];
    if (!state.weather) state.weather = "clear";
    if (!state.loginDay) state.loginDay = 0;
    if (!state.lastLoginClaimDate) state.lastLoginClaimDate = "";
    if (state.seasonXp === undefined) state.seasonXp = 0;
    if (!state.seasonClaimed) state.seasonClaimed = [];
    if (!state.spirit) state.spirit = { lv: 1, xp: 0, awakened: false };
    if (!state.activePotions) state.activePotions = {};
    if (!state.altarBlessing) state.altarBlessing = { type: null, timer: 0 };
    if (!state.socketedGems) state.socketedGems = { weapon: null, armor: null };
    if (!state.ownedSkins) state.ownedSkins = ["skin_crimson"];
    if (!state.equippedSkin) state.equippedSkin = "skin_crimson";
    if (state.secondaryWeaponUid === undefined) state.secondaryWeaponUid = null;
}

function getChronicleBonuses() {
    ensureChronicleState();
    const b = { atkPct: 0, hpPct: 0, crit: 0, critDmg: 0, expPct: 0, goldPct: 0, lifesteal: 0 };

    // 1. Guild Tech
    b.atkPct += (state.guild.tech.atk || 0) * 0.05;
    b.expPct += (state.guild.tech.exp || 0) * 0.06;
    b.goldPct += (state.guild.tech.gold || 0) * 0.06;

    // 2. Tarot Cards + Set Bonus (2+ same set)
    const setCounts = {};
    state.equippedTarot.forEach(id => {
        const card = TAROT_CARDS.find(c => c.id === id);
        if (!card) return;
        setCounts[card.set] = (setCounts[card.set] || 0) + 1;
        Object.keys(card.stat).forEach(k => b[k] = (b[k] || 0) + card.stat[k]);
    });
    Object.values(setCounts).forEach(cnt => {
        if (cnt >= 2) b.atkPct += 0.12;
        if (cnt >= 4) b.critDmg += 30;
    });

    // 5. Weapon Spirit
    b.atkPct += (state.spirit.lv - 1) * 0.03;
    b.crit += Math.floor(state.spirit.lv / 3);

    // 6. Active Alchemy Potions
    const now = Date.now();
    Object.entries(state.activePotions).forEach(([potId, endMs]) => {
        if (endMs <= now) return;
        const p = ALCHEMY_POTIONS.find(x => x.id === potId);
        if (p) b[p.stat] = (b[p.stat] || 0) + p.val;
    });

    // 7. Altar Blessing / Curse
    if (state.altarBlessing.timer > Date.now()) {
        if (state.altarBlessing.type === "blessing") {
            b.atkPct += 0.28;
            b.goldPct += 0.25;
        } else if (state.altarBlessing.type === "curse") {
            b.atkPct += 0.40;
            b.hpPct -= 0.15;
        }
    }

    // 8. Socketed Gems
    ["weapon", "armor"].forEach(slot => {
        const gId = state.socketedGems[slot];
        const gem = SOCKET_GEMS.find(g => g.id === gId);
        if (!gem) return;
        if (gem.atkPct) b.atkPct += gem.atkPct;
        if (gem.hpPct) b.hpPct += gem.hpPct;
        if (gem.crit) b.crit += gem.crit;
        if (gem.critDmg) b.critDmg += gem.critDmg;
    });

    return b;
}

function onChronicleKill(enemy, wasCrit) {
    ensureChronicleState();
    // Season Pass XP
    state.seasonXp += enemy.isBoss ? 40 : 8;
    // Weapon Spirit XP
    state.spirit.xp += enemy.isBoss ? 30 : 6;
    const req = state.spirit.lv * 45;
    if (state.spirit.xp >= req) {
        state.spirit.xp -= req;
        state.spirit.lv++;
        addLog(`🔮 วิญญาณอาวุธเลื่อนขั้นเป็น Lv.${state.spirit.lv}!`, "log-loot");
    }
    if (wasCrit && Math.random() < 0.18) {
        const q = SPIRIT_QUOTES[Math.floor(Math.random() * SPIRIT_QUOTES.length)];
        addLog(`🔮 วิญญาณอาวุธ: "${q}"`, "log-sys");
    }
}

// --- 1. Guild Actions ---
function renameGuild() {
    ensureChronicleState();
    const inp = document.getElementById("guild-name-input");
    if (!inp || !inp.value.trim()) return;
    state.guild.name = inp.value.trim().slice(0, 24);
    audioEngine.playClick();
    saveGame(true);
    renderChroniclePanel();
}

function upgradeGuildTech(techKey) {
    ensureChronicleState();
    const lv = state.guild.tech[techKey] || 0;
    const cost = 500 * (lv + 1);
    if (state.gold < cost) {
        showToast(`ต้องใช้ ${formatNum(cost)} Gold!`);
        return;
    }
    state.gold -= cost;
    state.guild.tech[techKey] = lv + 1;
    state.guild.exp += 25;
    if (state.guild.exp >= state.guild.level * 100) {
        state.guild.exp = 0;
        state.guild.level++;
    }
    audioEngine.playUpgradeSuccess();
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderChroniclePanel();
}

// --- 2. Tarot Actions ---
function drawTarotCard() {
    ensureChronicleState();
    if (state.gems < 10) {
        showToast("ต้องใช้ 💎 10 เพื่อจั่วไพ่ทาโรต์!");
        return;
    }
    state.gems -= 10;
    const card = TAROT_CARDS[Math.floor(Math.random() * TAROT_CARDS.length)];
    if (!state.ownedTarot.includes(card.id)) state.ownedTarot.push(card.id);
    audioEngine.playGacha();
    showToast(`🃏 จั่วได้ไพ่ ${card.name}! (${card.bonus})`);
    saveGame(true);
    updateHeaderUI();
    renderChroniclePanel();
}

function toggleTarotEquip(cardId) {
    ensureChronicleState();
    const idx = state.equippedTarot.indexOf(cardId);
    if (idx !== -1) state.equippedTarot.splice(idx, 1);
    else if (state.equippedTarot.length < 4) state.equippedTarot.push(cardId);
    else showToast("สวมใส่ไพ่ทาโรต์ได้สูงสุด 4 ใบ!");
    audioEngine.playClick();
    saveGame(true);
    updateHeroUI();
    renderChroniclePanel();
}

// --- 3. 3D Weather ---
function setWeather3D(weatherId) {
    ensureChronicleState();
    state.weather = weatherId;
    const w = WEATHER_OPTIONS.find(x => x.id === weatherId);
    if (w && window.arena3D && window.arena3D.ready && typeof window.arena3D.applyWeather === "function") {
        window.arena3D.applyWeather(w);
    }
    audioEngine.playClick();
    showToast(`🌦️ เปลี่ยนสภาพอากาศเป็น ${w.name}`);
    saveGame(true);
    renderChroniclePanel();
}

// --- 4. Login & Season Pass ---
function claimDailyLogin() {
    ensureChronicleState();
    const today = new Date().toDateString();
    if (state.lastLoginClaimDate === today) {
        showToast("รับรางวัลล็อกอินวันนี้ไปแล้ว!");
        return;
    }
    state.lastLoginClaimDate = today;
    state.loginDay = (state.loginDay % 7) + 1;
    const r = LOGIN_REWARDS[state.loginDay - 1];
    state.gold += r.gold;
    state.gems += r.gems;
    state.stones += r.stones;
    audioEngine.playQuestClaim();
    showToast(`🎁 ล็อกอินวันที่ ${state.loginDay}: +${r.label}`);
    saveGame(true);
    updateHeaderUI();
    renderChroniclePanel();
}

function claimSeasonTier(tier) {
    ensureChronicleState();
    if (state.seasonClaimed.includes(tier)) return;
    if (state.seasonXp < tier * 60) return;
    state.seasonClaimed.push(tier);
    state.gold += 500 * tier;
    state.gems += 8 * tier;
    state.stones += 2;
    audioEngine.playQuestClaim();
    showToast(`🎖️ รับรางวัล Season Pass ระดับ ${tier}!`);
    saveGame(true);
    updateHeaderUI();
    renderChroniclePanel();
}

// --- 6. Alchemy Potions ---
function drinkAlchemyPotion(potId) {
    ensureChronicleState();
    const p = ALCHEMY_POTIONS.find(x => x.id === potId);
    if (!p || state.gold < p.costGold) {
        showToast("Gold ไม่เพียงพอ!");
        return;
    }
    state.gold -= p.costGold;
    state.activePotions[potId] = Date.now() + p.duration * 1000;
    audioEngine.playQuestClaim();
    showToast(`🧪 ดื่ม ${p.name} นาน ${p.duration} วินาที!`);
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderAlchemyPanel();
}

// --- 7. Altar of Sacrifices ---
function sacrificeAtAltar() {
    ensureChronicleState();
    if (state.gold < 750) {
        showToast("ต้องบูชาอย่างน้อย 750 Gold!");
        return;
    }
    state.gold -= 750;
    const isBless = Math.random() < 0.6;
    state.altarBlessing = {
        type: isBless ? "blessing" : "curse",
        timer: Date.now() + 90 * 1000
    };
    audioEngine.playAwaken();
    if (isBless) showToast("🏛️ ได้รับพรเทพมืด! ATK +28%, Gold +25% (90s)");
    else showToast("🩸 ได้รับคำสาปคลั่ง! ATK +40%, HP -15% (90s)");
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderAlchemyPanel();
}

// --- 8. Gem Socketing ---
function socketGem(slot, gemId) {
    ensureChronicleState();
    const gem = SOCKET_GEMS.find(g => g.id === gemId);
    if (!gem || state.gold < gem.cost) {
        showToast("Gold ไม่พอซื้ออัญมณี!");
        return;
    }
    state.gold -= gem.cost;
    state.socketedGems[slot] = gemId;
    audioEngine.playUpgradeSuccess();
    showToast(`💎 ฝัง ${gem.name} ลงใน${slot === "weapon" ? "อาวุธ" : "ชุดเกราะ"}!`);
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderAlchemyPanel();
}

// --- 9. 3D Transmog Skin ---
function applyTransmogSkin(skinId) {
    ensureChronicleState();
    const skin = TRANSMOG_SKINS.find(s => s.id === skinId);
    if (!skin) return;
    if (!state.ownedSkins.includes(skinId)) {
        if (state.gold < skin.cost) {
            showToast(`ต้องใช้ ${formatNum(skin.cost)} Gold!`);
            return;
        }
        state.gold -= skin.cost;
        state.ownedSkins.push(skinId);
    }
    state.equippedSkin = skinId;
    if (window.arena3D && window.arena3D.ready && typeof window.arena3D.applyTransmog === "function") {
        window.arena3D.applyTransmog(skin.color);
    }
    audioEngine.playClick();
    showToast(`🪽 เปลี่ยนชุด Transmog เป็น ${skin.name}`);
    saveGame(true);
    updateHeaderUI();
    renderAlchemyPanel();
}

// --- 10. Dual Weapon Switch ---
function setSecondaryWeapon() {
    ensureChronicleState();
    const invWeapons = state.inventory.filter(inst => {
        const b = GAME_DATA.equipment.find(e => e.id === inst.itemId);
        return b && b.slot === "weapon" && inst.uid !== state.equipped.weapon;
    });
    if (invWeapons.length === 0) {
        showToast("ต้องมีอาวุธสำรองอีก 1 ชิ้นในกระเป๋าก่อน!");
        return;
    }
    state.secondaryWeaponUid = invWeapons[0].uid;
    audioEngine.playClick();
    showToast("🗡️ ตั้งค่าอาวุธสำรองเรียบร้อย!");
    saveGame(true);
    renderAlchemyPanel();
}

function swapDualWeapon() {
    ensureChronicleState();
    if (!state.secondaryWeaponUid) {
        showToast("ยังไม่ได้ตั้งค่าอาวุธสำรอง!");
        return;
    }
    const tmp = state.equipped.weapon;
    state.equipped.weapon = state.secondaryWeaponUid;
    state.secondaryWeaponUid = tmp;
    audioEngine.playSlash();
    showToast("🔄 สลับอาวุธคู่เรียบร้อย!");
    saveGame(true);
    updateHeroUI();
    renderAlchemyPanel();
}

// ----------------------------------------------------------------------------
// UI RENDERERS
// ----------------------------------------------------------------------------
function renderChroniclePanel() {
    ensureChronicleState();
    const el = document.getElementById("ui-chronicle-panel");
    if (!el) return;

    const tarotHtml = TAROT_CARDS.filter(c => state.ownedTarot.includes(c.id)).map(c => {
        const eq = state.equippedTarot.includes(c.id);
        return `<button class="btn btn-sm ${eq ? "btn-gold" : ""}" onclick="toggleTarotEquip('${c.id}')">${c.icon} ${c.name} (${c.bonus})</button>`;
    }).join("");

    const weatherBtns = WEATHER_OPTIONS.map(w =>
        `<button class="btn btn-sm ${state.weather === w.id ? "btn-arcane" : ""}" onclick="setWeather3D('${w.id}')">${w.icon} ${w.name}</button>`
    ).join("");

    const passTiers = [1, 2, 3, 4, 5].map(t => {
        const claimed = state.seasonClaimed.includes(t);
        const ready = !claimed && state.seasonXp >= t * 60;
        return `<button class="btn btn-sm ${claimed ? "btn-emerald" : (ready ? "btn-gold" : "")}" ${!ready ? "disabled" : ""} onclick="claimSeasonTier(${t})">Tier ${t} (${t * 60}XP) ${claimed ? "✅" : ""}</button>`;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>🏰 กิลด์: ${state.guild.name} (Lv.${state.guild.level})</h4>
            <div style="display:flex; gap:6px; margin-bottom:6px;">
                <input id="guild-name-input" value="${state.guild.name}" style="flex:1; padding:5px; background:#0b0b12; color:#fff; border:1px solid var(--border-dark); border-radius:6px;">
                <button class="btn btn-sm" onclick="renameGuild()">ตั้งชื่อ</button>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="btn btn-sm btn-gold" onclick="upgradeGuildTech('atk')">ATK Lv.${state.guild.tech.atk}</button>
                <button class="btn btn-sm btn-arcane" onclick="upgradeGuildTech('exp')">EXP Lv.${state.guild.tech.exp}</button>
                <button class="btn btn-sm btn-emerald" onclick="upgradeGuildTech('gold')">Gold Lv.${state.guild.tech.gold}</button>
            </div>
        </div>
        <div class="sub-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <h4>🃏 ไพ่ทาโรต์ (${state.equippedTarot.length}/4)</h4>
                <button class="btn btn-sm btn-arcane" onclick="drawTarotCard()">จั่วไพ่ (10💎)</button>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">${tarotHtml}</div>
        </div>
        <div class="sub-card">
            <h4>🌦️ สภาพอากาศไดนามิก 3D</h4>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">${weatherBtns}</div>
        </div>
        <div class="sub-card">
            <h4>🎁 ล็อกอิน 7 วัน & Season Pass (${state.seasonXp} XP)</h4>
            <button class="btn btn-sm btn-emerald" style="margin-bottom:6px;" onclick="claimDailyLogin()">รับรางวัลล็อกอินวันนี้ (วันที่ ${state.loginDay}/7)</button>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">${passTiers}</div>
        </div>
        <div class="sub-card">
            <h4>🔮 วิญญาณอาวุธ (Weapon Spirit Lv.${state.spirit.lv})</h4>
            <p>EXP: ${state.spirit.xp} / ${state.spirit.lv * 45} • โบนัส ATK +${(state.spirit.lv - 1) * 3}%, CRIT +${Math.floor(state.spirit.lv / 3)}%</p>
        </div>
    `;
}

function renderAlchemyPanel() {
    ensureChronicleState();
    const el = document.getElementById("ui-alchemy-panel");
    if (!el) return;

    const potBtns = ALCHEMY_POTIONS.map(p => {
        const rem = state.activePotions[p.id] ? Math.max(0, Math.ceil((state.activePotions[p.id] - Date.now()) / 1000)) : 0;
        return `<button class="btn btn-sm ${rem > 0 ? "btn-emerald" : ""}" onclick="drinkAlchemyPotion('${p.id}')">${p.icon} ${p.name} ${rem > 0 ? `(${rem}s)` : `(${p.costGold}G)`}</button>`;
    }).join("");

    const skinBtns = TRANSMOG_SKINS.map(s => {
        const own = state.ownedSkins.includes(s.id);
        return `<button class="btn btn-sm ${state.equippedSkin === s.id ? "btn-gold" : ""}" onclick="applyTransmogSkin('${s.id}')">${s.name} ${own ? "" : `(${s.cost}G)`}</button>`;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>🧪 ปรุงยาบัฟชั่วคราว (Alchemy Potions)</h4>
            <div style="display:flex; flex-direction:column; gap:5px;">${potBtns}</div>
        </div>
        <div class="sub-card">
            <h4>🏛️ วิหารบูชาเทพมืด (Altar of Sacrifices)</h4>
            <p>สถานะปัจจุบัน: ${state.altarBlessing.timer > Date.now() ? state.altarBlessing.type.toUpperCase() : "ไม่มี"}</p>
            <button class="btn btn-sm btn-crimson" onclick="sacrificeAtAltar()">บูชา 750G (เสี่ยงดวงรับพร/คำสาป)</button>
        </div>
        <div class="sub-card">
            <h4>💎 หลอมอัญมณี (Gem Socketing)</h4>
            <div style="font-size:0.76rem; margin-bottom:6px;">อาวุธ: ${state.socketedGems.weapon || "ว่าง"} | เกราะ: ${state.socketedGems.armor || "ว่าง"}</div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
                ${SOCKET_GEMS.map(g => `<button class="btn btn-sm" onclick="socketGem('weapon','${g.id}')">อาวุธ: ${g.icon}${g.cost}G</button>`).join("")}
            </div>
        </div>
        <div class="sub-card">
            <h4>🪽 สกิน & สีผ้าคลุม 3D (Transmog)</h4>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">${skinBtns}</div>
        </div>
        <div class="sub-card">
            <h4>🗡️ สลับอาวุธคู่ (Dual Weapon Switch)</h4>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="btn btn-sm" onclick="setSecondaryWeapon()">ตั้งอาวุธสำรอง</button>
                <button class="btn btn-sm btn-gold" onclick="swapDualWeapon()">🔄 สลับอาวุธทันที</button>
            </div>
        </div>
    `;
}
