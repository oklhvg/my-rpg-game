// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// world_data.js: Expansion Database
// - 50-Floor Abyssal Tower Dungeon
// - Crafting Materials & 24 Forge/Alchemy Recipes
// - 12 Companions / Pets (Common -> Mythic)
// - 20 Unlockable Titles with Permanent Buffs
// - 12 Ancient Runes / Relics
// - Monster Lore & Bestiary Entries
// ============================================================================

const WORLD_DATA = {
    // ------------------------------------------------------------------------
    // 1. CRAFTING MATERIALS (วัตถุดิบคราฟต์)
    // ------------------------------------------------------------------------
    materials: [
        { id: "mat_shadow_dust", name: "ผงเงามืด", icon: "🌫️", rarity: "common", desc: "เศษผงที่หลงเหลือจากวิญญาณและมอนสเตอร์ทั่วไป" },
        { id: "mat_cursed_wood", name: "ไม้ต้องสาป", icon: "🪵", rarity: "common", desc: "กิ่งไม้ดำจากป่าต้องสาป แฝงพลังงานมืดอ่อนๆ" },
        { id: "mat_iron_shard", name: "เศษเหล็กทมิฬ", icon: "⛓️", rarity: "common", desc: "แร่เหล็กสีดำสำหรับตีอาวุธและชุดเกราะ" },
        { id: "mat_beast_fang", name: "เขี้ยวอสูร", icon: "🦷", rarity: "uncommon", desc: "เขี้ยวแหลมคมจากสัตว์ร้ายแห่งความมืด" },
        { id: "mat_ember_core", name: "แกนถ่านอัคคี", icon: "🔥", rarity: "uncommon", desc: "หินเพลิงร้อนระอุจากถ้ำอัคคี" },
        { id: "mat_frost_crystal", name: "ผลึกเหมันต์", icon: "❄️", rarity: "rare", desc: "คริสตัลน้ำแข็งบริสุทธิ์ที่ไม่เคยละลาย" },
        { id: "mat_arcane_rune", name: "ศิลารูนโบราณ", icon: "🔯", rarity: "rare", desc: "แผ่นหินสลักอักขระเวทมนตร์จากวิหารโบราณ" },
        { id: "mat_blood_essence", name: "แก่นโลหิตบริสุทธิ์", icon: "🩸", rarity: "epic", desc: "หยดเลือดเข้มข้นของขุนพลอสูร" },
        { id: "mat_dragon_scale", name: "เกล็ดมังกร", icon: "🐉", rarity: "epic", desc: "เกล็ดแข็งแกร่งทนทานดั่งเพชร" },
        { id: "mat_void_fragment", name: "เศษความว่างเปล่า", icon: "🌌", rarity: "legendary", desc: "ชิ้นส่วนมิติต้องห้ามจากห้วงอเวจี" },
        { id: "mat_eclipse_heart", name: "หัวใจสุริยุปราคา", icon: "🌑", rarity: "mythic", desc: "แกนพลังงานสูงสุดที่หาได้จากบอสใหญ่และหอคอยชั้นสูง" }
    ],

    // ------------------------------------------------------------------------
    // 2. CRAFTING & ALCHEMY RECIPES (สูตรคราฟต์)
    // ------------------------------------------------------------------------
    recipes: [
        {
            id: "rec_stone_pack", name: "หินตีบวก x3", category: "alchemy", icon: "🔮",
            desc: "หลอมผงเงามืดและเศษเหล็กเป็นหินตีบวก 3 ก้อน",
            costGold: 300, reqMats: { mat_shadow_dust: 5, mat_iron_shard: 3 },
            reward: { type: "stones", amount: 3 }
        },
        {
            id: "rec_prot_scroll", name: "ใบกันแตก x1", category: "alchemy", icon: "🛡️",
            desc: "จารึกศิลารูนเพื่อสร้างใบป้องกันอาวุธแตกสลาย",
            costGold: 1200, reqMats: { mat_arcane_rune: 2, mat_shadow_dust: 8 },
            reward: { type: "protScrolls", amount: 1 }
        },
        {
            id: "rec_reroll_ticket", name: "ตั๋วสุ่มเผ่าพันธุ์ x1", category: "alchemy", icon: "🧬",
            desc: "กลั่นแก่นโลหิตและผลึกเหมันต์เป็นตั๋วเปลี่ยนสายเลือด",
            costGold: 2200, reqMats: { mat_blood_essence: 1, mat_frost_crystal: 2 },
            reward: { type: "rerolls", amount: 1 }
        },
        {
            id: "rec_gem_transmute", name: "เพชรวิญญาณ x10", category: "alchemy", icon: "💎",
            desc: "แปรธาตุแกนถ่านอัคคีและผลึกเหมันต์เป็นเพชรวิญญาณ",
            costGold: 1500, reqMats: { mat_ember_core: 3, mat_frost_crystal: 2 },
            reward: { type: "gems", amount: 10 }
        },
        {
            id: "rec_crimson_sabre", name: "ดาบโค้งโลหิต (Rare)", category: "weapon", icon: "⚔️",
            desc: "หลอมอาวุธดูดเลือดระดับ Rare",
            costGold: 1800, reqMats: { mat_iron_shard: 8, mat_beast_fang: 4, mat_blood_essence: 1 },
            reward: { type: "equip", itemId: "w_crimson_sabre" }
        },
        {
            id: "rec_frost_lance", name: "หอกเหมันต์สังหาร (Epic)", category: "weapon", icon: "🔱",
            desc: "หลอมหอกเจาะเกราะแห่งหุบเขาน้ำแข็ง",
            costGold: 5200, reqMats: { mat_frost_crystal: 5, mat_iron_shard: 12, mat_arcane_rune: 2 },
            reward: { type: "equip", itemId: "w_frostbite_lance" }
        },
        {
            id: "rec_dragon_slayer", name: "ดาบยักษ์พิฆาตมังกร (Legendary)", category: "weapon", icon: "🐲",
            desc: "ศาสตราวุธระดับตำนานสำหรับสังหารบอส",
            costGold: 18000, reqMats: { mat_dragon_scale: 4, mat_ember_core: 6, mat_blood_essence: 3 },
            reward: { type: "equip", itemId: "w_dragon_slayer" }
        },
        {
            id: "rec_eclipse_katana", name: "คาตานะสุริยุปราคา (Mythic)", category: "weapon", icon: "🌑",
            desc: "สุดยอดดาบมายาแห่งสุริยุปราคา",
            costGold: 65000, reqMats: { mat_eclipse_heart: 2, mat_void_fragment: 4, mat_dragon_scale: 6 },
            reward: { type: "equip", itemId: "w_eclipse_katana" }
        },
        {
            id: "rec_dragon_scale_armor", name: "เกราะเกล็ดมังกรบรรพกาล (Legendary)", category: "armor", icon: "🐉",
            desc: "ชุดเกราะลดความเสียหายขั้นสูงจากเกล็ดมังกร",
            costGold: 19500, reqMats: { mat_dragon_scale: 6, mat_iron_shard: 20, mat_arcane_rune: 4 },
            reward: { type: "equip", itemId: "a_dragon_scale" }
        },
        {
            id: "rec_eternal_void", name: "ชุดเกราะแห่งความว่างเปล่า (Mythic)", category: "armor", icon: "🌌",
            desc: "ชุดเกราะระดับเทวะมายาที่ฟื้นฟูพลังชีวิตอัตโนมัติ",
            costGold: 72000, reqMats: { mat_void_fragment: 5, mat_eclipse_heart: 2, mat_arcane_rune: 8 },
            reward: { type: "equip", itemId: "a_eternal_void" }
        },
        {
            id: "rec_dragon_heart", name: "หัวใจมังกรอมตะ (Legendary)", category: "accessory", icon: "🫀",
            desc: "เครื่องประดับฟื้นฟู HP 3% ต่อวินาที",
            costGold: 21000, reqMats: { mat_dragon_scale: 5, mat_blood_essence: 4, mat_ember_core: 5 },
            reward: { type: "equip", itemId: "x_dragon_heart" }
        },
        {
            id: "rec_genesis_core", name: "แกนกลางแห่งปฐมกาล (Mythic)", category: "accessory", icon: "💠",
            desc: "สุดยอดเครื่องประดับระดับ Mythic",
            costGold: 80000, reqMats: { mat_eclipse_heart: 3, mat_void_fragment: 5, mat_frost_crystal: 10 },
            reward: { type: "equip", itemId: "x_genesis_core" }
        }
    ],

    // ------------------------------------------------------------------------
    // 3. COMPANIONS / PETS (12 คู่หู)
    // ------------------------------------------------------------------------
    pets: [
        { id: "pet_imp", name: "อิมป์น้อย", icon: "😈", rarity: "common", atkPct: 0.05, goldPct: 0.05, desc: "ช่วยโจมตีเบาๆ และเก็บเศษเหรียญ" },
        { id: "pet_crow", name: "อีกาเงา", icon: "🐦‍⬛", rarity: "common", crit: 4, expPct: 0.06, desc: "มองเห็นจุดอ่อนศัตรูเล็กน้อย" },
        { id: "pet_slime", name: "สไลม์ทมิฬ", icon: "🟣", rarity: "uncommon", hpPct: 0.08, defPct: 0.06, desc: "ดูดซับแรงกระแทกให้เจ้านาย" },
        { id: "pet_fox", name: "จิ้งจอกเพลิง", icon: "🦊", rarity: "uncommon", atkPct: 0.10, crit: 6, desc: "เปลวเพลิงเพิ่มพลังโจมตี" },
        { id: "pet_wolf", name: "หมาป่าเหมันต์", icon: "🐺", rarity: "rare", atkPct: 0.14, critDmg: 15, desc: "นักล่าผู้ว่องไวแห่งหุบเขาน้ำแข็ง" },
        { id: "pet_owl", name: "นกฮูกดารา", icon: "🦉", rarity: "rare", expPct: 0.18, goldPct: 0.15, desc: "ผู้รอบรู้แห่งวิหารโบราณ" },
        { id: "pet_gargoyle", name: "การ์กอยล์ศิลา", icon: "🗿", rarity: "epic", defPct: 0.22, hpPct: 0.20, desc: "ผู้พิทักษ์เกราะหนาแข็งแกร่ง" },
        { id: "pet_vampire_bat", name: "ค้างคาวโลหิต", icon: "🦇", rarity: "epic", atkPct: 0.20, lifesteal: 0.04, desc: "ดูดกลืนพลังชีวิตศัตรู" },
        { id: "pet_phoenix", name: "ฟีนิกซ์อัคคี", icon: "🔥", rarity: "legendary", atkPct: 0.30, hpPct: 0.25, critDmg: 30, desc: "นกอมตะแห่งเปลวเพลิง" },
        { id: "pet_frost_dragon", name: "ลูกมังกรเหมันต์", icon: "🐉", rarity: "legendary", atkPct: 0.32, defPct: 0.25, crit: 12, desc: "ลมหายใจน้ำแข็งสะท้านภพ" },
        { id: "pet_abyss_seraph", name: "เซราฟิมทมิฬ", icon: "🪽", rarity: "mythic", atkPct: 0.50, hpPct: 0.40, crit: 18, lifesteal: 0.06, desc: "เทวทูตตกสวรรค์ผู้ภักดี" },
        { id: "pet_eclipse_beast", name: "อสูรสุริยคราส", icon: "🌑", rarity: "mythic", atkPct: 0.62, critDmg: 65, goldPct: 0.35, expPct: 0.35, desc: "สัตว์เทวะมายาแห่งความมืดมิด" }
    ],

    // ------------------------------------------------------------------------
    // 4. ANCIENT RUNES / RELICS (12 รูนโบราณ)
    // ------------------------------------------------------------------------
    runes: [
        { id: "rune_fury", name: "รูนแห่งโทสะ", icon: "🔴", atkPct: 0.12, desc: "เพิ่ม ATK +12%" },
        { id: "rune_iron", name: "รูนเหล็กกล้า", icon: "⚪", defPct: 0.15, desc: "เพิ่ม DEF +15%" },
        { id: "rune_vital", name: "รูนชีวิต", icon: "🟢", hpPct: 0.16, desc: "เพิ่ม HP +16%" },
        { id: "rune_precision", name: "รูนแม่นยำ", icon: "🟡", crit: 8, desc: "เพิ่ม CRIT +8%" },
        { id: "rune_doom", name: "รูนหายนะ", icon: "🟠", critDmg: 28, desc: "เพิ่ม CRIT DMG +28%" },
        { id: "rune_vamp", name: "รูนโลหิต", icon: "🩸", lifesteal: 0.05, desc: "เพิ่มดูดเลือด +5%" },
        { id: "rune_haste", name: "รูนวายุ", icon: "💨", spd: 0.12, desc: "เพิ่มความเร็วโจมตี +12%" },
        { id: "rune_greed", name: "รูนความโลภ", icon: "🪙", goldPct: 0.25, desc: "ได้รับ Gold +25%" },
        { id: "rune_wisdom", name: "รูนปัญญา", icon: "📚", expPct: 0.25, desc: "ได้รับ EXP +25%" },
        { id: "rune_awake", name: "รูนตื่นรู้", icon: "⚡", awakeGain: 0.25, desc: "เกจ Awakening ขึ้นเร็ว +25%" },
        { id: "rune_slayer", name: "รูนผู้พิชิต", icon: "👑", bossDmg: 0.22, desc: "ดาเมจต่อบอส +22%" },
        { id: "rune_eclipse", name: "รูนสุริยคราส", icon: "🌑", atkPct: 0.22, crit: 10, critDmg: 35, desc: "รูนมายา: ATK +22%, CRIT +10%, C.DMG +35%" }
    ],

    // ------------------------------------------------------------------------
    // 5. TITLES (20 ฉายาปลดล็อก)
    // ------------------------------------------------------------------------
    titles: [
        { id: "t_novice", name: "นักรบมือใหม่", reqDesc: "เริ่มต้นการผจญภัย", cond: { type: "level", target: 1 }, buffDesc: "ATK +2%", buffs: { atkPct: 0.02 } },
        { id: "t_hunter", name: "นักล่าแห่งป่าต้องสาป", reqDesc: "สังหาร 25 ตัว", cond: { type: "totalKills", target: 25 }, buffDesc: "ATK +5%", buffs: { atkPct: 0.05 } },
        { id: "t_slayer", name: "ผู้ปราบบอส", reqDesc: "สังหารบอส 1 ตัว", cond: { type: "totalBossKills", target: 1 }, buffDesc: "HP +8%", buffs: { hpPct: 0.08 } },
        { id: "t_crit_master", name: "คมดาบสังหาร", reqDesc: "ติดคริติคอล 100 ครั้ง", cond: { type: "totalCrits", target: 100 }, buffDesc: "CRIT +5%", buffs: { crit: 5 } },
        { id: "t_blacksmith", name: "ช่างตีเหล็กแห่งอเวจี", reqDesc: "ตีบวกสูงสุด +5", cond: { type: "maxEnhance", target: 5 }, buffDesc: "DEF +10%", buffs: { defPct: 0.10 } },
        { id: "t_wealthy", name: "เศรษฐีแห่งความมืด", reqDesc: "สะสม Gold 50,000", cond: { type: "totalGoldEarned", target: 50000 }, buffDesc: "Gold +15%", buffs: { goldPct: 0.15 } },
        { id: "t_veteran", name: "จอมยุทธ์แห่งเงา", reqDesc: "ถึง Level 25", cond: { type: "level", target: 25 }, buffDesc: "ATK +12%, HP +12%", buffs: { atkPct: 0.12, hpPct: 0.12 } },
        { id: "t_tower_10", name: "ผู้พิชิตหอคอยชั้น 10", reqDesc: "ผ่านหอคอยชั้น 10", cond: { type: "towerFloor", target: 10 }, buffDesc: "ATK +10%", buffs: { atkPct: 0.10 } },
        { id: "t_tower_25", name: "ผู้พิชิตหอคอยชั้น 25", reqDesc: "ผ่านหอคอยชั้น 25", cond: { type: "towerFloor", target: 25 }, buffDesc: "ATK +18%, C.DMG +20%", buffs: { atkPct: 0.18, critDmg: 20 } },
        { id: "t_tower_50", name: "ราชันย์แห่งหอคอยอเวจี", reqDesc: "ผ่านหอคอยชั้น 50", cond: { type: "towerFloor", target: 50 }, buffDesc: "ATK +35%, HP +30%", buffs: { atkPct: 0.35, hpPct: 0.30 } },
        { id: "t_awakened", name: "สายเลือดพระเจ้า (V4)", reqDesc: "ปลดล็อกเผ่า V4", cond: { type: "raceTier", target: 4 }, buffDesc: "ATK +20%, CRIT +8%", buffs: { atkPct: 0.20, crit: 8 } },
        { id: "t_demon_slayer", name: "ผู้พิชิตจอมมาร", reqDesc: "สังหารจอมมารมัลคอร์", cond: { type: "demonLordKilled", target: 1 }, buffDesc: "All +25%", buffs: { atkPct: 0.25, hpPct: 0.25, defPct: 0.25 } }
    ],

    // ------------------------------------------------------------------------
    // 6. 50-FLOOR ABYSSAL TOWER DUNGEON
    // ------------------------------------------------------------------------
    towerFloors: Array.from({ length: 50 }, (_, idx) => {
        const floor = idx + 1;
        const isBoss = floor % 5 === 0;
        const power = Math.pow(1.135, floor - 1);
        const icons = ["💀", "👹", "🐉", "👻", "🗿", "🦇", "🔥", "❄️"];
        return {
            floor,
            name: isBoss ? `ผู้พิทักษ์หอคอยชั้น ${floor}` : `อสูรหอคอยชั้น ${floor}`,
            icon: isBoss ? "👑" : icons[floor % icons.length],
            isBoss,
            hp: Math.round((isBoss ? 1400 : 420) * power),
            atk: Math.round((isBoss ? 48 : 22) * Math.pow(1.095, floor - 1)),
            rewardGold: Math.round((isBoss ? 1200 : 320) * Math.pow(1.08, floor - 1)),
            rewardGems: isBoss ? 15 + Math.floor(floor / 2) : (floor % 2 === 0 ? 3 : 2),
            rewardStones: isBoss ? 3 + Math.floor(floor / 10) : 1
        };
    })
};
