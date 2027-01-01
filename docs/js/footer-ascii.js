/* =========================================================
   CEC — Closing High-Definition 3D ASCII Wordmark ("CEC")
   Rasterizes the bundled Eurostile Extended Black "CEC"
   across the full container width onto a fine monospace grid,
   computes 2D surface normals + 3D extruded ASCII depth shadow,
   and drives a live directional light + diagonal #bdf579
   signal wave + interactive cursor electromagnetic ripple.
   Auto-pauses via IntersectionObserver when off-screen.
   ========================================================= */
(function () {
    'use strict';

    window.CEC = window.CEC || {};

    var canvas = null;
    var wrapEl = null;
    var ctx = null;

    var cssW = 0;
    var cssH = 0;
    var dpr = 1;

    var cellW = 6.2;
    var cellH = 9.6;
    var fontSize = 9.5;
    var cols = 0;
    var rows = 0;

    var mask = new Float32Array(0);
    var normX = new Float32Array(0);
    var normY = new Float32Array(0);
    var shadowMask = new Float32Array(0);

    var rafId = null;
    var isInView = false;
    var lastDrawTs = 0;
    var startTime = 0;
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var pointerX = -9999;
    var pointerY = -9999;
    var smoothPX = -9999;
    var smoothPY = -9999;
    var pointerActive = false;

    var RAMP = ' .:-=+*#%@';
    var SHADOW_RAMP = ' ·.:+';
    var GLITCH = '01/_+#*=%@';

    function buildGlyphField() {
        if (cols <= 0 || rows <= 0) return;

        var off = document.createElement('canvas');
        off.width = cols;
        off.height = rows;
        var octx = off.getContext('2d', { willReadFrequently: true });
        octx.clearRect(0, 0, cols, rows);

        var aspectFix = cellW / cellH;

        octx.save();
        // Slight offset left-up (-2 cols, -1 row) to leave balanced room for 3D right-down ASCII extrusion
        octx.translate(cols * 0.49, rows * 0.49);
        octx.scale(1, aspectFix);

        var testSize = 100;
        octx.font = '900 ' + testSize + 'px "CEC Eurostile Extended", "Eurostile Extended", sans-serif';
        var measured = octx.measureText('CEC').width || 245;

        // Fill ~92% of the full .cec-container width for a bold monumental editorial signature!
        var targetCols = cols * 0.92;
        var maxByHeight = (rows / aspectFix) * 1.12;
        var finalFontPx = Math.min(maxByHeight, (targetCols / measured) * testSize);

        octx.font = '900 ' + finalFontPx.toFixed(2) + 'px "CEC Eurostile Extended", "Eurostile Extended", sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillStyle = '#ffffff';
        octx.fillText('CEC', 0, 0);
        octx.restore();

        var raw = octx.getImageData(0, 0, cols, rows).data;
        var total = cols * rows;
        var alphaField = new Float32Array(total);
        mask = new Float32Array(total);
        normX = new Float32Array(total);
        normY = new Float32Array(total);
        shadowMask = new Float32Array(total);

        for (var i = 0; i < total; i++) {
            alphaField[i] = raw[i * 4 + 3] / 255;
            mask[i] = alphaField[i];
        }

        // Light 3x3 box blur on alphaField solely for smooth 3D bevel surface normals
        var smooth = new Float32Array(total);
        for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
                var sum = 0, cnt = 0;
                for (var dr = -1; dr <= 1; dr++) {
                    var rr = r + dr;
                    if (rr < 0 || rr >= rows) continue;
                    for (var dc = -1; dc <= 1; dc++) {
                        var cc = c + dc;
                        if (cc < 0 || cc >= cols) continue;
                        sum += alphaField[rr * cols + cc];
                        cnt++;
                    }
                }
                smooth[r * cols + c] = sum / cnt;
            }
        }

        // Compute 3D bevel normals + multi-step diagonal extruded ASCII shadow (+dx, +dy)
        for (var r2 = 0; r2 < rows; r2++) {
            for (var c2 = 0; c2 < cols; c2++) {
                var idx = r2 * cols + c2;
                var l = c2 > 0 ? smooth[idx - 1] : 0;
                var rt = c2 < cols - 1 ? smooth[idx + 1] : 0;
                var up = r2 > 0 ? smooth[idx - cols] : 0;
                var dn = r2 < rows - 1 ? smooth[idx + cols] : 0;
                normX[idx] = (l - rt) * 1.8;
                normY[idx] = (up - dn) * 1.8;

                // Extruded 3D thickness trail (5 steps diagonally down-right)
                if (mask[idx] < 0.25) {
                    var sh = 0;
                    for (var s = 1; s <= 5; s++) {
                        var sc = c2 - s;
                        var sr = r2 - Math.round(s * 0.55);
                        if (sc >= 0 && sr >= 0 && mask[sr * cols + sc] > 0.45) {
                            sh = Math.max(sh, 1 - (s - 1) / 5);
                            break;
                        }
                    }
                    shadowMask[idx] = sh;
                }
            }
        }
    }

    function hash2(c, r, tick) {
        var n = Math.sin(c * 127.1 + r * 311.7 + tick * 74.7) * 43758.5453;
        return n - Math.floor(n);
    }

    function renderFrame(t) {
        if (!ctx || cols <= 0 || rows <= 0) return;

        if (pointerActive) {
            if (smoothPX < -1000) {
                smoothPX = pointerX;
                smoothPY = pointerY;
            } else {
                smoothPX += (pointerX - smoothPX) * 0.24;
                smoothPY += (pointerY - smoothPY) * 0.24;
            }
        } else {
            smoothPX = -9999;
            smoothPY = -9999;
        }

        ctx.clearRect(0, 0, cssW, cssH);
        ctx.font = '500 ' + fontSize + 'px "JetBrains Mono", "Roboto Mono", Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        var ox = (cssW - cols * cellW) * 0.5 + cellW * 0.5;
        var oy = (cssH - rows * cellH) * 0.5 + cellH * 0.5;
        var glitchTick = Math.floor(t * 15);
        var rampMax = RAMP.length - 1;

        // Orbiting 3D directional key light sculpting the ASCII bevels
        var lightX = Math.cos(t * 0.85) * 0.85;
        var lightY = Math.sin(t * 0.65) * 0.65 - 0.35;

        // Sweeping rightward tactical green radar wave across C -> E -> C
        var sweepPos = ((t * 0.34) % 1.50) - 0.25;

        // Subtle periodic horizontal glitch scanline row
        var glitchRow = (Math.sin(t * 2.7) > 0.72) ? ((Math.abs(Math.sin(t * 19.3)) * rows) | 0) : -99;

        for (var r = 0; r < rows; r++) {
            var py = oy + r * cellH;
            var ny = r / Math.max(1, rows - 1);
            var isGlitchRow = Math.abs(r - glitchRow) <= 1;

            for (var c = 0; c < cols; c++) {
                var idx = r * cols + c;
                var m = mask[idx];
                var sh = shadowMask[idx];
                var px = ox + c * cellW;
                var nx = c / Math.max(1, cols - 1);

                var cursorBoost = 0;
                if (pointerActive) {
                    var dx = px - smoothPX;
                    var dy = (py - smoothPY) * 1.15;
                    var dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 125) {
                        cursorBoost = Math.pow(1 - dist / 125, 1.65);
                    }
                }

                // 1. Outside glyph & outside 3D extrusion
                if (m <= 0.14 && sh <= 0.05) {
                    if (cursorBoost > 0.16) {
                        var hBg = hash2(c, r, glitchTick);
                        if (hBg > 0.42) {
                            ctx.fillStyle = 'rgba(189, 245, 121, ' + (cursorBoost * 0.42).toFixed(3) + ')';
                            ctx.fillText(GLITCH[(hBg * GLITCH.length) | 0], px, py);
                        }
                    } else if ((c % 5 === 0) && (r % 2 === 0)) {
                        var tw = 0.025 + 0.018 * Math.sin(t * 1.3 + c * 0.3 + r * 0.6);
                        ctx.fillStyle = 'rgba(255, 255, 255, ' + tw.toFixed(3) + ')';
                        ctx.fillText('·', px, py);
                    }
                    continue;
                }

                // 2. 3D Extruded ASCII Depth Shadow behind "CEC"
                if (m <= 0.14 && sh > 0.05) {
                    var sIdx = Math.max(1, Math.min(SHADOW_RAMP.length - 1, Math.round(sh * (SHADOW_RAMP.length - 1))));
                    var sAlpha = 0.09 + sh * 0.18 + cursorBoost * 0.25;
                    ctx.fillStyle = cursorBoost > 0.2
                        ? 'rgba(189, 245, 121, ' + sAlpha.toFixed(3) + ')'
                        : 'rgba(185, 192, 200, ' + sAlpha.toFixed(3) + ')';
                    ctx.fillText(SHADOW_RAMP[sIdx], px + (isGlitchRow ? 2.5 : 0), py);
                    continue;
                }

                // 3. Main "CEC" Face — 3D Bevel Lighting + Plasma Wave + Diagonal Signal Sweep
                var bevel = Math.max(-0.35, Math.min(0.55, normX[idx] * lightX + normY[idx] * lightY));
                var plasma =
                    0.50 +
                    0.26 * Math.sin(c * 0.11 - r * 0.21 - t * 2.1) +
                    0.24 * Math.cos(c * 0.07 + r * 0.26 + t * 1.45);

                var scanDist = Math.abs((nx - ny * 0.12) - sweepPos);
                var scanPulse = scanDist < 0.11 ? Math.pow(1 - scanDist / 0.11, 2.0) : 0;

                var energy = Math.max(0.12, Math.min(1,
                    m * (0.50 + plasma * 0.36) + bevel * 0.42 + scanPulse * 0.38 + cursorBoost * 0.48
                ));

                var ch;
                if (cursorBoost > 0.26 || isGlitchRow || (scanPulse > 0.65 && hash2(c, r, glitchTick) > 0.55)) {
                    var gh = hash2(c + 13, r + 5, glitchTick);
                    ch = GLITCH[(gh * GLITCH.length) | 0];
                } else {
                    var rIdx = Math.max(1, Math.min(rampMax, Math.round(energy * rampMax)));
                    ch = RAMP[rIdx];
                }

                var limeMix = Math.min(1, scanPulse * 0.92 + cursorBoost * 0.95 + (isGlitchRow ? 0.45 : 0));
                if (limeMix > 0.07) {
                    var rr = Math.round(240 + (189 - 240) * limeMix);
                    var gg = Math.round(244 + (245 - 244) * limeMix);
                    var bb = Math.round(248 + (121 - 248) * limeMix);
                    var aa = Math.min(0.98, 0.50 + energy * 0.40 + limeMix * 0.22);
                    ctx.fillStyle = 'rgba(' + rr + ',' + gg + ',' + bb + ',' + aa.toFixed(3) + ')';
                } else {
                    var alpha = Math.min(0.92, 0.22 + energy * 0.64);
                    ctx.fillStyle = 'rgba(238, 242, 246, ' + alpha.toFixed(3) + ')';
                }

                ctx.fillText(ch, px + (isGlitchRow ? 3 : 0), py);
            }
        }
    }

    function loop(ts) {
        if (!isInView || document.hidden || cols <= 0 || rows <= 0) {
            rafId = null;
            return;
        }
        if (!startTime) startTime = ts;
        if (ts - lastDrawTs >= 32) {
            lastDrawTs = ts;
            renderFrame((ts - startTime) / 1000);
        }
        rafId = requestAnimationFrame(loop);
    }

    function start() {
        if (rafId !== null || !ctx || cols <= 0 || rows <= 0) return;
        if (reducedMotion) {
            renderFrame(1.65);
            return;
        }
        lastDrawTs = 0;
        rafId = requestAnimationFrame(loop);
    }

    function stop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function resize() {
        if (!canvas || !wrapEl || !ctx) return;
        var rect = canvas.getBoundingClientRect();
        var nextW = Math.round(rect.width);
        var nextH = Math.round(rect.height);
        if (nextW < 60 || nextH < 40) {
            stop();
            return;
        }

        cssW = nextW;
        cssH = nextH;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        cellW = cssW < 900 ? 5.6 : 6.2;
        cellH = cssW < 900 ? 8.8 : 9.6;
        fontSize = cssW < 900 ? 8.8 : 9.6;

        cols = Math.max(60, Math.floor(cssW / cellW));
        rows = Math.max(14, Math.floor(cssH / cellH));

        buildGlyphField();
        renderFrame(startTime ? (performance.now() - startTime) / 1000 : 1.65);
        if (!reducedMotion && isInView && !document.hidden) start();
    }

    function init() {
        canvas = document.getElementById('cec-footer-ascii');
        wrapEl = canvas ? canvas.closest('.cec-ascii-wrap') : null;
        if (!canvas || !wrapEl || !canvas.getContext) return;
        ctx = canvas.getContext('2d');

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(resize);
        } else {
            resize();
        }

        window.addEventListener('resize', resize, { passive: true });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stop();
            else if (isInView) start();
        });

        wrapEl.addEventListener('pointermove', function (e) {
            if (reducedMotion) return;
            var rect = canvas.getBoundingClientRect();
            pointerX = e.clientX - rect.left;
            pointerY = e.clientY - rect.top;
            pointerActive = true;
        }, { passive: true });

        wrapEl.addEventListener('pointerleave', function () {
            pointerActive = false;
        }, { passive: true });

        if (typeof ResizeObserver === 'function') {
            new ResizeObserver(resize).observe(wrapEl);
        }
        if (typeof IntersectionObserver === 'function') {
            new IntersectionObserver(function (entries) {
                isInView = Boolean(entries[0] && entries[0].isIntersecting);
                if (isInView && !document.hidden) start();
                else stop();
            }, { threshold: 0.05 }).observe(wrapEl);
        }
    }

    window.CEC.FooterAscii = { init: init, rebuild: resize };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
