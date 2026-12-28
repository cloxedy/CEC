/* =========================================================
   CEC — Display Pixel Matrix Background & Mechanics Accordions
   Finalized preset: 3px display pixels, soft #bdf579 glow,
   2px blur, slow smooth phosphor fade, corner mask, 60fps.
   Zero-stretch buffered canvas preserves state during expand.
   ========================================================= */
(function () {
    'use strict';

    window.CEC = window.CEC || {};

    var PX_CELL = 3;
    var PX_GAP = 3;
    var PX_STEP = PX_CELL + PX_GAP;
    var PX_DENSITY = 0.036;   // medium
    var SPEED_MULT = 0.55;    // slow
    var GLOW_HALO_A = 0.09;   // soft
    var CORE_A = 0.56;        // soft
    var BLUR_PX = 2;

    var canvas = null;
    var bgWrap = null;
    var boxEl = null;
    var ctx = null;
    var width = 0;
    var height = 0;
    var rafId = null;
    var isInView = true;
    var lastTime = 0;
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var pxCols = 0;
    var pxRows = 0;
    var pxState = new Float32Array(0);
    var pxTarget = new Float32Array(0);
    var pxDecay = new Float32Array(0);
    var pxStaticCanvas = null;

    function isSafeAssetPath(p) {
        return typeof p === 'string' && /^assets\/[a-zA-Z0-9_\-./]+$/.test(p) && p.indexOf('..') === -1;
    }

    function applyVisualStyles() {
        if (!bgWrap || !canvas) return;
        var grad = 'linear-gradient(142deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.22) 38%, rgba(0,0,0,0.78) 72%, rgba(0,0,0,1) 100%)';
        bgWrap.style.webkitMaskImage = grad;
        bgWrap.style.maskImage = grad;
        canvas.style.filter = 'blur(' + BLUR_PX + 'px)';
    }

    function rebuildPixelGrid(preserve) {
        var oldCols = pxCols;
        var oldRows = pxRows;
        var oldState = pxState;
        var oldTarget = pxTarget;
        var oldDecay = pxDecay;

        pxCols = Math.max(1, Math.floor((width - 8) / PX_STEP));
        pxRows = Math.max(1, Math.floor((height - 8) / PX_STEP));
        var total = pxCols * pxRows;

        pxState = new Float32Array(total);
        pxTarget = new Float32Array(total);
        pxDecay = new Float32Array(total);

        if (preserve && oldCols > 0 && oldRows > 0) {
            var copyCols = Math.min(oldCols, pxCols);
            var copyRows = Math.min(oldRows, pxRows);
            for (var r = 0; r < copyRows; r++) {
                for (var c = 0; c < copyCols; c++) {
                    var oi = r * oldCols + c;
                    var ni = r * pxCols + c;
                    pxState[ni] = oldState[oi];
                    pxTarget[ni] = oldTarget[oi];
                    pxDecay[ni] = oldDecay[oi];
                }
            }
        } else {
            var seedCount = Math.max(6, Math.floor(total * PX_DENSITY));
            for (var s = 0; s < seedCount; s++) {
                var idx = (Math.random() * total) | 0;
                pxState[idx] = 0.25 + Math.random() * 0.75;
                pxTarget[idx] = 0;
                pxDecay[idx] = (0.45 + Math.random() * 0.85) * SPEED_MULT;
            }
        }

        pxStaticCanvas = document.createElement('canvas');
        pxStaticCanvas.width = Math.max(1, width);
        pxStaticCanvas.height = Math.max(1, height);
        var sctx = pxStaticCanvas.getContext('2d');
        sctx.fillStyle = 'rgba(255, 255, 255, 0.038)';
        var ox = Math.floor((width - pxCols * PX_STEP + PX_GAP) * 0.5);
        var oy = 6;
        for (var r2 = 0; r2 < pxRows; r2++) {
            var y = oy + r2 * PX_STEP;
            for (var c2 = 0; c2 < pxCols; c2++) {
                sctx.fillRect(ox + c2 * PX_STEP, y, PX_CELL, PX_CELL);
            }
        }
    }

    function renderFrame(dt) {
        if (!ctx || !pxStaticCanvas || width <= 0 || height <= 0) return;
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(pxStaticCanvas, 0, 0);

        var ox = Math.floor((width - pxCols * PX_STEP + PX_GAP) * 0.5);
        var oy = 6;
        var total = pxCols * pxRows;

        if (dt > 0) {
            var spawns = Math.max(1, Math.floor(total * PX_DENSITY * dt * 1.6 * SPEED_MULT));
            for (var n = 0; n < spawns; n++) {
                var si = (Math.random() * total) | 0;
                if (pxState[si] < 0.15) {
                    pxTarget[si] = 0.45 + Math.random() * 0.55;
                    pxDecay[si] = (0.45 + Math.random() * 0.85) * SPEED_MULT;
                }
            }
            for (var i = 0; i < total; i++) {
                if (pxTarget[i] > 0) {
                    pxState[i] += dt * 4.5 * SPEED_MULT;
                    if (pxState[i] >= pxTarget[i]) {
                        pxState[i] = pxTarget[i];
                        pxTarget[i] = 0;
                    }
                } else if (pxState[i] > 0) {
                    pxState[i] = Math.max(0, pxState[i] - pxDecay[i] * dt);
                }
            }
        }

        var glowPad = 2;
        for (var idx = 0; idx < total; idx++) {
            var val = pxState[idx];
            if (val <= 0.02) continue;

            var col = idx % pxCols;
            var row = (idx / pxCols) | 0;
            var px = ox + col * PX_STEP;
            var py = oy + row * PX_STEP;

            ctx.fillStyle = 'rgba(189, 245, 121, ' + (val * GLOW_HALO_A * 1.4).toFixed(3) + ')';
            ctx.fillRect(px - glowPad, py - glowPad, PX_CELL + glowPad * 2, PX_CELL + glowPad * 2);

            var alpha = Math.min(1, val * (CORE_A + 0.28));
            ctx.fillStyle = val > 0.82
                ? 'rgba(222, 255, 178, ' + alpha.toFixed(3) + ')'
                : 'rgba(189, 245, 121, ' + alpha.toFixed(3) + ')';
            ctx.fillRect(px, py, PX_CELL, PX_CELL);
        }
    }

    function loop(ts) {
        if (!isInView || document.hidden || width <= 0 || height <= 0) {
            rafId = null;
            return;
        }
        var dt = lastTime ? Math.min((ts - lastTime) / 1000, 0.05) : 0.016;
        lastTime = ts;
        renderFrame(dt);
        rafId = requestAnimationFrame(loop);
    }

    function start() {
        if (rafId !== null || !canvas || !ctx || width <= 0 || height <= 0) return;
        if (reducedMotion) {
            renderFrame(0);
            return;
        }
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
    }

    function stop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function syncSize() {
        if (!canvas || !boxEl || !ctx) return;
        var rect = boxEl.getBoundingClientRect();
        var nextW = Math.round(rect.width);
        var nextVisH = Math.round(rect.height);
        if (nextW < 20 || nextVisH < 20) {
            stop();
            return;
        }

        var widthChanged = nextW !== width;
        var needMoreHeight = nextVisH > height;
        var wayTooTall = height > nextVisH + 720;
        if (!widthChanged && !needMoreHeight && !wayTooTall) return;

        width = nextW;
        height = (needMoreHeight || wayTooTall || height === 0) ? (nextVisH + 340) : height;
        canvas.width = width;
        canvas.height = height;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';

        rebuildPixelGrid(!widthChanged);
        renderFrame(0);
        if (!reducedMotion && isInView && !document.hidden) start();
    }

    function loadItemPhoto(item) {
        if (item._photoChecked) return;
        item._photoChecked = true;
        var slot = item.querySelector('.eco-mech-photo');
        var img = slot ? slot.querySelector('.eco-mech-photo-img') : null;
        if (!slot || !img) return;

        var directSrc = (slot.getAttribute('data-photo-src') || '').trim().replace(/^\/+/, '');
        var base = (slot.getAttribute('data-photo-base') || '').trim().replace(/^\/+/, '');
        var candidates = [];
        if (isSafeAssetPath(directSrc)) candidates.push(directSrc);
        if (isSafeAssetPath(base)) {
            candidates.push(base + '.jpg', base + '.png', base + '.webp', base + '.gif');
        }

        var idx = 0;
        var tryNext = function () {
            if (idx < candidates.length) {
                img.src = candidates[idx++];
            } else {
                slot.classList.remove('has-photo');
                img.style.display = 'none';
            }
        };
        img.addEventListener('load', function () {
            slot.classList.add('has-photo');
            img.style.display = 'block';
        });
        img.addEventListener('error', tryNext);
        tryNext();
    }

    function bindAccordions(root) {
        var scope = root || document;
        scope.querySelectorAll('.eco-mech-trigger').forEach(function (btn) {
            if (btn._boundAccordion) return;
            btn._boundAccordion = true;
            btn.addEventListener('click', function () {
                var item = btn.closest('.eco-mech-item');
                if (!item) return;
                var isOpen = item.classList.toggle('is-open');
                btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                if (isOpen) loadItemPhoto(item);
            });
            var existingItem = btn.closest('.eco-mech-item');
            if (existingItem && existingItem.classList.contains('is-open')) {
                loadItemPhoto(existingItem);
            }
        });
    }

    function init() {
        canvas = document.getElementById('cec-eco-lines');
        bgWrap = canvas ? canvas.closest('.eco-mechanics-bg') : null;
        boxEl = canvas ? canvas.closest('.eco-mechanics-box') : null;
        if (!canvas || !boxEl || !canvas.getContext) return;
        ctx = canvas.getContext('2d');

        applyVisualStyles();
        syncSize();
        bindAccordions(boxEl);

        window.addEventListener('resize', syncSize, { passive: true });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stop();
            else if (isInView) start();
        });

        if (typeof ResizeObserver === 'function') {
            new ResizeObserver(syncSize).observe(boxEl);
        }
        if (typeof IntersectionObserver === 'function') {
            new IntersectionObserver(function (entries) {
                isInView = Boolean(entries[0] && entries[0].isIntersecting);
                if (isInView && !document.hidden) start();
                else stop();
            }, { threshold: 0.05 }).observe(boxEl);
        }
    }

    window.CEC.EcoLines = {
        bindAccordions: bindAccordions
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
