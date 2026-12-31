// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// endgame.js: World Boss Raid, NPC Story Questline, PvP Arena, Skill Mastery
// ============================================================================

function ensureEndgameState() {
    if (!state.raidDamage) state.raidDamage = {};
    if (!state.raidClaimed) state.raidClaimed = [];
    if (!state.storyClaimed) state.storyClaimed = [];
    if (!state.storyChoiceReplies) state.storyChoiceReplies = {};
    if (state.arenaRating === undefined) state.arenaRating = 1000;
    if (state.arenaCoins === undefined) state.arenaCoins = 0;
    if (state.arenaWins === undefined) state.arenaWins = 0;
    if (state.arenaStreak === undefined) state.arenaStreak = 0;
    if (state.masteryPoints === undefined) state.masteryPoints = 150;
    if (!state.masteryLevels) state.masteryLevels = {};
}

function getMasteryBonuses() {
    ensureEndgameState();
    const b = { atkPct: 0, hpPct: 0, defPct: 0, crit: 0, critDmg: 0, awakeGain: 0, bossDmg: 0 };
    ENDGAME_DATA.masteryTracks.forEach(tr => {
        const lv = state.masteryLevels[tr.id] || 0;
        if (lv <= 0) return;
        if (tr.stat === "atkPct") b.atkPct += tr.valPerLv * lv;
        else if (tr.stat === "crit_combo") {
            b.critDmg += 10 * lv;
            b.crit += 1 * lv;
        } else if (tr.stat === "hp_def") {
            b.hpPct += 0.08 * lv;
            b.defPct += 0.05 * lv;
        } else if (tr.stat === "awakeGain") b.awakeGain += tr.valPerLv * lv;
        else if (tr.stat === "bossDmg") b.bossDmg += tr.valPerLv * lv;
    });
    return b;
}

function grantMasteryPoints(amount) {
    ensureEndgameState();
    state.masteryPoints += amount;
}

// ----------------------------------------------------------------------------
// 1. WORLD BOSS RAID
// ----------------------------------------------------------------------------
function attackWorldBoss(bossId) {
    ensureEndgameState();
    const wb = ENDGAME_DATA.worldBosses.find(b => b.id === bossId);
    if (!wb) return;
    if (stamina < 20) {
        showToast("💨 Stamina ไม่พอสำหรับบุก World Boss (ต้องการ 20)");
        return;
    }
    stamina = Math.max(0, stamina - 20);
    staminaRegenDelay = 0.6;

    const pStats = getPlayerStats();
    const raidDmg = Math.round(pStats.atk * pStats.bossDmgMult * (2.5 + Math.random() * 1.5) * (1 + (pStats.crit / 100)));
    state.raidDamage[bossId] = (state.raidDamage[bossId] || 0) + raidDmg;
    state.stats.totalDamageDealt += raidDmg;
    state.masteryPoints += 12;

    audioEngine.playCrit();
    if (window.arena3D && window.arena3D.ready) window.arena3D.triggerAttack(true, true);
    addLog(`🌍 โจมตี World Boss [${wb.name}] สร้างความเสียหาย ${formatNum(raidDmg)}! (+12 Mastery)`, "log-boss");
    showToast(`🌍 ดาเมจ Raid: ${formatNum(raidDmg)}`);
    saveGame(true);
    updateHeroUI();
    renderRaidPanel();
}

function claimRaidMilestone(bossId, rank) {
    ensureEndgameState();
    const key = `${bossId}_${rank}`;
    if (state.raidClaimed.includes(key)) return;
    const wb = ENDGAME_DATA.worldBosses.find(b => b.id === bossId);
    const ms = wb?.milestones.find(m => m.rank === rank);
    if (!wb || !ms) return;
    if ((state.raidDamage[bossId] || 0) < ms.dmg) return;

    state.raidClaimed.push(key);
    state.gold += ms.gold;
    state.gems += ms.gems;
    state.stones += ms.stones;
    state.stats.totalGoldEarned += ms.gold;

    audioEngine.playQuestClaim();
    showToast(`🌍 รับรางวัล World Boss Rank ${rank}: +${formatNum(ms.gold)}G, +${ms.gems}💎, +${ms.stones}🔮`);
    saveGame(true);
    updateHeaderUI();
    renderRaidPanel();
}

function renderRaidPanel() {
    ensureEndgameState();
    const el = document.getElementById("ui-raid-panel");
    if (!el) return;

    el.innerHTML = ENDGAME_DATA.worldBosses.map(wb => {
        const dealt = state.raidDamage[wb.id] || 0;
        const pct = Math.min(100, (dealt / wb.maxHp) * 100);
        const msHtml = wb.milestones.map(m => {
            const key = `${wb.id}_${m.rank}`;
            const claimed = state.raidClaimed.includes(key);
            const ready = !claimed && dealt >= m.dmg;
            return `
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.75rem; margin-top:4px; padding:4px 6px; background:#0e0e16; border-radius:6px;">
                    <span>Rank <strong>${m.rank}</strong> (${formatNum(m.dmg)} DMG) → ${formatNum(m.gold)}G, ${m.gems}💎</span>
                    ${claimed ? `<span style="color:#4ade80;">✅</span>` :
                        ready ? `<button class="btn btn-sm btn-gold" onclick="claimRaidMilestone('${wb.id}','${m.rank}')">รับ</button>` : `<span style="color:var(--text-muted);">🔒</span>`}
                </div>
            `;
        }).join("");

        return `
            <div class="sub-card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h4>${wb.icon} ${wb.name}</h4>
                    <button class="btn btn-sm btn-crimson" onclick="attackWorldBoss('${wb.id}')">⚔️ บุกตี (20 STM)</button>
                </div>
                <p>${wb.desc} • ธาตุ: ${wb.element}</p>
                <div class="bar-label"><span>ดาเมจสะสมของคุณ</span><span>${formatNum(dealt)} (${pct.toFixed(2)}%)</span></div>
                <div class="bar-track" style="height:8px; margin-bottom:6px;"><div class="bar-fill bar-boss" style="width:${pct}%"></div></div>
                ${msHtml}
            </div>
        `;
    }).join("");
}

// ----------------------------------------------------------------------------
// 2. NPC STORY & QUESTLINE
// ----------------------------------------------------------------------------
function selectStoryChoice(chapterId, choiceIdx) {
    ensureEndgameState();
    if (state.storyChoiceReplies[chapterId]) return;
    const ch = ENDGAME_DATA.storyChapters.find(c => c.id === chapterId);
    const choice = ch?.choices[choiceIdx];
    if (!choice) return;
    state.storyChoiceReplies[chapterId] = choice.reply;
    state.gold += choice.bonusGold || 0;
    state.stats.totalGoldEarned += choice.bonusGold || 0;
    audioEngine.playClick();
    showToast(`💬 ${ch.npcName}: ตอบกลับแล้ว (+${choice.bonusGold}G)`);
    saveGame(true);
    updateHeaderUI();
    renderStoryPanel();
}

function getStoryReqValue(type) {
    if (type === "level") return state.level;
    return state.stats[type] || 0;
}

function claimStoryChapter(chapterId) {
    ensureEndgameState();
    if (state.storyClaimed.includes(chapterId)) return;
    const ch = ENDGAME_DATA.storyChapters.find(c => c.id === chapterId);
    if (!ch || getStoryReqValue(ch.reqType) < ch.reqTarget) return;

    state.storyClaimed.push(chapterId);
    state.gold += ch.rewardGold;
    state.gems += ch.rewardGems;
    state.stones += ch.rewardStones;
    state.masteryPoints += 50;
    state.stats.totalGoldEarned += ch.rewardGold;

    audioEngine.playQuestClaim();
    showToast(`📜 สำเร็จ ${ch.title}! +${formatNum(ch.rewardGold)}G, +${ch.rewardGems}💎, +50 Mastery`);
    saveGame(true);
    updateHeaderUI();
    renderStoryPanel();
}

function renderStoryPanel() {
    ensureEndgameState();
    const el = document.getElementById("ui-story-panel");
    if (!el) return;

    el.innerHTML = ENDGAME_DATA.storyChapters.map(ch => {
        const val = Math.min(ch.reqTarget, getStoryReqValue(ch.reqType));
        const claimed = state.storyClaimed.includes(ch.id);
        const ready = !claimed && val >= ch.reqTarget;
        const reply = state.storyChoiceReplies[ch.id];

        return `
            <div class="sub-card ${claimed ? "rarity-uncommon" : ""}">
                <h4>${ch.npcIcon} ${ch.title}</h4>
                <div style="font-size:0.78rem; color:#fde68a; margin-bottom:4px;">${ch.npcName}:</div>
                <p style="font-style:italic; color:#e2e8f0;">"${ch.dialogue}"</p>
                ${reply ? `<div style="font-size:0.76rem; color:#7dd3fc; margin-bottom:6px;">↪ คำตอบ: "${reply}"</div>` : `
                    <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:8px;">
                        ${ch.choices.map((c, idx) => `<button class="btn btn-sm" onclick="selectStoryChoice('${ch.id}', ${idx})">💬 ${c.label}</button>`).join("")}
                    </div>
                `}
                <div style="font-size:0.76rem; color:var(--text-muted);">ความคืบหน้า: ${val} / ${ch.reqTarget} • รางวัล: ${formatNum(ch.rewardGold)}G, ${ch.rewardGems}💎, ${ch.rewardStones}🔮</div>
                ${claimed ? `<span style="color:#4ade80; font-size:0.78rem;">✅ สำเร็จบทนี้แล้ว</span>` :
                    ready ? `<button class="btn btn-sm btn-gold" style="margin-top:6px;" onclick="claimStoryChapter('${ch.id}')">🎁 รับรางวัลบทเนื้อเรื่อง</button>` : ""}
            </div>
        `;
    }).join("");
}

// ----------------------------------------------------------------------------
// 3. PVP ARENA & ARENA SHOP
// ----------------------------------------------------------------------------
function challengeArena(oppId) {
    ensureEndgameState();
    const opp = ENDGAME_DATA.arenaOpponents.find(o => o.id === oppId);
    if (!opp) return;
    if (stamina < 15) {
        showToast("💨 Stamina ไม่พอสำหรับประลอง (ต้องการ 15)");
        return;
    }
    stamina = Math.max(0, stamina - 15);
    staminaRegenDelay = 0.5;

    const pStats = getPlayerStats();
    const playerPower = pStats.atk * 1.6 + pStats.def * 1.2 + pStats.maxHp * 0.08 + pStats.crit * 2.5;
    const winChance = Math.min(0.95, Math.max(0.08, playerPower / (playerPower + opp.power * 0.9)));

    if (Math.random() < winChance) {
        state.arenaWins++;
        state.arenaStreak++;
        state.arenaRating += opp.rewardPts;
        state.arenaCoins += opp.rewardCoins;
        state.gold += opp.rewardGold;
        state.masteryPoints += 15;
        state.stats.totalGoldEarned += opp.rewardGold;
        audioEngine.playUpgradeSuccess();
        addLog(`⚔️ ชนะ PvP [${opp.name}]! +${opp.rewardPts} MMR, +${opp.rewardCoins} Arena Coins`, "log-loot");
        showToast(`🏆 ชนะประลอง! +${opp.rewardPts} MMR`);
    } else {
        state.arenaStreak = 0;
        state.arenaRating = Math.max(800, state.arenaRating - 10);
        audioEngine.playUpgradeFail();
        addLog(`☠️ พ่ายแพ้ต่อ [${opp.name}] ในลานประลอง (-10 MMR)`, "log-boss");
        showToast("☠️ พ่ายแพ้ในการประลอง");
    }

    saveGame(true);
    updateHeaderUI();
    renderArenaPanel();
}

function buyArenaShop(type) {
    ensureEndgameState();
    const items = {
        stones: { cost: 40, label: "หินตีบวก x5", fn: () => state.stones += 5 },
        gems: { cost: 60, label: "เพชรวิญญาณ x15", fn: () => state.gems += 15 },
        mastery: { cost: 50, label: "Mastery Points +120", fn: () => state.masteryPoints += 120 },
        reroll: { cost: 80, label: "ตั๋วสุ่มเผ่าพันธุ์ x1", fn: () => state.rerolls += 1 }
    };
    const it = items[type];
    if (!it || state.arenaCoins < it.cost) {
        showToast("Arena Coins ไม่เพียงพอ!");
        return;
    }
    state.arenaCoins -= it.cost;
    it.fn();
    audioEngine.playQuestClaim();
    showToast(`🏅 แลก ${it.label} สำเร็จ!`);
    saveGame(true);
    updateHeaderUI();
    renderArenaPanel();
}

function renderArenaPanel() {
    ensureEndgameState();
    const el = document.getElementById("ui-arena-panel");
    if (!el) return;

    const oppsHtml = ENDGAME_DATA.arenaOpponents.map(o => `
        <div class="race-tier-row">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <span><strong>${o.icon} ${o.name}</strong> <span class="tag">${o.rank}</span></span>
                <button class="btn btn-sm btn-crimson" onclick="challengeArena('${o.id}')">⚔️ ท้าชิง</button>
            </div>
            <div style="font-size:0.72rem; color:var(--text-muted);">พลัง: ~${formatNum(o.power)} • รางวัล: +${o.rewardPts} MMR, ${o.rewardCoins}🪙, ${formatNum(o.rewardGold)}G</div>
        </div>
    `).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>⚔️ ลานประลองเงา (PvP Arena)</h4>
            <p>คะแนน: <strong>${state.arenaRating} MMR</strong> • ชนะ: <strong>${state.arenaWins}</strong> • สตรีค: <strong>${state.arenaStreak}</strong> • เหรียญประลอง: <strong style="color:#fde047;">${state.arenaCoins}</strong></p>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
                <button class="btn btn-sm btn-gold" onclick="buyArenaShop('stones')">หินตีบวก x5 (40)</button>
                <button class="btn btn-sm btn-arcane" onclick="buyArenaShop('gems')">เพชร x15 (60)</button>
                <button class="btn btn-sm btn-emerald" onclick="buyArenaShop('mastery')">+120 Mastery (50)</button>
                <button class="btn btn-sm" onclick="buyArenaShop('reroll')">ตั๋วเผ่า (80)</button>
            </div>
        </div>
        ${oppsHtml}
    `;
}

// ----------------------------------------------------------------------------
// 4. SKILL AWAKENING / MASTERY
// ----------------------------------------------------------------------------
function upgradeMastery(trackId) {
    ensureEndgameState();
    const tr = ENDGAME_DATA.masteryTracks.find(t => t.id === trackId);
    if (!tr) return;
    const lv = state.masteryLevels[trackId] || 0;
    if (lv >= tr.maxLv) return;
    const cost = Math.round(tr.baseCost * (1 + lv * 0.45));
    if (state.masteryPoints < cost) {
        showToast(`Mastery Points ไม่พอ (ต้องการ ${cost})`);
        return;
    }
    state.masteryPoints -= cost;
    state.masteryLevels[trackId] = lv + 1;
    audioEngine.playUpgradeSuccess();
    showToast(`🌟 อัปเกรด ${tr.name} Lv.${lv + 1}!`);
    saveGame(true);
    updateHeroUI();
    renderMasteryPanel();
}

function renderMasteryPanel() {
    ensureEndgameState();
    const el = document.getElementById("ui-mastery-panel");
    if (!el) return;

    const cards = ENDGAME_DATA.masteryTracks.map(tr => {
        const lv = state.masteryLevels[tr.id] || 0;
        const isMax = lv >= tr.maxLv;
        const cost = Math.round(tr.baseCost * (1 + lv * 0.45));
        return `
            <div class="race-tier-row ${lv > 0 ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong>${tr.icon} ${tr.name}</strong>
                    <span>Lv. ${lv} / ${tr.maxLv}</span>
                </div>
                <div style="font-size:0.74rem; color:#a5f3fc; margin:3px 0;">${tr.desc}</div>
                <button class="btn btn-sm btn-arcane" ${isMax || state.masteryPoints < cost ? "disabled" : ""} onclick="upgradeMastery('${tr.id}')">
                    ${isMax ? "สูงสุดแล้ว" : `⬆️ อัปเกรด (${cost} MP)`}
                </button>
            </div>
        `;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>🌟 ศาสตร์แห่งการตื่นรู้ (Skill Mastery)</h4>
            <p>แต้มคงเหลือ: <strong style="color:#fde047;">${formatNum(state.masteryPoints)} MP</strong> (ได้รับจากการกำจัดมอนสเตอร์, Raid และ PvP)</p>
            ${cards}
        </div>
    `;
}
