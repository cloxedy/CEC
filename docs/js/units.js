/* =========================================================
   CEC — Hangar Unit Catalog (UA / EN)
   Synced with ExtendedESU_AirSupport/airSupport.json & CEC v1.0
   ========================================================= */

window.CEC = window.CEC || {};

window.CEC.UNITS = [
    {
        id: "as_fire_plane",
        faction: "ESU",
        status: "ready",
        name: { ua: "Ан-32П Firekiller", en: "An-32P Firekiller" },
        role: { ua: "Пожежна авіація", en: "Firefighting Aircraft" },
        recommendedDlc: null,
        sprite: "assets/units/wip.png",
        artworkKey: "an32p",
        configFile: "ExtendedData/airSupport.json",
        quickStats: {
            ua: [
                { label: "Швидкість", val: "420 км/год" },
                { label: "Скиди води", val: "8× (40)" },
                { label: "Кулдаун", val: "300с" },
                { label: "BACKUP", val: "-15 Реп." }
            ],
            en: [
                { label: "Speed", val: "420 km/h" },
                { label: "Water Drops", val: "8× (40)" },
                { label: "Cooldown", val: "300s" },
                { label: "BACKUP", val: "-15 Rep." }
            ]
        },
        bars: {
            ua: [
                { label: "Крейсерська швидкість (420)", pct: 66 },
                { label: "Гасіння + Major Fire", pct: 94 },
                { label: "Запас води (8 скидів)", pct: 82 }
            ],
            en: [
                { label: "Cruise Speed (420)", pct: 66 },
                { label: "Fire & Major Fire Power", pct: 94 },
                { label: "Water Tank (8 drops)", pct: 82 }
            ]
        },
        modules: ["airSupport", "audioEvents"],
        jsonSnippet: `{
  "id": "as_fire_plane",
  "extends": "preset_fire_plane",
  "role": "firefighting",
  "requiredDlc": null,
  "cost": { "currency": "reputation", "amount": 15 },
  "vehicle": { "maxSpeed": 420, "waterCapacity": 40 },
  "flight": { "cooldownGameSeconds": 300 },
  "effect": { "resourceCostPerAction": 5 }
}`
    },
    {
        id: "as_afu_su25",
        faction: "ESU",
        status: "ready",
        name: { ua: "Су-25 «Грач»", en: "Su-25 Frogfoot" },
        role: { ua: "Штурмовик CAS", en: "CAS Ground Attack" },
        recommendedDlc: "The Last Duty",
        sprite: "assets/units/wip.png",
        artworkKey: "su25",
        configFile: "ExtendedData/airSupport.json",
        quickStats: {
            ua: [
                { label: "Швидкість", val: "580 км/год" },
                { label: "Залпи", val: "6× (5 імп.)" },
                { label: "Кулдаун", val: "450с" },
                { label: "BACKUP", val: "-25 Реп." }
            ],
            en: [
                { label: "Speed", val: "580 km/h" },
                { label: "Salvos", val: "6× (5 bursts)" },
                { label: "Cooldown", val: "450s" },
                { label: "BACKUP", val: "-25 Rep." }
            ]
        },
        bars: {
            ua: [
                { label: "Швидкість (580 км/год)", pct: 86 },
                { label: "Шкода по ордах / цілях", pct: 90 },
                { label: "Боєкомплект (6 залпів)", pct: 76 }
            ],
            en: [
                { label: "Speed (580 km/h)", pct: 86 },
                { label: "Anti-Horde / Target DMG", pct: 90 },
                { label: "Ordnance (6 salvos)", pct: 76 }
            ]
        },
        modules: ["airSupport", "audioEvents"],
        jsonSnippet: `{
  "id": "as_afu_su25",
  "extends": "preset_airstrike_cas",
  "role": "airstrike",
  "cost": { "currency": "reputation", "amount": 25 },
  "vehicle": { "maxSpeed": 580 },
  "flight": { "cooldownGameSeconds": 450 },
  "effect": {
    "maxResource": 6,
    "combat": { "salvoBursts": 5, "hordeDamage": 30 }
  }
}`
    },
    {
        id: "afus_f16c",
        faction: "AFUS",
        status: "planned",
        name: { ua: "F-16C Block 50", en: "F-16C Block 50" },
        role: { ua: "Багатоцільовий винищувач", en: "Multirole Fighter" },
        recommendedDlc: null,
        sprite: "assets/units/wip.png",
        artworkKey: "f16c",
        configFile: "ExtendedData/airSupport.json",
        quickStats: {
            ua: [
                { label: "Швидкість", val: "640 км/год" },
                { label: "Залпи", val: "6 ударів" },
                { label: "Кулдаун", val: "340с" },
                { label: "BACKUP", val: "-30 Реп." }
            ],
            en: [
                { label: "Speed", val: "640 km/h" },
                { label: "Salvos", val: "6 strikes" },
                { label: "Cooldown", val: "340s" },
                { label: "BACKUP", val: "-30 Rep." }
            ]
        },
        bars: {
            ua: [
                { label: "Швидкість (640 км/год)", pct: 98 },
                { label: "Точність авіаудару", pct: 95 },
                { label: "Боєкомплект (6 ударів)", pct: 76 }
            ],
            en: [
                { label: "Speed (640 km/h)", pct: 98 },
                { label: "Precision Strike", pct: 95 },
                { label: "Ordnance (6 strikes)", pct: 76 }
            ]
        },
        modules: ["airSupport", "audioEvents"],
        jsonSnippet: `{
  "id": "afus_f16c",
  "extends": "preset_airstrike_jet",
  "requiredDlc": "ZOMBIE",
  "cost": { "currency": "reputation", "amount": 30 },
  "vehicle": { "maxSpeed": 640 },
  "flight": { "cooldownGameSeconds": 340 }
}`
    },
    {
        id: "afus_a10c",
        faction: "AFUS",
        status: "planned",
        name: { ua: "A-10C Thunderbolt II", en: "A-10C Thunderbolt II" },
        role: { ua: "Важкий штурмовик CAS", en: "Heavy CAS Attacker" },
        recommendedDlc: null,
        sprite: "assets/units/wip.png",
        artworkKey: "a10c",
        configFile: "ExtendedData/airSupport.json",
        quickStats: {
            ua: [
                { label: "Швидкість", val: "460 км/год" },
                { label: "Залпи", val: "8 ударів" },
                { label: "Кулдаун", val: "380с" },
                { label: "BACKUP", val: "-30 Реп." }
            ],
            en: [
                { label: "Speed", val: "460 km/h" },
                { label: "Salvos", val: "8 strikes" },
                { label: "Cooldown", val: "380s" },
                { label: "BACKUP", val: "-30 Rep." }
            ]
        },
        bars: {
            ua: [
                { label: "Швидкість (460 км/год)", pct: 72 },
                { label: "Шкода по ордах (GAU-8)", pct: 100 },
                { label: "Боєкомплект (8 ударів)", pct: 95 }
            ],
            en: [
                { label: "Speed (460 km/h)", pct: 72 },
                { label: "Anti-Horde DMG (GAU-8)", pct: 100 },
                { label: "Ordnance (8 strikes)", pct: 95 }
            ]
        },
        modules: ["airSupport", "audioEvents"],
        jsonSnippet: `{
  "id": "afus_a10c",
  "extends": "preset_airstrike_cas",
  "requiredDlc": "ZOMBIE",
  "cost": { "currency": "reputation", "amount": 30 },
  "vehicle": { "maxSpeed": 460 },
  "effect": { "maxResource": 8 }
}`
    },
    {
        id: "ve_afus_m1a1",
        faction: "AFUS",
        status: "planned",
        name: { ua: "M1A1 Abrams", en: "M1A1 Abrams" },
        role: { ua: "Важка бронетехніка", en: "Main Battle Tank" },
        specialTag: "vehicleRules: combatOnly",
        recommendedDlc: "The Last Duty",
        sprite: "assets/units/m1a1_abrams.png",
        artworkKey: "m1a1",
        configFile: "ExtendedData/vehicleRules.json",
        quickStats: {
            ua: [
                { label: "Режим", val: "combatOnly" },
                { label: "Ескалація", val: "Автозняття" },
                { label: "Броня", val: "Важка" },
                { label: "Проти орд", val: "2.2× DMG" }
            ],
            en: [
                { label: "Rule", val: "combatOnly" },
                { label: "Escalation", val: "Auto-Unlock" },
                { label: "Armor", val: "Heavy" },
                { label: "Anti-Horde", val: "2.2× DMG" }
            ]
        },
        bars: {
            ua: [
                { label: "Захист екіпажу в броні", pct: 98 },
                { label: "Бонус шкоди по ордах", pct: 94 },
                { label: "Блок мирних викликів", pct: 100 }
            ],
            en: [
                { label: "Armored Crew Protection", pct: 98 },
                { label: "Anti-Horde Bonus DMG", pct: 94 },
                { label: "Civilian Call Block", pct: 100 }
            ]
        },
        modules: ["vehicleRules", "audioEvents"],
        jsonSnippet: `{
  "vehicleId": "ve_afus_m1a1",
  "requiredDlc": "ZOMBIE",
  "combatOnly": true,
  "unlockOnEscalation": true,
  "maxActiveCount": 2,
  "hordeDamageMultiplier": 2.2
}`
    },
    {
        id: "ve_afus_ah64",
        faction: "AFUS",
        status: "planned",
        name: { ua: "AH-64D Apache Longbow", en: "AH-64D Apache Longbow" },
        role: { ua: "Ударний гелікоптер", en: "Attack Helicopter" },
        specialTag: "vehicleRules: combatOnly",
        recommendedDlc: "The Last Duty",
        sprite: "assets/units/ah64_apache.png",
        artworkKey: "ah64",
        configFile: "ExtendedData/vehicleRules.json",
        quickStats: {
            ua: [
                { label: "Швидкість", val: "290 км/год" },
                { label: "Режим", val: "combatOnly" },
                { label: "Озброєння", val: "30 мм + AGM-114" },
                { label: "Проти орд", val: "2.0× DMG" }
            ],
            en: [
                { label: "Speed", val: "290 km/h" },
                { label: "Rule", val: "combatOnly" },
                { label: "Armament", val: "30mm + AGM-114" },
                { label: "Anti-Horde", val: "2.0× DMG" }
            ]
        },
        bars: {
            ua: [
                { label: "Швидкість і маневреність (290)", pct: 78 },
                { label: "Вогнева міць по ордах (M230)", pct: 96 },
                { label: "Блок мирних викликів", pct: 100 }
            ],
            en: [
                { label: "Speed & Agility (290 km/h)", pct: 78 },
                { label: "Anti-Horde Firepower (M230)", pct: 96 },
                { label: "Civilian Call Block", pct: 100 }
            ]
        },
        modules: ["vehicleRules", "audioEvents"],
        jsonSnippet: `{
  "vehicleId": "ve_afus_ah64",
  "requiredDlc": "ZOMBIE",
  "combatOnly": true,
  "unlockOnEscalation": true,
  "maxActiveCount": 2,
  "hordeDamageMultiplier": 2.0
}`
    }
];
