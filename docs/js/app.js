/* =========================================================
   CEC — Application Controller (Figma Monochrome Editorial)
   Handles UA / EN switcher, faction filters, 3D Hangar cards,
   JSON syntax highlighting, and Copy buttons.
   ========================================================= */

window.CEC = window.CEC || {};

window.CEC.App = (() => {
    const FALLBACK_MECHANICS = {
        esu: [
            {
                id: "esu-an32p",
                title_ua: "Пожежний літак Ан-32П, здатний гасити великі займання",
                title_en: "An-32P firefighting aircraft capable of extinguishing major fires",
                desc_ua: "Викликається через панель BACKUP за 15 репутації. Виконує до 8 скидів води за виліт, гасить звичайні та масштабні пожежі (Major Fire), після чого самостійно йде за межі карти на перезарядку.",
                desc_en: "Dispatched via BACKUP for 15 reputation. Performs up to 8 water drops per sortie, extinguishing both standard and Major Fires before departing the map for cooldown.",
                photo: ""
            },
            {
                id: "esu-su25",
                title_ua: "Бойовий літак Су-25, здатний знищувати орди зомбі",
                title_en: "Su-25 strike aircraft capable of wiping out zombie hordes",
                desc_ua: "Штурмовик підтримки за 25 репутації. Перехоплює рухомі орди в реальному часі, стає в бойовий віраж із підсвіткою орбіти та наносить серію з 6 багатоімпульсних залпів.",
                desc_en: "Close air support attacker for 25 reputation. Intercepts moving hordes live, enters an illuminated combat orbit, and delivers 6 multi-burst salvos.",
                photo: ""
            },
            {
                id: "esu-ngu",
                title_ua: "Бойовий транспорт Нацгвардії з унікальними бонусами",
                title_en: "National Guard combat vehicles with unique bonuses",
                desc_ua: "Броньована техніка Національної гвардії отримує спеціальні правила залучення та посилений захист екіпажу на небезпечних бойових викликах.",
                desc_en: "Armored National Guard vehicles receive dedicated dispatch rules and enhanced crew protection during high-risk combat incidents.",
                photo: ""
            },
            {
                id: "esu-dogs",
                title_ua: "Службові собаки для наземних підрозділів пожежників",
                title_en: "Service dogs for ground firefighting units",
                desc_ua: "Додаткові кінологічні слоти та спорядження для рятувальних розрахунків ДСНС, що прискорюють пошук постраждалих під завалами.",
                desc_en: "Additional K9 slots and equipment for rescue crews that speed up locating survivors under rubble.",
                photo: ""
            }
        ],
        afus: [
            {
                id: "afus-jets",
                title_ua: "Тактична авіація F-16C та A-10C для точкових авіаударів",
                title_en: "F-16C and A-10C tactical aircraft for precision airstrikes",
                desc_ua: "Винищувач F-16C для швидкого перехоплення та важкий штурмовик A-10C Thunderbolt II із гарматою GAU-8 для максимального ураження великих скупчень цілей.",
                desc_en: "Fast F-16C multirole interceptor and heavy A-10C Thunderbolt II with GAU-8 cannon firepower for clearing large target clusters.",
                photo: ""
            },
            {
                id: "afus-heavy",
                title_ua: "Ударний гелікоптер AH-64D Apache та важкий танк M1A1 Abrams",
                title_en: "AH-64D Apache attack helicopter and M1A1 Abrams heavy tank",
                desc_ua: "Важкі бойові одиниці з лімітами на одночасну кількість на карті та адаптованим балансом спеціально під хвилі The Last Duty.",
                desc_en: "Heavy combat units with active deployment caps and custom balance tuned specifically for The Last Duty waves.",
                photo: ""
            },
            {
                id: "afus-combat-only",
                title_ua: "Правило combatOnly — блок мирних викликів із автозняттям при ескалації",
                title_en: "combatOnly rule — blocks civilian calls with auto-unlock on escalation",
                desc_ua: "Забороняє відправляти танки й ударну авіацію на побутові цивільні виклики (як вручну, так і автопатрулем). Якщо ситуація переростає в перестрілку — блок знімається автоматично.",
                desc_en: "Prevents tanks and attack helicopters from responding to peaceful civilian incidents (both manually and via auto-patrol), automatically unlocking if a firefight breaks out.",
                photo: ""
            },
            {
                id: "afus-armor",
                title_ua: "Бонус шкоди по ордах і посилений захист екіпажу в бронетехніці",
                title_en: "Anti-horde damage bonus and enhanced armored crew protection",
                desc_ua: "Множник шкоди по заражених (2.0×–2.2×) і знижений ризик поранення бійців усередині броньованого корпусу під час затяжного бою.",
                desc_en: "2.0×–2.2× damage multiplier against hordes plus reduced injury risk for crews operating inside armored hulls.",
                photo: ""
            }
        ],
        shared: [
            {
                id: "shared-backup",
                title_ua: "Виклик авіапідтримки через BACKUP із таймером, орбітою та кулдауном",
                title_en: "BACKUP air support dispatch with active timer, orbit path, and cooldown",
                desc_ua: "Кожен літак має власний таймер перебування в повітрі, візуальну орбіту очікування та незалежний кулдаун у меню виклику.",
                desc_en: "Every aircraft tracks its own loiter timer, visual orbit ring, and independent cooldown in the reinforcements menu.",
                photo: ""
            },
            {
                id: "shared-audio",
                title_ua: "Кастомні радіоподії та просторові звуки прильоту й бойової роботи",
                title_en: "Custom radio events and positional arrival & strike sound effects",
                desc_ua: "Неблокуюча підгрузка .ogg/.wav реплік пілотів і звуків ударів/скидів води з прив’язкою до позиції на карті.",
                desc_en: "Non-blocking .ogg/.wav audio loading for pilot callouts and map-positioned strike/water drop sound effects.",
                photo: ""
            },
            {
                id: "shared-guard",
                title_ua: "Безпечна перевірка DLC і версії ядра без вильотів гри",
                title_en: "Safe DLC checks and version guard preventing game crashes",
                desc_ua: "Якщо в гравця немає потрібного DLC або стоїть старіша версія CEC — несумісний контент тихо пропускається з підказкою в меню.",
                desc_en: "If a required DLC is missing or CEC is outdated, incompatible packs skip safely and display an in-menu prompt.",
                photo: ""
            },
            {
                id: "shared-json",
                title_ua: "Гнучке налаштування юнітів і балансу через JSON у ExtendedData/",
                title_en: "Flexible unit & balance configuration via JSON in ExtendedData/",
                desc_ua: "Усі параметри (швидкість, залпи, ціна в репутації, правила виїзду) задаються декларативно у файлах моду без перезбірки DLL.",
                desc_en: "All stats (speed, salvos, reputation cost, dispatch rules) are defined declaratively in mod JSON files without rebuilding the DLL.",
                photo: ""
            }
        ]
    };

    let currentLang = getInitialLanguage();
    let currentFilter = 'all';
    let allFlipped = false;
    let mechanicsData = FALLBACK_MECHANICS;

    function getInitialLanguage() {
        try {
            const saved = localStorage.getItem('cec_lang_v2');
            if (saved === 'ua' || saved === 'en') return saved;
        } catch (_) {}
        return 'ua';
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function sanitizeAssetPath(p) {
        const clean = String(p || '').trim().replace(/^\/+/, '');
        if (!/^assets\/[a-zA-Z0-9_\-./]+$/.test(clean) || clean.includes('..')) {
            return '';
        }
        return clean;
    }

    function highlightJson(raw) {
        const escaped = escapeHtml(raw);
        return escaped.replace(
            /("(\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?)/g,
            (match) => {
                if (match.startsWith('"')) {
                    if (match.endsWith(':')) {
                        return `<span class="json-key">${match.slice(0, -1)}</span>:`;
                    }
                    return `<span class="json-str">${match}</span>`;
                }
                if (match === 'true' || match === 'false') {
                    return `<span class="json-bool">${match}</span>`;
                }
                if (match === 'null') {
                    return `<span class="json-null">${match}</span>`;
                }
                return `<span class="json-num">${match}</span>`;
            }
        );
    }

    async function copyText(text, btn) {
        const t = window.CEC.I18N[currentLang];
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            }
            if (btn) {
                btn.textContent = t.card_copied;
                btn.classList.add('border-[#bdf579]', 'text-[#bdf579]');
                clearTimeout(btn._copyTimer);
                btn._copyTimer = setTimeout(() => {
                    btn.textContent = window.CEC.I18N[currentLang].card_copy;
                    btn.classList.remove('border-[#bdf579]', 'text-[#bdf579]');
                }, 1600);
            }
        } catch (_) {}
    }

    const SCRAMBLE_UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/_+#-';
    const SCRAMBLE_LOWER = 'abcdefghjkmnpqrstuvwxyz0123456789/_-';
    const SCRAMBLE_KEYS = new Set([
        'nav_content', 'nav_mods', 'nav_install',
        'hero_mod_esu_sub', 'hero_mod_afus_sub', 'hero_cta_download',
        'hangar_eyebrow', 'hangar_title',
        'eco_eyebrow', 'eco_title',
        'how_1_title', 'how_2_title', 'how_3_title', 'how_4_title',
        'inst_eyebrow', 'inst_title',
        'step_1_title', 'step_2_title', 'step_3_title',
        'inst_tree_badge', 'inst_compat_title', 'inst_help_label', 'inst_help_btn'
    ]);
    const prefersReducedMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function scrambleText(el, targetText, durationMs = 300) {
        if (!el) return;
        if (el._scrambleRaf) {
            cancelAnimationFrame(el._scrambleRaf);
            el._scrambleRaf = null;
        }
        if (prefersReducedMotion || !targetText) {
            el.textContent = targetText;
            return;
        }

        const chars = Array.from(targetText);
        const len = chars.length;
        const lockAt = chars.map((_, i) =>
            (i / Math.max(1, len)) * 0.68 + Math.random() * 0.28
        );
        const start = performance.now();
        let lastFrame = 0;

        function tick(now) {
            const progress = Math.min(1, (now - start) / durationMs);
            if (progress >= 1) {
                el.textContent = targetText;
                el._scrambleRaf = null;
                return;
            }

            // ~19fps stepped refresh (52ms) for smooth, eye-friendly terminal decode
            if (now - lastFrame >= 52) {
                lastFrame = now;
                let out = '';
                for (let i = 0; i < len; i++) {
                    const ch = chars[i];
                    if (progress >= lockAt[i] || /[\s/—–\-•→()«».,:!?]/.test(ch)) {
                        out += ch;
                    } else {
                        const isUpper = ch === ch.toUpperCase() && ch !== ch.toLowerCase();
                        const pool = isUpper ? SCRAMBLE_UPPER : SCRAMBLE_LOWER;
                        out += pool[(Math.random() * pool.length) | 0];
                    }
                }
                el.textContent = out;
            }

            el._scrambleRaf = requestAnimationFrame(tick);
        }

        el._scrambleRaf = requestAnimationFrame(tick);
    }

    function setLanguage(lang, opts = {}) {
        if (!window.CEC.I18N[lang]) return;
        const shouldAnimate = Boolean(opts.animate) && lang !== currentLang && !prefersReducedMotion;
        currentLang = lang;
        document.documentElement.lang = lang === 'ua' ? 'uk' : 'en';
        document.title = window.CEC.I18N[lang].page_title;

        try {
            localStorage.setItem('cec_lang_v2', lang);
        } catch (_) {}

        const uaBtn = document.getElementById('lang-ua');
        const enBtn = document.getElementById('lang-en');
        if (uaBtn && enBtn) {
            uaBtn.classList.toggle('is-active', lang === 'ua');
            enBtn.classList.toggle('is-active', lang === 'en');
            uaBtn.setAttribute('aria-pressed', lang === 'ua' ? 'true' : 'false');
            enBtn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
        }
        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            const isActive = btn.getAttribute('data-lang-switch') === lang;
            btn.classList.toggle('is-active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        const dict = window.CEC.I18N[lang];
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) {
                if (shouldAnimate && SCRAMBLE_KEYS.has(key)) {
                    scrambleText(el, dict[key], 300);
                } else {
                    if (el._scrambleRaf) {
                        cancelAnimationFrame(el._scrambleRaf);
                        el._scrambleRaf = null;
                    }
                    el.innerHTML = dict[key];
                }
            }
        });

        updateFilterLabels(shouldAnimate);
        updateFlipAllButton(shouldAnimate);
        renderHangar();
        renderMechanics();

        if (shouldAnimate) {
            document.querySelectorAll('#hangar-grid .card-front h3').forEach(h3 => {
                scrambleText(h3, h3.textContent, 300);
            });
        }
    }

    function formatInlineTerms(text) {
        return escapeHtml(text || '').replace(
            /\b(combatOnly|ExtendedData\/?)\b/g,
            '<code class="font-mono text-[#bdf579]">$1</code>'
        );
    }

    function renderMechanics() {
        const esuEl = document.getElementById('eco-mech-esu');
        const afusEl = document.getElementById('eco-mech-afus');
        const sharedEl = document.getElementById('eco-mech-shared');
        if (!mechanicsData || (!esuEl && !afusEl && !sharedEl)) return;

        const t = window.CEC.I18N[currentLang];
        const openIds = new Set();
        document.querySelectorAll('.eco-mech-item.is-open[data-mech-id]').forEach(el => {
            openIds.add(el.getAttribute('data-mech-id'));
        });

        const buildItem = (item, compact) => {
            const safeId = String(item.id || 'item').replace(/[^a-zA-Z0-9_\-]/g, '') || 'item';
            const isOpen = openIds.has(safeId);
            const title = currentLang === 'ua' ? (item.title_ua || item.title_en || '') : (item.title_en || item.title_ua || '');
            const desc = currentLang === 'ua' ? (item.desc_ua || item.desc_en || '') : (item.desc_en || item.desc_ua || '');
            const photoSrc = sanitizeAssetPath(item.photo);
            const photoBase = `assets/mechanics/${safeId}`;
            const tag = compact ? 'div' : 'li';

            return `
                <${tag} class="eco-mech-item ${compact ? 'eco-shared-item' : ''} ${isOpen ? 'is-open' : ''}" data-mech-id="${escapeHtml(safeId)}">
                    <button type="button" class="eco-mech-trigger ${compact ? 'eco-mech-trigger--compact' : ''}" aria-expanded="${isOpen ? 'true' : 'false'}">
                        ${compact ? '' : '<span class="eco-mech-dot" aria-hidden="true"></span>'}
                        <span class="eco-mech-text ${compact ? 'text-xs text-neutral-300 leading-relaxed' : ''}">${formatInlineTerms(title)}</span>
                        <span class="eco-mech-chevron" aria-hidden="true">+</span>
                    </button>
                    <div class="eco-mech-panel">
                        <div class="eco-mech-panel-inner">
                            <div class="eco-mech-details-body ${compact ? 'eco-mech-details-body--sm' : ''}">
                                ${desc ? `<p class="eco-mech-desc">${formatInlineTerms(desc)}</p>` : ''}
                                <div class="eco-mech-photo" data-photo-src="${escapeHtml(photoSrc)}" data-photo-base="${escapeHtml(photoBase)}">
                                    <img class="eco-mech-photo-img" alt="${escapeHtml(title)}">
                                    <div class="eco-mech-photo-empty">
                                        <span class="font-mono ${compact ? 'text-[9.5px]' : 'text-[10px]'} uppercase tracking-widest text-[#bdf579]">${escapeHtml(t.mech_photo_badge)}</span>
                                        <span class="font-mono ${compact ? 'text-[9.5px]' : 'text-[10.5px]'} text-neutral-500">${compact ? `${escapeHtml(safeId)}.jpg` : `docs/assets/mechanics/${escapeHtml(safeId)}.jpg`}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </${tag}>
            `;
        };

        if (esuEl) esuEl.innerHTML = (mechanicsData.esu || []).map(i => buildItem(i, false)).join('');
        if (afusEl) afusEl.innerHTML = (mechanicsData.afus || []).map(i => buildItem(i, false)).join('');
        if (sharedEl) sharedEl.innerHTML = (mechanicsData.shared || []).map(i => buildItem(i, true)).join('');

        if (window.CEC.EcoLines && typeof window.CEC.EcoLines.bindAccordions === 'function') {
            window.CEC.EcoLines.bindAccordions(document.querySelector('.eco-mechanics-box'));
        }
    }

    async function loadCmsData() {
        try {
            const [mechRes, unitsRes] = await Promise.allSettled([
                fetch('data/mechanics.json', { cache: 'no-cache' }),
                fetch('data/units.json', { cache: 'no-cache' })
            ]);

            if (unitsRes.status === 'fulfilled' && unitsRes.value.ok) {
                const parsedUnits = await unitsRes.value.json();
                if (parsedUnits && Array.isArray(parsedUnits.units) && parsedUnits.units.length > 0) {
                    window.CEC.UNITS = parsedUnits.units.map(u => ({
                        ...u,
                        sprite: sanitizeAssetPath(u.sprite) || null,
                        recommendedDlc: u.recommendedDlc || null,
                        specialTag: u.specialTag || null
                    }));
                    updateFilterLabels(false);
                    renderHangar();
                }
            }

            if (mechRes.status === 'fulfilled' && mechRes.value.ok) {
                mechanicsData = await mechRes.value.json();
                renderMechanics();
            }
        } catch (_) {}
    }

    function updateFilterLabels(animate = false) {
        const units = window.CEC.UNITS;
        const t = window.CEC.I18N[currentLang];
        const esuCount = units.filter(u => u.faction === 'ESU').length;
        const afusCount = units.filter(u => u.faction === 'AFUS').length;

        const pairs = [
            [document.getElementById('filter-all'), `${t.filter_all} (${units.length})`],
            [document.getElementById('filter-ESU'), `${t.filter_esu} (${esuCount})`],
            [document.getElementById('filter-AFUS'), `${t.filter_afus} (${afusCount})`]
        ];

        pairs.forEach(([btn, text]) => {
            if (!btn) return;
            if (animate) scrambleText(btn, text, 260);
            else btn.textContent = text;
        });
    }

    function setFilter(faction) {
        currentFilter = faction;
        allFlipped = false;

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('is-active');
            btn.setAttribute('aria-selected', 'false');
        });

        const activeBtn = document.getElementById(`filter-${faction}`);
        if (activeBtn) {
            activeBtn.classList.add('is-active');
            activeBtn.setAttribute('aria-selected', 'true');
        }

        updateFlipAllButton();
        renderHangar();
    }

    function toggleFlipAll() {
        allFlipped = !allFlipped;
        document.querySelectorAll('#hangar-grid .card-scene').forEach(scene => {
            scene.classList.toggle('is-flipped', allFlipped);
            scene.setAttribute('aria-pressed', allFlipped ? 'true' : 'false');
        });
        updateFlipAllButton();
    }

    function updateFlipAllButton(animate = false) {
        const btn = document.getElementById('flip-all-btn');
        if (!btn) return;
        const t = window.CEC.I18N[currentLang];
        const label = btn.querySelector('[data-flip-label]');
        if (label) {
            const text = allFlipped ? t.hangar_reset_all : t.hangar_flip_all;
            if (animate) scrambleText(label, text, 260);
            else label.textContent = text;
        }
    }

    function renderUnitStage(unit) {
        const artKey = Object.prototype.hasOwnProperty.call(window.CEC.ARTWORKS, unit.artworkKey)
            ? unit.artworkKey
            : '';
        const fallbackSvg = artKey ? window.CEC.ARTWORKS[artKey] : '';
        const safeSprite = sanitizeAssetPath(unit.sprite);
        const unitName = (unit.name && unit.name[currentLang]) || '';

        if (safeSprite) {
            return `
                <div class="layer-stage unit-stage unit-stage--sprite relative z-10 my-2.5">
                    <div class="layer-art flex items-center justify-center h-full w-full">
                        <img src="${escapeHtml(safeSprite)}"
                             alt="${escapeHtml(unitName)}"
                             class="unit-sprite-img"
                             data-artwork-fallback="${escapeHtml(artKey)}">
                    </div>
                </div>
            `;
        }

        return `
            <div class="layer-stage unit-stage relative z-10 my-2.5">
                <div class="layer-art unit-svg-wrap">
                    ${fallbackSvg}
                </div>
            </div>
        `;
    }

    function renderHangar() {
        const grid = document.getElementById('hangar-grid');
        if (!grid) return;

        const t = window.CEC.I18N[currentLang];
        const units = window.CEC.UNITS;
        const filtered = currentFilter === 'all'
            ? units
            : units.filter(u => u.faction === currentFilter);

        grid.innerHTML = filtered.map(unit => {
            const uName = (unit.name && unit.name[currentLang]) || '';
            const uRole = (unit.role && unit.role[currentLang]) || '';
            const quickList = (unit.quickStats && unit.quickStats[currentLang]) || [];
            const barsList = (unit.bars && unit.bars[currentLang]) || [];
            const modList = Array.isArray(unit.modules) ? unit.modules : [];

            const statsHtml = quickList.map(s => `
                <div class="stat-chip px-2.5 py-1.5">
                    <div class="font-mono text-[9.5px] text-[#979797] uppercase tracking-wider">${escapeHtml(s.label)}</div>
                    <div class="font-mono text-xs font-semibold text-white truncate">${escapeHtml(s.val)}</div>
                </div>
            `).join('');

            const barsHtml = barsList.map(b => {
                const pct = Math.max(0, Math.min(100, Number(b.pct) || 0));
                return `
                <div class="stat-bar-row">
                    <div class="flex justify-between font-mono text-[11px] text-neutral-200 mb-1">
                        <span>${escapeHtml(b.label)}</span>
                        <span class="text-[#979797]">${pct}%</span>
                    </div>
                    <div class="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div class="stat-bar-fill h-full bg-[#bdf579] rounded-full" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
            }).join('');

            const modulesHtml = modList.map(m => `
                <span class="px-2 py-0.5 rounded bg-white/5 border border-white/15 font-mono text-[10px] text-[#bdf579]">${escapeHtml(m)}</span>
            `).join('');

            const recDlcBadgeHtml = unit.recommendedDlc
                ? `<span class="font-mono text-[10px] px-2 py-0.5 rounded border text-white border-white/30 bg-white/10 shrink-0">${escapeHtml(t.card_dlc)}: ${escapeHtml(unit.recommendedDlc)}</span>`
                : '';

            const statusLabel = unit.status === 'ready' ? t.card_status_ready : t.card_status_planned;
            const statusDot = unit.status === 'ready' ? 'bg-[#bdf579]' : 'bg-[#979797]';
            const statusTextClass = unit.status === 'ready' ? 'text-[#bdf579]' : 'text-[#979797]';

            return `
            <article class="card-scene ${allFlipped ? 'is-flipped' : ''}"
                     data-unit-id="${escapeHtml(unit.id)}"
                     tabindex="0"
                     role="button"
                     aria-pressed="${allFlipped ? 'true' : 'false'}"
                     aria-label="${escapeHtml(uName)}">
                <div class="card-tilt">
                    <div class="card-flipper">

                        <!-- FRONT FACE -->
                        <div class="card-face card-front flex flex-col justify-between p-5">
                            <div class="card-grid-overlay"></div>
                            <div class="holo-foil"></div>
                            <div class="card-light-shade" aria-hidden="true"></div>
                            <div class="holo-glare"></div>
                            <div class="holo-border"></div>

                            <!-- Top Header -->
                            <div class="layer-hud flex items-start justify-between gap-2 relative z-10">
                                <div class="min-w-0">
                                    <span class="inline-block font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-white/25 bg-white/5 text-white">
                                        ${escapeHtml(unit.faction)} // ${escapeHtml(uRole)}
                                    </span>
                                    <h3 class="font-euro font-bold text-lg xl:text-xl text-white mt-2 leading-snug">${escapeHtml(uName)}</h3>
                                </div>
                                <div class="flex flex-col items-end shrink-0 pt-0.5">
                                    <span class="inline-flex items-center gap-1.5 font-mono text-[9.5px] ${statusTextClass} whitespace-nowrap">
                                        <span class="w-1.5 h-1.5 rounded-full ${statusDot}"></span>
                                        ${escapeHtml(statusLabel)}
                                    </span>
                                </div>
                            </div>

                            <!-- Center 3D Stage -->
                            ${renderUnitStage(unit)}

                            <!-- Bottom Stats -->
                            <div class="layer-hud relative z-10 space-y-2.5">
                                ${unit.specialTag ? `
                                    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#bdf579]/15 border border-[#bdf579]/40 font-mono text-[10.5px] text-[#bdf579]">
                                        <span class="w-1.5 h-1.5 rounded-full bg-[#bdf579]"></span>
                                        ${escapeHtml(unit.specialTag)}
                                    </div>
                                ` : ''}
                                <div class="grid grid-cols-2 gap-2">
                                    ${statsHtml}
                                </div>
                                <div class="flex items-center justify-between pt-0.5 font-mono text-[10px] text-[#979797]">
                                    <span>ID: <span class="text-white">${escapeHtml(unit.id)}</span></span>
                                    <span class="text-[#bdf579] font-semibold">${escapeHtml(t.card_flip_hint)}</span>
                                </div>
                            </div>
                        </div>

                        <!-- BACK FACE -->
                        <div class="card-face card-back p-5 flex flex-col justify-between">
                            <div class="card-light-shade" aria-hidden="true"></div>
                            <div class="holo-glare"></div>
                            <div class="holo-border"></div>

                            <div class="relative z-10 flex items-center justify-between border-b border-white/15 pb-3 gap-2">
                                <div class="min-w-0">
                                    <div class="font-mono text-[10px] text-[#979797] uppercase tracking-wider">${escapeHtml(unit.faction)} // TECHNICAL SPEC</div>
                                    <h3 class="font-euro font-bold text-base xl:text-lg text-white truncate mt-0.5">${escapeHtml(uName)}</h3>
                                </div>
                                ${recDlcBadgeHtml}
                            </div>

                            <div class="relative z-10 space-y-2.5 my-3">
                                ${barsHtml}
                            </div>

                            <div class="relative z-10 flex items-center justify-between gap-2 mb-2.5">
                                <span class="font-mono text-[10px] uppercase text-[#979797]">${escapeHtml(t.card_modules)}:</span>
                                <div class="flex flex-wrap gap-1.5">${modulesHtml}</div>
                            </div>

                            <div class="relative z-10 bg-[#191919] border border-white/15 rounded-xl p-3 flex-1 min-h-0 flex flex-col" data-no-flip>
                                <div class="flex items-center justify-between gap-2 mb-1.5 pb-1.5 border-b border-white/10">
                                    <span class="font-mono text-[10px] text-[#979797] truncate">${escapeHtml(unit.configFile)}</span>
                                    <button type="button"
                                            class="font-mono text-[10px] px-2.5 py-0.5 rounded border border-white/25 text-white hover:border-[#bdf579] hover:text-[#bdf579] transition-colors shrink-0 cursor-pointer"
                                            data-copy-unit="${escapeHtml(unit.id)}"
                                            data-no-flip>
                                        ${escapeHtml(t.card_copy)}
                                    </button>
                                </div>
                                <pre class="code-scroll font-mono text-[11px] leading-snug text-neutral-200 overflow-auto flex-1 select-text"><code>${highlightJson(unit.jsonSnippet || '')}</code></pre>
                            </div>

                            <div class="relative z-10 pt-3 text-center">
                                <span class="inline-block font-mono text-xs text-neutral-300 hover:text-[#bdf579] transition-colors">${escapeHtml(t.card_flip_back)}</span>
                            </div>
                        </div>

                    </div>
                </div>
            </article>
            `;
        }).join('');

        grid.querySelectorAll('img[data-artwork-fallback]').forEach(img => {
            img.addEventListener('error', () => {
                const key = img.getAttribute('data-artwork-fallback');
                const stage = img.closest('.unit-stage');
                const wrap = img.parentElement;
                if (wrap && key && Object.prototype.hasOwnProperty.call(window.CEC.ARTWORKS, key)) {
                    wrap.innerHTML = window.CEC.ARTWORKS[key];
                }
                if (stage) stage.classList.remove('unit-stage--sprite');
            }, { once: true });
        });

        grid.querySelectorAll('[data-copy-unit]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const unitId = btn.getAttribute('data-copy-unit');
                const unit = window.CEC.UNITS.find(u => u.id === unitId);
                if (unit) copyText(unit.jsonSnippet, btn);
            });
        });

        window.CEC.Cards3D.attach(grid);
    }

    function syncViewportUnit() {
        const cw = document.documentElement.clientWidth || window.innerWidth;
        const ch = window.innerHeight || 900;
        const u = Math.min(cw / 1440, (ch / 900) * 0.88, 0.88);
        const heroX = Math.max(0, (cw - 1440 * u) / 2);
        document.documentElement.style.setProperty('--u', `${u.toFixed(4)}px`);
        document.documentElement.style.setProperty('--hero-x', `${heroX.toFixed(2)}px`);
        if (window.CEC && typeof window.CEC.renderDiffBar === 'function') {
            window.CEC.renderDiffBar();
        }
    }

    function init() {
        syncViewportUnit();
        window.addEventListener('resize', syncViewportUnit, { passive: true });
        const uaBtn = document.getElementById('lang-ua');
        const enBtn = document.getElementById('lang-en');
        if (uaBtn) uaBtn.addEventListener('click', () => setLanguage('ua', { animate: true }));
        if (enBtn) enBtn.addEventListener('click', () => setLanguage('en', { animate: true }));
        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            btn.addEventListener('click', () => setLanguage(btn.getAttribute('data-lang-switch'), { animate: true }));
        });

        document.querySelectorAll('[data-filter]').forEach(btn => {
            btn.addEventListener('click', () => setFilter(btn.getAttribute('data-filter')));
        });

        const flipAllBtn = document.getElementById('flip-all-btn');
        if (flipAllBtn) flipAllBtn.addEventListener('click', toggleFlipAll);

        document.querySelectorAll('[data-mod-jump]').forEach(link => {
            link.addEventListener('click', (e) => {
                const faction = link.getAttribute('data-mod-jump');
                const targetId = link.getAttribute('href');
                const targetEl = targetId ? document.querySelector(targetId) : null;
                if (faction) setFilter(faction);
                if (targetEl) {
                    e.preventDefault();
                    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    targetEl.classList.remove('is-highlighted');
                    void targetEl.offsetWidth;
                    targetEl.classList.add('is-highlighted');
                    clearTimeout(targetEl._hlTimer);
                    targetEl._hlTimer = setTimeout(() => {
                        targetEl.classList.remove('is-highlighted');
                    }, 1800);
                }
            });
        });

        setLanguage(currentLang, { animate: false });
        loadCmsData();

        // Race-safe fallback for Ecosystem ESU/AFUS background photos (.jpg -> .png -> .webp -> clean hide)
        document.querySelectorAll('.eco-card-bg-img').forEach(img => {
            const base = img.getAttribute('data-bg-base');
            const exts = ['jpg', 'png', 'webp'];
            let idx = 0;
            const tryNext = () => {
                idx++;
                if (base && idx < exts.length) {
                    img.src = `${base}.${exts[idx]}`;
                } else {
                    img.style.display = 'none';
                }
            };
            img.addEventListener('error', tryNext);
            // Catch images that already failed before DOMContentLoaded attached the listener
            if (img.complete && img.naturalWidth === 0) {
                tryNext();
            }
        });
    }

    return { init, setLanguage, setFilter, toggleFlipAll };
})();

window.addEventListener('DOMContentLoaded', () => {
    window.CEC.App.init();
});
