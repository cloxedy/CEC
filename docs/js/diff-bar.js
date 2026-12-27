/* =========================================================
   CEC — Figma Progressive Blur Difference Bar (Node 17:220)
   Exact closed-form Gaussian progressive blur:
   height=80, fill=#D8D8D8, leftRadius=18,
   startRadius=0 (x=0), endRadius=20.6 (sigma_end=10.3 at right edge).
   Dynamically adapts width on wide screens so left radius stays circular.
   ========================================================= */
(function () {
    'use strict';

    window.CEC = window.CEC || {};

    var SCALE = 2;
    var MIN_BAR_W = 730;
    var BAR_H = 80;
    var R_LEFT = 18;
    var PAD_L = 2;
    var PAD_R = 32;
    var PAD_Y = 44;
    var SIGMA_END = 20.6 / 2; // 10.3
    var SQRT2 = Math.SQRT2;
    var lastBarW = 0;

    // Abramowitz & Stegun 7.1.26 erf approximation (max error ~1.5e-7)
    function erf(x) {
        var sign = x < 0 ? -1 : 1;
        var ax = Math.abs(x);
        var t = 1 / (1 + 0.3275911 * ax);
        var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
        return sign * y;
    }

    function leftEdgeSdf(bx, by) {
        // Signed distance to the rounded-left edge (negative inside the bar, positive outside)
        if (by < R_LEFT) {
            var dxTop = bx - R_LEFT;
            var dyTop = by - R_LEFT;
            if (dxTop < 0) {
                return Math.hypot(dxTop, dyTop) - R_LEFT;
            }
            return -by;
        }
        if (by > BAR_H - R_LEFT) {
            var dxBot = bx - R_LEFT;
            var dyBot = by - (BAR_H - R_LEFT);
            if (dxBot < 0) {
                return Math.hypot(dxBot, dyBot) - R_LEFT;
            }
            return by - BAR_H;
        }
        return -bx;
    }

    function computeBarWidth() {
        var barEl = document.querySelector('.figma-diff-bar');
        if (!barEl) return MIN_BAR_W;
        var uRaw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u'));
        var u = uRaw > 0 ? uRaw : 1;
        var rectW = barEl.getBoundingClientRect().width;
        if (!rectW || rectW <= 0) return MIN_BAR_W;
        return Math.max(MIN_BAR_W, Math.round(rectW / u - PAD_L - PAD_R));
    }

    function renderDiffBar() {
        var canvas = document.getElementById('cec-diff-bar-canvas');
        if (!canvas || !canvas.getContext) return;

        var barW = computeBarWidth();
        if (barW === lastBarW && canvas.width > 0) return;
        lastBarW = barW;

        var cw = (PAD_L + barW + PAD_R) * SCALE;
        var ch = (PAD_Y + BAR_H + PAD_Y) * SCALE; // 336
        if (canvas.width !== cw) canvas.width = cw;
        if (canvas.height !== ch) canvas.height = ch;

        var ctx = canvas.getContext('2d');
        var img = ctx.createImageData(cw, ch);
        var data = img.data;

        for (var py = 0; py < ch; py++) {
            var by = py / SCALE - PAD_Y;
            for (var px = 0; px < cw; px++) {
                var bx = px / SCALE - PAD_L;
                var t = bx / barW;
                if (t < 0) t = 0;
                else if (t > 1) t = 1;

                var sigma = t * SIGMA_END;
                var sigmaEff = sigma > 0.38 ? sigma : 0.38;
                var invS = 1 / (SQRT2 * sigmaEff);

                var alpha;
                if (bx < R_LEFT + 4) {
                    var sdf = leftEdgeSdf(bx, by);
                    alpha = 0.5 * (1 + erf(-sdf * invS));
                } else {
                    alpha = 0.5 * (erf(by * invS) - erf((by - BAR_H) * invS));
                }

                if (alpha <= 0) continue;
                if (alpha > 1) alpha = 1;

                var idx = (py * cw + px) * 4;
                data[idx] = 216;
                data[idx + 1] = 216;
                data[idx + 2] = 216;
                data[idx + 3] = Math.round(alpha * 255);
            }
        }

        ctx.putImageData(img, 0, 0);
    }

    window.CEC.renderDiffBar = renderDiffBar;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderDiffBar);
    } else {
        renderDiffBar();
    }
})();
