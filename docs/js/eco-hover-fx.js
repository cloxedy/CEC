/* =========================================================
   CEC — Sideways Waving Flag Hover FX Behind ESU & AFUS Cards
   3D cloth-shaded waving flag emerging cleanly from behind the
   outer side wall of the hovered mod card:
   - #mod-afus (right wall) -> US Flag lying sideways
   - #mod-esu  (left wall)  -> UA Flag lying sideways
   Runs strictly during active hover/fade; 0% CPU when idle.
   ========================================================= */
(function () {
    'use strict';

    window.CEC = window.CEC || {};

    var sectionEl = null;
    var canvas = null;
    var ctx = null;
    var esuCard = null;
    var afusCard = null;

    var cssW = 0;
    var cssH = 0;
    var dpr = 1;

    var esuBox = null;
    var afusBox = null;
    var canvasTopOffset = 0;

    var hoverEsu = false;
    var hoverAfus = false;
    var pEsu = 0;
    var pAfus = 0;

    var rafId = null;
    var lastTs = 0;
    var elapsed = 0;
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var usFlagTex = null;
    var uaFlagTex = null;

    function clamp01(v) {
        return v < 0 ? 0 : (v > 1 ? 1 : v);
    }

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - clamp01(t), 3);
    }

    function drawStar(c, cx, cy, outerR, innerR) {
        c.beginPath();
        for (var i = 0; i < 10; i++) {
            var r = (i % 2 === 0) ? outerR : innerR;
            var a = (i * Math.PI / 5) - Math.PI / 2;
            var x = cx + Math.cos(a) * r;
            var y = cy + Math.sin(a) * r;
            if (i === 0) c.moveTo(x, y);
            else c.lineTo(x, y);
        }
        c.closePath();
        c.fill();
    }

    function buildUsFlagTexture() {
        var tw = 340;
        var th = 520;
        var off = document.createElement('canvas');
        off.width = tw;
        off.height = th;
        var c = off.getContext('2d');

        var stripeW = tw / 13;
        for (var i = 0; i < 13; i++) {
            c.fillStyle = (i % 2 === 0) ? '#8a2b32' : '#cfd4da';
            c.fillRect(i * stripeW, 0, Math.ceil(stripeW + 0.5), th);
        }

        var cantonW = stripeW * 7;
        var cantonH = th * 0.42;
        c.fillStyle = '#213352';
        c.fillRect(0, 0, cantonW, cantonH);

        c.fillStyle = '#e5e9ef';
        var cols = 9;
        for (var col = 0; col < cols; col++) {
            var isSix = (col % 2 === 0);
            var count = isSix ? 6 : 5;
            var sx = ((col + 0.65) / (cols + 0.3)) * cantonW;
            for (var row = 0; row < count; row++) {
                var sy = isSix
                    ? ((row + 0.62) / 6.24) * cantonH
                    : ((row + 1.12) / 6.24) * cantonH;
                drawStar(c, sx, sy, 4.3, 1.85);
            }
        }

        c.fillStyle = 'rgba(0, 0, 0, 0.08)';
        for (var y = 0; y < th; y += 4) {
            c.fillRect(0, y, tw, 1);
        }

        return off;
    }

    function buildUaFlagTexture() {
        var tw = 340;
        var th = 520;
        var off = document.createElement('canvas');
        off.width = tw;
        off.height = th;
        var c = off.getContext('2d');

        // Hanging outward from #mod-esu left wall: blue pinned to card wall, yellow outward
        c.fillStyle = '#24528a';
        c.fillRect(0, 0, tw * 0.5, th);
        c.fillStyle = '#b89432';
        c.fillRect(tw * 0.5, 0, tw * 0.5, th);

        c.fillStyle = 'rgba(0, 0, 0, 0.08)';
        for (var y = 0; y < th; y += 4) {
            c.fillRect(0, y, tw, 1);
        }
        return off;
    }

    function measureBoxes() {
        if (!sectionEl || !esuCard || !afusCard || !canvas) return;
        var sr = sectionEl.getBoundingClientRect();
        var er = esuCard.getBoundingClientRect();
        var ar = afusCard.getBoundingClientRect();

        var bandTop = Math.min(er.top, ar.top) - sr.top;
        var bandBottom = Math.max(er.bottom, ar.bottom) - sr.top;
        var pad = 90;
        var nextTop = Math.max(0, Math.floor(bandTop - pad));
        var nextH = Math.max(200, Math.ceil((bandBottom - bandTop) + pad * 2));
        var nextW = Math.round(sr.width);

        canvasTopOffset = nextTop;
        canvas.style.top = nextTop + 'px';
        canvas.style.height = nextH + 'px';

        if (nextW >= 40 && (nextW !== cssW || nextH !== cssH)) {
            cssW = nextW;
            cssH = nextH;
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        esuBox = {
            left: er.left - sr.left,
            right: er.right - sr.left,
            top: (er.top - sr.top) - canvasTopOffset,
            bottom: (er.bottom - sr.top) - canvasTopOffset,
            width: er.width,
            height: er.height
        };
        afusBox = {
            left: ar.left - sr.left,
            right: ar.right - sr.left,
            top: (ar.top - sr.top) - canvasTopOffset,
            bottom: (ar.bottom - sr.top) - canvasTopOffset,
            width: ar.width,
            height: ar.height
        };
    }

    function drawSidewaysFlag(tex, anchorX, topY, cardH, direction, progress, t) {
        if (!tex || progress <= 0.004) return;
        var eased = easeOutCubic(progress);

        var avail = direction > 0 ? (cssW - anchorX) : anchorX;
        // Skip cleanly on narrow screens where no safe side margin exists
        if (avail < 72) return;

        // Guarantee >= 14px breathing buffer before viewport edge so flag NEVER clips at 1280px–1366px!
        var maxSafeW = Math.max(0, avail - 14);
        var flagW = Math.min(maxSafeW, avail * 0.86, 255);
        if (flagW < 58) return;

        var flagH = cardH - 6;
        var yBase = topY + 3;
        var ampScale = Math.max(0.55, Math.min(1, flagW / 210));

        var slideOffset = (1 - eased) * flagW * 0.65;
        var strips = Math.max(34, Math.min(58, Math.round(flagW / 4.2)));
        var stripSrcW = tex.width / strips;
        var stripDstW = (flagW / strips) + 0.85;

        ctx.save();
        ctx.beginPath();
        if (direction > 0) {
            ctx.rect(anchorX - 1, 0, cssW - anchorX + 2, cssH);
        } else {
            ctx.rect(0, 0, anchorX + 1, cssH);
        }
        ctx.clip();

        var timePhase = reducedMotion ? 1.1 : t;

        for (var i = 0; i < strips; i++) {
            var u = i / (strips - 1);
            var distFromWall = u * flagW - slideOffset;
            if (distFromWall < -stripDstW) continue;

            var ampEnv = Math.pow(u, 1.18) * ampScale;
            var w1 = Math.sin(u * 5.4 - timePhase * 3.1) * 11.5;
            var w2 = Math.sin(u * 10.2 - timePhase * 4.9 + 0.8) * 3.6;
            var dy = (w1 + w2) * ampEnv;

            var dWave = (Math.cos(u * 5.4 - timePhase * 3.1) * 5.4 * 11.5 +
                         Math.cos(u * 10.2 - timePhase * 4.9 + 0.8) * 10.2 * 3.6) * ampEnv;
            var shade = Math.max(-0.42, Math.min(0.38, dWave / 115));

            var localH = flagH * (1 - 0.03 * ampEnv * Math.sin(u * 4.2 - timePhase * 2.6));
            var drawY = yBase + (flagH - localH) * 0.5 + dy;

            // Smooth full fade to exact 0.0 opacity before outer edge — zero hard cutoff at any width
            var edgeFade = Math.max(0, 1 - Math.pow(u, 2.15));
            var stripAlpha = 0.64 * eased * edgeFade;
            if (stripAlpha <= 0.006) continue;

            var drawX = direction > 0
                ? (anchorX + distFromWall)
                : (anchorX - distFromWall - stripDstW);

            ctx.globalAlpha = stripAlpha;
            ctx.drawImage(
                tex,
                i * stripSrcW, 0, Math.max(1, stripSrcW + 0.5), tex.height,
                drawX, drawY, stripDstW, localH
            );

            if (shade > 0.02) {
                ctx.globalAlpha = shade * 0.45 * eased * edgeFade;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(drawX, drawY, stripDstW, localH);
            } else if (shade < -0.02) {
                ctx.globalAlpha = (-shade) * 0.58 * eased * edgeFade;
                ctx.fillStyle = '#000000';
                ctx.fillRect(drawX, drawY, stripDstW, localH);
            }
        }

        // Soft contact shadow along vertical card wall seam
        var seamX = direction > 0 ? anchorX : anchorX - 24;
        var seamGrad = ctx.createLinearGradient(
            anchorX, 0,
            direction > 0 ? anchorX + 24 : anchorX - 24, 0
        );
        seamGrad.addColorStop(0, 'rgba(15, 15, 15, ' + (0.65 * eased).toFixed(3) + ')');
        seamGrad.addColorStop(1, 'rgba(15, 15, 15, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = seamGrad;
        ctx.fillRect(seamX, yBase - 16, 24, flagH + 32);

        ctx.restore();
    }

    function tick(ts) {
        var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
        lastTs = ts;
        elapsed += dt;

        var rateIn = 6.2;
        var rateOut = 4.6;
        pEsu += ((hoverEsu ? 1 : 0) - pEsu) * Math.min(1, dt * (hoverEsu ? rateIn : rateOut));
        pAfus += ((hoverAfus ? 1 : 0) - pAfus) * Math.min(1, dt * (hoverAfus ? rateIn : rateOut));

        if (pEsu < 0.002 && !hoverEsu) pEsu = 0;
        if (pAfus < 0.002 && !hoverAfus) pAfus = 0;

        ctx.clearRect(0, 0, cssW, cssH);

        if (esuBox && afusBox) {
            if (pAfus > 0.004) {
                if (!usFlagTex) usFlagTex = buildUsFlagTexture();
                drawSidewaysFlag(usFlagTex, afusBox.right, afusBox.top, afusBox.height, +1, pAfus, elapsed);
            }
            if (pEsu > 0.004) {
                if (!uaFlagTex) uaFlagTex = buildUaFlagTexture();
                drawSidewaysFlag(uaFlagTex, esuBox.left, esuBox.top, esuBox.height, -1, pEsu, elapsed);
            }
        }

        if (hoverEsu || hoverAfus || pEsu > 0 || pAfus > 0) {
            rafId = requestAnimationFrame(tick);
        } else {
            rafId = null;
            lastTs = 0;
        }
    }

    function ensureRunning() {
        measureBoxes();
        if (rafId === null) {
            lastTs = 0;
            rafId = requestAnimationFrame(tick);
        }
    }

    function init() {
        sectionEl = document.getElementById('ecosystem');
        canvas = document.getElementById('cec-eco-hover-fx');
        esuCard = document.getElementById('mod-esu');
        afusCard = document.getElementById('mod-afus');
        if (!sectionEl || !canvas || !esuCard || !afusCard || !canvas.getContext) return;
        ctx = canvas.getContext('2d');

        measureBoxes();
        window.addEventListener('resize', measureBoxes, { passive: true });
        if (typeof ResizeObserver === 'function') {
            new ResizeObserver(measureBoxes).observe(sectionEl);
        }

        esuCard.addEventListener('pointerenter', function () {
            hoverEsu = true;
            ensureRunning();
        });
        esuCard.addEventListener('pointerleave', function () {
            hoverEsu = false;
            ensureRunning();
        });

        afusCard.addEventListener('pointerenter', function () {
            hoverAfus = true;
            ensureRunning();
        });
        afusCard.addEventListener('pointerleave', function () {
            hoverAfus = false;
            ensureRunning();
        });
    }

    window.CEC.EcoHoverFx = {
        init: init,
        previewHover: function (which, state) {
            if (which === 'esu') hoverEsu = Boolean(state);
            if (which === 'afus') hoverAfus = Boolean(state);
            ensureRunning();
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
