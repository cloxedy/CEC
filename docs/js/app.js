/* =========================================================
   CEC — Application Controller (Figma Monochrome Editorial)
   Handles UA / EN switcher, faction filters, 3D Hangar cards,
   JSON syntax highlighting, and Copy buttons.
   ========================================================= */

window.CEC = window.CEC || {};

window.CEC.App = (() => {
    let currentLang = getInitialLanguage();
    let currentFilter = 'all';
    let allFlipped = false;

    function getInitialLanguage() {
        try {
            const saved = localStorage.getItem('cec_lang_v2');
            if (saved === 'ua' || saved === 'en') return saved;
        } catch (_) {}
        return 'ua';
    }

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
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

        if (shouldAnimate) {
            document.querySelectorAll('#hangar-grid .card-front h3').forEach(h3 => {
                scrambleText(h3, h3.textContent, 300);
            });
        }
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
        const fallbackSvg = window.CEC.ARTWORKS[unit.artworkKey] || '';

        if (unit.sprite) {
            return `
                <div class="layer-stage unit-stage unit-stage--sprite relative z-10 my-2.5">
                    <div class="layer-art flex items-center justify-center h-full w-full">
                        <img src="${unit.sprite}"
                             alt="${unit.name[currentLang]}"
                             class="unit-sprite-img"
                             onerror="this.parentElement.innerHTML = window.CEC.ARTWORKS['${unit.artworkKey}'] || ''; this.closest('.unit-stage').classList.remove('unit-stage--sprite');">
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
            const statsHtml = unit.quickStats[currentLang].map(s => `
                <div class="stat-chip px-2.5 py-1.5">
                    <div class="font-mono text-[9.5px] text-[#979797] uppercase tracking-wider">${s.label}</div>
                    <div class="font-mono text-xs font-semibold text-white truncate">${s.val}</div>
                </div>
            `).join('');

            const barsHtml = unit.bars[currentLang].map(b => `
                <div class="stat-bar-row">
                    <div class="flex justify-between font-mono text-[11px] text-neutral-200 mb-1">
                        <span>${b.label}</span>
                        <span class="text-[#979797]">${b.pct}%</span>
                    </div>
                    <div class="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div class="stat-bar-fill h-full bg-[#bdf579] rounded-full" style="width: ${b.pct}%"></div>
                    </div>
                </div>
            `).join('');

            const modulesHtml = unit.modules.map(m => `
                <span class="px-2 py-0.5 rounded bg-white/5 border border-white/15 font-mono text-[10px] text-[#bdf579]">${m}</span>
            `).join('');

            const recDlcBadgeHtml = unit.recommendedDlc
                ? `<span class="font-mono text-[10px] px-2 py-0.5 rounded border text-white border-white/30 bg-white/10 shrink-0">${t.card_dlc}: ${unit.recommendedDlc}</span>`
                : '';

            const statusLabel = unit.status === 'ready' ? t.card_status_ready : t.card_status_planned;
            const statusDot = unit.status === 'ready' ? 'bg-[#bdf579]' : 'bg-[#979797]';
            const statusTextClass = unit.status === 'ready' ? 'text-[#bdf579]' : 'text-[#979797]';

            return `
            <article class="card-scene ${allFlipped ? 'is-flipped' : ''}"
                     data-unit-id="${unit.id}"
                     tabindex="0"
                     role="button"
                     aria-pressed="${allFlipped ? 'true' : 'false'}"
                     aria-label="${unit.name[currentLang]}">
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
                                        ${unit.faction} // ${unit.role[currentLang]}
                                    </span>
                                    <h3 class="font-euro font-bold text-lg xl:text-xl text-white mt-2 leading-snug">${unit.name[currentLang]}</h3>
                                </div>
                                <div class="flex flex-col items-end shrink-0 pt-0.5">
                                    <span class="inline-flex items-center gap-1.5 font-mono text-[9.5px] ${statusTextClass} whitespace-nowrap">
                                        <span class="w-1.5 h-1.5 rounded-full ${statusDot}"></span>
                                        ${statusLabel}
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
                                        ${unit.specialTag}
                                    </div>
                                ` : ''}
                                <div class="grid grid-cols-2 gap-2">
                                    ${statsHtml}
                                </div>
                                <div class="flex items-center justify-between pt-0.5 font-mono text-[10px] text-[#979797]">
                                    <span>ID: <span class="text-white">${unit.id}</span></span>
                                    <span class="text-[#bdf579] font-semibold">${t.card_flip_hint}</span>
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
                                    <div class="font-mono text-[10px] text-[#979797] uppercase tracking-wider">${unit.faction} // TECHNICAL SPEC</div>
                                    <h3 class="font-euro font-bold text-base xl:text-lg text-white truncate mt-0.5">${unit.name[currentLang]}</h3>
                                </div>
                                ${recDlcBadgeHtml}
                            </div>

                            <div class="relative z-10 space-y-2.5 my-3">
                                ${barsHtml}
                            </div>

                            <div class="relative z-10 flex items-center justify-between gap-2 mb-2.5">
                                <span class="font-mono text-[10px] uppercase text-[#979797]">${t.card_modules}:</span>
                                <div class="flex flex-wrap gap-1.5">${modulesHtml}</div>
                            </div>

                            <div class="relative z-10 bg-[#191919] border border-white/15 rounded-xl p-3 flex-1 min-h-0 flex flex-col" data-no-flip>
                                <div class="flex items-center justify-between gap-2 mb-1.5 pb-1.5 border-b border-white/10">
                                    <span class="font-mono text-[10px] text-[#979797] truncate">${unit.configFile}</span>
                                    <button type="button"
                                            class="font-mono text-[10px] px-2.5 py-0.5 rounded border border-white/25 text-white hover:border-[#bdf579] hover:text-[#bdf579] transition-colors shrink-0 cursor-pointer"
                                            data-copy-unit="${unit.id}"
                                            data-no-flip>
                                        ${t.card_copy}
                                    </button>
                                </div>
                                <pre class="code-scroll font-mono text-[11px] leading-snug text-neutral-200 overflow-auto flex-1 select-text"><code>${highlightJson(unit.jsonSnippet)}</code></pre>
                            </div>

                            <div class="relative z-10 pt-3 text-center">
                                <span class="inline-block font-mono text-xs text-neutral-300 hover:text-[#bdf579] transition-colors">${t.card_flip_back}</span>
                            </div>
                        </div>

                    </div>
                </div>
            </article>
            `;
        }).join('');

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
