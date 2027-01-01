/* =========================================================
   CEC — Unified Mechanics Catalog (UA / EN)
   Single flat list of mechanics added by CEC; each item carries
   its mod tag(s): "ESU", "AFUS". Items automatically sort by tag
   count (most mods first), then grouped cleanly by mod order.
   ========================================================= */

window.CEC = window.CEC || {};

window.CEC.MECHANICS = [
    // Shared core mechanics (most mods first)
    {
        id: "shared-backup",
        tags: ["ESU", "AFUS"],
        title_ua: "Виклик авіапідтримки через BACKUP із таймером, орбітою та кулдауном",
        title_en: "BACKUP air support dispatch with active timer, orbit path, and cooldown",
        desc_ua: "Кожен літак має власний таймер перебування в повітрі, візуальну орбіту очікування та незалежний кулдаун у меню виклику.",
        desc_en: "Every aircraft tracks its own loiter timer, visual orbit ring, and independent cooldown in the reinforcements menu."
    },
    {
        id: "shared-audio",
        tags: ["ESU", "AFUS"],
        title_ua: "Кастомні радіоподії та просторові звуки прильоту й бойової роботи",
        title_en: "Custom radio events and positional arrival & strike sound effects",
        desc_ua: "Неблокуюче підвантаження .ogg/.wav реплік пілотів і звуків ударів/скидів води з прив’язкою до позиції на карті.",
        desc_en: "Non-blocking .ogg/.wav audio loading for pilot callouts and map-positioned strike/water drop sound effects."
    },
    {
        id: "shared-guard",
        tags: ["ESU", "AFUS"],
        title_ua: "Безпечна перевірка DLC і версії ядра без вильотів гри",
        title_en: "Safe DLC checks and version guard preventing game crashes",
        desc_ua: "Якщо в гравця немає потрібного DLC або стоїть старіша версія CEC — несумісний контент тихо пропускається з підказкою в меню.",
        desc_en: "If a required DLC is missing or CEC is outdated, incompatible packs skip safely and display an in-menu prompt."
    },
    {
        id: "shared-json",
        tags: ["ESU", "AFUS"],
        title_ua: "Гнучке налаштування юнітів і балансу через JSON у ExtendedData/",
        title_en: "Flexible unit & balance configuration via JSON in ExtendedData/",
        desc_ua: "Усі параметри (швидкість, залпи, ціна в репутації, правила виїзду) задаються декларативно у файлах моду без перезбірки DLL.",
        desc_en: "All stats (speed, salvos, reputation cost, dispatch rules) are defined declaratively in mod JSON files without rebuilding the DLL."
    },

    // ESU mechanics
    {
        id: "esu-an32p",
        tags: ["ESU"],
        title_ua: "Пожежний літак Ан-32П, здатний гасити великі займання",
        title_en: "An-32P firefighting aircraft capable of extinguishing major fires",
        desc_ua: "Викликається через панель BACKUP за 15 репутації. Виконує до 8 скидів води за виліт, гасить звичайні та масштабні пожежі (Major Fire), після чого самостійно йде за межі карти на перезарядку.",
        desc_en: "Dispatched via BACKUP for 15 reputation. Performs up to 8 water drops per sortie, extinguishing both standard and Major Fires before departing the map for cooldown."
    },
    {
        id: "esu-su25",
        tags: ["ESU"],
        title_ua: "Бойовий літак Су-25, здатний знищувати орди зомбі",
        title_en: "Su-25 strike aircraft capable of wiping out zombie hordes",
        desc_ua: "Штурмовик підтримки за 25 репутації. Перехоплює рухомі орди в реальному часі, стає в бойовий віраж із підсвіткою орбіти та наносить серію з 6 багатоімпульсних залпів.",
        desc_en: "Close air support attacker for 25 reputation. Intercepts moving hordes live, enters an illuminated combat orbit, and delivers 6 multi-burst salvos."
    },
    {
        id: "esu-ngu",
        tags: ["ESU"],
        title_ua: "Бойовий транспорт Нацгвардії з унікальними бонусами",
        title_en: "National Guard combat vehicles with unique bonuses",
        desc_ua: "Броньована техніка Національної гвардії отримує спеціальні правила залучення та посилений захист екіпажу на небезпечних бойових викликах.",
        desc_en: "Armored National Guard vehicles receive dedicated dispatch rules and enhanced crew protection during high-risk combat incidents."
    },
    {
        id: "esu-dogs",
        tags: ["ESU"],
        title_ua: "Службові собаки для наземних підрозділів пожежників",
        title_en: "Service dogs for ground firefighting units",
        desc_ua: "Додаткові кінологічні слоти та спорядження для рятувальних розрахунків ДСНС, що прискорюють пошук постраждалих під завалами.",
        desc_en: "Additional K9 slots and equipment for rescue crews that speed up locating survivors under rubble."
    },

    // AFUS mechanics
    {
        id: "afus-jets",
        tags: ["AFUS"],
        title_ua: "Функціонуюча бойова авіація, здатна завдавати ударів по зомбі",
        title_en: "Functional combat aviation capable of striking zombie hordes",
        desc_ua: "Винищувач F-16C для швидкого перехоплення та важкий штурмовик A-10C Thunderbolt II із гарматою GAU-8 для максимального ураження великих скупчень цілей.",
        desc_en: "Fast F-16C multirole interceptor and heavy A-10C Thunderbolt II with GAU-8 cannon firepower for clearing large target clusters."
    },
    {
        id: "afus-heavy",
        tags: ["AFUS"],
        title_ua: "Ударний гелікоптер AH-64D Apache та важкий танк M1A1 Abrams",
        title_en: "AH-64D Apache attack helicopter and M1A1 Abrams heavy tank",
        desc_ua: "Важкі бойові одиниці з лімітами на одночасну кількість на карті та адаптованим балансом спеціально під хвилі The Last Duty.",
        desc_en: "Heavy combat units with active deployment caps and custom balance tuned specifically for The Last Duty waves."
    },
    {
        id: "afus-combat-only",
        tags: ["AFUS"],
        title_ua: "Правило combatOnly — блок мирних викликів із автозняттям при ескалації",
        title_en: "combatOnly rule — blocks civilian calls with auto-unlock on escalation",
        desc_ua: "Забороняє відправляти танки й ударну авіацію на побутові цивільні виклики (як вручну, так і автопатрулем). Якщо ситуація переростає в перестрілку — блок знімається автоматично.",
        desc_en: "Prevents tanks and attack helicopters from responding to peaceful civilian incidents (both manually and via auto-patrol), automatically unlocking if a firefight breaks out."
    },
    {
        id: "afus-armor",
        tags: ["AFUS"],
        title_ua: "Бонус шкоди по ордах і посилений захист екіпажу в бронетехніці",
        title_en: "Anti-horde damage bonus and enhanced armored crew protection",
        desc_ua: "Множник шкоди по заражених (2.0×–2.2×) і знижений ризик поранення бійців усередині броньованого корпусу під час затяжного бою.",
        desc_en: "2.0×–2.2× damage multiplier against hordes plus reduced injury risk for crews operating inside armored hulls."
    }
];
