// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// mega_pack.js: 40 Additional Playable Systems (Data-Driven Expansion)
// Categories: Combat (10), Economy (10), Exploration (10), Mystic (10)
// ============================================================================

const MEGA_SYSTEMS = [
    // --- COMBAT & WAR (1-10) ---
    { id: "sys_01", cat: "combat", icon: "⚔️", name: "1. ศาสตร์ฟันสองมือ (Dual Grip)", desc: "เพิ่ม ATK ถาวร +4% ต่อระดับ", costGold: 400, stat: "atkPct", val: 0.04, maxLv: 10 },
    { id: "sys_02", cat: "combat", icon: "🛡️", name: "2. วิชากำแพงโล่ (Shield Wall)", desc: "เพิ่ม DEF ถาวร +6% ต่อระดับ", costGold: 380, stat: "defPct", val: 0.06, maxLv: 10 },
    { id: "sys_03", cat: "combat", icon: "🩸", name: "3. คมดาบกระหายเลือด (Blood Edge)", desc: "เพิ่มดูดเลือด +1% ต่อระดับ", costGold: 650, stat: "lifesteal", val: 0.01, maxLv: 10 },
    { id: "sys_04", cat: "combat", icon: "💥", name: "4. จังหวะสังหาร (Executioner)", desc: "เพิ่ม CRIT DMG +6% ต่อระดับ", costGold: 520, stat: "critDmg", val: 6, maxLv: 10 },
    { id: "sys_05", cat: "combat", icon: "🎯", name: "5. เนตรเพชฌฆาต (Eagle Focus)", desc: "เพิ่ม CRIT +1.5% ต่อระดับ", costGold: 600, stat: "crit", val: 1.5, maxLv: 10 },
    { id: "sys_06", cat: "combat", icon: "💨", name: "6. ก้าวย่างวายุ (Wind Step)", desc: "เพิ่ม SPD +3% ต่อระดับ", costGold: 700, stat: "spd", val: 0.03, maxLv: 10 },
    { id: "sys_07", cat: "combat", icon: "👑", name: "7. ธงศึกปราบบอส (Boss Banner)", desc: "ดาเมจต่อบอส +5% ต่อระดับ", costGold: 750, stat: "bossDmg", val: 0.05, maxLv: 10 },
    { id: "sys_08", cat: "combat", icon: "🔥", name: "8. เสียงคำรามสงคราม (War Cry)", desc: "ATK +3% และ HP +3% ต่อระดับ", costGold: 620, stat: "atkPct", val: 0.03, maxLv: 10 },
    { id: "sys_09", cat: "combat", icon: "⚡", name: "9. จิตสายฟ้า (Reflex Surge)", desc: "เกจ Awakening ขึ้นเร็ว +5% ต่อระดับ", costGold: 680, stat: "awakeGain", val: 0.05, maxLv: 10 },
    { id: "sys_10", cat: "combat", icon: "🦴", name: "10. ฝึกความทนทาน (Bone Tempering)", desc: "เพิ่ม HP สูงสุด +6% ต่อระดับ", costGold: 420, stat: "hpPct", val: 0.06, maxLv: 10 },

    // --- ECONOMY & CRAFT (11-20) ---
    { id: "sys_11", cat: "economy", icon: "🪙", name: "11. ตลาดมืด (Black Market)", desc: "ได้รับ Gold +5% ต่อระดับ", costGold: 450, stat: "goldPct", val: 0.05, maxLv: 10 },
    { id: "sys_12", cat: "economy", icon: "📈", name: "12. กองทุนเงา (Shadow Bank)", desc: "ได้รับ Gold +4% และดอกเบี้ยเพิ่ม", costGold: 500, stat: "goldPct", val: 0.04, maxLv: 10 },
    { id: "sys_13", cat: "economy", icon: "🏛️", name: "13. การค้าข้ามแดน (Caravan)", desc: "ได้รับ Gold +6% ต่อระดับ", costGold: 550, stat: "goldPct", val: 0.06, maxLv: 10 },
    { id: "sys_14", cat: "economy", icon: "🔨", name: "14. เตาหลอมราชันย์ (Royal Forge)", desc: "ATK อุปกรณ์ +3% ต่อระดับ", costGold: 600, stat: "atkPct", val: 0.03, maxLv: 10 },
    { id: "sys_15", cat: "economy", icon: "🧪", name: "15. สมาคมเล่นแร่ (Alchemist Guild)", desc: "HP +4% และ EXP +3% ต่อระดับ", costGold: 480, stat: "hpPct", val: 0.04, maxLv: 10 },
    { id: "sys_16", cat: "economy", icon: "💎", name: "16. เหมืองอัญมณี (Gem Quarry)", desc: "CRIT DMG +5% ต่อระดับ", costGold: 720, stat: "critDmg", val: 5, maxLv: 10 },
    { id: "sys_17", cat: "economy", icon: "📜", name: "17. คลังคัมภีร์ (Royal Archive)", desc: "EXP +5% ต่อระดับ", costGold: 460, stat: "expPct", val: 0.05, maxLv: 10 },
    { id: "sys_18", cat: "economy", icon: "⚖️", name: "18. ตราชั่งทองคำ (Merchant Seal)", desc: "Gold +5% ต่อระดับ", costGold: 520, stat: "goldPct", val: 0.05, maxLv: 10 },
    { id: "sys_19", cat: "economy", icon: "🧺", name: "19. กิลด์นักเก็บของ (Scavenger)", desc: "EXP +4% และ Gold +3% ต่อระดับ", costGold: 440, stat: "expPct", val: 0.04, maxLv: 10 },
    { id: "sys_20", cat: "economy", icon: "🏗️", name: "20. ป้อมปราการ (Stronghold)", desc: "DEF +5% ต่อระดับ", costGold: 510, stat: "defPct", val: 0.05, maxLv: 10 },

    // --- EXPLORATION & LORE (21-30) ---
    { id: "sys_21", cat: "explore", icon: "🧭", name: "21. เข็มทิศวิญญาณ (Soul Compass)", desc: "EXP +5% ต่อระดับ", costGold: 420, stat: "expPct", val: 0.05, maxLv: 10 },
    { id: "sys_22", cat: "explore", icon: "🌲", name: "22. ศาสตร์พรานป่า (Forest Lore)", desc: "ATK +3% ต่อระดับ", costGold: 360, stat: "atkPct", val: 0.03, maxLv: 10 },
    { id: "sys_23", cat: "explore", icon: "🌋", name: "23. ทนทานอัคคี (Ember Ward)", desc: "HP +5% ต่อระดับ", costGold: 480, stat: "hpPct", val: 0.05, maxLv: 10 },
    { id: "sys_24", cat: "explore", icon: "❄️", name: "24. ทนทานเหมันต์ (Frost Ward)", desc: "DEF +5% ต่อระดับ", costGold: 480, stat: "defPct", val: 0.05, maxLv: 10 },
    { id: "sys_25", cat: "explore", icon: "🏛️", name: "25. นักโบราณคดี (Relic Hunter)", desc: "Gold +5% ต่อระดับ", costGold: 540, stat: "goldPct", val: 0.05, maxLv: 10 },
    { id: "sys_26", cat: "explore", icon: "🗺️", name: "26. แผนที่ลับ (Secret Atlas)", desc: "EXP +6% ต่อระดับ", costGold: 560, stat: "expPct", val: 0.06, maxLv: 10 },
    { id: "sys_27", cat: "explore", icon: "🏕️", name: "27. ค่ายพักนักรบ (War Camp)", desc: "HP +6% ต่อระดับ", costGold: 450, stat: "hpPct", val: 0.06, maxLv: 10 },
    { id: "sys_28", cat: "explore", icon: "⛵", name: "28. กองเรือเงา (Ghost Fleet)", desc: "Gold +6% ต่อระดับ", costGold: 620, stat: "goldPct", val: 0.06, maxLv: 10 },
    { id: "sys_29", cat: "explore", icon: "🔭", name: "29. หอดูดาว (Observatory)", desc: "CRIT +1% ต่อระดับ", costGold: 640, stat: "crit", val: 1, maxLv: 10 },
    { id: "sys_30", cat: "explore", icon: "🗝️", name: "30. ช่างสะเดาะกุญแจ (Lockmaster)", desc: "CRIT DMG +5% ต่อระดับ", costGold: 590, stat: "critDmg", val: 5, maxLv: 10 },

    // --- MYSTIC & ENDGAME (31-40) ---
    { id: "sys_31", cat: "mystic", icon: "🌑", name: "31. วงเวทสุริยคราส (Eclipse Seal)", desc: "ATK +5% ต่อระดับ", costGold: 800, stat: "atkPct", val: 0.05, maxLv: 10 },
    { id: "sys_32", cat: "mystic", icon: "🌌", name: "32. พลังดาราจักร (Astral Vein)", desc: "CRIT DMG +7% ต่อระดับ", costGold: 850, stat: "critDmg", val: 7, maxLv: 10 },
    { id: "sys_33", cat: "mystic", icon: "⏳", name: "33. นาฬิกากาลเวลา (Chrono Dial)", desc: "SPD +3% ต่อระดับ", costGold: 880, stat: "spd", val: 0.03, maxLv: 10 },
    { id: "sys_34", cat: "mystic", icon: "🪽", name: "34. ปีกเซราฟิม (Seraph Feather)", desc: "HP +7% ต่อระดับ", costGold: 820, stat: "hpPct", val: 0.07, maxLv: 10 },
    { id: "sys_35", cat: "mystic", icon: "😈", name: "35. พันธสัญญาอเวจี (Abyss Pact)", desc: "ดูดเลือด +1% ต่อระดับ", costGold: 920, stat: "lifesteal", val: 0.01, maxLv: 10 },
    { id: "sys_36", cat: "mystic", icon: "🔮", name: "36. เนตรทำนาย (Oracle Eye)", desc: "CRIT +1.5% ต่อระดับ", costGold: 900, stat: "crit", val: 1.5, maxLv: 10 },
    { id: "sys_37", cat: "mystic", icon: "⚡", name: "37. กระแสตื่นรู้ (Awaken Core)", desc: "เกจ Awakening +6% ต่อระดับ", costGold: 940, stat: "awakeGain", val: 0.06, maxLv: 10 },
    { id: "sys_38", cat: "mystic", icon: "🐉", name: "38. หัวใจมังกร (Drake Soul)", desc: "ดาเมจบอส +6% ต่อระดับ", costGold: 980, stat: "bossDmg", val: 0.06, maxLv: 10 },
    { id: "sys_39", cat: "mystic", icon: "🌟", name: "39. มงกุฎอมตะ (Immortal Crown)", desc: "DEF +6% ต่อระดับ", costGold: 860, stat: "defPct", val: 0.06, maxLv: 10 },
    { id: "sys_40", cat: "mystic", icon: "♾️", name: "40. แก่นแท้ไร้สิ้นสุด (Infinity)", desc: "EXP +7% ต่อระดับ", costGold: 1000, stat: "expPct", val: 0.07, maxLv: 10 }
];

let megaFilterCat = "all";

function ensureMegaState() {
    if (!state.megaLevels) state.megaLevels = {};
}

function getMegaBonuses() {
    ensureMegaState();
    const b = {
        atkPct: 0, hpPct: 0, defPct: 0,
        crit: 0, critDmg: 0, spd: 0,
        lifesteal: 0, goldPct: 0, expPct: 0,
        bossDmg: 0, awakeGain: 0
    };
    MEGA_SYSTEMS.forEach(s => {
        const lv = state.megaLevels[s.id] || 0;
        if (lv > 0 && b[s.stat] !== undefined) {
            b[s.stat] += s.val * lv;
        }
    });
    return b;
}

function upgradeMegaSystem(sysId) {
    ensureMegaState();
    const s = MEGA_SYSTEMS.find(x => x.id === sysId);
    if (!s) return;
    const lv = state.megaLevels[sysId] || 0;
    if (lv >= s.maxLv) return;
    const cost = Math.round(s.costGold * Math.pow(1.35, lv));
    if (state.gold < cost) {
        showToast(`Gold ไม่เพียงพอ (ต้องการ ${formatNum(cost)}G)`);
        return;
    }
    state.gold -= cost;
    state.megaLevels[sysId] = lv + 1;
    audioEngine.playUpgradeSuccess();
    showToast(`👑 อัปเกรด ${s.name} เป็น Lv.${lv + 1}!`);
    saveGame(true);
    updateHeaderUI();
    updateHeroUI();
    renderMegaPanel();
}

function setMegaFilter(cat) {
    megaFilterCat = cat;
    renderMegaPanel();
}

function renderMegaPanel() {
    ensureMegaState();
    const el = document.getElementById("ui-mega-panel");
    if (!el) return;

    const cats = [
        { id: "all", label: "ทั้งหมด (40)" },
        { id: "combat", label: "⚔️ ต่อสู้ (10)" },
        { id: "economy", label: "🪙 เศรษฐกิจ (10)" },
        { id: "explore", label: "🧭 สำรวจ (10)" },
        { id: "mystic", label: "🔮 เวท/Endgame (10)" }
    ];

    const filterHtml = cats.map(c =>
        `<button class="btn btn-sm ${megaFilterCat === c.id ? "btn-gold" : ""}" onclick="setMegaFilter('${c.id}')">${c.label}</button>`
    ).join("");

    const list = MEGA_SYSTEMS.filter(s => megaFilterCat === "all" || s.cat === megaFilterCat);
    const totalLv = Object.values(state.megaLevels).reduce((a, b) => a + b, 0);

    const cardsHtml = list.map(s => {
        const lv = state.megaLevels[s.id] || 0;
        const isMax = lv >= s.maxLv;
        const cost = Math.round(s.costGold * Math.pow(1.35, lv));
        return `
            <div class="race-tier-row ${lv > 0 ? "unlocked" : ""}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                    <strong style="font-size:0.8rem;">${s.icon} ${s.name}</strong>
                    <span class="tag">Lv.${lv}/${s.maxLv}</span>
                </div>
                <div style="font-size:0.72rem; color:var(--text-muted); margin:3px 0;">${s.desc}</div>
                <button class="btn btn-sm btn-arcane" ${isMax || state.gold < cost ? "disabled" : ""} onclick="upgradeMegaSystem('${s.id}')">
                    ${isMax ? "สูงสุดแล้ว" : `⬆️ อัปเกรด (${formatNum(cost)}G)`}
                </button>
            </div>
        `;
    }).join("");

    el.innerHTML = `
        <div class="sub-card">
            <h4>👑 มหาระบบเสริม 40 ระบบ (ระดับรวม: ${totalLv} / 400)</h4>
            <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:6px;">${filterHtml}</div>
        </div>
        ${cardsHtml}
    `;
}
