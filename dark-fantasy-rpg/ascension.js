// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// ascension.js:
// 1. Rebirth / Prestige System (Soul Points & Permanent Upgrades)
// 2. Item Fusion (3 -> 1 Higher Rarity) & Substat Reroll
// 3. Timed Expeditions / Daily Dungeons
// 4. Multi-Phase Bosses (Phase 1/2/3) & Status Effects (Burn/Bleed/Freeze/Stun)
// 5. Settings (BGM/SFX Volume, 3D Quality, Damage Numbers) & 3 Build Loadouts
// ============================================================================

const EXPEDITION_LIST = [
    {
        id: "exp_gold", name: "ดันเจี้ยนทองคำต้องสาป", icon: "🪙", duration: 15,
        desc: "เก็บกวาดคลังสมบัติโบราณ (15 วินาที)",
        reward: { gold: 1500, gems: 4, stones: 0, mat: "mat_shadow_dust", matQty: 3 }
    },
    {
        id: "exp_mine", name: "เหมืองหินตีบวกใต้พิภพ", icon: "🔮", duration: 25,
        desc: "ขุดค้นแร่เวทมนตร์และหินตีบวก (25 วินาที)",
        reward: { gold: 600, gems: 6, stones: 4, mat: "mat_iron_shard", matQty: 4 }
    },
    {
        id: "exp_temple", name: "วิหารรูนโบราณ", icon: "🔯", duration: 35,
        desc: "ค้นหาศิลารูนและวัตถุดิบหายาก (35 วินาที)",
        reward: { gold: 1200, gems: 12, stones: 2, mat: "mat_arcane_rune", matQty: 2 }
    }
];

const REBIRTH_PERKS = [
    { id: "rb_atk", name: "วิญญาณนักรบ", desc: "ATK ถาวร +20% ต่อระดับ", maxLv: 20, baseCost: 1, stat: "atkPct", val: 0.20 },
    { id: "rb_exp", name: "ปัญญาข้ามภพ", desc: "EXP ถาวร +25% ต่อระดับ", maxLv: 20, baseCost: 1, stat: "expPct", val: 0.25 },
    { id: "rb_gold", name: "พรแห่งทองคำ", desc: "Gold ถาวร +25% ต่อระดับ", maxLv: 20, baseCost: 1, stat: "goldPct", val: 0.25 },
    { id: "rb_hp", name: "สายเลือดอมตะ", desc: "HP ถาวร +25% ต่อระดับ", maxLv: 20, baseCost: 1, stat: "hpPct", val: 0.25 },
    { id: "rb_stm", name: "พลังไร้ขีดจำกัด", desc: "ฟื้นฟู Stamina เร็วขึ้น +12% ต่อระดับ", maxLv: 10, baseCost: 2, stat: "stmRegen", val: 0.12 }
];

const SUBSTAT_POOL = [
    { key: "atkPct", label: "ATK", min: 4, max: 14, suffix: "%" },
    { key: "crit", label: "CRIT", min: 2, max: 8, suffix: "%" },
    { key: "critDmg", label: "CRIT DMG", min: 8, max: 25, suffix: "%" },
    { key: "lifesteal", label: "ดูดเลือด", min: 1, max: 5, suffix: "%" },
    { key: "bossDmg", label: "ดาเมจบอส", min: 5, max: 18, suffix: "%" }
];

// Runtime Status Effects
let activeStatuses = {
    burn: { timer: 0, dmg: 0 },
    bleed: { timer: 0, dmg: 0 },
    freeze: { timer: 0 },
    stun: { timer: 0 }
};
let bossPhase = 1;
let statusTickAccum = 0;

function ensureAscensionState() {
    if (state.rebirthCount === undefined) state.rebirthCount = 0;
    if (state.soulPoints === undefined) state.soulPoints = 0;
    if (!state.rebirthPerks) state.rebirthPerks = {};
    if (!state.expeditions) state.expeditions = {}; // { id: endTimestamp }
    if (!state.itemSubstats) state.itemSubstats = {}; // { uid: [{key,label,val,suffix}] }
    if (!state.loadouts) state.loadouts = [null, null, null];
    if (!state.settings) {
        state.settings = {
            bgmVol: 0.22,
            sfxVol: 0.65,
            quality3D: "high",
            showDmgNums: true
        };
    }
}

function getRebirthBonuses() {
    ensureAscensionState();
    const b = { atkPct: 0, expPct: 0, goldPct: 0, hpPct: 0, stmRegen: 0 };
    REBIRTH_PERKS.forEach(p => {
        const lv = state.rebirthPerks[p.id] || 0;
        b[p.stat] += lv * p.val;
    });
    return b;
}

function getSubstatBonuses() {
    ensureAscensionState();
    const b = { atkPct: 0, crit: 0, critDmg: 0, lifesteal: 0, bossDmg: 0 };
    ["weapon", "armor", "accessory"].forEach(slot => {
        const uid = state.equipped[slot];
        if (!uid || !state.itemSubstats[uid]) return;
        state.itemSubstats[uid].forEach(sub => {
            if (sub.key === "atkPct") b.atkPct += sub.val / 100;
            else if (sub.key === "crit") b.crit += sub.val;
            else if (sub.key === "critDmg") b.critDmg += sub.val;
            else if (sub.key === "lifesteal") b.lifesteal += sub.val / 100;
            else if (sub.key === "bossDmg") b.bossDmg += sub.val / 100;
        });
    });
    return b;
}

// ----------------------------------------------------------------------------
// 1. REBIRTH / PRESTIGE
// ----------------------------------------------------------------------------
function calcRebirthReward() {
    if (state.level < 50) return 0;
    return Math.max(2, Math.floor((state.level - 40) / 5) + state.raceTier);
}

function performRebirth() {
    ensureAscensionState();
    const gain = calcRebirthReward();
    if (gain <= 0) {
        showToast("ต้องมี Level 50 ขึ้นไปจึงจะจุติได้!");
        return;
    }
    if (!confirm(`ยืนยันการจุติ? เลเวลจะรีเซ็ตเป็น Lv.1 และคุณจะได้รับ +${gain} แต้มวิญญาณ (Soul Points) ถาวร`)) return;

    state.rebirthCount++;
    state.soulPoints += gain;
    state.level = 1;
    state.exp = 0;
    state.expNext = 100;
    state.hp = getPlayerStats().maxHp;
    state.currentZone = "cursed_forest";

    audioEngine.playRaceV4();
    addLog(`🔄 จุติครั้งที่ ${state.rebirthCount} สำเร็จ! ได้รับ +${gain} Soul Points ถาวร`, "log-crit");
    showToast(`🔄 จุติสำเร็จ! +${gain} Soul Points`);
    saveGame(true);
    refreshAllUI();
    spawnEnemy(false);
    renderAscensionPanel();
}

function buyRebirthPerk(perkId) {
    ensureAscensionState();
    const p = REBIRTH_PERKS.find(x => x.id === perkId);
    if (!p) return;
    const lv = state.rebirthPerks[perkId] || 0;
    if (lv >= p.maxLv) return;
    const cost = p.baseCost + Math.floor(lv / 2);
    if (state.soulPoints < cost) {
        showToast("Soul Points ไม่พอ!");
        return;
    }
    state.soulPoints -= cost;
    state.rebirthPerks[perkId] = lv + 1;
    audioEngine.playUpgradeSuccess();
    saveGame(true);
    updateHeroUI();
    renderAscensionPanel();
}

// ----------------------------------------------------------------------------
// 2. ITEM FUSION & SUBSTAT REROLL
// ----------------------------------------------------------------------------
function fuseItemsByRarity(rarity) {
    const order = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
    const idx = order.indexOf(rarity);
    if (idx === -1 || idx >= order.length - 1) return;
    const nextRarity = order[idx + 1];

    const equippedSet = new Set(Object.values(state.equipped));
    const candidates = state.inventory.filter(inst => {
        if (equippedSet.has(inst.uid)) return false;
        const base = GAME_DATA.equipment.find(e => e.id === inst.itemId);
        return base && base.rarity === rarity;
    });

    if (candidates.length < 3) {
        showToast(`ต้องมีไอเทมระดับ ${rarity.toUpperCase()} ที่ไม่ได้สวมใส่อย่างน้อย 3 ชิ้น!`);
        return;
    }

    const toRemove = new Set(candidates.slice(0, 3).map(c => c.uid));
    state.inventory = state.inventory.filter(i => !toRemove.has(i.uid));

    const pool = GAME_DATA.equipment.filter(e => e.rarity === nextRarity);
    const createdBase = pool[Math.floor(Math.random() * pool.length)] || GAME_DATA.equipment[0];
    const newInst = createItemInstance(createdBase.id, 0);
    state.inventory.push(newInst);

    audioEngine.playUpgradeSuccess();
    addLog(`⚗️ ผสานไอเทม ${rarity.toUpperCase()} x3 → [${createdBase.name}] (${nextRarity.toUpperCase()})!`, "log-loot");
    showToast(`⚗️ ผสานสำเร็จ! ได้รับ ${createdBase.name}`);
    saveGame(true);
    renderInventory();
    renderFusionPanel();
}

function rerollItemSubstats(uid) {
    ensureAscensionState();
    if (state.gold < 400) {
        showToast("ต้องใช้ 400 Gold เพื่อสุ่มออปชันรอง!");
        return;
    }
    state.gold -= 400;
    const count = 2;
    const picked = [];
    for (let i = 0; i < count; i++) {
        const s = SUBSTAT_POOL[Math.floor(Math.random() * SUBSTAT_POOL.length)];
        const val = s.min + Math.floor(Math.random() * (s.max - s.min + 1));
        picked.push({ key: s.key, label: s.label, val, suffix: s.suffix });
    }
    state.itemSubstats[uid] = picked;
    audioEngine.playGacha();
    showToast("✨ สุ่มออปชันรองใหม่เรียบร้อย!");
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderFusionPanel();
}

// ----------------------------------------------------------------------------
// 3. TIMED EXPEDITIONS / DAILY DUNGEONS
// ----------------------------------------------------------------------------
function startExpedition(expId) {
    ensureAscensionState();
    const exp = EXPEDITION_LIST.find(e => e.id === expId);
    if (!exp) return;
    if (state.expeditions[expId]) return;
    state.expeditions[expId] = Date.now() + exp.duration * 1000;
    audioEngine.playClick();
    showToast(`🏰 เริ่มส่งสำรวจ ${exp.name} (${exp.duration}s)`);
    saveGame(true);
    renderExpeditionPanel();
}

function claimExpedition(expId) {
    ensureAscensionState();
    const exp = EXPEDITION_LIST.find(e => e.id === expId);
    const end = state.expeditions[expId];
    if (!exp || !end || Date.now() < end) return;

    delete state.expeditions[expId];
    state.gold += exp.reward.gold;
    state.gems += exp.reward.gems;
    state.stones += exp.reward.stones;
    if (state.materials && exp.reward.mat) {
        state.materials[exp.reward.mat] = (state.materials[exp.reward.mat] || 0) + exp.reward.matQty;
    }
    state.stats.totalGoldEarned += exp.reward.gold;

    audioEngine.playQuestClaim();
    showToast(`🎁 รับรางวัลสำรวจ: +${formatNum(exp.reward.gold)}G, +${exp.reward.gems}💎, +${exp.reward.stones}🔮`);
    saveGame(true);
    updateHeaderUI();
    renderExpeditionPanel();
}

// ----------------------------------------------------------------------------
// 4. MULTI-PHASE BOSS & STATUS EFFECTS
// ----------------------------------------------------------------------------
function resetBossPhaseAndStatuses() {
    bossPhase = 1;
    activeStatuses = {
        burn: { timer: 0, dmg: 0 },
        bleed: { timer: 0, dmg: 0 },
        freeze: { timer: 0 },
        stun: { timer: 0 }
    };
}

function applyRandomStatusOnSkill(dmg) {
    const roll = Math.random();
    if (roll < 0.30) {
        activeStatuses.burn = { timer: 5, dmg: Math.max(5, Math.round(dmg * 0.14)) };
        addLog("🔥 ศัตรูติดสถานะเผาไหม้ (Burn)!", "log-crit");
    } else if (roll < 0.58) {
        activeStatuses.bleed = { timer: 5, dmg: Math.max(5, Math.round(dmg * 0.12)) };
        addLog("🩸 ศัตรูติดสถานะเลือดไหล (Bleed)!", "log-boss");
    } else if (roll < 0.80) {
        activeStatuses.freeze = { timer: 4 };
        addLog("❄️ ศัตรูถูกแช่แข็ง (Freeze) โจมตีช้าลง!", "log-sys");
    } else {
        activeStatuses.stun = { timer: 1.5 };
        enemyStaggerTimer = Math.max(enemyStaggerTimer, 1.5);
        addLog("⚡ ศัตรูติดมึนงง (Stun)!", "log-crit");
    }
}

function tickBossPhaseAndStatuses(dt) {
    if (!currentEnemy || currentEnemy.hp <= 0) return;

    // Multi-Phase Boss transitions
    if (currentEnemy.isBoss) {
        const ratio = currentEnemy.hp / currentEnemy.maxHp;
        if (bossPhase === 1 && ratio <= 0.5) {
            bossPhase = 2;
            currentEnemy.atk = Math.round(currentEnemy.atk * 1.2);
            audioEngine.playBossSpawn();
            addLog(`⚡ [PHASE 2] ${currentEnemy.name} คลั่งแล้ว! พลังโจมตีเพิ่มขึ้น +20%!`, "log-boss");
            showToast("⚡ บอสเข้าสู่ PHASE 2!");
            if (window.arena3D && window.arena3D.ready) window.arena3D.setBossPhase(2);
        } else if (bossPhase === 2 && ratio <= 0.25) {
            bossPhase = 3;
            currentEnemy.atk = Math.round(currentEnemy.atk * 1.2);
            audioEngine.playBossSpawn();
            addLog(`💀 [PHASE 3] ${currentEnemy.name} ปลดปล่อยร่างสุดท้าย!`, "log-boss");
            showToast("💀 บอสเข้าสู่ PHASE 3!");
            if (window.arena3D && window.arena3D.ready) window.arena3D.setBossPhase(3);
        }
    }

    // Status duration countdown
    if (activeStatuses.burn.timer > 0) activeStatuses.burn.timer = Math.max(0, activeStatuses.burn.timer - dt);
    if (activeStatuses.bleed.timer > 0) activeStatuses.bleed.timer = Math.max(0, activeStatuses.bleed.timer - dt);
    if (activeStatuses.freeze.timer > 0) activeStatuses.freeze.timer = Math.max(0, activeStatuses.freeze.timer - dt);
    if (activeStatuses.stun.timer > 0) activeStatuses.stun.timer = Math.max(0, activeStatuses.stun.timer - dt);

    // DoT tick every 1 second
    statusTickAccum += dt;
    if (statusTickAccum >= 1.0) {
        statusTickAccum = 0;
        let dot = 0;
        if (activeStatuses.burn.timer > 0) dot += activeStatuses.burn.dmg;
        if (activeStatuses.bleed.timer > 0) dot += activeStatuses.bleed.dmg;
        if (dot > 0) {
            currentEnemy.hp = Math.max(0, currentEnemy.hp - dot);
            spawnFloatingText(`-${formatNum(dot)}`, "enemy");
            if (currentEnemy.hp <= 0) handleEnemyDefeated();
        }
    }
}

// ----------------------------------------------------------------------------
// 5. SETTINGS & BUILD LOADOUTS
// ----------------------------------------------------------------------------
function applySettings() {
    ensureAscensionState();
    const s = state.settings;
    if (audioEngine.bgmGain && audioEngine.ctx) {
        audioEngine.bgmGain.gain.value = s.bgmVol;
    }
    if (audioEngine.sfxGain && audioEngine.ctx) {
        audioEngine.sfxGain.gain.value = s.sfxVol;
    }
    if (window.arena3D && window.arena3D.ready && window.arena3D.renderer) {
        const dpr = s.quality3D === "low" ? 0.8 : (s.quality3D === "medium" ? 1.0 : Math.min(window.devicePixelRatio || 1, 2));
        window.arena3D.renderer.setPixelRatio(dpr);
        window.arena3D.renderer.shadowMap.enabled = s.quality3D !== "low";
        window.arena3D.handleResize();
    }
}

function saveBuildLoadout(slotIdx) {
    ensureAscensionState();
    state.loadouts[slotIdx] = {
        weapon: state.equipped.weapon,
        armor: state.equipped.armor,
        accessory: state.equipped.accessory,
        pet: state.equippedPet || null,
        rune: state.equippedRune || null,
        title: state.equippedTitle || null
    };
    audioEngine.playClick();
    showToast(`💾 บันทึก Build Loadout #${slotIdx + 1} แล้ว`);
    saveGame(true);
    renderSettingsPanel();
}

function loadBuildLoadout(slotIdx) {
    ensureAscensionState();
    const lo = state.loadouts[slotIdx];
    if (!lo) {
        showToast("Loadout นี้ยังว่างอยู่");
        return;
    }
    state.equipped.weapon = lo.weapon;
    state.equipped.armor = lo.armor;
    state.equipped.accessory = lo.accessory;
    if (lo.pet) state.equippedPet = lo.pet;
    if (lo.rune) state.equippedRune = lo.rune;
    if (lo.title) state.equippedTitle = lo.title;
    audioEngine.playUpgradeSuccess();
    showToast(`⚡ สลับไปใช้ Build Loadout #${slotIdx + 1}!`);
    saveGame(true);
    updateHeroUI();
    renderInventory();
}

// ----------------------------------------------------------------------------
// UI RENDERERS
// ----------------------------------------------------------------------------
function renderAscensionPanel() {
    ensureAscensionState();
    const el = document.getElementById("ui-ascension-panel");
    if (!el) return;
    const reward = calcRebirthReward();
    const perksHtml = REBIRTH_PERKS.map(p => {
        const lv = state.rebirthPerks[p.id] || 0;
        const cost = p.baseCost + Math.floor(lv / 2);
        const isMax = lv >= p.maxLv;
        return `
            <div class="race-tier-row ${lv > 0 ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between;">
                    <strong>${p.name}</strong><span>Lv.${lv}/${p.maxLv}</span>
                </div>
                <div style="font-size:0.74rem; color:#a5f3fc;">${p.desc}</div>
                <button class="btn btn-sm btn-arcane" style="margin-top:4px;" ${isMax || state.soulPoints < cost ? "disabled" : ""} onclick="buyRebirthPerk('${p.id}')">
                    ${isMax ? "สูงสุดแล้ว" : `อัปเกรด (${cost} Soul)`}
                </button>
            </div>
        `;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>🔄 จุติ / เกิดใหม่ (Rebirth #${state.rebirthCount})</h4>
            <p>แต้มวิญญาณคงเหลือ: <strong style="color:#fde047;">${state.soulPoints} Soul Points</strong></p>
            <button class="btn btn-crimson" style="width:100%;" ${reward <= 0 ? "disabled" : ""} onclick="performRebirth()">
                ${reward > 0 ? `🔄 จุติทันที (รับ +${reward} Soul Points)` : "🔒 ต้องถึง Level 50 ก่อน"}
            </button>
        </div>
        <div class="sub-card">
            <h4>✨ อัปเกรดถาวร (Prestige Perks)</h4>
            ${perksHtml}
        </div>
    `;
}

function renderFusionPanel() {
    ensureAscensionState();
    const el = document.getElementById("ui-fusion-panel");
    if (!el) return;
    const rarities = ["common", "uncommon", "rare", "epic", "legendary"];
    const fuseBtns = rarities.map(r => `<button class="btn btn-sm" onclick="fuseItemsByRarity('${r}')">ผสาน ${r.toUpperCase()} x3</button>`).join("");

    const eqCards = ["weapon", "armor", "accessory"].map(slot => {
        const uid = state.equipped[slot];
        if (!uid) return "";
        const inst = state.inventory.find(i => i.uid === uid);
        const gear = getEquipmentData(inst);
        if (!gear) return "";
        const subs = state.itemSubstats[uid] || [];
        const subText = subs.length > 0 ? subs.map(s => `${s.label} +${s.val}${s.suffix}`).join(", ") : "ยังไม่มีออปชันรอง";
        return `
            <div class="race-tier-row">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong class="text-${gear.rarity}">${gear.icon} ${gear.name}</strong>
                    <button class="btn btn-sm btn-gold" onclick="rerollItemSubstats('${uid}')">สุ่มใหม่ (400G)</button>
                </div>
                <div style="font-size:0.74rem; color:#4ade80; margin-top:4px;">Substats: ${subText}</div>
            </div>
        `;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>⚗️ ผสานไอเทมซ้ำ (3 → 1 ระดับสูงขึ้น)</h4>
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;">${fuseBtns}</div>
        </div>
        <div class="sub-card">
            <h4>✨ สุ่มออปชันรอง (Substat Reroll)</h4>
            ${eqCards || `<p>สวมใส่อุปกรณ์ก่อนเพื่อสุ่มออปชันรอง</p>`}
        </div>
    `;
}

function renderExpeditionPanel() {
    ensureAscensionState();
    const el = document.getElementById("ui-expedition-panel");
    if (!el) return;

    el.innerHTML = EXPEDITION_LIST.map(exp => {
        const end = state.expeditions[exp.id];
        const rem = end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : 0;
        const done = end && rem <= 0;
        return `
            <div class="sub-card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h4>${exp.icon} ${exp.name}</h4>
                    ${done
                        ? `<button class="btn btn-sm btn-emerald" onclick="claimExpedition('${exp.id}')">🎁 รับรางวัล</button>`
                        : end
                            ? `<span class="tag">⏳ ${rem}s</span>`
                            : `<button class="btn btn-sm btn-gold" onclick="startExpedition('${exp.id}')">ส่งสำรวจ (${exp.duration}s)</button>`}
                </div>
                <p>${exp.desc} • รางวัล: ${formatNum(exp.reward.gold)}G, ${exp.reward.gems}💎, ${exp.reward.stones}🔮</p>
            </div>
        `;
    }).join("");
}

function renderSettingsPanel() {
    ensureAscensionState();
    const el = document.getElementById("ui-settings-panel");
    if (!el) return;
    const s = state.settings;

    const loadoutsHtml = [0, 1, 2].map(i => `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <span style="font-size:0.8rem;">Loadout #${i + 1} ${state.loadouts[i] ? "✅ บันทึกแล้ว" : "(ว่าง)"}</span>
            <div style="display:flex; gap:5px;">
                <button class="btn btn-sm" onclick="saveBuildLoadout(${i})">บันทึก</button>
                <button class="btn btn-sm btn-arcane" ${state.loadouts[i] ? "" : "disabled"} onclick="loadBuildLoadout(${i})">สลับใช้</button>
            </div>
        </div>
    `).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>⚙️ ตั้งค่าเสียง & กราฟิก 3D</h4>
            <div style="font-size:0.8rem; margin:6px 0;">
                <label>🎵 ระดับเสียง BGM: ${Math.round(s.bgmVol * 100)}%</label>
                <input type="range" min="0" max="1" step="0.05" value="${s.bgmVol}" style="width:100%;" oninput="state.settings.bgmVol=parseFloat(this.value); applySettings(); saveGame(true);">
            </div>
            <div style="font-size:0.8rem; margin:6px 0;">
                <label>🔊 ระดับเสียง SFX: ${Math.round(s.sfxVol * 100)}%</label>
                <input type="range" min="0" max="1" step="0.05" value="${s.sfxVol}" style="width:100%;" oninput="state.settings.sfxVol=parseFloat(this.value); applySettings(); saveGame(true);">
            </div>
            <div style="display:flex; gap:6px; margin:8px 0; align-items:center; flex-wrap:wrap;">
                <span style="font-size:0.8rem;">กราฟิก 3D:</span>
                ${["low", "medium", "high"].map(q => `<button class="btn btn-sm ${s.quality3D === q ? "btn-gold" : ""}" onclick="state.settings.quality3D='${q}'; applySettings(); saveGame(true); renderSettingsPanel();">${q.toUpperCase()}</button>`).join("")}
            </div>
            <label style="font-size:0.8rem; display:flex; align-items:center; gap:6px; cursor:pointer;">
                <input type="checkbox" ${s.showDmgNums ? "checked" : ""} onchange="state.settings.showDmgNums=this.checked; saveGame(true);">
                แสดงตัวเลขดาเมจเด้ง (Floating Damage)
            </label>
        </div>
        <div class="sub-card">
            <h4>🗂️ ชุดอุปกรณ์ด่วน (Build Loadouts)</h4>
            ${loadoutsHtml}
        </div>
    `;
}
