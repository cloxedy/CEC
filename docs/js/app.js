/* =========================================================
   CEC — Application Controller (Figma Monochrome Editorial)
   Handles UA / EN switcher, faction filters, 3D Hangar cards,
   JSON syntax highlighting, and Copy buttons.
   ========================================================= */

window.CEC = window.CEC || {};

window.CEC.App = (() => {
    let currentLang = getInitialLanguage();
    let currentFilter = 'all';
    let currentMechTag = 'all';
    let allFlipped = false;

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

    const SCRAMBLE_UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/_+#-';
    const SCRAMBLE_LOWER = 'abcdefghjkmnpqrstuvwxyz0123456789/_-';
    const SCRAMBLE_KEYS = new Set([
        'nav_content', 'nav_mods', 'nav_install',
        'hero_mod_esu_sub', 'hero_mod_afus_sub', 'hero_cta_download',
        'about_eyebrow', 'about_title_prefix', 'about_how_title', 'about_feat_prefix',
        'about_step1_title', 'about_step2_title', 'about_step4_title',
        'hangar_title',
        'eco_eyebrow', 'eco_title',
        'inst_eyebrow', 'inst_title',
        'step_1_title', 'step_2_title', 'step_3_title',
        'inst_compat_title', 'inst_help_label', 'inst_help_btn'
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
        return escapeHtml(text || '')
            .replace(/\b(combatOnly|ExtendedData\/?)\b/g, '<code class="font-mono text-[#bdf579]">$1</code>')
            .replace(/(^|[^A-Za-z0-9_./-])(CEC|СЕС)(?![A-Za-z0-9_.-])/g, '$1CEC');
    }

    const MECH_TAG_ORDER = ['ESU', 'AFUS'];

    function getTagOrderIndex(tag) {
        const norm = String(tag || '').trim().toLowerCase();
        const idx = MECH_TAG_ORDER.findIndex(t => t.toLowerCase() === norm);
        return idx === -1 ? 999 : idx;
    }

    function getTagStyleClass(tag) {
        const norm = String(tag || '').trim().toLowerCase();
        if (norm === 'esu') return 'eco-mod-tag--esu';
        if (norm === 'afus') return 'eco-mod-tag--afus';
        return 'eco-mod-tag--core';
    }

    function setMechFilter(tag) {
        currentMechTag = tag || 'all';
        document.querySelectorAll('[data-mech-filter]').forEach(btn => {
            const isActive = btn.getAttribute('data-mech-filter') === currentMechTag;
            btn.classList.toggle('is-active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        renderMechanics();
    }

    function renderMechanics() {
        const listEl = document.getElementById('eco-mech-list');
        const rawItems = Array.isArray(window.CEC.MECHANICS) ? window.CEC.MECHANICS : [];
        if (!listEl) return;

        const t = window.CEC.I18N[currentLang];
        const openIds = new Set();
        listEl.querySelectorAll('.eco-mech-item.is-open[data-mech-id]').forEach(el => {
            openIds.add(el.getAttribute('data-mech-id'));
        });

        // Sort: most mod tags first, then cleanly grouped by canonical mod order (never scattered)
        const sorted = rawItems.map((item, origIdx) => {
            const tags = (Array.isArray(item.tags) ? item.tags : [])
                .slice()
                .sort((a, b) => getTagOrderIndex(a) - getTagOrderIndex(b));
            return { item, tags, origIdx };
        }).sort((a, b) => {
            if (b.tags.length !== a.tags.length) return b.tags.length - a.tags.length;
            const len = Math.min(a.tags.length, b.tags.length);
            for (let i = 0; i < len; i++) {
                const diff = getTagOrderIndex(a.tags[i]) - getTagOrderIndex(b.tags[i]);
                if (diff !== 0) return diff;
            }
            return a.origIdx - b.origIdx;
        });

        const filtered = currentMechTag === 'all'
            ? sorted
            : sorted.filter(entry =>
                entry.tags.some(tg => tg.toLowerCase() === currentMechTag.toLowerCase())
            );

        if (filtered.length === 0) {
            listEl.innerHTML = `
                <li class="eco-mech-empty font-mono text-xs text-neutral-500 py-5 px-2.5">
                    ${escapeHtml(t.mech_empty_tag)}
                </li>
            `;
            return;
        }

        listEl.innerHTML = filtered.map(({ item, tags }) => {
            const safeId = String(item.id || 'item').replace(/[^a-zA-Z0-9_\-]/g, '') || 'item';
            const isOpen = openIds.has(safeId);
            const title = currentLang === 'ua' ? (item.title_ua || item.title_en || '') : (item.title_en || item.title_ua || '');
            const desc = currentLang === 'ua' ? (item.desc_ua || item.desc_en || '') : (item.desc_en || item.desc_ua || '');

            const tagsHtml = tags.map(tag =>
                `<span class="eco-mod-tag ${getTagStyleClass(tag)}">${escapeHtml(tag)}</span>`
            ).join('');

            return `
                <li class="eco-mech-item ${isOpen ? 'is-open' : ''}" data-mech-id="${escapeHtml(safeId)}">
                    <button type="button" class="eco-mech-trigger" aria-expanded="${isOpen ? 'true' : 'false'}">
                        <span class="eco-mech-dot" aria-hidden="true"></span>
                        <span class="eco-mech-main">
                            <span class="eco-mech-text">${formatInlineTerms(title)}</span>
                            ${tagsHtml ? `<span class="eco-mech-tags">${tagsHtml}</span>` : ''}
                        </span>
                        <span class="eco-mech-chevron" aria-hidden="true">+</span>
                    </button>
                    <div class="eco-mech-panel">
                        <div class="eco-mech-panel-inner">
                            <div class="eco-mech-details-body">
                                ${desc ? `<p class="eco-mech-desc">${formatInlineTerms(desc)}</p>` : ''}
                            </div>
                        </div>
                    </div>
                </li>
            `;
        }).join('');

        if (window.CEC.EcoLines && typeof window.CEC.EcoLines.bindAccordions === 'function') {
            window.CEC.EcoLines.bindAccordions(document.querySelector('.eco-mechanics-box'));
        }
    }

    function updateFilterLabels(animate = false) {
        const t = window.CEC.I18N[currentLang];

        const pairs = [
            [document.getElementById('filter-all'), t.filter_all],
            [document.getElementById('filter-ESU'), t.filter_esu],
            [document.getElementById('filter-AFUS'), t.filter_afus]
        ];

        pairs.forEach(([btn, text]) => {
            if (!btn) return;
            if (animate) scrambleText(btn, text, 240);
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
                <div class="layer-stage unit-stage unit-stage--sprite relative z-10">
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
            <div class="layer-stage unit-stage relative z-10">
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

            const factionTagClass = unit.faction === 'ESU' ? 'eco-mod-tag--esu' : 'eco-mod-tag--afus';
            const factionTagHtml = `<span class="eco-mod-tag ${factionTagClass}">${escapeHtml(unit.faction)}</span>`;

            const statsHtml = quickList.map(s => `
                <div class="stat-chip px-2.5 py-2">
                    <div class="font-mono text-[9.5px] text-[#8a8a8a] uppercase tracking-wider">${escapeHtml(s.label)}</div>
                    <div class="font-mono text-xs font-semibold text-white truncate mt-0.5">${escapeHtml(s.val)}</div>
                </div>
            `).join('');

            const barsHtml = barsList.map(b => {
                const pct = Math.max(0, Math.min(100, Number(b.pct) || 0));
                return `
                <div class="stat-bar-row">
                    <div class="flex justify-between font-mono text-[11px] text-neutral-300 mb-1">
                        <span class="truncate pr-2">${escapeHtml(b.label)}</span>
                        <span class="text-[#8a8a8a] shrink-0">${pct}%</span>
                    </div>
                    <div class="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                        <div class="stat-bar-fill h-full bg-[#bdf579] rounded-full" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
            }).join('');

            const recDlcTextHtml = unit.recommendedDlc
                ? `<span class="font-mono text-[10px] text-[#8a8a8a] truncate">${escapeHtml(t.card_dlc)}: <span class="text-neutral-300">${escapeHtml(unit.recommendedDlc)}</span></span>`
                : `<span></span>`;

            const statusLabel = unit.status === 'ready' ? t.card_status_ready : t.card_status_planned;
            const statusDot = unit.status === 'ready' ? 'bg-[#bdf579]' : 'bg-[#737373]';
            const statusTextClass = unit.status === 'ready' ? 'text-[#bdf579]' : 'text-[#8a8a8a]';

            return `
            <article class="card-scene ${allFlipped ? 'is-flipped' : ''}"
                     data-unit-id="${escapeHtml(unit.id)}"
                     tabindex="0"
                     role="button"
                     aria-pressed="${allFlipped ? 'true' : 'false'}"
                     aria-label="${escapeHtml(uName)}">
                <div class="card-tilt">
                    <div class="card-flipper">

                        <!-- FRONT FACE: Clean showcase (only ESU/AFUS tag, title, centered sprite, subtle role & cue) -->
                        <div class="card-face card-front">
                            <div class="card-grid-overlay"></div>
                            <div class="holo-foil"></div>
                            <div class="card-light-shade" aria-hidden="true"></div>
                            <div class="holo-glare"></div>
                            <div class="holo-border"></div>

                            <!-- Top Header (fixed 66px grid track so 1-line & 2-line titles never shift icon stage) -->
                            <div class="layer-hud card-front-header relative z-10">
                                <div class="flex items-center justify-between gap-2">
                                    ${factionTagHtml}
                                </div>
                                <h3 class="font-euro font-bold text-[16.5px] xl:text-[17.5px] text-white mt-2.5 leading-tight">${escapeHtml(uName)}</h3>
                            </div>

                            <!-- Center Artwork Stage (fixed 192px grid track) -->
                            ${renderUnitStage(unit)}

                            <!-- Minimal Footer (role + subtle flip cue) -->
                            <div class="layer-hud card-front-bottom relative z-10">
                                <div class="flex items-center justify-between gap-3 pt-1">
                                    <span class="text-xs text-[#979797] font-light truncate">${escapeHtml(uRole)}</span>
                                    <span class="card-flip-cue font-mono text-[10.5px] shrink-0">${escapeHtml(t.card_flip_hint)}</span>
                                </div>
                            </div>
                        </div>

                        <!-- BACK FACE: Tactical Specs & Performance Bars (no raw JSON code) -->
                        <div class="card-face card-back p-5 flex flex-col justify-between">
                            <div class="card-light-shade" aria-hidden="true"></div>
                            <div class="holo-glare"></div>
                            <div class="holo-border"></div>

                            <div class="relative z-10 card-back-divider card-back-divider--bottom pb-3">
                                <div class="flex items-center justify-between gap-2">
                                    <div class="flex items-center gap-2 min-w-0">
                                        ${factionTagHtml}
                                        <span class="text-[11.5px] text-[#979797] font-light truncate">${escapeHtml(uRole)}</span>
                                    </div>
                                    <span class="inline-flex items-center gap-1.5 font-mono text-[9.5px] ${statusTextClass} whitespace-nowrap shrink-0">
                                        <span class="w-1.5 h-1.5 rounded-full ${statusDot}"></span>
                                        ${escapeHtml(statusLabel)}
                                    </span>
                                </div>
                                <h3 class="font-euro font-bold text-[16px] xl:text-[17px] text-white truncate mt-2">${escapeHtml(uName)}</h3>
                            </div>

                            <div class="relative z-10 grid grid-cols-2 gap-2 my-3">
                                ${statsHtml}
                            </div>

                            <div class="relative z-10 space-y-2.5 mb-3">
                                ${barsHtml}
                            </div>

                            <div class="relative z-10 card-back-divider card-back-divider--top pt-2.5 flex items-center justify-between gap-2">
                                ${recDlcTextHtml}
                                <span class="font-mono text-[11px] text-neutral-400 hover:text-[#bdf579] transition-colors shrink-0">${escapeHtml(t.card_flip_back)}</span>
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

        window.CEC.Cards3D.attach(grid);
    }

    function syncViewportUnit() {
        const cw = document.documentElement.clientWidth || window.innerWidth;
        const ch = window.innerHeight || 900;
        // Preserves 0.88 compact scale on <=1080p, adapts down cleanly on low-height screens,
        // and scales proportionally upward on native 1440p / 4K displays
        const hiResCap = Math.max(0.88, Math.min(cw / 1440, ch / 900) * (0.88 / 1.2));
        const u = Math.max(0.52, Math.min(cw / 1440, ch / 860, hiResCap));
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

        document.querySelectorAll('[data-mech-filter]').forEach(btn => {
            btn.addEventListener('click', () => setMechFilter(btn.getAttribute('data-mech-filter')));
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

        // Race-safe fallback for Ecosystem mod background photos (.jpg -> .png -> .webp -> clean hide)
        document.querySelectorAll('.eco-card-bg-img').forEach(img => {
            const base = img.getAttribute('data-bg-base');
            const exts = ['jpg', 'png', 'webp'];
            const initialSrc = img.getAttribute('src') || '';
            let idx = initialSrc ? 0 : -1;

            const markLoaded = () => {
                img.classList.add('is-loaded');
                img.style.display = 'block';
            };
            const tryNext = () => {
                idx++;
                if (base && idx < exts.length) {
                    img.src = `${base}.${exts[idx]}`;
                } else {
                    img.style.display = 'none';
                }
            };
            img.addEventListener('load', markLoaded);
            img.addEventListener('error', tryNext);

            if (!initialSrc) {
                tryNext();
            } else if (img.complete) {
                if (img.naturalWidth > 0) markLoaded();
                else tryNext();
            }
        });
    }

    return { init, setLanguage, setFilter, toggleFlipAll };
})();

window.addEventListener('DOMContentLoaded', () => {
    window.CEC.App.init();
});
