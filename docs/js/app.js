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

    function setLanguage(lang) {
        if (!window.CEC.I18N[lang]) return;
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
                el.innerHTML = dict[key];
            }
        });

        updateFilterLabels();
        updateFlipAllButton();
        renderHangar();
    }

    function updateFilterLabels() {
        const units = window.CEC.UNITS;
        const t = window.CEC.I18N[currentLang];
        const esuCount = units.filter(u => u.faction === 'ESU').length;
        const afusCount = units.filter(u => u.faction === 'AFUS').length;

        const btnAll = document.getElementById('filter-all');
        const btnEsu = document.getElementById('filter-ESU');
        const btnAfus = document.getElementById('filter-AFUS');

        if (btnAll) btnAll.textContent = `${t.filter_all} (${units.length})`;
        if (btnEsu) btnEsu.textContent = `${t.filter_esu} (${esuCount})`;
        if (btnAfus) btnAfus.textContent = `${t.filter_afus} (${afusCount})`;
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

    function updateFlipAllButton() {
        const btn = document.getElementById('flip-all-btn');
        if (!btn) return;
        const t = window.CEC.I18N[currentLang];
        const label = btn.querySelector('[data-flip-label]');
        if (label) {
            label.textContent = allFlipped ? t.hangar_reset_all : t.hangar_flip_all;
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
        const u = Math.min(cw / 1440, ch / 900, 1.0) * 0.88;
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
        if (uaBtn) uaBtn.addEventListener('click', () => setLanguage('ua'));
        if (enBtn) enBtn.addEventListener('click', () => setLanguage('en'));
        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            btn.addEventListener('click', () => setLanguage(btn.getAttribute('data-lang-switch')));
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

        setLanguage(currentLang);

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
