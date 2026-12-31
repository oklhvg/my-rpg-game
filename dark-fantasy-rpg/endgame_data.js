// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// endgame_data.js: World Boss Raids, NPC Story Questline, PvP Arena, Mastery
// ============================================================================

const ENDGAME_DATA = {
    // ------------------------------------------------------------------------
    // 1. WORLD BOSS RAIDS
    // ------------------------------------------------------------------------
    worldBosses: [
        {
            id: "wb_eclipse_titan",
            name: "ไททันสุริยคราส ออบลิเวียน",
            icon: "🌑",
            maxHp: 2500000,
            element: "Dark / Void",
            desc: "ยักษ์บรรพกาลผู้กลืนกินแสงอาทิตย์ รางวัลคิดตามเปอร์เซ็นต์ความเสียหายที่ทำได้",
            milestones: [
                { dmg: 1000, rank: "C", gold: 800, gems: 10, stones: 2 },
                { dmg: 15000, rank: "B", gold: 3500, gems: 25, stones: 5 },
                { dmg: 80000, rank: "A", gold: 12000, gems: 55, stones: 10 },
                { dmg: 250000, rank: "S", gold: 35000, gems: 120, stones: 20 }
            ]
        },
        {
            id: "wb_primordial_wyrm",
            name: "มังกรบรรพกาล อาโปฟิส",
            icon: "🐉",
            maxHp: 5000000,
            element: "Inferno / Chaos",
            desc: "เจ้าแห่งเปลวเพลิงที่หลับใหลใต้พิภพมานับหมื่นปี",
            milestones: [
                { dmg: 2500, rank: "C", gold: 1200, gems: 15, stones: 3 },
                { dmg: 30000, rank: "B", gold: 5000, gems: 35, stones: 6 },
                { dmg: 150000, rank: "A", gold: 18000, gems: 70, stones: 12 },
                { dmg: 500000, rank: "S", gold: 50000, gems: 160, stones: 25 }
            ]
        },
        {
            id: "wb_void_emperor",
            name: "จักรพรรดิความว่างเปล่า น็อกซ์",
            icon: "👑",
            maxHp: 10000000,
            element: "Abyss / Arcane",
            desc: "ตัวตนสูงสุดนอกเหนือมิติและกาลเวลา",
            milestones: [
                { dmg: 5000, rank: "C", gold: 2000, gems: 20, stones: 4 },
                { dmg: 60000, rank: "B", gold: 8000, gems: 45, stones: 8 },
                { dmg: 250000, rank: "A", gold: 28000, gems: 95, stones: 16 },
                { dmg: 800000, rank: "S", gold: 85000, gems: 240, stones: 35 }
            ]
        }
    ],

    // ------------------------------------------------------------------------
    // 2. NPC STORY & QUESTLINE (เนื้อเรื่อง + บทสนทนา)
    // ------------------------------------------------------------------------
    storyChapters: [
        {
            id: "ch_1",
            npcName: "ผู้เฒ่าแห่งเงา (Kael)",
            npcIcon: "🧙‍♂️",
            title: "บทที่ 1: หมอกคำสาปเหนือป่าต้องสาป",
            dialogue: "เจ้าผู้ตื่นรู้... ความมืดเริ่มกลืนกินป่าแห่งนี้แล้ว จงฝึกฝนคมดาบและกำจัดมอนสเตอร์ 10 ตัวเพื่อพิสูจน์ว่าเจ้าพร้อมจะเผชิญหน้ากับหายนะ",
            choices: [
                { label: "ข้าจะปกป้องดินแดนนี้ด้วยดาบของข้า", reply: "ดีมาก! รับพรแห่งความกล้าและรางวัลเมื่อภารกิจสำเร็จ", bonusGold: 100 },
                { label: "ขอแค่มีรางวัลคุ้มค่า ข้าจะจัดการให้", reply: "ช่างตรงไปตรงมา... เอาเถอะ ผลลัพธ์คือสิ่งสำคัญที่สุด", bonusGold: 150 }
            ],
            reqType: "totalKills", reqTarget: 10,
            rewardGold: 600, rewardGems: 15, rewardStones: 3
        },
        {
            id: "ch_2",
            npcName: "ช่างตีเหล็กอเวจี (Vorgath)",
            npcIcon: "⚒️",
            title: "บทที่ 2: คมดาบแห่งเพลิงนรก",
            dialogue: "อาวุธธรรมดาไม่อาจเจาะเกราะของมังกรในถ้ำอัคคีได้! จงตีบวกอุปกรณ์ของเจ้าให้ถึงระดับ +3 แล้วข้าจะมอบความลับแห่งการหลอมให้",
            choices: [
                { label: "ข้าจะทำให้อาวุธเล่มนี้ไร้เทียมทาน", reply: "จิตวิญญาณของนักรบแท้จริง! จงใช้หินตีบวกอย่างชาญฉลาด", bonusGold: 200 },
                { label: "หากมันแตกล่ะ?", reply: "ฮ่าๆ นั่นแหละคือราคาของพลัง! พกใบกันแตกไว้เสมอ", bonusGold: 150 }
            ],
            reqType: "maxEnhance", reqTarget: 3,
            rewardGold: 1500, rewardGems: 25, rewardStones: 5
        },
        {
            id: "ch_3",
            npcName: "นักบวชแสงตกสวรรค์ (Selene)",
            npcIcon: "🪽",
            title: "บทที่ 3: เสียงกระซิบจากวิหารโบราณ",
            dialogue: "บอสประจำด่านคือผู้ถือกุญแจแห่งกาลเวลา จงสังหารบอสอย่างน้อย 3 ครั้ง เพื่อปลดปล่อยดวงวิญญาณที่ถูกจองจำ",
            choices: [
                { label: "ข้าจะปลดปล่อยพวกมันเอง", reply: "ขอแสงจันทร์นำทางเจ้าในความมืดมิด...", bonusGold: 300 },
                { label: "พลังของบอสจะเป็นของข้า", reply: "ระวังอย่าให้ความโลภกลืนกินวิญญาณของเจ้าเสียเอง", bonusGold: 350 }
            ],
            reqType: "totalBossKills", reqTarget: 3,
            rewardGold: 4500, rewardGems: 40, rewardStones: 8
        },
        {
            id: "ch_4",
            npcName: "อัศวินไร้ชื่อ (Noctis)",
            npcIcon: "🛡️",
            title: "บทที่ 4: สายเลือดตื่นรู้และบัลลังก์จอมมาร",
            dialogue: "มีเพียงผู้ที่บรรลุ Level 30 เท่านั้นที่จะยืนหยัดหน้าปราการจอมมารได้ จงไปให้ถึงจุดนั้น แล้วเผชิญหน้ากับชะตากรรมที่แท้จริง",
            choices: [
                { label: "จอมมารจะต้องพ่ายแพ้ต่อข้า", reply: "ในฐานะสหายร่วมรบ ข้าขอฝากความหวังสุดท้ายไว้ที่เจ้า", bonusGold: 600 },
                { label: "ข้าจะก้าวข้ามแม้กระทั่งเทพเจ้า", reply: "ทะเยอทะยานนัก... แต่นั่นอาจเป็นทางรอดเดียวของเรา", bonusGold: 750 }
            ],
            reqType: "level", reqTarget: 30,
            rewardGold: 12000, rewardGems: 80, rewardStones: 15
        }
    ],

    // ------------------------------------------------------------------------
    // 3. PVP ARENA CHALLENGERS (ประลองเงา)
    // ------------------------------------------------------------------------
    arenaOpponents: [
        { id: "pvp_1", name: "เงาแห่งป่าทมิฬ", rank: "Bronze III", power: 35, rewardPts: 15, rewardCoins: 20, rewardGold: 250, icon: "🐺" },
        { id: "pvp_2", name: "นักฆ่ามีดสนิม", rank: "Bronze I", power: 85, rewardPts: 20, rewardCoins: 30, rewardGold: 500, icon: "🗡️" },
        { id: "pvp_3", name: "จอมเวทถ่านเพลิง", rank: "Silver III", power: 190, rewardPts: 25, rewardCoins: 45, rewardGold: 1000, icon: "🔥" },
        { id: "pvp_4", name: "อัศวินเกล็ดน้ำแข็ง", rank: "Silver I", power: 380, rewardPts: 30, rewardCoins: 65, rewardGold: 2200, icon: "❄️" },
        { id: "pvp_5", name: "ดยุคแห่งโลหิต", rank: "Gold II", power: 750, rewardPts: 38, rewardCoins: 95, rewardGold: 4800, icon: "🩸" },
        { id: "pvp_6", name: "เพชฌฆาตสุริยคราส", rank: "Platinum I", power: 1450, rewardPts: 48, rewardCoins: 140, rewardGold: 10000, icon: "🌑" },
        { id: "pvp_7", name: "จักรพรรดิไร้พ่าย", rank: "Diamond I", power: 2800, rewardPts: 65, rewardCoins: 220, rewardGold: 22000, icon: "👑" },
        { id: "pvp_8", name: "เทพสงครามแห่งอเวจี", rank: "Abyssal Legend", power: 5500, rewardPts: 95, rewardCoins: 350, rewardGold: 50000, icon: "⚡" }
    ],

    // ------------------------------------------------------------------------
    // 4. SKILL AWAKENING / MASTERY TRACKS
    // ------------------------------------------------------------------------
    masteryTracks: [
        { id: "m_blade", name: "ความชำนาญคมดาบ", icon: "⚔️", desc: "เพิ่ม ATK +6% ต่อระดับ", stat: "atkPct", valPerLv: 0.06, baseCost: 100, maxLv: 20 },
        { id: "m_crit", name: "ศิลปะจุดตาย", icon: "💥", desc: "เพิ่ม CRIT DMG +10% และ CRIT +1% ต่อระดับ", stat: "crit_combo", valPerLv: 10, baseCost: 120, maxLv: 20 },
        { id: "m_vital", name: "กายาอมตะ", icon: "❤️", desc: "เพิ่ม HP +8% และ DEF +5% ต่อระดับ", stat: "hp_def", valPerLv: 0.08, baseCost: 100, maxLv: 20 },
        { id: "m_awake", name: "การตื่นรู้ขั้นสูง", icon: "⚡", desc: "เกจ Awakening ขึ้นเร็ว +8% ต่อระดับ", stat: "awakeGain", valPerLv: 0.08, baseCost: 140, maxLv: 15 },
        { id: "m_slayer", name: "ศาสตร์สังหารบอส", icon: "👑", desc: "สร้างดาเมจต่อบอส +7% ต่อระดับ", stat: "bossDmg", valPerLv: 0.07, baseCost: 150, maxLv: 15 }
    ]
};
