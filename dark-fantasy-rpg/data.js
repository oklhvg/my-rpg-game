// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// data.js: Comprehensive Game Database (Zones, 30+ Monsters/Bosses, 42+ Items,
// 6 Races V1-V4, 4 Classes x 5 Skills, Daily Quests, 20 Achievements)
// ============================================================================

const GAME_DATA = {
    // ------------------------------------------------------------------------
    // 1. ZONES (5 โซนแผนที่)
    // ------------------------------------------------------------------------
    zones: [
        {
            id: "cursed_forest",
            name: "ป่าต้องสาป",
            engName: "Cursed Forest",
            minLevel: 1,
            bgGradient: "linear-gradient(135deg, #0d1b12 0%, #16291e 50%, #09120c 100%)",
            accent: "#4ade80",
            description: "พงไพรที่ถูกหมอกคำสาปปกคลุม เต็มไปด้วยวิญญาณอาฆาตและอสูรกลายพันธุ์"
        },
        {
            id: "infernal_cavern",
            name: "ถ้ำอัคคี",
            engName: "Infernal Cavern",
            minLevel: 12,
            bgGradient: "linear-gradient(135deg, #240b0b 0%, #45120e 50%, #170505 100%)",
            accent: "#f97316",
            description: "ปล่องภูเขาไฟใต้พิภพที่ลาวาเดือดพล่าน แหล่งกบดานของเผ่าพันธุ์อสูรเพลิง"
        },
        {
            id: "frost_valley",
            name: "หุบเขาน้ำแข็ง",
            engName: "Frost Valley",
            minLevel: 25,
            bgGradient: "linear-gradient(135deg, #0b192c 0%, #173459 50%, #060f1a 100%)",
            accent: "#38bdf8",
            description: "หุบเขาเหน็บหนาวชั่วนิรันดร์ ที่พายุหิมะแช่แข็งแม้กระทั่งกาลเวลา"
        },
        {
            id: "ancient_temple",
            name: "วิหารโบราณ",
            engName: "Ancient Temple",
            minLevel: 40,
            bgGradient: "linear-gradient(135deg, #21162b 0%, #3b264d 50%, #120b1a 100%)",
            accent: "#c084fc",
            description: "ซากวิหารเทพเจ้าผู้ล่มสลาย ผู้พิทักษ์ศิลาและเวทมนตร์ต้องห้ามยังคงเฝ้าระวัง"
        },
        {
            id: "demon_realm",
            name: "ดินแดนจอมมาร",
            engName: "Demon Lord's Realm",
            minLevel: 60,
            bgGradient: "linear-gradient(135deg, #1a050d 0%, #3b0718 50%, #0a0104 100%)",
            accent: "#f43f5e",
            description: "ปราการสุดท้ายแห่งความมืดมิด ที่ซึ่งจอมมารผู้กลืนกินดวงดาวประทับอยู่"
        }
    ],

    // ------------------------------------------------------------------------
    // 2. MONSTERS & BOSSES (30+ ชนิด แบ่งตาม 5 โซน โซนละ 6 ชนิด)
    // ------------------------------------------------------------------------
    monsters: [
        // === ZONE 1: ป่าต้องสาป (Cursed Forest) ===
        {
            id: "m_rot_slime", zone: "cursed_forest", name: "สไลม์เน่าเปื่อย", icon: "🟢",
            level: 1, hp: 90, atk: 8, def: 2, exp: 18, gold: 12, isBoss: false
        },
        {
            id: "m_cursed_wolf", zone: "cursed_forest", name: "หมาป่าต้องสาป", icon: "🐺",
            level: 3, hp: 160, atk: 14, def: 4, exp: 32, gold: 22, isBoss: false
        },
        {
            id: "m_shadow_crow", zone: "cursed_forest", name: "อีกาเงามรณะ", icon: "🐦‍⬛",
            level: 5, hp: 230, atk: 20, def: 5, exp: 48, gold: 34, isBoss: false
        },
        {
            id: "m_mire_goblin", zone: "cursed_forest", name: "ก็อบลินหนองน้ำ", icon: "👺",
            level: 7, hp: 340, atk: 27, def: 8, exp: 70, gold: 50, isBoss: false
        },
        {
            id: "m_twisted_treant", zone: "cursed_forest", name: "พฤกษาวิปลาส", icon: "🌳",
            level: 9, hp: 520, atk: 34, def: 14, exp: 105, gold: 78, isBoss: false
        },
        {
            id: "b_forest_warden", zone: "cursed_forest", name: "บอส: ผู้พิทักษ์ป่าเนโคร", icon: "🦌",
            level: 12, hp: 2200, atk: 58, def: 18, exp: 500, gold: 420, gems: 15, isBoss: true, timeLimit: 45,
            bossSkill: { name: "รากไม้ดูดวิญญาณ", desc: "ฟื้นฟู HP 8% และสร้างความเสียหาย 140%", type: "lifesteal", mult: 1.4, healPct: 0.08, cooldown: 4 }
        },

        // === ZONE 2: ถ้ำอัคคี (Infernal Cavern) ===
        {
            id: "m_ember_bat", zone: "infernal_cavern", name: "ค้างคาวถ่านเพลิง", icon: "🦇",
            level: 12, hp: 780, atk: 52, def: 16, exp: 150, gold: 110, isBoss: false
        },
        {
            id: "m_magma_imp", zone: "infernal_cavern", name: "อิมป์แมกมา", icon: "👿",
            level: 15, hp: 1150, atk: 68, def: 20, exp: 210, gold: 155, isBoss: false
        },
        {
            id: "m_lava_hound", zone: "infernal_cavern", name: "สุนัขล่าเนื้อลาวา", icon: "🦊",
            level: 18, hp: 1650, atk: 88, def: 26, exp: 290, gold: 215, isBoss: false
        },
        {
            id: "m_obsidian_golem", zone: "infernal_cavern", name: "โกเลมออบซิเดียน", icon: "🪨",
            level: 20, hp: 2400, atk: 102, def: 45, exp: 390, gold: 280, isBoss: false
        },
        {
            id: "m_flame_warlock", zone: "infernal_cavern", name: "จอมขมังเวทอัคคี", icon: "🔥",
            level: 23, hp: 3100, atk: 132, def: 34, exp: 520, gold: 370, isBoss: false
        },
        {
            id: "b_ignis_drake", zone: "infernal_cavern", name: "บอส: มังกรเพลิงอิกนิส", icon: "🐉",
            level: 25, hp: 11500, atk: 195, def: 52, exp: 2200, gold: 1600, gems: 30, isBoss: true, timeLimit: 50,
            bossSkill: { name: "ลมหายใจนรก", desc: "เผาผลาญผู้เล่น สร้างความเสียหาย 180% และลดเกราะชั่วคราว", type: "burn", mult: 1.8, cooldown: 4 }
        },

        // === ZONE 3: หุบเขาน้ำแข็ง (Frost Valley) ===
        {
            id: "m_frost_wisp", zone: "frost_valley", name: "วิญญาณเกล็ดหิมะ", icon: "❄️",
            level: 26, hp: 4200, atk: 165, def: 48, exp: 720, gold: 520, isBoss: false
        },
        {
            id: "m_ice_stalker", zone: "frost_valley", name: "นักล่าน้ำแข็ง", icon: "🐆",
            level: 29, hp: 5800, atk: 210, def: 58, exp: 980, gold: 710, isBoss: false
        },
        {
            id: "m_glacial_yeti", zone: "frost_valley", name: "เยติธารน้ำแข็ง", icon: "🦍",
            level: 32, hp: 8200, atk: 255, def: 82, exp: 1320, gold: 940, isBoss: false
        },
        {
            id: "m_frozen_knight", zone: "frost_valley", name: "อัศวินแช่แข็ง", icon: "🛡️",
            level: 35, hp: 11200, atk: 300, def: 110, exp: 1750, gold: 1250, isBoss: false
        },
        {
            id: "m_blizzard_witch", zone: "frost_valley", name: "แม่มดพายุหิมะ", icon: "🧙‍♀️",
            level: 38, hp: 14500, atk: 365, def: 95, exp: 2300, gold: 1650, isBoss: false
        },
        {
            id: "b_frost_monarch", zone: "frost_valley", name: "บอส: ราชันย์เหมันต์วอร์เท็กซ์", icon: "👑",
            level: 40, hp: 52000, atk: 490, def: 145, exp: 9500, gold: 6800, gems: 55, isBoss: true, timeLimit: 55,
            bossSkill: { name: "กรงขังเยือกแข็ง", desc: "สร้างเกราะน้ำแข็งดูดซับดาเมจและฟาดฟัน 190%", type: "shield", mult: 1.9, shieldPct: 0.12, cooldown: 4 }
        },

        // === ZONE 4: วิหารโบราณ (Ancient Temple) ===
        {
            id: "m_stone_sentinel", zone: "ancient_temple", name: "ทหารยามศิลา", icon: "🗿",
            level: 41, hp: 19500, atk: 440, def: 150, exp: 3100, gold: 2200, isBoss: false
        },
        {
            id: "m_arcane_wraith", zone: "ancient_temple", name: "ภูตเวทมนตร์โบราณ", icon: "👻",
            level: 45, hp: 26000, atk: 540, def: 140, exp: 4200, gold: 3000, isBoss: false
        },
        {
            id: "m_cursed_mummy", zone: "ancient_temple", name: "นักบวชต้องคำสาป", icon: "🧟",
            level: 49, hp: 35000, atk: 640, def: 185, exp: 5600, gold: 3900, isBoss: false
        },
        {
            id: "m_void_gargoyle", zone: "ancient_temple", name: "การ์กอยล์แห่งความว่างเปล่า", icon: "🦇",
            level: 53, hp: 46000, atk: 760, def: 230, exp: 7400, gold: 5100, isBoss: false
        },
        {
            id: "m_astral_guardian", zone: "ancient_temple", name: "ผู้พิทักษ์ดาราจักร", icon: "⚔️",
            level: 57, hp: 62000, atk: 910, def: 270, exp: 9800, gold: 6800, isBoss: false
        },
        {
            id: "b_temple_colossus", zone: "ancient_temple", name: "บอส: เทวรูปยักษ์อาซาเซล", icon: "🏛️",
            level: 60, hp: 220000, atk: 1250, def: 380, exp: 38000, gold: 26000, gems: 90, isBoss: true, timeLimit: 60,
            bossSkill: { name: "พิพากษาแห่งแสงมืด", desc: "ระเบิดพลังโบราณ 220% และลดพลังโจมตีผู้เล่น", type: "curse", mult: 2.2, cooldown: 3 }
        },

        // === ZONE 5: ดินแดนจอมมาร (Demon Lord's Realm) ===
        {
            id: "m_abyss_imp", zone: "demon_realm", name: "อสูรรับใช้แห่งขุมนรก", icon: "😈",
            level: 62, hp: 85000, atk: 1150, def: 340, exp: 13500, gold: 9200, isBoss: false
        },
        {
            id: "m_blood_valkyrie", zone: "demon_realm", name: "วัลคิรีโลหิต", icon: "🩸",
            level: 67, hp: 115000, atk: 1420, def: 400, exp: 18500, gold: 12500, isBoss: false
        },
        {
            id: "m_hell_executioner", zone: "demon_realm", name: "เพชฌฆาตอเวจี", icon: "🪓",
            level: 72, hp: 158000, atk: 1750, def: 480, exp: 25000, gold: 17000, isBoss: false
        },
        {
            id: "m_chaos_seraph", zone: "demon_realm", name: "เซราฟิมแห่งความโกลาหล", icon: "🪽",
            level: 78, hp: 215000, atk: 2180, def: 580, exp: 34000, gold: 23000, isBoss: false
        },
        {
            id: "m_eclipse_dragon", zone: "demon_realm", name: "มังกรสุริยุปราคา", icon: "🐲",
            level: 85, hp: 310000, atk: 2750, def: 720, exp: 48000, gold: 32000, isBoss: false
        },
        {
            id: "b_demon_lord", zone: "demon_realm", name: "บอสใหญ่: จอมมารมัลคอร์ผู้กลืนดวงดาว", icon: "💀",
            level: 99, hp: 1250000, atk: 3800, def: 950, exp: 220000, gold: 150000, gems: 250, isBoss: true, timeLimit: 75,
            bossSkill: { name: "วันสิ้นโลกแห่งความมืด", desc: "เข้าสู่โหมดคลั่ง โจมตี 260% และดูดเลือด 10%", type: "enrage", mult: 2.6, healPct: 0.10, cooldown: 3 }
        }
    ],

    // ------------------------------------------------------------------------
    // 3. RARITIES & ENHANCEMENT CONFIG
    // ------------------------------------------------------------------------
    rarities: {
        common: { name: "Common", label: "ธรรมดา", color: "#9ca3af", mult: 1.0, gachaWeight: 45 },
        uncommon: { name: "Uncommon", label: "ไม่ธรรมดา", color: "#4ade80", mult: 1.25, gachaWeight: 28 },
        rare: { name: "Rare", label: "หายาก", color: "#38bdf8", mult: 1.6, gachaWeight: 16 },
        epic: { name: "Epic", label: "มหากาพย์", color: "#c084fc", mult: 2.15, gachaWeight: 7.5 },
        legendary: { name: "Legendary", label: "ตำนาน", color: "#fbbf24", mult: 3.0, gachaWeight: 3.0 },
        mythic: { name: "Mythic", label: "เทวะมายา", color: "#f43f5e", mult: 4.5, gachaWeight: 0.5 }
    },

    // อัตราการตีบวก (+1 ถึง +15)
    enhanceRates: [
        { level: 1, rate: 100, costGold: 100, stones: 1, downgrade: false, breakRisk: 0 },
        { level: 2, rate: 95, costGold: 200, stones: 1, downgrade: false, breakRisk: 0 },
        { level: 3, rate: 90, costGold: 350, stones: 1, downgrade: false, breakRisk: 0 },
        { level: 4, rate: 85, costGold: 550, stones: 2, downgrade: false, breakRisk: 0 },
        { level: 5, rate: 80, costGold: 800, stones: 2, downgrade: false, breakRisk: 0 },
        { level: 6, rate: 70, costGold: 1200, stones: 3, downgrade: true, breakRisk: 0 },
        { level: 7, rate: 62, costGold: 1800, stones: 3, downgrade: true, breakRisk: 0 },
        { level: 8, rate: 55, costGold: 2600, stones: 4, downgrade: true, breakRisk: 5 },
        { level: 9, rate: 48, costGold: 3800, stones: 4, downgrade: true, breakRisk: 8 },
        { level: 10, rate: 40, costGold: 5500, stones: 5, downgrade: true, breakRisk: 12 },
        { level: 11, rate: 33, costGold: 8000, stones: 6, downgrade: true, breakRisk: 15 },
        { level: 12, rate: 27, costGold: 12000, stones: 7, downgrade: true, breakRisk: 18 },
        { level: 13, rate: 22, costGold: 18000, stones: 8, downgrade: true, breakRisk: 22 },
        { level: 14, rate: 17, costGold: 26000, stones: 10, downgrade: true, breakRisk: 26 },
        { level: 15, rate: 12, costGold: 40000, stones: 12, downgrade: true, breakRisk: 30 }
    ],

    // ------------------------------------------------------------------------
    // 4. EQUIPMENT (42 ชิ้น: อาวุธ 14, ชุดเกราะ 14, เครื่องประดับ 14)
    // ------------------------------------------------------------------------
    equipment: [
        // === WEAPONS (14) ===
        { id: "w_rusty_blade", name: "ดาบสนิมเขรอะ", slot: "weapon", rarity: "common", icon: "🗡️", atk: 12, crit: 2, price: 80, effect: null, effectDesc: "ดาบเหล็กพื้นฐานสำหรับนักผจญภัย" },
        { id: "w_iron_dirk", name: "กริชเหล็กกล้า", slot: "weapon", rarity: "common", icon: "🔪", atk: 16, crit: 5, price: 120, effect: null, effectDesc: "เบาและคมกริบ เพิ่มโอกาสคริติคอลเล็กน้อย" },
        { id: "w_hunter_bow", name: "ธนูพรานป่าต้องสาป", slot: "weapon", rarity: "uncommon", icon: "🏹", atk: 28, crit: 8, price: 320, effect: "spd_5", effectDesc: "ความเร็วโจมตี +5%" },
        { id: "w_cursed_axe", name: "ขวานคำสาปทมิฬ", slot: "weapon", rarity: "uncommon", icon: "🪓", atk: 36, crit: 4, hp: 50, price: 400, effect: null, effectDesc: "ขวานหนักที่แฝงพลังแห่งความแค้น" },
        { id: "w_crimson_sabre", name: "ดาบโค้งโลหิต", slot: "weapon", rarity: "rare", icon: "⚔️", atk: 65, crit: 10, price: 1100, effect: "lifesteal_4", effectDesc: "ดูดเลือด 4% จากความเสียหายที่ทำได้" },
        { id: "w_ember_staff", name: "คทาถ่านอัคคี", slot: "weapon", rarity: "rare", icon: "🪄", atk: 78, crit: 8, critDmg: 15, price: 1400, effect: "burn_dmg", effectDesc: "ความเสียหายคริติคอล +15%" },
        { id: "w_frostbite_lance", name: "หอกเหมันต์สังหาร", slot: "weapon", rarity: "epic", icon: "🔱", atk: 145, crit: 12, def: 20, price: 4200, effect: "frost_pierce", effectDesc: "เจาะเกราะศัตรู 10%" },
        { id: "w_shadow_twin", name: "มีดคู่เงาอเวจี", slot: "weapon", rarity: "epic", icon: "🥷", atk: 165, crit: 18, critDmg: 25, price: 5000, effect: "spd_12", effectDesc: "ความเร็วโจมตี +12% และคริติคอลสูง" },
        { id: "w_soul_reaper", name: "เคียวเกี่ยววิญญาณ", slot: "weapon", rarity: "epic", icon: "🌙", atk: 190, crit: 14, price: 5800, effect: "lifesteal_7", effectDesc: "ดูดเลือด 7% ทุกการโจมตี" },
        { id: "w_dragon_slayer", name: "ดาบยักษ์พิฆาตมังกร", slot: "weapon", rarity: "legendary", icon: "🐲", atk: 360, crit: 16, critDmg: 45, price: 16000, effect: "boss_dmg_20", effectDesc: "สร้างความเสียหายต่อบอส +20%" },
        { id: "w_astral_scythe", name: "เคียวดาราจักรนิรันดร์", slot: "weapon", rarity: "legendary", icon: "✨", atk: 410, crit: 22, critDmg: 40, price: 19500, effect: "awakening_20", effectDesc: "เกจพลังตื่นรู้เพิ่มขึ้นเร็วขึ้น +20%" },
        { id: "w_hellfire_greatsword", name: "มหาดาบเพลิงนรก", slot: "legendary", icon: "🔥", atk: 450, crit: 18, hp: 600, price: 22000, effect: "lifesteal_10", effectDesc: "ดูดเลือด 10% และเพิ่ม HP สูงสุด" },
        { id: "w_eclipse_katana", name: "คาตานะสุริยุปราคา", slot: "weapon", rarity: "mythic", icon: "🌑", atk: 920, crit: 30, critDmg: 80, price: 65000, effect: "mythic_eclipse", effectDesc: "ดูดเลือด 12%, ความเร็ว +20%, คริติคอลรุนแรง" },
        { id: "w_abyss_godslayer", name: "หอกสังหารเทพแห่งขุมนรก", slot: "weapon", rarity: "mythic", icon: "⚡", atk: 1080, crit: 25, critDmg: 95, price: 80000, effect: "boss_dmg_35", effectDesc: "ความเสียหายต่อบอส +35% และเจาะเกราะ 25%" },

        // === ARMORS (14) ===
        { id: "a_tattered_cloak", name: "ผ้าคลุมขาดวิ่น", slot: "armor", rarity: "common", icon: "🧥", def: 6, hp: 60, price: 70, effect: null, effectDesc: "ผ้าคลุมเก่าๆ พอช่วยกันลมหนาว" },
        { id: "a_leather_vest", name: "เกราะหนังสัตว์ป่า", slot: "armor", rarity: "common", icon: "🦺", def: 10, hp: 100, price: 130, effect: null, effectDesc: "เกราะหนังเบา คล่องตัว" },
        { id: "a_chain_mail", name: "เกราะโซ่เหล็กดำ", slot: "armor", rarity: "uncommon", icon: "⛓️", def: 22, hp: 220, price: 340, effect: null, effectDesc: "เกราะโซ่ถักแน่น ป้องกันการฟัน" },
        { id: "a_cultist_robe", name: "ชุดคลุมสาวกความมืด", slot: "armor", rarity: "uncommon", icon: "👘", def: 18, hp: 280, atk: 12, price: 390, effect: null, effectDesc: "เพิ่มพลังโจมตีเล็กน้อยแก่ผู้สวมใส่" },
        { id: "a_magma_plate", name: "เกราะแผ่นแมกมา", slot: "armor", rarity: "rare", icon: "🛡️", def: 48, hp: 520, price: 1150, effect: "thorns_10", effectDesc: "สะท้อนดาเมจ 10% เมื่อถูกโจมตี" },
        { id: "a_frost_brigandine", name: "เกราะเกล็ดน้ำแข็ง", slot: "armor", rarity: "rare", icon: "❄️", def: 58, hp: 640, price: 1450, effect: "dmg_red_5", effectDesc: "ลดความเสียหายที่ได้รับ 5%" },
        { id: "a_vampire_coat", name: "เสื้อคลุมแวมไพร์", slot: "armor", rarity: "epic", icon: "🦇", def: 105, hp: 1350, atk: 45, price: 4500, effect: "lifesteal_5", effectDesc: "ดูดเลือด +5% และเพิ่มพลังโจมตี" },
        { id: "a_sentinel_aegis", name: "เกราะผู้พิทักษ์ศิลา", slot: "armor", rarity: "epic", icon: "🪨", def: 145, hp: 1850, price: 5200, effect: "dmg_red_10", effectDesc: "ลดความเสียหายที่ได้รับ 10%" },
        { id: "a_phantom_shroud", name: "ผ้าคลุมวิญญาณลวงตา", slot: "armor", rarity: "epic", icon: "👻", def: 115, hp: 1500, crit: 10, price: 5600, effect: "spd_10", effectDesc: "ความเร็วโจมตี +10% และคริติคอล +10%" },
        { id: "a_dragon_scale", name: "เกราะเกล็ดมังกรบรรพกาล", slot: "armor", rarity: "legendary", icon: "🐉", def: 280, hp: 4200, price: 17500, effect: "dmg_red_15", effectDesc: "ลดความเสียหายที่ได้รับ 15%" },
        { id: "a_seraph_plate", name: "เกราะเทพตกสวรรค์", slot: "armor", rarity: "legendary", icon: "🪽", def: 250, hp: 3800, atk: 120, price: 20500, effect: "regen_2", effectDesc: "ฟื้นฟู HP 2% ต่อวินาที" },
        { id: "a_abyssal_armor", name: "เกราะอสูรทมิฬ", slot: "armor", rarity: "legendary", icon: "😈", def: 310, hp: 4800, critDmg: 30, price: 23000, effect: "thorns_20", effectDesc: "สะท้อนดาเมจ 20% และคริดาเมจ +30%" },
        { id: "a_eternal_void", name: "ชุดเกราะแห่งความว่างเปล่า", slot: "armor", rarity: "mythic", icon: "🌌", def: 650, hp: 11500, atk: 260, price: 70000, effect: "mythic_void", effectDesc: "ลดความเสียหาย 25% และฟื้นฟู HP 3% ต่อวินาที" },
        { id: "a_demon_king_mantle", name: "อาภรณ์จอมมารอมตะ", slot: "armor", rarity: "mythic", icon: "👑", def: 740, hp: 14000, crit: 15, critDmg: 50, price: 85000, effect: "mythic_king", effectDesc: "ลดความเสียหาย 25%, ดูดเลือด +8%, พลังโจมตีมหาศาล" },

        // === ACCESSORIES (14) ===
        { id: "x_bone_ring", name: "แหวนกระดูก", slot: "accessory", rarity: "common", icon: "💍", atk: 5, hp: 40, price: 65, effect: null, effectDesc: "แหวนแกะสลักจากกระดูกอสูร" },
        { id: "x_copper_amulet", name: "เครื่องรางทองแดง", slot: "accessory", rarity: "common", icon: "🧿", def: 5, hp: 70, price: 95, effect: null, effectDesc: "เครื่องรางคุ้มกันภัยเบื้องต้น" },
        { id: "x_wolf_fang", name: "เขี้ยวหมาป่าต้องสาป", slot: "accessory", rarity: "uncommon", icon: "🦷", atk: 14, crit: 5, price: 290, effect: null, effectDesc: "เพิ่มความดุดันในการโจมตี" },
        { id: "x_emerald_charm", name: "จี้มรกตต้องมนต์", slot: "accessory", rarity: "uncommon", icon: "💚", hp: 200, def: 12, price: 350, effect: "gold_10", effectDesc: "ได้รับ Gold จากมอนสเตอร์ +10%" },
        { id: "x_ruby_signet", name: "แหวนตราประทับทับทิม", slot: "accessory", rarity: "rare", icon: "❤️", atk: 38, crit: 8, critDmg: 18, price: 1200, effect: null, effectDesc: "ปลุกพลังความรุนแรงของคริติคอล" },
        { id: "x_sapphire_orb", name: "ลูกแก้วไพลินเยือกแข็ง", slot: "accessory", rarity: "rare", icon: "🔮", hp: 480, def: 32, price: 1350, effect: "exp_15", effectDesc: "ได้รับ EXP จากการต่อสู้ +15%" },
        { id: "x_blood_chalice", name: "จอกโลหิตศักดิ์สิทธิ์", slot: "accessory", rarity: "epic", icon: "🍷", atk: 75, hp: 900, price: 4600, effect: "lifesteal_8", effectDesc: "ดูดเลือด +8% จากทุกการโจมตี" },
        { id: "x_chrono_pocket", name: "นาฬิกาพกย้อนเวลา", slot: "accessory", rarity: "epic", icon: "⏱️", atk: 65, crit: 12, price: 5100, effect: "spd_15", effectDesc: "ความเร็วโจมตี +15%" },
        { id: "x_cursed_mask", name: "หน้ากากคำสาปโบราณ", slot: "accessory", rarity: "epic", icon: "🎭", atk: 110, critDmg: 35, price: 5900, effect: "awakening_25", effectDesc: "เกจพลังตื่นรู้เพิ่มขึ้นเร็วขึ้น +25%" },
        { id: "x_dragon_heart", name: "หัวใจมังกรอมตะ", slot: "accessory", rarity: "legendary", icon: "🫀", hp: 3200, def: 160, atk: 150, price: 18000, effect: "regen_3", effectDesc: "ฟื้นฟู HP 3% ต่อวินาที" },
        { id: "x_crown_of_greed", name: "มงกุฎแห่งความโลภ", slot: "accessory", rarity: "legendary", icon: "👑", atk: 180, crit: 15, price: 20000, effect: "gold_40", effectDesc: "ได้รับ Gold +40% และ EXP +25%" },
        { id: "x_ring_of_eclipse", name: "แหวนสุริยคราส", slot: "accessory", rarity: "legendary", icon: "💍", atk: 240, crit: 20, critDmg: 50, price: 24000, effect: "boss_dmg_25", effectDesc: "สร้างความเสียหายต่อบอส +25%" },
        { id: "x_void_eye", name: "ดวงตาแห่งความว่างเปล่า", slot: "accessory", rarity: "mythic", icon: "👁️", atk: 480, crit: 25, critDmg: 85, price: 72000, effect: "mythic_eye", effectDesc: "คริดาเมจ +85%, ความเร็ว +20%, EXP & Gold +50%" },
        { id: "x_genesis_core", name: "แกนกลางแห่งปฐมกาล", slot: "accessory", rarity: "mythic", icon: "💠", hp: 9000, def: 350, atk: 520, price: 88000, effect: "mythic_core", effectDesc: "ฟื้นฟู HP 5%/วิ, เกจตื่นรู้ +40%, ดูดเลือด +10%" }
    ],

    // ------------------------------------------------------------------------
    // 5. RACES (6 เผ่าพันธุ์ x V1 ถึง V4 พร้อมเงื่อนไข Trial / Training)
    // ------------------------------------------------------------------------
    races: [
        {
            id: "human",
            name: "Human (มนุษย์)",
            icon: "🧑",
            color: "#60a5fa",
            auraColor: "rgba(96, 165, 250, 0.75)",
            desc: "เผ่าพันธุ์ผู้มีความสมดุลและศักยภาพในการเรียนรู้ไร้ขีดจำกัด",
            tiers: [
                { tier: 1, name: "V1: นักผจญภัย", bonusDesc: "EXP +10%, ATK +5%", buffs: { expMult: 0.10, atkPct: 0.05 }, trial: null },
                { tier: 2, name: "V2: ผู้กล้า", bonusDesc: "EXP +20%, ATK +12%, HP +10%", buffs: { expMult: 0.20, atkPct: 0.12, hpPct: 0.10 }, trial: { desc: "สังหารมอนสเตอร์ 25 ตัว และมี Level 8+", reqKills: 25, reqLevel: 8, costGold: 1000 } },
                { tier: 3, name: "V3: จอมทัพ", bonusDesc: "EXP +35%, ATK +22%, CRIT +8%", buffs: { expMult: 0.35, atkPct: 0.22, hpPct: 0.18, crit: 8 }, trial: { desc: "สังหารมอนสเตอร์ 100 ตัว และพิชิตบอสโซน 2", reqKills: 100, reqBoss: "b_ignis_drake", costGold: 5000 } },
                { tier: 4, name: "V4: จักรพรรดิมนุษยชาติ", bonusDesc: "EXP +60%, ATK +45%, CRIT +15%, ออร่าราชสีห์", buffs: { expMult: 0.60, atkPct: 0.45, hpPct: 0.35, crit: 15, critDmg: 40 }, trial: { desc: "Level 40+, สังหาร 300 ตัว และพิชิตบอสโซน 3", reqKills: 300, reqLevel: 40, reqBoss: "b_frost_monarch", costGems: 40 } }
            ]
        },
        {
            id: "angel",
            name: "Angel (เทวทูต)",
            icon: "👼",
            color: "#fde047",
            auraColor: "rgba(253, 224, 71, 0.8)",
            desc: "เผ่าพันธุ์ศักดิ์สิทธิ์แห่งสรวงสวรรค์ ฟื้นฟูพลังชีวิตและพิพากษาความมืด",
            tiers: [
                { tier: 1, name: "V1: เทพฝึกหัด", bonusDesc: "HP +10%, ฟื้นฟู HP 1%/วิ", buffs: { hpPct: 0.10, regen: 0.01 }, trial: null },
                { tier: 2, name: "V2: เทวทูตปีกขาว", bonusDesc: "HP +20%, DEF +15%, ฟื้นฟู 2%/วิ", buffs: { hpPct: 0.20, defPct: 0.15, regen: 0.02 }, trial: { desc: "สังหารมอนสเตอร์ 25 ตัว และมี Level 8+", reqKills: 25, reqLevel: 8, costGold: 1000 } },
                { tier: 3, name: "V3: อัครเทวทูต", bonusDesc: "HP +35%, ATK +20%, ฟื้นฟู 3%/วิ", buffs: { hpPct: 0.35, defPct: 0.25, atkPct: 0.20, regen: 0.03 }, trial: { desc: "สังหารมอนสเตอร์ 100 ตัว และพิชิตบอสโซน 2", reqKills: 100, reqBoss: "b_ignis_drake", costGold: 5000 } },
                { tier: 4, name: "V4: เซราฟิมแสงศักดิ์สิทธิ์", bonusDesc: "HP +60%, ATK +40%, ฟื้นฟู 5%/วิ, ออร่าแสงสวรรค์", buffs: { hpPct: 0.60, defPct: 0.45, atkPct: 0.40, regen: 0.05 }, trial: { desc: "Level 40+, สังหาร 300 ตัว และพิชิตบอสโซน 3", reqKills: 300, reqLevel: 40, reqBoss: "b_frost_monarch", costGems: 40 } }
            ]
        },
        {
            id: "demon",
            name: "Demon (ปีศาจ)",
            icon: "😈",
            color: "#f43f5e",
            auraColor: "rgba(244, 63, 94, 0.85)",
            desc: "เผ่าพันธุ์แห่งขุมนรก มีพลังทำลายล้างและการดูดกลืนวิญญาณอันน่าสะพรึง",
            tiers: [
                { tier: 1, name: "V1: อสูรชั้นต่ำ", bonusDesc: "ATK +10%, ดูดเลือด +2%", buffs: { atkPct: 0.10, lifesteal: 0.02 }, trial: null },
                { tier: 2, name: "V2: ขุนพลปีศาจ", bonusDesc: "ATK +20%, ดูดเลือด +4%, คริดาเมจ +15%", buffs: { atkPct: 0.20, lifesteal: 0.04, critDmg: 15 }, trial: { desc: "สังหารมอนสเตอร์ 25 ตัว และมี Level 8+", reqKills: 25, reqLevel: 8, costGold: 1000 } },
                { tier: 3, name: "V3: ดยุคแห่งขุมนรก", bonusDesc: "ATK +35%, ดูดเลือด +7%, คริดาเมจ +30%", buffs: { atkPct: 0.35, lifesteal: 0.07, critDmg: 30 }, trial: { desc: "สังหารมอนสเตอร์ 100 ตัว และพิชิตบอสโซน 2", reqKills: 100, reqBoss: "b_ignis_drake", costGold: 5000 } },
                { tier: 4, name: "V4: จักรพรรดิอเวจี", bonusDesc: "ATK +65%, ดูดเลือด +12%, คริดาเมจ +60%, ออร่าโลหิต", buffs: { atkPct: 0.65, lifesteal: 0.12, critDmg: 60, crit: 12 }, trial: { desc: "Level 40+, สังหาร 300 ตัว และพิชิตบอสโซน 3", reqKills: 300, reqLevel: 40, reqBoss: "b_frost_monarch", costGems: 40 } }
            ]
        },
        {
            id: "cyborg",
            name: "Cyborg (ไซบอร์ก)",
            icon: "🤖",
            color: "#22d3ee",
            auraColor: "rgba(34, 211, 238, 0.8)",
            desc: "จักรกลชีวภาพโบราณที่ผสานเทคโนโลยีและพลังเวท เสริมเกราะและพลังงานไร้ขีดจำกัด",
            tiers: [
                { tier: 1, name: "V1: โครงสร้างพื้นฐาน", bonusDesc: "DEF +12%, ลดดาเมจ +4%", buffs: { defPct: 0.12, dmgRed: 0.04 }, trial: null },
                { tier: 2, name: "V2: เกราะนาโน", bonusDesc: "DEF +25%, ATK +12%, ลดดาเมจ +8%", buffs: { defPct: 0.25, atkPct: 0.12, dmgRed: 0.08 }, trial: { desc: "สังหารมอนสเตอร์ 25 ตัว และมี Level 8+", reqKills: 25, reqLevel: 8, costGold: 1000 } },
                { tier: 3, name: "V3: แกนพลังงานควอนตัม", bonusDesc: "DEF +40%, ATK +25%, ลดดาเมจ +14%, เกจตื่นรู้ +20%", buffs: { defPct: 0.40, atkPct: 0.25, dmgRed: 0.14, awakeGain: 0.20 }, trial: { desc: "สังหารมอนสเตอร์ 100 ตัว และพิชิตบอสโซน 2", reqKills: 100, reqBoss: "b_ignis_drake", costGold: 5000 } },
                { tier: 4, name: "V4: โอเมก้าไซบอร์ก", bonusDesc: "DEF +70%, ATK +45%, ลดดาเมจ +22%, ออร่าพลาสมา", buffs: { defPct: 0.70, atkPct: 0.45, dmgRed: 0.22, awakeGain: 0.40 }, trial: { desc: "Level 40+, สังหาร 300 ตัว และพิชิตบอสโซน 3", reqKills: 300, reqLevel: 40, reqBoss: "b_frost_monarch", costGems: 40 } }
            ]
        },
        {
            id: "mink",
            name: "Mink (เผ่ามิงค์)",
            icon: "⚡",
            color: "#a855f7",
            auraColor: "rgba(168, 85, 247, 0.85)",
            desc: "เผ่าพันธุ์นักรบสัตว์ป่าสายฟ้า ว่องไวเหนือแสงและโจมตีคริติคอลต่อเนื่อง",
            tiers: [
                { tier: 1, name: "V1: นักรบสายฟ้า", bonusDesc: "ความเร็ว +10%, CRIT +5%", buffs: { spd: 0.10, crit: 5 }, trial: null },
                { tier: 2, name: "V2: อัศนีบาต", bonusDesc: "ความเร็ว +20%, CRIT +10%, ATK +10%", buffs: { spd: 0.20, crit: 10, atkPct: 0.10 }, trial: { desc: "สังหารมอนสเตอร์ 25 ตัว และมี Level 8+", reqKills: 25, reqLevel: 8, costGold: 1000 } },
                { tier: 3, name: "V3: วายุคลั่ง", bonusDesc: "ความเร็ว +32%, CRIT +18%, ATK +22%", buffs: { spd: 0.32, crit: 18, atkPct: 0.22, critDmg: 25 }, trial: { desc: "สังหารมอนสเตอร์ 100 ตัว และพิชิตบอสโซน 2", reqKills: 100, reqBoss: "b_ignis_drake", costGold: 5000 } },
                { tier: 4, name: "V4: ซูลองจันทราสีเลือด", bonusDesc: "ความเร็ว +50%, CRIT +28%, ATK +45%, ออร่าสายฟ้า", buffs: { spd: 0.50, crit: 28, atkPct: 0.45, critDmg: 55 }, trial: { desc: "Level 40+, สังหาร 300 ตัว และพิชิตบอสโซน 3", reqKills: 300, reqLevel: 40, reqBoss: "b_frost_monarch", costGems: 40 } }
            ]
        },
        {
            id: "shark",
            name: "Shark (เผ่าฉลาม)",
            icon: "🦈",
            color: "#0ea5e9",
            auraColor: "rgba(14, 165, 233, 0.85)",
            desc: "จ้าวแห่งห้วงสมุทรลึก แข็งแกร่งดุดัน ทนทานต่อบาดแผลและฉีกกระชากศัตรู",
            tiers: [
                { tier: 1, name: "V1: นักล่าทะเลลึก", bonusDesc: "HP +12%, ATK +8%", buffs: { hpPct: 0.12, atkPct: 0.08 }, trial: null },
                { tier: 2, name: "V2: เกราะเกล็ดฉลาม", bonusDesc: "HP +24%, DEF +18%, ATK +14%", buffs: { hpPct: 0.24, defPct: 0.18, atkPct: 0.14 }, trial: { desc: "สังหารมอนสเตอร์ 25 ตัว และมี Level 8+", reqKills: 25, reqLevel: 8, costGold: 1000 } },
                { tier: 3, name: "V3: มหาฉลามคลั่ง", bonusDesc: "HP +40%, DEF +30%, ATK +28%, ดูดเลือด +5%", buffs: { hpPct: 0.40, defPct: 0.30, atkPct: 0.28, lifesteal: 0.05 }, trial: { desc: "สังหารมอนสเตอร์ 100 ตัว และพิชิตบอสโซน 2", reqKills: 100, reqBoss: "b_ignis_drake", costGold: 5000 } },
                { tier: 4, name: "V4: เลเวียธานจ้าวสมุทร", bonusDesc: "HP +75%, DEF +50%, ATK +45%, ดูดเลือด +8%, ออร่าน้ำวน", buffs: { hpPct: 0.75, defPct: 0.50, atkPct: 0.45, lifesteal: 0.08, dmgRed: 0.12 }, trial: { desc: "Level 40+, สังหาร 300 ตัว และพิชิตบอสโซน 3", reqKills: 300, reqLevel: 40, reqBoss: "b_frost_monarch", costGems: 40 } }
            ]
        }
    ],

    // ------------------------------------------------------------------------
    // 6. CLASSES & SKILL TREES (4 สายอาชีพ x สายละ 5 สกิล = 20 สกิล)
    // ------------------------------------------------------------------------
    classes: [
        {
            id: "dark_knight",
            name: "อัศวินทมิฬ (Dark Knight)",
            icon: "⚔️",
            color: "#ef4444",
            desc: "นักรบผู้สละวิญญาณเพื่อพลังแห่งความมืด สมดุลทั้งการโจมตีและเกราะป้องกัน",
            skills: [
                { id: "dk_1", name: "ดาบผ่าความมืด", icon: "🗡️", type: "active", cooldown: 4, maxLv: 5, reqLv: 1, desc: "ฟันศัตรูอย่างรุนแรง 180% (+25%/Lv) ของพลังโจมตี", mult: 1.8, multPerLv: 0.25 },
                { id: "dk_2", name: "เกราะโลหิตทมิฬ", icon: "🛡️", type: "passive", maxLv: 5, reqLv: 3, desc: "เพิ่ม HP สูงสุด +10% และ DEF +8% ต่อเลเวล", stat: "hp_def", valPerLv: 0.10 },
                { id: "dk_3", name: "คลื่นดาบอเวจี", icon: "🌊", type: "active", cooldown: 7, maxLv: 5, reqLv: 6, desc: "ปลดปล่อยคลื่นดาบ 260% (+35%/Lv) และดูดเลือด 15%", mult: 2.6, multPerLv: 0.35, lifesteal: 0.15 },
                { id: "dk_4", name: "จิตวิญญาณนักรบ", icon: "🔥", type: "passive", maxLv: 5, reqLv: 10, desc: "เพิ่ม ATK +8% ต่อเลเวล", stat: "atkPct", valPerLv: 0.08 },
                { id: "dk_5", name: "พิพากษาสุริยคราส", icon: "🌑", type: "active", cooldown: 12, maxLv: 5, reqLv: 15, desc: "ท่าไม้ตาย: โจมตี 450% (+60%/Lv) การันตีติดคริติคอล", mult: 4.5, multPerLv: 0.60, guaranteeCrit: true }
            ]
        },
        {
            id: "shadow_assassin",
            name: "นักฆ่าเงา (Shadow Assassin)",
            icon: "🥷",
            color: "#a855f7",
            desc: "เพชฌฆาตในเงามืด เชี่ยวชาญการโจมตีคริติคอลและความเร็วเหนือมนุษย์",
            skills: [
                { id: "sa_1", name: "สังหารพริบตา", icon: "⚡", type: "active", cooldown: 3, maxLv: 5, reqLv: 1, desc: "แทงจุดตาย 165% (+22%/Lv) มีโอกาสคริติคอล +30%", mult: 1.65, multPerLv: 0.22, bonusCrit: 30 },
                { id: "sa_2", name: "ย่างก้าวเงา", icon: "💨", type: "passive", maxLv: 5, reqLv: 3, desc: "เพิ่มความเร็วโจมตี +7% และ CRIT +4% ต่อเลเวล", stat: "spd_crit", valPerLv: 0.07 },
                { id: "sa_3", name: "พายุมีดอาบยาพิษ", icon: "🌀", type: "active", cooldown: 6, maxLv: 5, reqLv: 6, desc: "ขว้างมีดต่อเนื่อง 240% (+35%/Lv) และเพิ่มเกจตื่นรู้ +12%", mult: 2.4, multPerLv: 0.35, awakeBonus: 12 },
                { id: "sa_4", name: "คมมีดปลิดชีพ", icon: "💀", type: "passive", maxLv: 5, reqLv: 10, desc: "เพิ่มความเสียหายคริติคอล +18% ต่อเลเวล", stat: "critDmg", valPerLv: 18 },
                { id: "sa_5", name: "ระบำเงามรณะ", icon: "🩸", type: "active", cooldown: 11, maxLv: 5, reqLv: 15, desc: "ท่าไม้ตาย: ฟันรัว 5 จังหวะ รวม 480% (+65%/Lv) การันตีคริติคอล", mult: 4.8, multPerLv: 0.65, guaranteeCrit: true }
            ]
        },
        {
            id: "blood_mage",
            name: "จอมเวทโลหิต (Blood Mage)",
            icon: "🔮",
            color: "#ec4899",
            desc: "ผู้ควบคุมเวทมนตร์ต้องห้าม แลกเปลี่ยนพลังชีวิตเป็นมหาเวททำลายล้าง",
            skills: [
                { id: "bm_1", name: "ศรโลหิต", icon: "🩸", type: "active", cooldown: 3.5, maxLv: 5, reqLv: 1, desc: "ยิงเวทโลหิต 175% (+25%/Lv) และฟื้นฟู HP 8%", mult: 1.75, multPerLv: 0.25, lifesteal: 0.08 },
                { id: "bm_2", name: "พันธสัญญาอสูร", icon: "📜", type: "passive", maxLv: 5, reqLv: 3, desc: "เพิ่ม ATK +9% และดูดเลือด +1.5% ต่อเลเวล", stat: "atk_lifesteal", valPerLv: 0.09 },
                { id: "bm_3", name: "ระเบิดวิญญาณ", icon: "💥", type: "active", cooldown: 7, maxLv: 5, reqLv: 6, desc: "ระเบิดพลังเวท 290% (+40%/Lv) ไม่สนเกราะศัตรู", mult: 2.9, multPerLv: 0.40, ignoreDef: true },
                { id: "bm_4", name: "กระแสเวทนิรันดร์", icon: "✨", type: "passive", maxLv: 5, reqLv: 10, desc: "เพิ่มเกจพลังตื่นรู้ +10% และ EXP +8% ต่อเลเวล", stat: "awake_exp", valPerLv: 0.10 },
                { id: "bm_5", name: "มหาเวทสุริยคราส", icon: "☄️", type: "active", cooldown: 13, maxLv: 5, reqLv: 15, desc: "ท่าไม้ตาย: เรียกอุกกาบาตเลือด 520% (+70%/Lv) และดูดเลือด 20%", mult: 5.2, multPerLv: 0.70, lifesteal: 0.20 }
            ]
        },
        {
            id: "berserker",
            name: "นักรบคลั่ง (Berserker)",
            icon: "🪓",
            color: "#f97316",
            desc: "จ้าวแห่งสมรภูมิ ยิ่งบาดเจ็บยิ่งบ้าคลั่ง ฟาดฟันศัตรูด้วยพละกำลังมหาศาล",
            skills: [
                { id: "bk_1", name: "ขวานผ่าปฐพี", icon: "🪓", type: "active", cooldown: 4, maxLv: 5, reqLv: 1, desc: "ทุบศัตรูเต็มแรง 195% (+28%/Lv)", mult: 1.95, multPerLv: 0.28 },
                { id: "bk_2", name: "กายาเหล็กกล้า", icon: "💪", type: "passive", maxLv: 5, reqLv: 3, desc: "เพิ่ม HP สูงสุด +14% ต่อเลเวล", stat: "hpPct", valPerLv: 0.14 },
                { id: "bk_3", name: "เสียงคำรามสงคราม", icon: "🗣️", type: "active", cooldown: 8, maxLv: 5, reqLv: 6, desc: "โจมตี 250% (+35%/Lv) และฟื้นฟู HP 12% ของ HP สูงสุด", mult: 2.5, multPerLv: 0.35, selfHealPct: 0.12 },
                { id: "bk_4", name: "โทสะไร้ขีดจำกัด", icon: "💢", type: "passive", maxLv: 5, reqLv: 10, desc: "เพิ่ม ATK +10% และ CRIT +3% ต่อเลเวล", stat: "atk_crit", valPerLv: 0.10 },
                { id: "bk_5", name: "ทลายสวรรค์", icon: "🌋", type: "active", cooldown: 12, maxLv: 5, reqLv: 15, desc: "ท่าไม้ตาย: ฟาดฟันสุดกำลัง 500% (+70%/Lv) การันตีคริติคอล", mult: 5.0, multPerLv: 0.70, guaranteeCrit: true }
            ]
        }
    ],

    // ------------------------------------------------------------------------
    // 7. DAILY QUESTS (ภารกิจรายวัน)
    // ------------------------------------------------------------------------
    dailyQuests: [
        { id: "dq_kills_20", name: "นักล่าแห่งความมืด", desc: "สังหารมอนสเตอร์ 20 ตัว", target: 20, type: "kills", rewardGold: 800, rewardGems: 10, rewardStones: 3 },
        { id: "dq_clicks_50", name: "คมดาบไม่หยุดยั้ง", desc: "คลิกโจมตีด้วยตนเอง 50 ครั้ง", target: 50, type: "clicks", rewardGold: 600, rewardGems: 8, rewardStones: 2 },
        { id: "dq_boss_1", name: "ผู้ท้าทายบอส", desc: "เอาชนะบอสประจำด่าน 1 ครั้ง", target: 1, type: "bossKills", rewardGold: 1500, rewardGems: 20, rewardStones: 5 },
        { id: "dq_enhance_2", name: "ช่างตีเหล็กฝึกหัด", desc: "ทำการตีบวกอุปกรณ์ 2 ครั้ง", target: 2, type: "enhances", rewardGold: 1000, rewardGems: 12, rewardStones: 4 },
        { id: "dq_awake_1", name: "ปลดปล่อยพลังตื่นรู้", desc: "เปิดใช้งาน Awakening 1 ครั้ง", target: 1, type: "awakenings", rewardGold: 1200, rewardGems: 15, rewardStones: 3 }
    ],

    // ------------------------------------------------------------------------
    // 8. ACHIEVEMENTS (ความสำเร็จ 20 รายการ)
    // ------------------------------------------------------------------------
    achievements: [
        { id: "ach_kill_10", name: "ก้าวแรกสู่นรก", desc: "สังหารมอนสเตอร์ครบ 10 ตัว", type: "totalKills", target: 10, rewardGold: 300, rewardGems: 10 },
        { id: "ach_kill_100", name: "นักรบผู้ช่ำชอง", desc: "สังหารมอนสเตอร์ครบ 100 ตัว", type: "totalKills", target: 100, rewardGold: 2000, rewardGems: 25 },
        { id: "ach_kill_500", name: "ยมทูตเดินดิน", desc: "สังหารมอนสเตอร์ครบ 500 ตัว", type: "totalKills", target: 500, rewardGold: 10000, rewardGems: 60 },
        { id: "ach_kill_2000", name: "ภัยพิบัติแห่งอสูร", desc: "สังหารมอนสเตอร์ครบ 2,000 ตัว", type: "totalKills", target: 2000, rewardGold: 40000, rewardGems: 150 },
        { id: "ach_boss_1", name: "ผู้ปราบบอส", desc: "สังหารบอสครบ 1 ตัว", type: "totalBossKills", target: 1, rewardGold: 1000, rewardGems: 20 },
        { id: "ach_boss_10", name: "นักล่าอสูรยักษ์", desc: "สังหารบอสครบ 10 ตัว", type: "totalBossKills", target: 10, rewardGold: 8000, rewardGems: 50 },
        { id: "ach_boss_50", name: "ราชันย์ผู้พิชิต", desc: "สังหารบอสครบ 50 ตัว", type: "totalBossKills", target: 50, rewardGold: 35000, rewardGems: 120 },
        { id: "ach_lv_10", name: "ผู้ตื่นรู้ขั้นต้น", desc: "พัฒนาตัวละครถึง Level 10", type: "level", target: 10, rewardGold: 1500, rewardGems: 20 },
        { id: "ach_lv_30", name: "จอมยุทธ์แห่งความมืด", desc: "พัฒนาตัวละครถึง Level 30", type: "level", target: 30, rewardGold: 8000, rewardGems: 50 },
        { id: "ach_lv_60", name: "ตำนานเดินดิน", desc: "พัฒนาตัวละครถึง Level 60", type: "level", target: 60, rewardGold: 30000, rewardGems: 120 },
        { id: "ach_crit_50", name: "จุดตายแม่นยำ", desc: "โจมตีติดคริติคอลครบ 50 ครั้ง", type: "totalCrits", target: 50, rewardGold: 1200, rewardGems: 15 },
        { id: "ach_crit_500", name: "ดาบพิฆาตไร้ปราณี", desc: "โจมตีติดคริติคอลครบ 500 ครั้ง", type: "totalCrits", target: 500, rewardGold: 9000, rewardGems: 45 },
        { id: "ach_enh_5", name: "อาวุธเรืองแสง", desc: "ตีบวกอุปกรณ์สำเร็จถึงระดับ +5", type: "maxEnhance", target: 5, rewardGold: 2500, rewardGems: 30 },
        { id: "ach_enh_10", name: "ศาสตราวุธระดับเทพ", desc: "ตีบวกอุปกรณ์สำเร็จถึงระดับ +10", type: "maxEnhance", target: 10, rewardGold: 15000, rewardGems: 80 },
        { id: "ach_enh_15", name: "จุดสูงสุดแห่งการตีเหล็ก", desc: "ตีบวกอุปกรณ์สำเร็จถึงระดับ +15", type: "maxEnhance", target: 15, rewardGold: 80000, rewardGems: 250 },
        { id: "ach_gacha_10", name: "นักเสี่ยงโชคมือใหม่", desc: "สุ่มกาชาอุปกรณ์ครบ 10 ครั้ง", type: "totalGacha", target: 10, rewardGold: 2000, rewardGems: 25 },
        { id: "ach_gacha_50", name: "ราชาแห่งกาชา", desc: "สุ่มกาชาอุปกรณ์ครบ 50 ครั้ง", type: "totalGacha", target: 50, rewardGold: 12000, rewardGems: 70 },
        { id: "ach_race_v4", name: "สายเลือดตื่นรู้สมบูรณ์", desc: "ปลดล็อกเผ่าพันธุ์ขั้น V4", type: "raceTier", target: 4, rewardGold: 25000, rewardGems: 100 },
        { id: "ach_gold_100k", name: "มหาเศรษฐีแห่งความมืด", desc: "สะสม Gold รวมตลอดกาลครบ 100,000", type: "totalGoldEarned", target: 100000, rewardGold: 10000, rewardGems: 50 },
        { id: "ach_demon_lord", name: "ผู้พิชิตจอมมาร", desc: "เอาชนะบอสใหญ่ จอมมารมัลคอร์", type: "demonLordKilled", target: 1, rewardGold: 100000, rewardGems: 300 }
    ]
};
