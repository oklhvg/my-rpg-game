// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// systems.js: Expansion Systems Logic & Renderers
// - Material Farming & Crafting Forge
// - 50-Floor Abyssal Tower Dungeon
// - Companion / Pet Summoning & Equipping
// - Ancient Runes & Titles
// - Bestiary / Monster Encyclopedia
// ============================================================================

function ensureExpansionState() {
    if (!state.materials) {
        state.materials = {
            mat_shadow_dust: 6,
            mat_cursed_wood: 4,
            mat_iron_shard: 5
        };
    }
    if (!state.ownedPets) state.ownedPets = ["pet_imp"];
    if (state.equippedPet === undefined) state.equippedPet = "pet_imp";
    if (!state.ownedRunes) state.ownedRunes = ["rune_fury"];
    if (state.equippedRune === undefined) state.equippedRune = "rune_fury";
    if (state.equippedTitle === undefined) state.equippedTitle = "t_novice";
    if (state.towerFloor === undefined) state.towerFloor = 1;
    if (!state.bestiaryKills) state.bestiaryKills = {};
}

// Called on monster defeat in game.js
function grantMaterialAndBestiary(enemy) {
    ensureExpansionState();
    state.bestiaryKills[enemy.id] = (state.bestiaryKills[enemy.id] || 0) + 1;

    // Guaranteed common dust + zone-specific materials
    const zoneMatMap = {
        cursed_forest: ["mat_shadow_dust", "mat_cursed_wood", "mat_iron_shard", "mat_beast_fang"],
        infernal_cavern: ["mat_iron_shard", "mat_ember_core", "mat_beast_fang", "mat_blood_essence"],
        frost_valley: ["mat_frost_crystal", "mat_iron_shard", "mat_arcane_rune", "mat_dragon_scale"],
        ancient_temple: ["mat_arcane_rune", "mat_blood_essence", "mat_void_fragment"],
        demon_realm: ["mat_blood_essence", "mat_dragon_scale", "mat_void_fragment", "mat_eclipse_heart"]
    };
    const pool = zoneMatMap[enemy.zone] || ["mat_shadow_dust"];
    const dropMat = pool[Math.floor(Math.random() * pool.length)];
    const qty = enemy.isBoss ? 2 + Math.floor(Math.random() * 2) : 1;
    state.materials[dropMat] = (state.materials[dropMat] || 0) + qty;
    state.materials.mat_shadow_dust = (state.materials.mat_shadow_dust || 0) + (enemy.isBoss ? 3 : 1);

    if (enemy.isBoss && enemy.id === "b_demon_lord") {
        state.materials.mat_eclipse_heart = (state.materials.mat_eclipse_heart || 0) + 1;
    }
}

// Bonus multipliers contributed by Pet, Rune, Title, and Bestiary completion
function getExpansionBonuses() {
    ensureExpansionState();
    const b = {
        atkPct: 0, hpPct: 0, defPct: 0,
        crit: 0, critDmg: 0, spd: 0,
        lifesteal: 0, goldPct: 0, expPct: 0,
        bossDmg: 0, awakeGain: 0
    };

    const add = (src) => {
        if (!src) return;
        Object.keys(b).forEach(k => {
            if (src[k]) b[k] += src[k];
        });
    };

    // Equipped Pet
    if (state.equippedPet) {
        const pet = WORLD_DATA.pets.find(p => p.id === state.equippedPet);
        add(pet);
    }

    // Equipped Rune
    if (state.equippedRune) {
        const rune = WORLD_DATA.runes.find(r => r.id === state.equippedRune);
        add(rune);
    }

    // Equipped Title
    if (state.equippedTitle) {
        const title = WORLD_DATA.titles.find(t => t.id === state.equippedTitle);
        if (title) add(title.buffs);
    }

    // Bestiary Mastery (+1% ATK & HP per unique monster discovered)
    const discovered = Object.keys(state.bestiaryKills).length;
    b.atkPct += discovered * 0.01;
    b.hpPct += discovered * 0.01;

    return b;
}

// ----------------------------------------------------------------------------
// CRAFTING FORGE
// ----------------------------------------------------------------------------
function canCraftRecipe(rec) {
    ensureExpansionState();
    if (state.gold < rec.costGold) return false;
    return Object.entries(rec.reqMats).every(([mId, qty]) => (state.materials[mId] || 0) >= qty);
}

function craftRecipe(recId) {
    ensureExpansionState();
    const rec = WORLD_DATA.recipes.find(r => r.id === recId);
    if (!rec) return;
    if (!canCraftRecipe(rec)) {
        showToast("วัตถุดิบหรือ Gold ไม่เพียงพอ!");
        return;
    }

    state.gold -= rec.costGold;
    Object.entries(rec.reqMats).forEach(([mId, qty]) => {
        state.materials[mId] -= qty;
    });

    if (rec.reward.type === "stones") state.stones += rec.reward.amount;
    else if (rec.reward.type === "gems") state.gems += rec.reward.amount;
    else if (rec.reward.type === "protScrolls") state.protScrolls += rec.reward.amount;
    else if (rec.reward.type === "rerolls") state.rerolls += rec.reward.amount;
    else if (rec.reward.type === "equip") {
        state.inventory.push(createItemInstance(rec.reward.itemId, 0));
    }

    audioEngine.playUpgradeSuccess();
    addLog(`🔨 คราฟต์ [${rec.name}] สำเร็จ!`, "log-loot");
    showToast(`🔨 คราฟต์ ${rec.name} สำเร็จ!`);
    saveGame(true);
    updateHeaderUI();
    renderInventory();
    renderCraftingPanel();
}

function renderCraftingPanel() {
    ensureExpansionState();
    const el = document.getElementById("ui-crafting-panel");
    if (!el) return;

    const matChips = WORLD_DATA.materials.map(m => {
        const qty = state.materials[m.id] || 0;
        return `<span class="mat-chip rarity-${m.rarity}">${m.icon} ${m.name}: <strong>${qty}</strong></span>`;
    }).join("");

    const recCards = WORLD_DATA.recipes.map(r => {
        const ok = canCraftRecipe(r);
        const reqList = Object.entries(r.reqMats).map(([mId, qty]) => {
            const mat = WORLD_DATA.materials.find(m => m.id === mId);
            const have = state.materials[mId] || 0;
            const color = have >= qty ? "#4ade80" : "#fb7185";
            return `<span style="color:${color}; font-size:0.74rem;">${mat ? mat.icon + mat.name : mId} ${have}/${qty}</span>`;
        }).join(" • ");
        return `
            <div class="sub-card">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <strong>${r.icon} ${r.name}</strong>
                    <button class="btn btn-sm btn-gold" ${ok ? "" : "disabled"} onclick="craftRecipe('${r.id}')">🔨 คราฟต์ (${formatNum(r.costGold)}G)</button>
                </div>
                <p style="margin:4px 0;">${r.desc}</p>
                <div>${reqList}</div>
            </div>
        `;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>🎒 วัตถุดิบในคลัง (Materials)</h4>
            <div class="mat-grid">${matChips}</div>
        </div>
        ${recCards}
    `;
}

// ----------------------------------------------------------------------------
// 50-FLOOR ABYSSAL TOWER
// ----------------------------------------------------------------------------
function challengeTowerFloor() {
    ensureExpansionState();
    if (state.towerFloor > 50) {
        showToast("👑 คุณพิชิตหอคอยอเวจีครบทั้ง 50 ชั้นแล้ว!");
        return;
    }
    const fData = WORLD_DATA.towerFloors[state.towerFloor - 1];
    const pStats = getPlayerStats();

    // Auto-resolved tactical power check with combat flavor
    const playerPower = pStats.atk * (1 + (pStats.crit / 100) * (pStats.critDmg / 100)) * pStats.spd * (1 + pStats.lifesteal * 2);
    const surviveFactor = pStats.maxHp / Math.max(10, fData.atk - pStats.def * 0.45);
    const enemyTimeToDie = fData.hp / Math.max(1, playerPower);

    if (surviveFactor * 2.2 >= enemyTimeToDie) {
        state.gold += fData.rewardGold;
        state.gems += fData.rewardGems;
        state.stones += fData.rewardStones;
        state.stats.totalGoldEarned += fData.rewardGold;
        state.stats.totalKills++;
        if (fData.isBoss) state.stats.totalBossKills++;
        state.towerFloor++;

        audioEngine.playUpgradeSuccess();
        addLog(`🗼 พิชิตหอคอยชั้น ${fData.floor} (${fData.name})! +${formatNum(fData.rewardGold)}G, +${fData.rewardGems}💎, +${fData.rewardStones}🔮`, "log-loot");
        showToast(`🗼 ผ่านหอคอยชั้น ${fData.floor}!`);
    } else {
        audioEngine.playUpgradeFail();
        addLog(`☠️ พ่ายแพ้ที่หอคอยชั้น ${fData.floor}! ลองอัปเกรดอาวุธหรือตีบวกเพิ่ม`, "log-boss");
        showToast(`☠️ ไม่ผ่านหอคอยชั้น ${fData.floor} ลองอัปเกรดตัวละครเพิ่ม`);
    }

    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderTowerPanel();
}

function renderTowerPanel() {
    ensureExpansionState();
    const el = document.getElementById("ui-tower-panel");
    if (!el) return;

    const cur = Math.min(50, state.towerFloor);
    const cleared = state.towerFloor - 1;
    const fData = WORLD_DATA.towerFloors[cur - 1];

    el.innerHTML = `
        <div class="sub-card" style="border-color: var(--accent-gold);">
            <h4>🗼 หอคอยอเวจี 50 ชั้น (Abyssal Tower)</h4>
            <p>พิชิตแล้ว: <strong>${cleared} / 50 ชั้น</strong></p>
            ${state.towerFloor <= 50 ? `
                <div class="race-tier-row">
                    <div style="font-weight:700; font-size:0.9rem;">${fData.icon} ชั้น ${fData.floor}: ${fData.name} ${fData.isBoss ? "[BOSS]" : ""}</div>
                    <div style="color:#fda4af; margin:4px 0;">HP: ${formatNum(fData.hp)} | ATK: ${formatNum(fData.atk)}</div>
                    <div style="color:#4ade80;">รางวัล: ${formatNum(fData.rewardGold)}G • ${fData.rewardGems}💎 • ${fData.rewardStones}🔮</div>
                </div>
                <button class="btn btn-crimson" style="width:100%; margin-top:8px;" onclick="challengeTowerFloor()">⚔️ ท้าทายชั้นที่ ${fData.floor}</button>
            ` : `<div style="color:#fbbf24; font-weight:700;">👑 พิชิตครบทั้ง 50 ชั้นแล้ว!</div>`}
        </div>
        <div class="tower-preview-list">
            ${WORLD_DATA.towerFloors.filter(f => f.isBoss).map(b => `
                <div class="race-tier-row ${cleared >= b.floor ? "unlocked" : ""}">
                    <span>${b.icon} ชั้น ${b.floor} (Boss) — รางวัล ${b.rewardGems}💎, ${b.rewardStones}🔮</span>
                    <span style="float:right;">${cleared >= b.floor ? "✅" : "🔒"}</span>
                </div>
            `).join("")}
        </div>
    `;
}

// ----------------------------------------------------------------------------
// PETS / RUNES / TITLES
// ----------------------------------------------------------------------------
function summonPet() {
    ensureExpansionState();
    if (state.gems < 20) {
        showToast("ต้องใช้ 💎 20 เพื่ออัญเชิญคู่หู!");
        return;
    }
    state.gems -= 20;
    const rarity = pickWeightedRarity();
    const pool = WORLD_DATA.pets.filter(p => p.rarity === rarity);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || WORLD_DATA.pets[0];
    if (!state.ownedPets.includes(chosen.id)) {
        state.ownedPets.push(chosen.id);
    }
    audioEngine.playGacha();
    showToast(`🐾 อัญเชิญคู่หู: ${chosen.icon} ${chosen.name} (${rarity.toUpperCase()})!`);
    saveGame(true);
    updateHeaderUI();
    renderPetsRunesPanel();
}

function equipPet(petId) {
    ensureExpansionState();
    state.equippedPet = petId;
    audioEngine.playClick();
    updateHeroUI();
    renderPetsRunesPanel();
    saveGame(true);
}

function summonRune() {
    ensureExpansionState();
    if (state.gold < 1500) {
        showToast("ต้องใช้ 1,500 Gold เพื่อจารึกรูน!");
        return;
    }
    state.gold -= 1500;
    const chosen = WORLD_DATA.runes[Math.floor(Math.random() * WORLD_DATA.runes.length)];
    if (!state.ownedRunes.includes(chosen.id)) {
        state.ownedRunes.push(chosen.id);
    }
    audioEngine.playGacha();
    showToast(`🔯 ได้รับรูน: ${chosen.icon} ${chosen.name}!`);
    saveGame(true);
    updateHeaderUI();
    renderPetsRunesPanel();
}

function equipRune(runeId) {
    ensureExpansionState();
    state.equippedRune = runeId;
    audioEngine.playClick();
    updateHeroUI();
    renderPetsRunesPanel();
    saveGame(true);
}

function isTitleUnlocked(title) {
    const t = title.cond.type;
    if (t === "level") return state.level >= title.cond.target;
    if (t === "raceTier") return state.raceTier >= title.cond.target;
    if (t === "towerFloor") return (state.towerFloor - 1) >= title.cond.target;
    return (state.stats[t] || 0) >= title.cond.target;
}

function equipTitle(titleId) {
    ensureExpansionState();
    const title = WORLD_DATA.titles.find(t => t.id === titleId);
    if (!title || !isTitleUnlocked(title)) return;
    state.equippedTitle = titleId;
    audioEngine.playClick();
    updateHeroUI();
    renderPetsRunesPanel();
    saveGame(true);
}

function renderPetsRunesPanel() {
    ensureExpansionState();
    const el = document.getElementById("ui-extra-panel");
    if (!el) return;

    const petsHtml = WORLD_DATA.pets.filter(p => state.ownedPets.includes(p.id)).map(p => `
        <div class="race-tier-row ${state.equippedPet === p.id ? "unlocked" : ""}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="text-${p.rarity}"><strong>${p.icon} ${p.name}</strong> [${p.rarity.toUpperCase()}]</span>
                <button class="btn btn-sm ${state.equippedPet === p.id ? "btn-emerald" : ""}" onclick="equipPet('${p.id}')">
                    ${state.equippedPet === p.id ? "ใช้งานอยู่" : "สวมใส่"}
                </button>
            </div>
            <div style="font-size:0.74rem; color:var(--text-muted);">${p.desc}</div>
        </div>
    `).join("");

    const runesHtml = WORLD_DATA.runes.filter(r => state.ownedRunes.includes(r.id)).map(r => `
        <div class="race-tier-row ${state.equippedRune === r.id ? "unlocked" : ""}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <span><strong>${r.icon} ${r.name}</strong></span>
                <button class="btn btn-sm ${state.equippedRune === r.id ? "btn-emerald" : ""}" onclick="equipRune('${r.id}')">
                    ${state.equippedRune === r.id ? "ใช้งานอยู่" : "ติดตั้ง"}
                </button>
            </div>
            <div style="font-size:0.74rem; color:#a5f3fc;">${r.desc}</div>
        </div>
    `).join("");

    const titlesHtml = WORLD_DATA.titles.map(t => {
        const unlocked = isTitleUnlocked(t);
        const eq = state.equippedTitle === t.id;
        return `
            <div class="race-tier-row ${eq ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong>${unlocked ? "🏅" : "🔒"} ${t.name}</strong>
                    ${unlocked ? `<button class="btn btn-sm ${eq ? "btn-emerald" : ""}" onclick="equipTitle('${t.id}')">${eq ? "สวมอยู่" : "ใช้ฉายา"}</button>` : ""}
                </div>
                <div style="font-size:0.73rem; color:var(--text-muted);">${t.reqDesc} • บัฟ: ${t.buffDesc}</div>
            </div>
        `;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <h4>🐾 คู่หู / สัตว์เลี้ยง (${state.ownedPets.length}/${WORLD_DATA.pets.length})</h4>
                <button class="btn btn-sm btn-arcane" onclick="summonPet()">อัญเชิญ (💎 20)</button>
            </div>
            ${petsHtml}
        </div>
        <div class="sub-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <h4>🔯 รูนโบราณ (${state.ownedRunes.length}/${WORLD_DATA.runes.length})</h4>
                <button class="btn btn-sm btn-gold" onclick="summonRune()">จารึกรูน (1,500G)</button>
            </div>
            ${runesHtml}
        </div>
        <div class="sub-card">
            <h4>🏅 ฉายาผู้กล้า (Titles)</h4>
            ${titlesHtml}
        </div>
    `;
}

// ----------------------------------------------------------------------------
// BESTIARY / MONSTER ENCYCLOPEDIA
// ----------------------------------------------------------------------------
function renderBestiaryPanel() {
    ensureExpansionState();
    const el = document.getElementById("ui-bestiary-panel");
    if (!el) return;

    const total = GAME_DATA.monsters.length;
    const discovered = Object.keys(state.bestiaryKills).length;

    const cards = GAME_DATA.monsters.map(m => {
        const kills = state.bestiaryKills[m.id] || 0;
        const found = kills > 0;
        return `
            <div class="race-tier-row ${found ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong>${found ? m.icon : "❓"} ${found ? m.name : "???"}</strong>
                    <span class="tag">${found ? `สังหาร ${kills} ตัว` : "ยังไม่พบ"}</span>
                </div>
                <div style="font-size:0.72rem; color:var(--text-muted);">
                    ${found ? `Lv.${m.level} • HP ${formatNum(m.hp)} • ATK ${formatNum(m.atk)}` : "ออกล่าเพื่อปลดล็อกข้อมูล"}
                </div>
            </div>
        `;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>📖 สารานุกรมมอนสเตอร์ (${discovered} / ${total})</h4>
            <p>โบนัสสะสมปัจจุบัน: <strong style="color:#4ade80;">ATK +${discovered}% / HP +${discovered}%</strong></p>
        </div>
        ${cards}
    `;
}
