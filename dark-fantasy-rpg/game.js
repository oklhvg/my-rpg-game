// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// game.js: Core Engine, Combat, Enhancement, Gacha, Race V4, Class Skills, Save
// ============================================================================

const SAVE_KEY = "eclipse_abyss_rpg_save_v1";

// ----------------------------------------------------------------------------
// DEFAULT PLAYER STATE
// ----------------------------------------------------------------------------
function createDefaultState() {
    const starterWeapon = createItemInstance("w_rusty_blade", 0);
    const starterArmor = createItemInstance("a_tattered_cloak", 0);

    return {
        level: 1,
        exp: 0,
        expNext: 100,
        hp: 150,
        gold: 250,
        gems: 40,
        stones: 5,
        rerolls: 2,
        protScrolls: 1,
        skillPoints: 1,

        raceId: "human",
        raceTier: 1,
        classId: "dark_knight",
        skillLevels: { dk_1: 1 },

        equipped: {
            weapon: starterWeapon.uid,
            armor: starterArmor.uid,
            accessory: null
        },
        inventory: [starterWeapon, starterArmor],

        currentZone: "cursed_forest",
        awakening: 0,
        awakeningActive: false,
        awakeningTimer: 0,
        autoBattle: false,

        defeatedBosses: [],
        claimedDaily: [],
        claimedAchievements: [],
        dailyDate: new Date().toDateString(),
        dailyProgress: {
            kills: 0,
            clicks: 0,
            bossKills: 0,
            enhances: 0,
            awakenings: 0
        },

        stats: {
            totalKills: 0,
            totalBossKills: 0,
            totalCrits: 0,
            totalClicks: 0,
            totalDamageDealt: 0,
            totalGoldEarned: 0,
            totalGacha: 0,
            maxEnhance: 0,
            demonLordKilled: 0,
            playTimeSec: 0
        }
    };
}

function createItemInstance(itemId, enhance = 0) {
    return {
        uid: "itm_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
        itemId,
        enhance
    };
}

let state = createDefaultState();

// Runtime Combat State (not saved)
let currentEnemy = null;
let bossTimeLeft = 0;
let enemyAttackAccum = 0;
let enemySkillTurns = 0;
let autoAttackAccum = 0;
let regenAccum = 0;
let skillCooldowns = {};
let selectedEnhanceUid = null;
let activeTab = "inventory";
let playerCurseTimer = 0;

// Realistic Action-RPG Combat State (Prevents spam-clicking!)
const ENEMY_ATK_INTERVAL = 2.6;
let stamina = 100;
let maxStamina = 100;
let staminaRegenDelay = 0;
let attackCooldown = 0;
let comboCount = 0;
let comboTimer = 0;
let guardTimer = 0;
let dodgeTimer = 0;
let enemyStaggerTimer = 0;

// ----------------------------------------------------------------------------
// STAT CALCULATION ENGINE
// ----------------------------------------------------------------------------
function getEquipmentData(itemInst) {
    if (!itemInst) return null;
    const base = GAME_DATA.equipment.find(e => e.id === itemInst.itemId);
    if (!base) return null;
    const enhMult = 1 + itemInst.enhance * 0.14;
    return {
        ...base,
        uid: itemInst.uid,
        enhance: itemInst.enhance,
        atk: Math.round((base.atk || 0) * enhMult),
        def: Math.round((base.def || 0) * enhMult),
        hp: Math.round((base.hp || 0) * enhMult),
        crit: (base.crit || 0) + Math.floor(itemInst.enhance / 3),
        critDmg: (base.critDmg || 0) + itemInst.enhance * 2
    };
}

function getPlayerStats() {
    let baseHp = 120 + (state.level - 1) * 35;
    let baseAtk = 14 + (state.level - 1) * 5;
    let baseDef = 4 + (state.level - 1) * 2;
    let crit = 5;
    let critDmg = 150;
    let spd = 1.0;
    let lifesteal = 0;
    let dmgRed = 0;
    let regen = 0;
    let expMult = 1.0;
    let goldMult = 1.0;
    let bossDmgMult = 1.0;
    let awakeGainMult = 1.0;
    let thorns = 0;
    let armorPierce = 0;

    let atkPct = 0;
    let hpPct = 0;
    let defPct = 0;

    // 1. Equipped Gear
    ["weapon", "armor", "accessory"].forEach(slot => {
        const uid = state.equipped[slot];
        if (!uid) return;
        const inst = state.inventory.find(i => i.uid === uid);
        const gear = getEquipmentData(inst);
        if (!gear) return;

        baseAtk += gear.atk;
        baseDef += gear.def;
        baseHp += gear.hp;
        crit += gear.crit;
        critDmg += gear.critDmg;

        switch (gear.effect) {
            case "spd_5": spd += 0.05; break;
            case "spd_10": spd += 0.10; break;
            case "spd_12": spd += 0.12; break;
            case "spd_15": spd += 0.15; break;
            case "lifesteal_4": lifesteal += 0.04; break;
            case "lifesteal_5": lifesteal += 0.05; break;
            case "lifesteal_7": lifesteal += 0.07; break;
            case "lifesteal_8": lifesteal += 0.08; break;
            case "lifesteal_10": lifesteal += 0.10; break;
            case "frost_pierce": armorPierce += 0.10; break;
            case "boss_dmg_20": bossDmgMult += 0.20; break;
            case "boss_dmg_25": bossDmgMult += 0.25; break;
            case "boss_dmg_35": bossDmgMult += 0.35; armorPierce += 0.25; break;
            case "awakening_20": awakeGainMult += 0.20; break;
            case "awakening_25": awakeGainMult += 0.25; break;
            case "thorns_10": thorns += 0.10; break;
            case "thorns_20": thorns += 0.20; break;
            case "dmg_red_5": dmgRed += 0.05; break;
            case "dmg_red_10": dmgRed += 0.10; break;
            case "dmg_red_15": dmgRed += 0.15; break;
            case "regen_2": regen += 0.02; break;
            case "regen_3": regen += 0.03; break;
            case "gold_10": goldMult += 0.10; break;
            case "gold_40": goldMult += 0.40; expMult += 0.25; break;
            case "exp_15": expMult += 0.15; break;
            case "mythic_eclipse": lifesteal += 0.12; spd += 0.20; break;
            case "mythic_void": dmgRed += 0.25; regen += 0.03; break;
            case "mythic_king": dmgRed += 0.25; lifesteal += 0.08; break;
            case "mythic_eye": spd += 0.20; expMult += 0.50; goldMult += 0.50; break;
            case "mythic_core": regen += 0.05; awakeGainMult += 0.40; lifesteal += 0.10; break;
        }
    });

    // 2. Race Buffs (cumulative up to current tier or current tier's buffs)
    const race = GAME_DATA.races.find(r => r.id === state.raceId) || GAME_DATA.races[0];
    const tierData = race.tiers[state.raceTier - 1] || race.tiers[0];
    const rb = tierData.buffs;
    if (rb.atkPct) atkPct += rb.atkPct;
    if (rb.hpPct) hpPct += rb.hpPct;
    if (rb.defPct) defPct += rb.defPct;
    if (rb.crit) crit += rb.crit;
    if (rb.critDmg) critDmg += rb.critDmg;
    if (rb.spd) spd += rb.spd;
    if (rb.lifesteal) lifesteal += rb.lifesteal;
    if (rb.dmgRed) dmgRed += rb.dmgRed;
    if (rb.regen) regen += rb.regen;
    if (rb.expMult) expMult += rb.expMult;
    if (rb.awakeGain) awakeGainMult += rb.awakeGain;

    // 3. Class Passive Skills
    const cls = GAME_DATA.classes.find(c => c.id === state.classId) || GAME_DATA.classes[0];
    cls.skills.forEach(sk => {
        if (sk.type !== "passive") return;
        const lv = state.skillLevels[sk.id] || 0;
        if (lv <= 0) return;
        if (sk.stat === "hp_def") {
            hpPct += 0.10 * lv;
            defPct += 0.08 * lv;
        } else if (sk.stat === "atkPct") {
            atkPct += sk.valPerLv * lv;
        } else if (sk.stat === "spd_crit") {
            spd += 0.07 * lv;
            crit += 4 * lv;
        } else if (sk.stat === "critDmg") {
            critDmg += sk.valPerLv * lv;
        } else if (sk.stat === "atk_lifesteal") {
            atkPct += 0.09 * lv;
            lifesteal += 0.015 * lv;
        } else if (sk.stat === "awake_exp") {
            awakeGainMult += 0.10 * lv;
            expMult += 0.08 * lv;
        } else if (sk.stat === "hpPct") {
            hpPct += sk.valPerLv * lv;
        } else if (sk.stat === "atk_crit") {
            atkPct += 0.10 * lv;
            crit += 3 * lv;
        }
    });

    // 4. Awakening Buff (Active)
    if (state.awakeningActive) {
        const tierBonus = state.raceTier === 4 ? 0.85 : 0.45;
        atkPct += tierBonus;
        spd += 0.35;
        crit += 20;
        critDmg += 40;
    }

    // 5. Boss Curse Debuff
    if (playerCurseTimer > 0) {
        atkPct -= 0.15;
    }

    // 6. Expansion Bonuses (Pet, Rune, Title, Bestiary Mastery)
    if (typeof getExpansionBonuses === "function") {
        const eb = getExpansionBonuses();
        atkPct += eb.atkPct || 0;
        hpPct += eb.hpPct || 0;
        defPct += eb.defPct || 0;
        crit += eb.crit || 0;
        critDmg += eb.critDmg || 0;
        spd += eb.spd || 0;
        lifesteal += eb.lifesteal || 0;
        goldMult += eb.goldPct || 0;
        expMult += eb.expPct || 0;
        bossDmgMult += eb.bossDmg || 0;
        awakeGainMult += eb.awakeGain || 0;
    }

    // 7. Skill Mastery Bonuses
    if (typeof getMasteryBonuses === "function") {
        const mb = getMasteryBonuses();
        atkPct += mb.atkPct || 0;
        hpPct += mb.hpPct || 0;
        defPct += mb.defPct || 0;
        crit += mb.crit || 0;
        critDmg += mb.critDmg || 0;
        awakeGainMult += mb.awakeGain || 0;
        bossDmgMult += mb.bossDmg || 0;
    }

    // 8. Rebirth / Prestige & Substat Bonuses
    if (typeof getRebirthBonuses === "function") {
        const rb = getRebirthBonuses();
        atkPct += rb.atkPct || 0;
        hpPct += rb.hpPct || 0;
        expMult += rb.expPct || 0;
        goldMult += rb.goldPct || 0;
    }
    if (typeof getSubstatBonuses === "function") {
        const sb = getSubstatBonuses();
        atkPct += sb.atkPct || 0;
        crit += sb.crit || 0;
        critDmg += sb.critDmg || 0;
        lifesteal += sb.lifesteal || 0;
        bossDmgMult += sb.bossDmg || 0;
    }

    // 9. Chronicle (Systems 1-10) & Odyssey (Systems 11-20) Bonuses
    if (typeof getChronicleBonuses === "function") {
        const cb = getChronicleBonuses();
        atkPct += cb.atkPct || 0;
        hpPct += cb.hpPct || 0;
        crit += cb.crit || 0;
        critDmg += cb.critDmg || 0;
        expMult += cb.expPct || 0;
        goldMult += cb.goldPct || 0;
        lifesteal += cb.lifesteal || 0;
    }
    if (typeof getOdysseyBonuses === "function") {
        const ob = getOdysseyBonuses();
        atkPct += ob.atkPct || 0;
        hpPct += ob.hpPct || 0;
        defPct += ob.defPct || 0;
        crit += ob.crit || 0;
        critDmg += ob.critDmg || 0;
        expMult += ob.expPct || 0;
        goldMult += ob.goldPct || 0;
        lifesteal += ob.lifesteal || 0;
    }

    // 10. Mega Pack (40 Additional Systems) Bonuses
    if (typeof getMegaBonuses === "function") {
        const mg = getMegaBonuses();
        atkPct += mg.atkPct || 0;
        hpPct += mg.hpPct || 0;
        defPct += mg.defPct || 0;
        crit += mg.crit || 0;
        critDmg += mg.critDmg || 0;
        spd += mg.spd || 0;
        lifesteal += mg.lifesteal || 0;
        goldMult += mg.goldPct || 0;
        expMult += mg.expPct || 0;
        bossDmgMult += mg.bossDmg || 0;
        awakeGainMult += mg.awakeGain || 0;
    }

    const maxHp = Math.max(50, Math.round(baseHp * (1 + hpPct)));
    const atk = Math.max(5, Math.round(baseAtk * (1 + Math.max(-0.5, atkPct))));
    const def = Math.max(1, Math.round(baseDef * (1 + defPct)));

    return {
        maxHp,
        atk,
        def,
        crit: Math.min(95, crit),
        critDmg,
        spd: Math.min(4.0, spd),
        lifesteal: Math.min(0.45, lifesteal),
        dmgRed: Math.min(0.65, dmgRed),
        regen,
        expMult,
        goldMult,
        bossDmgMult,
        awakeGainMult,
        thorns,
        armorPierce
    };
}

// ----------------------------------------------------------------------------
// SPAWN MONSTER / BOSS
// ----------------------------------------------------------------------------
function spawnEnemy(forceBoss = false) {
    const zoneMonsters = GAME_DATA.monsters.filter(m => m.zone === state.currentZone);
    const bossData = zoneMonsters.find(m => m.isBoss);
    const normals = zoneMonsters.filter(m => !m.isBoss);

    let chosen;
    if (forceBoss && bossData) {
        chosen = bossData;
        audioEngine.playBossSpawn();
        addLog(`⚠️ บอสประจำโซน ${chosen.name} ปรากฏตัวแล้ว!`, "log-boss");
    } else {
        chosen = normals[Math.floor(Math.random() * normals.length)] || zoneMonsters[0];
    }

    currentEnemy = {
        ...chosen,
        maxHp: chosen.hp,
        hp: chosen.hp,
        shield: 0
    };
    bossTimeLeft = chosen.isBoss ? (chosen.timeLimit || 45) : 0;
    enemyAttackAccum = 0;
    enemySkillTurns = 0;
    if (typeof resetBossPhaseAndStatuses === "function") resetBossPhaseAndStatuses();
    if (window.arena3D && window.arena3D.ready) {
        window.arena3D.spawnEnemy(currentEnemy);
    }
    renderArena();
}

// ----------------------------------------------------------------------------
// COMBAT MECHANICS
// ----------------------------------------------------------------------------
function manualAttack() {
    if (!currentEnemy || currentEnemy.hp <= 0) spawnEnemy(false);
    const pStats = getPlayerStats();
    const cost = 18;

    // Realistic attack pacing: cooldown & stamina check
    if (attackCooldown > 0) {
        return;
    }
    if (stamina < cost) {
        showToast("💨 Stamina ไม่พอ! รอฟื้นฟูชั่วครู่");
        return;
    }

    stamina = Math.max(0, stamina - cost);
    staminaRegenDelay = 0.55;
    attackCooldown = Math.max(0.45, 0.88 / pStats.spd);

    // 3-Hit Combo window
    if (comboTimer > 0) {
        comboCount = (comboCount % 3) + 1;
    } else {
        comboCount = 1;
    }
    comboTimer = 2.2;
    const comboMult = comboCount === 3 ? 1.38 : (comboCount === 2 ? 1.15 : 1.0);

    state.stats.totalClicks++;
    incrementDaily("clicks", 1);
    performPlayerAttack(comboMult, comboCount === 3, false, false, comboCount === 3 ? 15 : 0, 0);
    updateCombatUI();
}

function heavyAttack() {
    if (!currentEnemy || currentEnemy.hp <= 0) spawnEnemy(false);
    const pStats = getPlayerStats();
    const cost = 38;

    if (attackCooldown > 0) return;
    if (stamina < cost) {
        showToast("💨 Stamina ไม่พอสำหรับฟันหนัก (ต้องการ 38)");
        return;
    }

    stamina = Math.max(0, stamina - cost);
    staminaRegenDelay = 0.9;
    attackCooldown = Math.max(0.85, 1.35 / pStats.spd);
    comboCount = 0;
    comboTimer = 0;

    // Heavy slash staggers enemy slightly
    enemyAttackAccum = Math.max(0, enemyAttackAccum - 0.55);
    enemyStaggerTimer = 0.6;

    state.stats.totalClicks++;
    incrementDaily("clicks", 1);
    addLog("🗡️ ฟันหนักทรงพลัง! (Stagger ศัตรูชั่วขณะ)", "log-crit");
    performPlayerAttack(2.15, true, false, false, 20, 0);
    updateCombatUI();
}

function activateGuard() {
    if (stamina < 15 || guardTimer > 0) return;
    stamina = Math.max(0, stamina - 15);
    staminaRegenDelay = 0.5;
    guardTimer = 1.15;
    audioEngine.playClick();
    if (window.arena3D && window.arena3D.ready) window.arena3D.triggerGuard();
    addLog("🛡️ ยกโล่ตั้งรับ! พร้อมลดดาเมจ 70% (หรือ Parry)", "log-sys");
    updateCombatUI();
}

function activateDodge() {
    if (stamina < 24 || dodgeTimer > 0) return;
    stamina = Math.max(0, stamina - 24);
    staminaRegenDelay = 0.65;
    dodgeTimer = 0.9;
    attackCooldown = Math.max(attackCooldown, 0.25);
    audioEngine.playSlash();
    if (window.arena3D && window.arena3D.ready) window.arena3D.triggerDodge();
    addLog("💨 กลิ้งหลบหลีก! หลบการโจมตีถัดไปได้", "log-sys");
    updateCombatUI();
}

function performPlayerAttack(skillMult = 1.0, isSkill = false, ignoreDef = false, guaranteeCrit = false, bonusCrit = 0, extraLifesteal = 0) {
    if (!currentEnemy || currentEnemy.hp <= 0) return;

    const pStats = getPlayerStats();
    const isCrit = guaranteeCrit || (Math.random() * 100 < (pStats.crit + bonusCrit));

    let rawDmg = pStats.atk * skillMult;
    if (currentEnemy.isBoss) rawDmg *= pStats.bossDmgMult;
    if (isCrit) rawDmg *= (pStats.critDmg / 100);

    const effectiveDef = ignoreDef ? 0 : currentEnemy.def * (1 - pStats.armorPierce);
    let finalDmg = Math.max(1, Math.round(rawDmg - effectiveDef * 0.45));

    // Variance +/- 6%
    finalDmg = Math.max(1, Math.round(finalDmg * (0.94 + Math.random() * 0.12)));

    // Shield absorption
    if (currentEnemy.shield > 0) {
        const absorbed = Math.min(currentEnemy.shield, finalDmg);
        currentEnemy.shield -= absorbed;
        finalDmg -= absorbed;
    }

    currentEnemy.hp = Math.max(0, currentEnemy.hp - finalDmg);
    state.stats.totalDamageDealt += finalDmg;

    // Lifesteal
    const totalLs = pStats.lifesteal + extraLifesteal;
    if (totalLs > 0 && finalDmg > 0) {
        const healAmt = Math.max(1, Math.round(finalDmg * totalLs));
        state.hp = Math.min(pStats.maxHp, state.hp + healAmt);
    }

    // Awakening Gain
    if (!state.awakeningActive) {
        const gain = (isSkill ? 8 : 4.5) * pStats.awakeGainMult;
        state.awakening = Math.min(100, state.awakening + gain);
    }

    // Visual & Audio feedback
    const spriteBtn = document.getElementById("btn-attack-monster");
    spriteBtn.classList.remove("monster-hit");
    void spriteBtn.offsetWidth;
    spriteBtn.classList.add("monster-hit");

    if (isCrit) {
        state.stats.totalCrits++;
        audioEngine.playCrit();
        triggerCritShake();
        spawnFloatingText(`💥 ${formatNum(finalDmg)}!`, "crit");
        if (isSkill) addLog(`🔥 สกิลติดคริติคอล! สร้างความเสียหาย ${formatNum(finalDmg)}`, "log-crit");
    } else if (isSkill) {
        audioEngine.playSkill();
        spawnFloatingText(`✨ ${formatNum(finalDmg)}`, "skill");
        if (typeof applyRandomStatusOnSkill === "function") applyRandomStatusOnSkill(finalDmg);
    } else {
        audioEngine.playSlash();
        spawnFloatingText(`${formatNum(finalDmg)}`, "normal");
    }
    if (window.arena3D && window.arena3D.ready) {
        window.arena3D.triggerAttack(isCrit, isSkill);
    }

    if (currentEnemy.hp <= 0) {
        handleEnemyDefeated();
    } else {
        updateCombatUI();
        updateHeroUI();
    }
}

function handleEnemyDefeated() {
    const enemy = currentEnemy;
    const pStats = getPlayerStats();
    audioEngine.playMonsterDeath();
    if (window.arena3D && window.arena3D.ready) {
        window.arena3D.triggerDeathBurst();
    }

    const expGain = Math.round(enemy.exp * pStats.expMult);
    const goldGain = Math.round(enemy.gold * pStats.goldMult);
    const gemGain = enemy.gems || (Math.random() < 0.08 ? 1 : 0);

    state.gold += goldGain;
    state.gems += gemGain;
    state.stats.totalGoldEarned += goldGain;
    state.stats.totalKills++;
    incrementDaily("kills", 1);
    if (typeof grantMaterialAndBestiary === "function") {
        grantMaterialAndBestiary(enemy);
    }
    if (typeof grantMasteryPoints === "function") {
        grantMasteryPoints(enemy.isBoss ? 35 : 8);
    }
    if (typeof onChronicleKill === "function") onChronicleKill(enemy, true);
    if (typeof onOdysseyKill === "function") onOdysseyKill();

    let lootMsg = `💀 กำจัด ${enemy.name} (+${formatNum(goldGain)}G, +${formatNum(expGain)} EXP`;
    if (gemGain > 0) lootMsg += `, +${gemGain}💎`;

    // Stone drop chance
    if (enemy.isBoss || Math.random() < 0.18) {
        const stones = enemy.isBoss ? 3 : 1;
        state.stones += stones;
        lootMsg += `, +${stones}🔮`;
    }

    // Boss tracking
    if (enemy.isBoss) {
        state.stats.totalBossKills++;
        incrementDaily("bossKills", 1);
        if (!state.defeatedBosses.includes(enemy.id)) {
            state.defeatedBosses.push(enemy.id);
        }
        if (enemy.id === "b_demon_lord") {
            state.stats.demonLordKilled++;
        }
    }

    // Equipment Drop Chance
    const dropChance = enemy.isBoss ? 0.85 : 0.12;
    if (Math.random() < dropChance) {
        const dropped = rollEquipmentByZone(enemy.isBoss);
        state.inventory.push(dropped);
        const eqInfo = GAME_DATA.equipment.find(e => e.id === dropped.itemId);
        lootMsg += `, ได้รับ [${eqInfo.name}]!`;
        showToast(`🎁 ดรอปไอเทม: ${eqInfo.name}!`);
    }

    lootMsg += ")";
    addLog(lootMsg, "log-loot");

    gainExp(expGain);
    checkAchievements();
    saveGame(true);

    spawnEnemy(false);
    renderInventory();
    renderQuestsAndAchievements();
}

function rollEquipmentByZone(isBoss) {
    const zoneIdx = GAME_DATA.zones.findIndex(z => z.id === state.currentZone);
    const weights = {
        common: Math.max(5, 45 - zoneIdx * 8 - (isBoss ? 25 : 0)),
        uncommon: Math.max(10, 28 - zoneIdx * 2),
        rare: 18 + zoneIdx * 3 + (isBoss ? 12 : 0),
        epic: 8 + zoneIdx * 3 + (isBoss ? 12 : 0),
        legendary: 2 + zoneIdx * 1.5 + (isBoss ? 6 : 0),
        mythic: 0.3 + zoneIdx * 0.4 + (isBoss ? 1.5 : 0)
    };
    const rarity = pickWeightedRarity(weights);
    const pool = GAME_DATA.equipment.filter(e => e.rarity === rarity);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || GAME_DATA.equipment[0];
    return createItemInstance(chosen.id, 0);
}

function pickWeightedRarity(customWeights = null) {
    const rKeys = Object.keys(GAME_DATA.rarities);
    let total = 0;
    const list = rKeys.map(k => {
        const w = customWeights ? customWeights[k] : GAME_DATA.rarities[k].gachaWeight;
        total += w;
        return { key: k, weight: w };
    });
    let roll = Math.random() * total;
    for (const item of list) {
        if (roll < item.weight) return item.key;
        roll -= item.weight;
    }
    return "common";
}

function enemyAttackPlayer() {
    if (!currentEnemy || currentEnemy.hp <= 0) return;
    const pStats = getPlayerStats();

    let mult = 1.0;
    enemySkillTurns++;

    // Boss unique skill trigger
    if (currentEnemy.isBoss && currentEnemy.bossSkill && enemySkillTurns >= currentEnemy.bossSkill.cooldown) {
        enemySkillTurns = 0;
        const bs = currentEnemy.bossSkill;
        mult = bs.mult || 1.5;
        addLog(`💢 บอสใช้สกิล [${bs.name}]! ${bs.desc}`, "log-boss");

        if (bs.type === "lifesteal" || bs.type === "enrage") {
            const heal = Math.round(currentEnemy.maxHp * (bs.healPct || 0.08));
            currentEnemy.hp = Math.min(currentEnemy.maxHp, currentEnemy.hp + heal);
        } else if (bs.type === "shield") {
            currentEnemy.shield += Math.round(currentEnemy.maxHp * (bs.shieldPct || 0.12));
        } else if (bs.type === "curse" || bs.type === "burn") {
            playerCurseTimer = 6;
        }
    }

    // Dodge Roll completely avoids the incoming attack!
    if (dodgeTimer > 0) {
        dodgeTimer = 0;
        spawnFloatingText("DODGE!", "heal");
        addLog(`💨 หลบการโจมตีของ ${currentEnemy.name} ได้อย่างเฉียบขาด!`, "log-loot");
        state.awakening = Math.min(100, state.awakening + 10);
        updateHeroUI();
        updateCombatUI();
        return;
    }

    const rawDmg = currentEnemy.atk * mult;
    let dmg = Math.max(1, Math.round((rawDmg - pStats.def * 0.5) * (1 - pStats.dmgRed)));

    // Guard / Parry reduction
    if (guardTimer > 0) {
        dmg = Math.max(1, Math.round(dmg * 0.3));
        guardTimer = 0;
        state.awakening = Math.min(100, state.awakening + 18);
        spawnFloatingText(`PARRY -${formatNum(dmg)}`, "skill");
        addLog(`🛡️ ตั้งรับสำเร็จ! ลดดาเมจเหลือ ${formatNum(dmg)} (+18% Awakening)`, "log-sys");
        audioEngine.playCrit();
    } else {
        spawnFloatingText(`-${formatNum(dmg)}`, "enemy");
    }

    state.hp = Math.max(0, state.hp - dmg);

    // Thorns reflect
    if (pStats.thorns > 0) {
        const reflect = Math.max(1, Math.round(dmg * pStats.thorns));
        currentEnemy.hp = Math.max(0, currentEnemy.hp - reflect);
    }

    if (window.arena3D && window.arena3D.ready) {
        window.arena3D.triggerEnemyAttack();
    }

    if (state.hp <= 0) {
        // Player knocked out -> revive at 60% HP, exit boss
        state.hp = Math.round(pStats.maxHp * 0.6);
        addLog(`☠️ คุณพ่ายแพ้ต่อ ${currentEnemy.name}! ฟื้นคืนชีพที่ 60% HP`, "log-boss");
        showToast("☠️ พ่ายแพ้! ฟื้นคืนชีพพร้อมพลังชีวิต 60%");
        spawnEnemy(false);
    }
    updateHeroUI();
    updateCombatUI();
}

function gainExp(amount) {
    state.exp += amount;
    let leveled = false;
    while (state.exp >= state.expNext) {
        state.exp -= state.expNext;
        state.level++;
        state.skillPoints++;
        state.expNext = Math.round(100 * Math.pow(1.22, state.level - 1));
        const pStats = getPlayerStats();
        state.hp = pStats.maxHp;
        leveled = true;
    }
    if (leveled) {
        audioEngine.playUpgradeSuccess();
        addLog(`🎉 LEVEL UP! คุณเลื่อนขั้นเป็น Level ${state.level} (+1 Skill Point)`, "log-loot");
        showToast(`🎉 Level Up! Lv.${state.level}`);
        renderClassPanel();
        renderZoneSelector();
    }
}

// ----------------------------------------------------------------------------
// AWAKENING & ACTIVE SKILLS
// ----------------------------------------------------------------------------
function activateAwakening() {
    if (state.awakening < 100 || state.awakeningActive) return;
    state.awakening = 0;
    state.awakeningActive = true;
    state.awakeningTimer = 15;
    incrementDaily("awakenings", 1);
    audioEngine.playAwaken();
    addLog(`⚡ ปลดปล่อยพลังตื่นรู้ (Awakening V${state.raceTier}) เป็นเวลา 15 วินาที!`, "log-crit");
    showToast("⚡ AWAKENING ACTIVATED!");
    updateHeroUI();
}

function useActiveSkill(skillId) {
    const cls = GAME_DATA.classes.find(c => c.id === state.classId);
    const skill = cls.skills.find(s => s.id === skillId);
    if (!skill || skill.type !== "active") return;
    const lv = state.skillLevels[skillId] || 0;
    if (lv <= 0) {
        showToast("ต้องอัปเลเวลสกิลนี้ก่อนใช้งาน!");
        return;
    }
    if ((skillCooldowns[skillId] || 0) > 0) return;

    skillCooldowns[skillId] = skill.cooldown;
    const mult = skill.mult + (lv - 1) * (skill.multPerLv || 0.2);

    if (skill.selfHealPct) {
        const pStats = getPlayerStats();
        const heal = Math.round(pStats.maxHp * skill.selfHealPct);
        state.hp = Math.min(pStats.maxHp, state.hp + heal);
        spawnFloatingText(`+${formatNum(heal)} HP`, "heal");
    }
    if (skill.awakeBonus && !state.awakeningActive) {
        state.awakening = Math.min(100, state.awakening + skill.awakeBonus);
    }

    performPlayerAttack(
        mult,
        true,
        !!skill.ignoreDef,
        !!skill.guaranteeCrit,
        skill.bonusCrit || 0,
        skill.lifesteal || 0
    );
    renderSkillBar();
}

// ----------------------------------------------------------------------------
// INVENTORY, EQUIP & ENHANCEMENT (+1 to +15)
// ----------------------------------------------------------------------------
function equipItem(uid) {
    const inst = state.inventory.find(i => i.uid === uid);
    if (!inst) return;
    const base = GAME_DATA.equipment.find(e => e.id === inst.itemId);
    if (!base) return;
    state.equipped[base.slot] = uid;
    audioEngine.playClick();
    showToast(`สวมใส่ ${base.name} (+${inst.enhance})`);
    updateHeroUI();
    renderInventory();
    saveGame(true);
}

function unequipSlot(slot) {
    if (!state.equipped[slot]) return;
    state.equipped[slot] = null;
    audioEngine.playClick();
    updateHeroUI();
    renderInventory();
    saveGame(true);
}

function sellItem(uid) {
    if (Object.values(state.equipped).includes(uid)) {
        showToast("ไม่สามารถขายอุปกรณ์ที่กำลังสวมใส่อยู่ได้!");
        return;
    }
    const idx = state.inventory.findIndex(i => i.uid === uid);
    if (idx === -1) return;
    const inst = state.inventory[idx];
    const base = GAME_DATA.equipment.find(e => e.id === inst.itemId);
    const sellPrice = Math.round((base.price || 50) * 0.45 * (1 + inst.enhance * 0.25));
    state.inventory.splice(idx, 1);
    state.gold += sellPrice;
    state.stats.totalGoldEarned += sellPrice;
    if (selectedEnhanceUid === uid) selectedEnhanceUid = null;
    audioEngine.playClick();
    showToast(`ขาย ${base.name} ได้รับ ${formatNum(sellPrice)} Gold`);
    updateHeaderUI();
    renderInventory();
    renderEnhancePanel();
}

function sellCommonUncommon() {
    const equippedUids = new Set(Object.values(state.equipped));
    let totalGold = 0;
    let count = 0;
    state.inventory = state.inventory.filter(inst => {
        if (equippedUids.has(inst.uid)) return true;
        const base = GAME_DATA.equipment.find(e => e.id === inst.itemId);
        if (base && (base.rarity === "common" || base.rarity === "uncommon") && inst.enhance === 0) {
            totalGold += Math.round((base.price || 50) * 0.45);
            count++;
            return false;
        }
        return true;
    });
    if (count === 0) {
        showToast("ไม่มีไอเทม Common/Uncommon ที่ไม่ได้สวมใส่");
        return;
    }
    state.gold += totalGold;
    state.stats.totalGoldEarned += totalGold;
    audioEngine.playQuestClaim();
    showToast(`ขายไอเทม ${count} ชิ้น ได้รับ ${formatNum(totalGold)} Gold`);
    updateHeaderUI();
    renderInventory();
}

function enhanceItem(uid, useProtection = false) {
    const inst = state.inventory.find(i => i.uid === uid);
    if (!inst) return;
    if (inst.enhance >= 15) {
        showToast("อุปกรณ์นี้ตีบวกถึงระดับสูงสุด +15 แล้ว!");
        return;
    }
    const cfg = GAME_DATA.enhanceRates[inst.enhance];
    if (state.gold < cfg.costGold) {
        showToast(`Gold ไม่เพียงพอ (ต้องการ ${formatNum(cfg.costGold)}G)`);
        return;
    }
    if (state.stones < cfg.stones) {
        showToast(`หินตีบวกไม่เพียงพอ (ต้องการ ${cfg.stones} ก้อน)`);
        return;
    }
    if (useProtection && state.protScrolls < 1) {
        showToast("ไม่มีใบกันแตก (Protection Scroll)!");
        return;
    }

    state.gold -= cfg.costGold;
    state.stones -= cfg.stones;
    if (useProtection) state.protScrolls -= 1;

    incrementDaily("enhances", 1);
    const base = GAME_DATA.equipment.find(e => e.id === inst.itemId);
    const roll = Math.random() * 100;

    if (roll < cfg.rate) {
        inst.enhance++;
        if (inst.enhance > state.stats.maxEnhance) state.stats.maxEnhance = inst.enhance;
        audioEngine.playUpgradeSuccess();
        addLog(`⚒️ ตีบวก ${base.name} สำเร็จ! ระดับปัจจุบัน +${inst.enhance}`, "log-loot");
        showToast(`✨ ตีบวกสำเร็จ! ${base.name} +${inst.enhance}`);
    } else {
        audioEngine.playUpgradeFail();
        if (useProtection) {
            addLog(`🛡️ ตีบวก ${base.name} พลาด แต่ใบกันแตกช่วยปกป้องระดับไว้!`, "log-sys");
            showToast("🛡️ ตีบวกพลาด! (ใบกันแตกปกป้องไว้)");
        } else if (cfg.breakRisk > 0 && Math.random() * 100 < cfg.breakRisk) {
            // Item breaks!
            ["weapon", "armor", "accessory"].forEach(s => {
                if (state.equipped[s] === uid) state.equipped[s] = null;
            });
            state.inventory = state.inventory.filter(i => i.uid !== uid);
            selectedEnhanceUid = null;
            addLog(`💥 หายนะ! ${base.name} แตกสลายระหว่างการตีบวก!`, "log-boss");
            showToast(`💥 ${base.name} แตกสลาย!`);
        } else if (cfg.downgrade && inst.enhance > 0) {
            inst.enhance--;
            addLog(`⚠️ ตีบวก ${base.name} พลาด! ระดับลดลงเหลือ +${inst.enhance}`, "log-boss");
            showToast(`⚠️ ตีบวกพลาด! ลดเหลือ +${inst.enhance}`);
        } else {
            addLog(`⚠️ ตีบวก ${base.name} พลาด (ระดับคงเดิม)`, "log-sys");
            showToast("⚠️ ตีบวกพลาด (ระดับคงเดิม)");
        }
    }

    checkAchievements();
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderInventory();
    renderEnhancePanel();
}

// ----------------------------------------------------------------------------
// GACHA, SHOP & RACE REROLL
// ----------------------------------------------------------------------------
function pullGacha(times) {
    const cost = times === 10 ? 135 : 15;
    if (state.gems < cost) {
        showToast(`เพชรไม่เพียงพอ (ต้องการ 💎 ${cost})`);
        return;
    }
    state.gems -= cost;
    state.stats.totalGacha += times;

    const results = [];
    for (let i = 0; i < times; i++) {
        // 10-pull guarantees at least Rare on the 10th pull
        let rarity = pickWeightedRarity();
        if (times === 10 && i === 9 && (rarity === "common" || rarity === "uncommon")) {
            rarity = "rare";
        }
        const pool = GAME_DATA.equipment.filter(e => e.rarity === rarity);
        const chosen = pool[Math.floor(Math.random() * pool.length)] || GAME_DATA.equipment[0];
        const inst = createItemInstance(chosen.id, 0);
        state.inventory.push(inst);
        results.push(chosen);
    }

    audioEngine.playGacha();
    const resDiv = document.getElementById("ui-gacha-result");
    resDiv.innerHTML = `<div style="font-size:0.8rem; color:#fde68a; margin-bottom:5px;">ผลลัพธ์กาชา (${times} ครั้ง):</div>` +
        results.map(r => `<span class="tag text-${r.rarity}" style="margin:2px;">${r.icon} ${r.name}</span>`).join("");

    addLog(`🎲 สุ่มกาชา ${times} ครั้ง ได้รับ: ${results.map(r => r.name).join(", ")}`, "log-loot");
    checkAchievements();
    saveGame(true);
    updateHeaderUI();
    renderInventory();
}

function rerollRace(useGems = false) {
    if (useGems) {
        if (state.gems < 25) {
            showToast("เพชรไม่เพียงพอ (ต้องการ 💎 25)");
            return;
        }
        state.gems -= 25;
    } else {
        if (state.rerolls < 1) {
            showToast("ไม่มีตั๋วสุ่มเผ่าพันธุ์ (🧬)");
            return;
        }
        state.rerolls -= 1;
    }

    const others = GAME_DATA.races.filter(r => r.id !== state.raceId);
    const nextRace = others[Math.floor(Math.random() * others.length)];
    state.raceId = nextRace.id;
    state.raceTier = 1;

    audioEngine.playGacha();
    addLog(`🧬 เปลี่ยนเผ่าพันธุ์สำเร็จ! คุณได้รับสายเลือด [${nextRace.name}]`, "log-loot");
    showToast(`🧬 เปลี่ยนเผ่าพันธุ์เป็น ${nextRace.name}!`);
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderRacePanel();
}

function buyShopItem(itemType) {
    const prices = {
        stone_1: { gold: 250, label: "หินตีบวก x1", fn: () => state.stones += 1 },
        stone_5: { gold: 1150, label: "หินตีบวก x5", fn: () => state.stones += 5 },
        prot_scroll: { gems: 12, label: "ใบกันแตก x1", fn: () => state.protScrolls += 1 },
        reroll_ticket: { gold: 2500, label: "ตั๋วสุ่มเผ่า x1", fn: () => state.rerolls += 1 },
        awake_elixir: { gold: 600, label: "ยาปลุกพลังตื่นรู้ (+50%)", fn: () => { state.awakening = Math.min(100, state.awakening + 50); } }
    };
    const item = prices[itemType];
    if (!item) return;

    if (item.gold && state.gold < item.gold) {
        showToast(`Gold ไม่เพียงพอ (ต้องการ ${formatNum(item.gold)}G)`);
        return;
    }
    if (item.gems && state.gems < item.gems) {
        showToast(`เพชรไม่เพียงพอ (ต้องการ 💎 ${item.gems})`);
        return;
    }

    if (item.gold) state.gold -= item.gold;
    if (item.gems) state.gems -= item.gems;
    item.fn();

    audioEngine.playQuestClaim();
    showToast(`🛒 ซื้อ ${item.label} สำเร็จ!`);
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderEnhancePanel();
}

// ----------------------------------------------------------------------------
// RACE V1-V4 TRIALS & CLASS SKILL UPGRADES
// ----------------------------------------------------------------------------
function unlockNextRaceTier() {
    if (state.raceTier >= 4) return;
    const race = GAME_DATA.races.find(r => r.id === state.raceId);
    const nextTier = race.tiers[state.raceTier];
    const t = nextTier.trial;

    if (t.reqKills && state.stats.totalKills < t.reqKills) {
        showToast(`ต้องสังหารมอนสเตอร์ครบ ${t.reqKills} ตัว!`);
        return;
    }
    if (t.reqLevel && state.level < t.reqLevel) {
        showToast(`ต้องมี Level ${t.reqLevel} ขึ้นไป!`);
        return;
    }
    if (t.reqBoss && !state.defeatedBosses.includes(t.reqBoss)) {
        showToast("ต้องเอาชนะบอสตามเงื่อนไข Trial ก่อน!");
        return;
    }
    if (t.costGold && state.gold < t.costGold) {
        showToast(`ต้องใช้ ${formatNum(t.costGold)} Gold!`);
        return;
    }
    if (t.costGems && state.gems < t.costGems) {
        showToast(`ต้องใช้ ${t.costGems} เพชร!`);
        return;
    }

    if (t.costGold) state.gold -= t.costGold;
    if (t.costGems) state.gems -= t.costGems;
    state.raceTier++;

    if (state.raceTier === 4) {
        audioEngine.playRaceV4();
        addLog(`🌟 ปลดล็อกเผ่าพันธุ์ขั้นสูงสุด ${nextTier.name} สำเร็จ! ออร่าพิเศษเปิดใช้งานแล้ว!`, "log-crit");
        showToast(`🌟 ปลดล็อก ${nextTier.name} สำเร็จ!`);
    } else {
        audioEngine.playUpgradeSuccess();
        addLog(`🧬 วิวัฒนาการเผ่าพันธุ์เป็น ${nextTier.name}!`, "log-loot");
        showToast(`🧬 วิวัฒนาการสู่ ${nextTier.name}!`);
    }

    checkAchievements();
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderRacePanel();
}

function switchClass(classId) {
    if (state.classId === classId) return;
    if (state.gold < 500) {
        showToast("ต้องใช้ 500 Gold เพื่อเปลี่ยนสายอาชีพ!");
        return;
    }
    state.gold -= 500;
    state.classId = classId;
    // Refund all spent skill points
    state.skillPoints = state.level;
    const cls = GAME_DATA.classes.find(c => c.id === classId);
    state.skillLevels = {};
    state.skillLevels[cls.skills[0].id] = 1;
    state.skillPoints = Math.max(0, state.skillPoints - 1);

    audioEngine.playUpgradeSuccess();
    showToast(`📜 เปลี่ยนสายอาชีพเป็น ${cls.name}! (รีเซ็ต Skill Points ให้แล้ว)`);
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderClassPanel();
    renderSkillBar();
}

function upgradeSkill(skillId) {
    const cls = GAME_DATA.classes.find(c => c.id === state.classId);
    const sk = cls.skills.find(s => s.id === skillId);
    if (!sk) return;
    const curLv = state.skillLevels[skillId] || 0;
    if (curLv >= sk.maxLv) return;
    if (state.level < sk.reqLv) {
        showToast(`ต้องมี Level ${sk.reqLv} เพื่อเรียนสกิลนี้`);
        return;
    }
    if (state.skillPoints < 1) {
        showToast("Skill Points ไม่พอ!");
        return;
    }
    state.skillPoints--;
    state.skillLevels[skillId] = curLv + 1;
    audioEngine.playUpgradeSuccess();
    updateHeroUI();
    renderClassPanel();
    renderSkillBar();
    saveGame(true);
}

// ----------------------------------------------------------------------------
// DAILY QUESTS & ACHIEVEMENTS
// ----------------------------------------------------------------------------
function incrementDaily(key, val) {
    const today = new Date().toDateString();
    if (state.dailyDate !== today) {
        state.dailyDate = today;
        state.claimedDaily = [];
        state.dailyProgress = { kills: 0, clicks: 0, bossKills: 0, enhances: 0, awakenings: 0 };
    }
    state.dailyProgress[key] = (state.dailyProgress[key] || 0) + val;
}

function claimDailyQuest(qId) {
    if (state.claimedDaily.includes(qId)) return;
    const q = GAME_DATA.dailyQuests.find(d => d.id === qId);
    if (!q) return;
    const prog = state.dailyProgress[q.type] || 0;
    if (prog < q.target) return;

    state.claimedDaily.push(qId);
    state.gold += q.rewardGold;
    state.gems += q.rewardGems;
    state.stones += q.rewardStones;
    state.stats.totalGoldEarned += q.rewardGold;

    audioEngine.playQuestClaim();
    showToast(`📅 รับรางวัลภารกิจ: +${q.rewardGold}G, +${q.rewardGems}💎, +${q.rewardStones}🔮`);
    saveGame(true);
    updateHeaderUI();
    renderQuestsAndAchievements();
}

function getAchievementValue(type) {
    if (type === "level") return state.level;
    if (type === "raceTier") return state.raceTier;
    return state.stats[type] || 0;
}

function checkAchievements() {
    // Visual cue only; user claims in tab or auto-notify
    GAME_DATA.achievements.forEach(ach => {
        if (!state.claimedAchievements.includes(ach.id) && getAchievementValue(ach.type) >= ach.target) {
            // Ready to claim
        }
    });
}

function claimAchievement(achId) {
    if (state.claimedAchievements.includes(achId)) return;
    const ach = GAME_DATA.achievements.find(a => a.id === achId);
    if (!ach || getAchievementValue(ach.type) < ach.target) return;

    state.claimedAchievements.push(achId);
    state.gold += ach.rewardGold;
    state.gems += ach.rewardGems;
    state.stats.totalGoldEarned += ach.rewardGold;

    audioEngine.playQuestClaim();
    showToast(`🏆 ปลดล็อกความสำเร็จ [${ach.name}]! +${ach.rewardGold}G, +${ach.rewardGems}💎`);
    saveGame(true);
    updateHeaderUI();
    renderQuestsAndAchievements();
}

// ----------------------------------------------------------------------------
// SAVE / LOAD / EXPORT / IMPORT
// ----------------------------------------------------------------------------
function saveGame(silent = false) {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        if (!silent) showToast("💾 บันทึกเกมลง LocalStorage สำเร็จ!");
    } catch (e) {
        console.error("Save error:", e);
    }
}

function loadGame() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.level === "number") {
            state = { ...createDefaultState(), ...parsed };
            state.stats = { ...createDefaultState().stats, ...(parsed.stats || {}) };
            state.dailyProgress = { ...createDefaultState().dailyProgress, ...(parsed.dailyProgress || {}) };
        }
    } catch (e) {
        console.error("Load error:", e);
    }
}

function exportSaveCode() {
    const json = JSON.stringify(state);
    const encoded = btoa(unescape(encodeURIComponent(json)));
    document.getElementById("ui-save-code").value = encoded;
    showToast("📤 สร้างโค้ดเซฟเรียบร้อย! คัดลอกเก็บไว้ได้เลย");
}

function importSaveCode() {
    const raw = document.getElementById("ui-save-code").value.trim();
    if (!raw) {
        showToast("กรุณาวางโค้ดเซฟก่อนกด Import");
        return;
    }
    try {
        const json = decodeURIComponent(escape(atob(raw)));
        const parsed = JSON.parse(json);
        if (!parsed || typeof parsed.level !== "number") throw new Error("Invalid save");
        state = { ...createDefaultState(), ...parsed };
        saveGame(true);
        showToast("📥 โหลดข้อมูลเซฟสำเร็จ!");
        document.getElementById("modal-save").classList.remove("open");
        refreshAllUI();
        spawnEnemy(false);
    } catch (e) {
        showToast("❌ โค้ดเซฟไม่ถูกต้องหรือเสียหาย!");
    }
}

function resetSaveData() {
    if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการลบเซฟและเริ่มเล่นใหม่ทั้งหมด?")) return;
    localStorage.removeItem(SAVE_KEY);
    state = createDefaultState();
    saveGame(true);
    document.getElementById("modal-save").classList.remove("open");
    showToast("🗑️ รีเซ็ตเกมใหม่เรียบร้อยแล้ว");
    // Start 3D WebGL Arena Engine
    if (typeof Arena3DEngine !== "undefined") {
        window.arena3D = new Arena3DEngine("arena-3d-canvas");
        if (!window.arena3D.ready) {
            document.getElementById("ui-battle-stage").classList.remove("has-3d");
        }
    }

    refreshAllUI();
    spawnEnemy(false);
}

// ----------------------------------------------------------------------------
// UI RENDERING FUNCTIONS
// ----------------------------------------------------------------------------
function formatNum(n) {
    return Math.floor(n).toLocaleString("en-US");
}

function showToast(msg) {
    const container = document.getElementById("ui-toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
}

function addLog(text, cls = "") {
    const logBox = document.getElementById("ui-combat-log");
    const div = document.createElement("div");
    div.className = `log-entry ${cls}`;
    div.textContent = text;
    logBox.appendChild(div);
    while (logBox.children.length > 45) {
        logBox.removeChild(logBox.firstChild);
    }
    logBox.scrollTop = logBox.scrollHeight;
}

function spawnFloatingText(text, type) {
    if (state.settings && state.settings.showDmgNums === false) return;
    const arena = document.getElementById("ui-monster-arena");
    const el = document.createElement("div");
    el.className = `floating-dmg ${type}`;
    el.textContent = text;
    const offsetX = 50 + (Math.random() * 24 - 12);
    const offsetY = 25 + (Math.random() * 20 - 10);
    el.style.left = `${offsetX}%`;
    el.style.top = `${offsetY}%`;
    arena.appendChild(el);
    setTimeout(() => el.remove(), 850);
}

function triggerCritShake() {
    const stage = document.getElementById("ui-battle-stage");
    stage.classList.remove("shake-crit");
    void stage.offsetWidth;
    stage.classList.add("shake-crit");
}

function updateHeaderUI() {
    document.getElementById("ui-gold").textContent = formatNum(state.gold);
    document.getElementById("ui-gems").textContent = formatNum(state.gems);
    document.getElementById("ui-stones").textContent = formatNum(state.stones);
    document.getElementById("ui-rerolls").textContent = formatNum(state.rerolls);
}

function updateHeroUI() {
    const pStats = getPlayerStats();
    if (state.hp > pStats.maxHp) state.hp = pStats.maxHp;

    const race = GAME_DATA.races.find(r => r.id === state.raceId) || GAME_DATA.races[0];
    const cls = GAME_DATA.classes.find(c => c.id === state.classId) || GAME_DATA.classes[0];

    document.getElementById("ui-level-tag").textContent = `Lv. ${state.level}`;
    document.getElementById("ui-hero-icon").textContent = race.icon;
    document.getElementById("ui-race-tier-badge").textContent = `V${state.raceTier}`;
    document.getElementById("ui-hero-race").textContent = race.name;
    document.getElementById("ui-hero-class").textContent = `${cls.icon} ${cls.name.split(" ")[0]}`;
    document.getElementById("ui-skill-points").textContent = `SP: ${state.skillPoints}`;

    // V4 Aura visual
    const avatarBox = document.getElementById("hero-avatar-box");
    const bodyEl = document.getElementById("game-body");
    document.documentElement.style.setProperty("--v4-aura", race.auraColor);
    if (state.raceTier === 4 || state.awakeningActive) {
        avatarBox.classList.add("v4-aura-active");
    } else {
        avatarBox.classList.remove("v4-aura-active");
    }
    if (state.awakeningActive) {
        bodyEl.classList.add("awakening-screen-glow");
    } else {
        bodyEl.classList.remove("awakening-screen-glow");
    }
    if (window.arena3D && window.arena3D.ready) {
        const raceHex = parseInt((race.color || "#60a5fa").replace("#", ""), 16);
        const wInst = state.equipped.weapon ? state.inventory.find(i => i.uid === state.equipped.weapon) : null;
        const wBase = wInst ? GAME_DATA.equipment.find(e => e.id === wInst.itemId) : null;
        const wHex = wBase ? parseInt(GAME_DATA.rarities[wBase.rarity].color.replace("#", ""), 16) : 0x9ca3af;
        window.arena3D.updateHero(raceHex, state.raceTier, state.awakeningActive, wHex);
    }

    // Bars
    document.getElementById("ui-hp-text").textContent = `${formatNum(state.hp)} / ${formatNum(pStats.maxHp)}`;
    document.getElementById("ui-hp-bar").style.width = `${Math.max(0, (state.hp / pStats.maxHp) * 100)}%`;

    const stmText = document.getElementById("ui-stamina-text");
    const stmBar = document.getElementById("ui-stamina-bar");
    if (stmText && stmBar) {
        stmText.textContent = `${Math.floor(stamina)} / ${maxStamina}`;
        stmBar.style.width = `${Math.max(0, (stamina / maxStamina) * 100)}%`;
    }

    document.getElementById("ui-exp-text").textContent = `${formatNum(state.exp)} / ${formatNum(state.expNext)}`;
    document.getElementById("ui-exp-bar").style.width = `${Math.min(100, (state.exp / state.expNext) * 100)}%`;

    const awakePct = state.awakeningActive ? (state.awakeningTimer / 15) * 100 : state.awakening;
    document.getElementById("ui-awake-text").textContent = state.awakeningActive
        ? `ACTIVE (${state.awakeningTimer.toFixed(1)}s)`
        : `${Math.floor(state.awakening)}%`;
    document.getElementById("ui-awake-bar").style.width = `${Math.min(100, awakePct)}%`;

    const btnAwaken = document.getElementById("btn-awaken");
    btnAwaken.disabled = state.awakening < 100 || state.awakeningActive;

    // Stats
    document.getElementById("stat-atk").textContent = formatNum(pStats.atk);
    document.getElementById("stat-def").textContent = formatNum(pStats.def);
    document.getElementById("stat-crit").textContent = `${pStats.crit.toFixed(0)}%`;
    document.getElementById("stat-critdmg").textContent = `${pStats.critDmg.toFixed(0)}%`;
    document.getElementById("stat-spd").textContent = `${pStats.spd.toFixed(2)}x`;
    document.getElementById("stat-lifesteal").textContent = `${(pStats.lifesteal * 100).toFixed(1)}%`;

    // Equipped Slots
    const slotsEl = document.getElementById("ui-equipped-slots");
    const slotLabels = { weapon: "อาวุธ", armor: "ชุดเกราะ", accessory: "เครื่องประดับ" };
    slotsEl.innerHTML = ["weapon", "armor", "accessory"].map(slot => {
        const uid = state.equipped[slot];
        const inst = uid ? state.inventory.find(i => i.uid === uid) : null;
        const gear = getEquipmentData(inst);
        if (!gear) {
            return `<div class="equip-slot-card"><div class="equip-icon">➖</div><div class="equip-info"><div class="equip-name" style="color:var(--text-muted)">${slotLabels[slot]} (ว่าง)</div><div class="equip-sub">คลิกสวมใส่จากกระเป๋า</div></div></div>`;
        }
        return `
            <div class="equip-slot-card rarity-${gear.rarity}" onclick="unequipSlot('${slot}')" title="คลิกเพื่อถอด">
                <div class="equip-icon">${gear.icon}</div>
                <div class="equip-info">
                    <div class="equip-name text-${gear.rarity}">${gear.name} ${gear.enhance > 0 ? `+${gear.enhance}` : ""}</div>
                    <div class="equip-sub">ATK+${gear.atk} DEF+${gear.def} HP+${gear.hp}</div>
                </div>
                <span class="tag">ถอด</span>
            </div>
        `;
    }).join("");
}

function renderZoneSelector() {
    const container = document.getElementById("ui-zone-selector");
    container.innerHTML = GAME_DATA.zones.map(z => {
        const locked = state.level < z.minLevel;
        const active = state.currentZone === z.id;
        return `<button class="zone-btn ${active ? "active" : ""} ${locked ? "locked" : ""}" onclick="selectZone('${z.id}')">${z.name} (Lv.${z.minLevel}+)</button>`;
    }).join("");
}

function selectZone(zoneId) {
    const z = GAME_DATA.zones.find(item => item.id === zoneId);
    if (!z) return;
    if (state.level < z.minLevel) {
        showToast(`ต้องมี Level ${z.minLevel} ขึ้นไปเพื่อเข้าสู่ ${z.name}!`);
        return;
    }
    state.currentZone = zoneId;
    audioEngine.playClick();
    renderZoneSelector();
    spawnEnemy(false);
}

function renderArena() {
    const zone = GAME_DATA.zones.find(z => z.id === state.currentZone) || GAME_DATA.zones[0];
    const stage = document.getElementById("ui-battle-stage");
    stage.style.background = zone.bgGradient;
    if (window.arena3D && window.arena3D.ready) {
        window.arena3D.setZone(state.currentZone);
    }
    document.getElementById("ui-zone-name").textContent = `${zone.name} (${zone.engName})`;
    document.getElementById("ui-zone-desc").textContent = zone.description;
    updateCombatUI();
}

function updateCombatUI() {
    if (!currentEnemy) return;
    const spriteBtn = document.getElementById("btn-attack-monster");
    spriteBtn.classList.toggle("is-boss", !!currentEnemy.isBoss);
    document.getElementById("ui-monster-icon").textContent = currentEnemy.icon;
    document.getElementById("ui-monster-name").textContent = `${currentEnemy.name} (Lv.${currentEnemy.level})`;

    const shieldText = currentEnemy.shield > 0 ? ` (+${formatNum(currentEnemy.shield)} 🛡️)` : "";
    document.getElementById("ui-monster-hp-text").textContent = `${formatNum(currentEnemy.hp)} / ${formatNum(currentEnemy.maxHp)}${shieldText}`;
    document.getElementById("ui-monster-hp-bar").style.width = `${Math.max(0, (currentEnemy.hp / currentEnemy.maxHp) * 100)}%`;

    // Telegraph Bar
    const telePct = Math.min(100, Math.round((enemyAttackAccum / ENEMY_ATK_INTERVAL) * 100));
    const teleBar = document.getElementById("ui-telegraph-bar");
    const telePctEl = document.getElementById("ui-telegraph-pct");
    const teleLabel = document.getElementById("ui-telegraph-label");
    const teleWrap = document.getElementById("ui-telegraph-wrap");
    if (teleBar && telePctEl && teleLabel) {
        teleBar.style.width = `${telePct}%`;
        telePctEl.textContent = `${telePct}%`;
        if (enemyStaggerTimer > 0) {
            teleLabel.textContent = "💫 ศัตรูมึนงง (Staggered)!";
        } else if (telePct >= 70) {
            teleLabel.textContent = "⚠️ อันตราย! เตรียมตั้งรับหรือหลบหลีก!";
            if (teleWrap) teleWrap.classList.add("telegraph-warning");
        } else {
            teleLabel.textContent = "⏳ ศัตรูกำลังเตรียมโจมตี...";
            if (teleWrap) teleWrap.classList.remove("telegraph-warning");
        }
    }

    // Combo & Stance badges
    const comboBadge = document.getElementById("ui-combo-badge");
    if (comboBadge) {
        if (comboCount > 0 && comboTimer > 0) {
            comboBadge.style.display = "inline-block";
            comboBadge.textContent = `COMBO x${comboCount}`;
        } else {
            comboBadge.style.display = "none";
        }
    }
    const stanceBadge = document.getElementById("ui-stance-badge");
    if (stanceBadge) {
        if (guardTimer > 0) {
            stanceBadge.style.display = "inline-block";
            stanceBadge.textContent = "🛡️ ตั้งรับ (Parry)";
        } else if (dodgeTimer > 0) {
            stanceBadge.style.display = "inline-block";
            stanceBadge.textContent = "💨 หลบหลีก";
        } else {
            stanceBadge.style.display = "none";
        }
    }

    // Action button cooldown states
    const btnLight = document.getElementById("btn-manual-attack");
    const btnHeavy = document.getElementById("btn-heavy-attack");
    const btnBlock = document.getElementById("btn-block-attack");
    const btnDodge = document.getElementById("btn-dodge-roll");
    const atkCdLabel = document.getElementById("ui-atk-cd");
    if (btnLight) btnLight.disabled = attackCooldown > 0 || stamina < 18;
    if (btnHeavy) btnHeavy.disabled = attackCooldown > 0 || stamina < 38;
    if (btnBlock) btnBlock.disabled = stamina < 15 || guardTimer > 0;
    if (btnDodge) btnDodge.disabled = stamina < 24 || dodgeTimer > 0;
    if (atkCdLabel) atkCdLabel.textContent = attackCooldown > 0 ? `${attackCooldown.toFixed(1)}s` : "18 STM";

    const timerBadge = document.getElementById("ui-boss-timer");
    const bossBanner = document.getElementById("ui-boss-skill-banner");
    if (currentEnemy.isBoss) {
        timerBadge.style.display = "inline-block";
        document.getElementById("ui-boss-time-val").textContent = Math.ceil(bossTimeLeft);
        bossBanner.style.display = "block";
        bossBanner.textContent = `สกิลบอส: ${currentEnemy.bossSkill.name} — ${currentEnemy.bossSkill.desc}`;
    } else {
        timerBadge.style.display = "none";
        bossBanner.style.display = "none";
    }
}

function renderSkillBar() {
    const cls = GAME_DATA.classes.find(c => c.id === state.classId) || GAME_DATA.classes[0];
    const actives = cls.skills.filter(s => s.type === "active");
    const bar = document.getElementById("ui-skill-bar");

    bar.innerHTML = actives.map(sk => {
        const lv = state.skillLevels[sk.id] || 0;
        const cd = skillCooldowns[sk.id] || 0;
        const disabled = lv <= 0 || cd > 0;
        return `
            <button class="skill-btn" ${disabled ? "disabled" : ""} onclick="useActiveSkill('${sk.id}')">
                <div style="font-weight:700; font-size:0.83rem;">${sk.icon} ${sk.name} (Lv.${lv})</div>
                <div style="font-size:0.7rem; color:var(--text-muted);">${lv > 0 ? `CD: ${sk.cooldown}s` : `ปลดล็อก Lv.${sk.reqLv}`}</div>
                ${cd > 0 ? `<div class="skill-cd-overlay">${cd.toFixed(1)}s</div>` : ""}
            </button>
        `;
    }).join("");
}

function renderInventory() {
    document.getElementById("ui-inv-count").textContent = state.inventory.length;
    const list = document.getElementById("ui-inventory-list");
    const equippedUids = new Set(Object.values(state.equipped));

    if (state.inventory.length === 0) {
        list.innerHTML = `<p style="color:var(--text-muted); font-size:0.84rem;">กระเป๋าว่างเปล่า</p>`;
        return;
    }

    list.innerHTML = state.inventory.map(inst => {
        const gear = getEquipmentData(inst);
        if (!gear) return "";
        const isEq = equippedUids.has(inst.uid);
        const rarityInfo = GAME_DATA.rarities[gear.rarity];
        return `
            <div class="inv-card rarity-${gear.rarity}">
                <div class="inv-card-top">
                    <div class="equip-icon">${gear.icon}</div>
                    <div class="equip-info">
                        <div class="equip-name text-${gear.rarity}">${gear.name} ${gear.enhance > 0 ? `+${gear.enhance}` : ""} <span style="font-size:0.7rem;">[${rarityInfo.label}]</span></div>
                        <div class="equip-sub">ATK+${gear.atk} DEF+${gear.def} HP+${gear.hp} CRIT+${gear.crit}%</div>
                        <div class="equip-sub" style="color:#cbd5e1;">${gear.effectDesc}</div>
                    </div>
                </div>
                <div class="inv-card-actions">
                    ${isEq
                        ? `<span class="tag" style="border-color:#4ade80; color:#4ade80;">กำลังสวมใส่</span>`
                        : `<button class="btn btn-sm btn-emerald" onclick="equipItem('${inst.uid}')">สวมใส่</button>`
                    }
                    <button class="btn btn-sm btn-arcane" onclick="selectForEnhance('${inst.uid}')">⚒️ ตีบวก</button>
                    ${!isEq ? `<button class="btn btn-sm" onclick="sellItem('${inst.uid}')">💰 ขาย</button>` : ""}
                </div>
            </div>
        `;
    }).join("");
}

function selectForEnhance(uid) {
    selectedEnhanceUid = uid;
    switchTab("enhance");
}

function renderEnhancePanel() {
    const panel = document.getElementById("ui-enhance-panel");
    const inst = state.inventory.find(i => i.uid === selectedEnhanceUid) || state.inventory[0];
    if (!inst) {
        panel.innerHTML = `<p style="color:var(--text-muted);">ไม่มีอุปกรณ์ให้ตีบวก</p>`;
        return;
    }
    selectedEnhanceUid = inst.uid;
    const gear = getEquipmentData(inst);
    const isMax = inst.enhance >= 15;
    const cfg = !isMax ? GAME_DATA.enhanceRates[inst.enhance] : null;

    const optionsHtml = state.inventory.map(i => {
        const g = getEquipmentData(i);
        return `<option value="${i.uid}" ${i.uid === inst.uid ? "selected" : ""}>${g.icon} ${g.name} (+${i.enhance})</option>`;
    }).join("");

    panel.innerHTML = `
        <div class="sub-card">
            <h4>⚒️ โรงตีเหล็กต้องสาป (+1 ถึง +15)</h4>
            <p>เลือกอุปกรณ์ที่ต้องการตีบวก (ใบกันแตกที่มี: <strong>${state.protScrolls}</strong> ใบ)</p>
            <select id="enhance-select" style="width:100%; padding:7px; background:#0c0c13; color:#fff; border:1px solid var(--border-dark); border-radius:7px; margin-bottom:10px;" onchange="selectedEnhanceUid=this.value; renderEnhancePanel();">
                ${optionsHtml}
            </select>
            <div class="inv-card rarity-${gear.rarity}" style="margin-bottom:10px;">
                <div class="inv-card-top">
                    <div class="equip-icon">${gear.icon}</div>
                    <div class="equip-info">
                        <div class="equip-name text-${gear.rarity}">${gear.name} (+${gear.enhance})</div>
                        <div class="equip-sub">ATK+${gear.atk} DEF+${gear.def} HP+${gear.hp}</div>
                    </div>
                </div>
            </div>
            ${isMax ? `<div style="color:#fbbf24; font-weight:700;">🌟 อุปกรณ์นี้ถึงระดับสูงสุด +15 แล้ว!</div>` : `
                <div style="font-size:0.82rem; line-height:1.6; margin-bottom:10px;">
                    <div>เป้าหมาย: <strong>+${inst.enhance + 1}</strong> | โอกาสสำเร็จ: <strong style="color:#4ade80;">${cfg.rate}%</strong></div>
                    <div>ค่าใช้จ่าย: <strong style="color:#fcd34d;">${formatNum(cfg.costGold)} Gold</strong> + <strong style="color:#d8b4fe;">${cfg.stones} หินตีบวก</strong></div>
                    <div style="color:#fb7185;">ความเสี่ยง: ${cfg.downgrade ? "ลดระดับ -1" : "ไม่มี"} | โอกาสแตกสลาย: ${cfg.breakRisk}%</div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button class="btn btn-gold" onclick="enhanceItem('${inst.uid}', false)">⚒️ ตีบวกปกติ</button>
                    <button class="btn btn-arcane" ${state.protScrolls < 1 ? "disabled" : ""} onclick="enhanceItem('${inst.uid}', true)">🛡️ ใช้ใบกันแตก</button>
                </div>
            `}
        </div>
    `;
}

function renderShop() {
    const shopList = document.getElementById("ui-shop-list");
    const items = [
        { id: "stone_1", name: "🔮 หินตีบวก x1", desc: "ใช้สำหรับตีบวกอุปกรณ์", cost: "🪙 250 Gold" },
        { id: "stone_5", name: "🔮 หินตีบวก x5", desc: "แพ็คประหยัดสำหรับช่างตีเหล็ก", cost: "🪙 1,150 Gold" },
        { id: "awake_elixir", name: "⚡ ยาปลุกพลังตื่นรู้", desc: "เพิ่มเกจ Awakening ทันที +50%", cost: "🪙 600 Gold" },
        { id: "reroll_ticket", name: "🧬 ตั๋วสุ่มเผ่าพันธุ์ x1", desc: "ใช้เปลี่ยนสายเลือดเผ่าพันธุ์", cost: "🪙 2,500 Gold" },
        { id: "prot_scroll", name: "🛡️ ใบกันแตก x1", desc: "ป้องกันอุปกรณ์แตกหรือลดระดับเมื่อตีบวกพลาด", cost: "💎 12 Gems" }
    ];
    shopList.innerHTML = items.map(it => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:#11111a; border:1px solid var(--border-dark); padding:8px 10px; border-radius:8px;">
            <div>
                <div style="font-size:0.84rem; font-weight:700;">${it.name}</div>
                <div style="font-size:0.72rem; color:var(--text-muted);">${it.desc}</div>
            </div>
            <button class="btn btn-sm btn-gold" onclick="buyShopItem('${it.id}')">${it.cost}</button>
        </div>
    `).join("");
}

function renderRacePanel() {
    const panel = document.getElementById("ui-race-panel");
    const race = GAME_DATA.races.find(r => r.id === state.raceId) || GAME_DATA.races[0];

    const tiersHtml = race.tiers.map(t => {
        const unlocked = state.raceTier >= t.tier;
        const isNext = state.raceTier + 1 === t.tier;
        return `
            <div class="race-tier-row ${unlocked ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between; font-weight:700;">
                    <span>${t.name}</span>
                    <span>${unlocked ? "✅ ปลดล็อกแล้ว" : "🔒 ยังไม่ปลดล็อก"}</span>
                </div>
                <div style="color:#a5f3fc; margin:3px 0;">บัฟ: ${t.bonusDesc}</div>
                ${t.trial && !unlocked ? `<div style="color:#fde68a;">เงื่อนไข Trial: ${t.trial.desc} ${t.trial.costGold ? `(${formatNum(t.trial.costGold)}G)` : `(${t.trial.costGems}💎)`}</div>` : ""}
                ${isNext ? `<button class="btn btn-sm btn-crimson" style="margin-top:6px;" onclick="unlockNextRaceTier()">🔥 ทำ Trial ปลดล็อก V${t.tier}</button>` : ""}
            </div>
        `;
    }).join("");

    panel.innerHTML = `
        <div class="sub-card">
            <h4>${race.icon} เผ่าพันธุ์ปัจจุบัน: ${race.name} (V${state.raceTier})</h4>
            <p>${race.desc}</p>
            ${tiersHtml}
        </div>
    `;
}

function renderClassPanel() {
    const panel = document.getElementById("ui-class-panel");
    const curCls = GAME_DATA.classes.find(c => c.id === state.classId) || GAME_DATA.classes[0];

    const switchBtns = GAME_DATA.classes.map(c => `
        <button class="btn btn-sm ${c.id === state.classId ? "btn-gold" : ""}" onclick="switchClass('${c.id}')">
            ${c.icon} ${c.name.split(" ")[0]}
        </button>
    `).join("");

    const skillsHtml = curCls.skills.map(sk => {
        const lv = state.skillLevels[sk.id] || 0;
        const canUp = lv < sk.maxLv && state.skillPoints > 0 && state.level >= sk.reqLv;
        return `
            <div class="race-tier-row ${lv > 0 ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong>${sk.icon} ${sk.name} [${sk.type === "active" ? "Active" : "Passive"}]</strong>
                    <span>Lv. ${lv} / ${sk.maxLv}</span>
                </div>
                <div style="color:var(--text-muted); margin:4px 0;">${sk.desc} (ต้องการ Lv.${sk.reqLv})</div>
                <button class="btn btn-sm btn-arcane" ${canUp ? "" : "disabled"} onclick="upgradeSkill('${sk.id}')">⬆️ อัปเกรด (1 SP)</button>
            </div>
        `;
    }).join("");

    panel.innerHTML = `
        <div class="sub-card">
            <h4>📜 เปลี่ยนสายอาชีพ (ค่าใช้จ่าย 500 Gold)</h4>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">${switchBtns}</div>
        </div>
        <div class="sub-card">
            <h4>${curCls.icon} ผังสกิล: ${curCls.name} (SP คงเหลือ: ${state.skillPoints})</h4>
            <p>${curCls.desc}</p>
            ${skillsHtml}
        </div>
    `;
}

function renderQuestsAndAchievements() {
    const dqList = document.getElementById("ui-daily-quests-list");
    dqList.innerHTML = GAME_DATA.dailyQuests.map(q => {
        const prog = Math.min(q.target, state.dailyProgress[q.type] || 0);
        const claimed = state.claimedDaily.includes(q.id);
        const ready = !claimed && prog >= q.target;
        return `
            <div class="race-tier-row ${claimed ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between; font-weight:700;">
                    <span>${q.name}</span>
                    <span>${prog} / ${q.target}</span>
                </div>
                <div style="color:var(--text-muted);">${q.desc} | รางวัล: ${q.rewardGold}G, ${q.rewardGems}💎, ${q.rewardStones}🔮</div>
                ${claimed ? `<span style="color:#4ade80;">✅ รับรางวัลแล้ว</span>` :
                    ready ? `<button class="btn btn-sm btn-gold" style="margin-top:5px;" onclick="claimDailyQuest('${q.id}')">🎁 รับรางวัล</button>` : ""}
            </div>
        `;
    }).join("");

    const achList = document.getElementById("ui-achievements-list");
    achList.innerHTML = GAME_DATA.achievements.map(a => {
        const val = Math.min(a.target, getAchievementValue(a.type));
        const claimed = state.claimedAchievements.includes(a.id);
        const ready = !claimed && val >= a.target;
        return `
            <div class="race-tier-row ${claimed ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between; font-weight:700;">
                    <span>🏆 ${a.name}</span>
                    <span>${formatNum(val)} / ${formatNum(a.target)}</span>
                </div>
                <div style="color:var(--text-muted);">${a.desc} | รางวัล: ${formatNum(a.rewardGold)}G, ${a.rewardGems}💎</div>
                ${claimed ? `<span style="color:#4ade80;">✅ สำเร็จแล้ว</span>` :
                    ready ? `<button class="btn btn-sm btn-emerald" style="margin-top:5px;" onclick="claimAchievement('${a.id}')">🏆 รับรางวัล</button>` : ""}
            </div>
        `;
    }).join("");
}

function renderStatsModal() {
    const body = document.getElementById("ui-stats-modal-body");
    const s = state.stats;
    const mins = Math.floor(s.playTimeSec / 60);
    const secs = s.playTimeSec % 60;
    body.innerHTML = `
        <div class="stats-grid" style="grid-template-columns:1fr 1fr;">
            <div class="stat-box"><span>💀 มอนสเตอร์ที่สังหาร</span><span>${formatNum(s.totalKills)}</span></div>
            <div class="stat-box"><span>👑 บอสที่สังหาร</span><span>${formatNum(s.totalBossKills)}</span></div>
            <div class="stat-box"><span>💥 คริติคอลทั้งหมด</span><span>${formatNum(s.totalCrits)}</span></div>
            <div class="stat-box"><span>🖱️ คลิกโจมตีทั้งหมด</span><span>${formatNum(s.totalClicks)}</span></div>
            <div class="stat-box"><span>⚔️ ดาเมจรวมตลอดกาล</span><span>${formatNum(s.totalDamageDealt)}</span></div>
            <div class="stat-box"><span>🪙 Gold สะสมตลอดกาล</span><span>${formatNum(s.totalGoldEarned)}</span></div>
            <div class="stat-box"><span>🎲 สุ่มกาชาทั้งหมด</span><span>${formatNum(s.totalGacha)}</span></div>
            <div class="stat-box"><span>⚒️ ตีบวกสูงสุด</span><span>+${s.maxEnhance}</span></div>
            <div class="stat-box"><span>😈 พิชิตจอมมาร</span><span>${s.demonLordKilled} ครั้ง</span></div>
            <div class="stat-box"><span>⏱️ เวลาเล่นรวม</span><span>${mins}m ${secs}s</span></div>
        </div>
    `;
}

function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.toggle("active", c.id === `tab-${tabName}`));
    if (tabName === "enhance") renderEnhancePanel();
    if (tabName === "race") renderRacePanel();
    if (tabName === "class") renderClassPanel();
    if (tabName === "quests") renderQuestsAndAchievements();
    if (tabName === "craft" && typeof renderCraftingPanel === "function") renderCraftingPanel();
    if (tabName === "tower" && typeof renderTowerPanel === "function") renderTowerPanel();
    if (tabName === "extra" && typeof renderPetsRunesPanel === "function") renderPetsRunesPanel();
    if (tabName === "bestiary" && typeof renderBestiaryPanel === "function") renderBestiaryPanel();
    if (tabName === "raid" && typeof renderRaidPanel === "function") renderRaidPanel();
    if (tabName === "story" && typeof renderStoryPanel === "function") renderStoryPanel();
    if (tabName === "arena" && typeof renderArenaPanel === "function") renderArenaPanel();
    if (tabName === "mastery" && typeof renderMasteryPanel === "function") renderMasteryPanel();
    if (tabName === "ascension" && typeof renderAscensionPanel === "function") renderAscensionPanel();
    if (tabName === "fusion" && typeof renderFusionPanel === "function") renderFusionPanel();
    if (tabName === "expedition" && typeof renderExpeditionPanel === "function") renderExpeditionPanel();
    if (tabName === "settings" && typeof renderSettingsPanel === "function") renderSettingsPanel();
    if (tabName === "chronicle" && typeof renderChroniclePanel === "function") renderChroniclePanel();
    if (tabName === "alchemy" && typeof renderAlchemyPanel === "function") renderAlchemyPanel();
    if (tabName === "odyssey" && typeof renderOdysseyPanel === "function") renderOdysseyPanel();
    if (tabName === "social" && typeof renderSocialPanel === "function") renderSocialPanel();
    if (tabName === "mega" && typeof renderMegaPanel === "function") renderMegaPanel();
    if (tabName === "online" && typeof renderOnlinePanel === "function") renderOnlinePanel();
}

function refreshAllUI() {
    updateHeaderUI();
    updateHeroUI();
    renderZoneSelector();
    renderArena();
    renderSkillBar();
    renderInventory();
    renderEnhancePanel();
    renderShop();
    renderRacePanel();
    renderClassPanel();
    renderQuestsAndAchievements();
}

// ----------------------------------------------------------------------------
// GAME LOOP (100ms TICK)
// ----------------------------------------------------------------------------
function gameTick() {
    const dt = 0.1;
    const pStats = getPlayerStats();

    // Realistic Action Combat Timers
    if (attackCooldown > 0) attackCooldown = Math.max(0, attackCooldown - dt);
    if (comboTimer > 0) {
        comboTimer = Math.max(0, comboTimer - dt);
        if (comboTimer <= 0) comboCount = 0;
    }
    if (guardTimer > 0) guardTimer = Math.max(0, guardTimer - dt);
    if (dodgeTimer > 0) dodgeTimer = Math.max(0, dodgeTimer - dt);
    if (enemyStaggerTimer > 0) enemyStaggerTimer = Math.max(0, enemyStaggerTimer - dt);

    if (staminaRegenDelay > 0) {
        staminaRegenDelay = Math.max(0, staminaRegenDelay - dt);
    } else if (stamina < maxStamina) {
        const regenRate = state.awakeningActive ? 42 : 28;
        stamina = Math.min(maxStamina, stamina + regenRate * dt);
    }

    // Skill Cooldowns
    let cdChanged = false;
    for (const k in skillCooldowns) {
        if (skillCooldowns[k] > 0) {
            skillCooldowns[k] = Math.max(0, skillCooldowns[k] - dt);
            cdChanged = true;
        }
    }
    if (cdChanged) renderSkillBar();

    // Awakening Timer
    if (state.awakeningActive) {
        state.awakeningTimer -= dt;
        if (state.awakeningTimer <= 0) {
            state.awakeningActive = false;
            state.awakeningTimer = 0;
            addLog("🔥 พลังตื่นรู้ (Awakening) หมดเวลาลงแล้ว", "log-sys");
        }
        updateHeroUI();
    }

    // Player Curse Timer
    if (playerCurseTimer > 0) playerCurseTimer = Math.max(0, playerCurseTimer - dt);

    // HP Regen
    regenAccum += dt;
    if (regenAccum >= 1.0) {
        regenAccum = 0;
        state.stats.playTimeSec++;
        if (pStats.regen > 0 && state.hp < pStats.maxHp) {
            state.hp = Math.min(pStats.maxHp, state.hp + Math.max(1, Math.round(pStats.maxHp * pStats.regen)));
            updateHeroUI();
        }
    }

    // Auto-Battle (Realistic paced swing)
    if (state.autoBattle && currentEnemy && currentEnemy.hp > 0) {
        autoAttackAccum += dt * pStats.spd;
        if (autoAttackAccum >= 1.15 && attackCooldown <= 0 && stamina >= 18) {
            autoAttackAccum = 0;
            manualAttack();
        }
    }

    // Enemy Attack & Boss Timer
    if (currentEnemy && currentEnemy.hp > 0) {
        if (typeof tickBossPhaseAndStatuses === "function") tickBossPhaseAndStatuses(dt);
        if (enemyStaggerTimer <= 0) {
            const freezeSlow = (typeof activeStatuses !== "undefined" && activeStatuses.freeze.timer > 0) ? 0.55 : 1.0;
            enemyAttackAccum += dt * freezeSlow;
        }
        if (enemyAttackAccum >= ENEMY_ATK_INTERVAL) {
            enemyAttackAccum = 0;
            enemyAttackPlayer();
        }
        updateCombatUI();
        updateHeroUI();
        if (currentEnemy.isBoss) {
            bossTimeLeft -= dt;
            if (bossTimeLeft <= 0) {
                addLog(`⏳ หมดเวลา! ${currentEnemy.name} หลบหนีไปในความมืด...`, "log-boss");
                showToast("⏳ หมดเวลาท้าทายบอส!");
                spawnEnemy(false);
            } else {
                document.getElementById("ui-boss-time-val").textContent = Math.ceil(bossTimeLeft);
            }
        }
    }
}

// ----------------------------------------------------------------------------
// INITIALIZATION & EVENT LISTENERS
// ----------------------------------------------------------------------------
function initGame() {
    loadGame();

    // Tab clicks
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            audioEngine.playClick();
            switchTab(btn.dataset.tab);
        });
    });

    // Combat & Action buttons
    document.getElementById("btn-attack-monster").addEventListener("click", manualAttack);
    document.getElementById("btn-manual-attack").addEventListener("click", manualAttack);
    const btnHeavy = document.getElementById("btn-heavy-attack");
    if (btnHeavy) btnHeavy.addEventListener("click", heavyAttack);
    const btnBlock = document.getElementById("btn-block-attack");
    if (btnBlock) btnBlock.addEventListener("click", activateGuard);
    const btnDodge = document.getElementById("btn-dodge-roll");
    if (btnDodge) btnDodge.addEventListener("click", activateDodge);
    document.getElementById("btn-awaken").addEventListener("click", activateAwakening);

    // Action-RPG Keyboard Shortcuts
    window.addEventListener("keydown", (e) => {
        if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
        if (e.code === "Space") { e.preventDefault(); manualAttack(); }
        else if (e.key === "q" || e.key === "Q") heavyAttack();
        else if (e.key === "e" || e.key === "E") activateGuard();
        else if (e.key === "Shift") activateDodge();
    });

    document.getElementById("btn-auto-battle").addEventListener("click", () => {
        state.autoBattle = !state.autoBattle;
        const btn = document.getElementById("btn-auto-battle");
        btn.textContent = `🤖 Auto-Battle: ${state.autoBattle ? "เปิด" : "ปิด"}`;
        btn.classList.toggle("btn-emerald", state.autoBattle);
        audioEngine.playClick();
    });

    document.getElementById("btn-challenge-boss").addEventListener("click", () => {
        spawnEnemy(true);
    });

    document.getElementById("btn-heal-potion").addEventListener("click", () => {
        if (state.gold < 50) {
            showToast("Gold ไม่พอ (ต้องการ 50G)");
            return;
        }
        const pStats = getPlayerStats();
        if (state.hp >= pStats.maxHp) {
            showToast("HP เต็มอยู่แล้ว!");
            return;
        }
        state.gold -= 50;
        const healAmt = Math.round(pStats.maxHp * 0.5);
        state.hp = Math.min(pStats.maxHp, state.hp + healAmt);
        audioEngine.playQuestClaim();
        spawnFloatingText(`+${formatNum(healAmt)} HP`, "heal");
        updateHeaderUI();
        updateHeroUI();
    });

    // Audio toggle
    document.getElementById("btn-audio-toggle").addEventListener("click", () => {
        const muted = audioEngine.toggleMute();
        document.getElementById("btn-audio-toggle").textContent = muted ? "🔇 เสียง: ปิด" : "🔊 เสียง: เปิด";
    });

    // Inventory & Gacha
    document.getElementById("btn-sell-commons").addEventListener("click", sellCommonUncommon);
    document.getElementById("btn-gacha-1").addEventListener("click", () => pullGacha(1));
    document.getElementById("btn-gacha-10").addEventListener("click", () => pullGacha(10));
    document.getElementById("btn-reroll-ticket").addEventListener("click", () => rerollRace(false));
    document.getElementById("btn-reroll-gems").addEventListener("click", () => rerollRace(true));

    // Modals
    document.getElementById("btn-open-stats").addEventListener("click", () => {
        renderStatsModal();
        document.getElementById("modal-stats").classList.add("open");
    });
    document.getElementById("btn-close-stats").addEventListener("click", () => {
        document.getElementById("modal-stats").classList.remove("open");
    });

    document.getElementById("btn-open-save").addEventListener("click", () => {
        document.getElementById("modal-save").classList.add("open");
    });
    document.getElementById("btn-close-save").addEventListener("click", () => {
        document.getElementById("modal-save").classList.remove("open");
    });
    document.getElementById("btn-save-now").addEventListener("click", () => saveGame(false));
    document.getElementById("btn-export-save").addEventListener("click", exportSaveCode);
    document.getElementById("btn-import-save").addEventListener("click", importSaveCode);
    document.getElementById("btn-reset-save").addEventListener("click", resetSaveData);

    // Start BGM on first user interaction
    document.body.addEventListener("pointerdown", () => {
        if (!audioEngine.bgmPlaying && !audioEngine.isMuted) {
            audioEngine.startBGM();
        }
    }, { once: true });

    // Start 3D WebGL Arena Engine
    if (typeof Arena3DEngine !== "undefined") {
        window.arena3D = new Arena3DEngine("arena-3d-canvas");
        if (!window.arena3D.ready) {
            document.getElementById("ui-battle-stage").classList.remove("has-3d");
        }
    }

    refreshAllUI();
    spawnEnemy(false);
    addLog("🌑 ยินดีต้อนรับสู่ Eclipse of the Abyss! คลิกที่มอนสเตอร์เพื่อเริ่มการต่อสู้", "log-sys");

    setInterval(gameTick, 100);
    setInterval(() => saveGame(true), 10000);
    if (typeof OnlineClient !== "undefined") {
        setInterval(() => OnlineClient.syncProfile(), 15000);
    }
}

window.addEventListener("DOMContentLoaded", initGame);
