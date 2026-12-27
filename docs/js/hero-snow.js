/* =========================================================
   CEC — Test-Mode Minimalist Hero Snowfall & Bumpy Snowdrift
   Exposes window.CEC.HeroSnow = { start, stop, reset, getDebugState }
   Crisp sparse dot flakes + textured cool-white snow crust along
   the Hero / #hangar divider. Safe across mobile <-> desktop toggles.
   ========================================================= */
(function () {
    'use strict';

    window.CEC = window.CEC || {};

    var FLAKE_COUNT = 52;
    var BINS = 260;
    var MAX_DRIFT = 28;
    var MIN_DRIFT_BASE = 4.5;

    var canvas = null;
    var ctx = null;
    var heroEl = null;
    var width = 0;
    var height = 0;
    var dpr = 1;
    var flakes = [];
    var drift = new Float32Array(BINS);
    var rafId = null;
    var running = false;
    var wasHidden = false;
    var lastTime = 0;
    var windPhase = 0;
    var resizeObserver = null;
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function isVisible() {
        return Boolean(
            heroEl &&
            !document.hidden &&
            heroEl.offsetWidth >= 120 &&
            heroEl.offsetHeight >= 120
        );
    }

    // Deterministic pseudo-random helper for crisp organic starter snow crust
    function hash(n) {
        var s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
        return s - Math.floor(s);
    }

    function seedDrift() {
        for (var i = 0; i < BINS; i++) {
            var u = i / (BINS - 1);
            // Gentle macro snow hills + crisp fine uneven micro-crust bumps
            var macro =
                Math.sin(u * Math.PI * 3.1 + 0.3) * 2.4 +
                Math.sin(u * Math.PI * 6.8 + 1.6) * 1.4 +
                Math.cos(u * Math.PI * 1.8 - 0.6) * 1.1;
            var mid =
                Math.sin(u * Math.PI * 16.5 + 0.9) * 0.95 +
                Math.sin(u * Math.PI * 29.0 + 2.2) * 0.55;
            var micro = (hash(i) - 0.5) * 1.65;
            drift[i] = Math.min(MAX_DRIFT, Math.max(MIN_DRIFT_BASE, 8.2 + macro + mid + micro));
        }
        // Subtle light blend so sharp peaks stay natural, never jagged spikes
        var out = new Float32Array(BINS);
        for (var j = 0; j < BINS; j++) {
            var l = drift[Math.max(0, j - 1)];
            var c = drift[j];
            var r = drift[Math.min(BINS - 1, j + 1)];
            out[j] = l * 0.16 + c * 0.68 + r * 0.16;
        }
        drift = out;
    }

    function makeFlake(randomY) {
        var r = 0.85 + Math.random() * 1.05;
        return {
            x: Math.random() * Math.max(width, 1),
            y: randomY ? Math.random() * Math.max(height, 1) : -3 - Math.random() * 10,
            r: r,
            vy: 16 + r * 14 + Math.random() * 8,
            vx: -4 + Math.random() * 8,
            swayAmp: 4 + Math.random() * 8,
            swayFreq: 0.4 + Math.random() * 0.6,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.42 + (r / 1.9) * 0.42 + Math.random() * 0.08
        };
    }

    function seedFlakes() {
        flakes = new Array(FLAKE_COUNT);
        for (var i = 0; i < FLAKE_COUNT; i++) {
            flakes[i] = makeFlake(true);
        }
    }

    function driftHeightAt(x) {
        var f = (x / Math.max(width, 1)) * (BINS - 1);
        var i0 = Math.max(0, Math.min(BINS - 1, Math.floor(f)));
        var i1 = Math.min(BINS - 1, i0 + 1);
        var t = f - i0;
        return drift[i0] * (1 - t) + drift[i1] * t;
    }

    function depositSnow(x, r) {
        var center = (x / Math.max(width, 1)) * (BINS - 1);
        var radius = 4;
        var amount = 0.14 + r * 0.08;
        var start = Math.max(0, Math.floor(center - radius));
        var end = Math.min(BINS - 1, Math.ceil(center + radius));
        for (var i = start; i <= end; i++) {
            var d = (i - center) / radius;
            var add = Math.exp(-d * d * 2.4) * amount;
            drift[i] = Math.min(MAX_DRIFT, drift[i] + add);
        }
        // Local-only gentle smoothing preserves crisp textured crust everywhere else
        var s0 = Math.max(1, start - 1);
        var s1 = Math.min(BINS - 2, end + 1);
        for (var k = s0; k <= s1; k++) {
            drift[k] = drift[k - 1] * 0.08 + drift[k] * 0.84 + drift[k + 1] * 0.08;
        }
    }

    function drawSnowdrift() {
        var stepX = width / (BINS - 1);
        ctx.beginPath();
        ctx.moveTo(0, height + 2);
        ctx.lineTo(0, height - drift[0]);

        for (var i = 1; i < BINS; i++) {
            ctx.lineTo(i * stepX, height - drift[i]);
        }
        ctx.lineTo(width, height + 2);
        ctx.closePath();

        var driftGrad = ctx.createLinearGradient(0, height - MAX_DRIFT, 0, height);
        driftGrad.addColorStop(0, '#eef6ff');
        driftGrad.addColorStop(0.55, '#ddebf8');
        driftGrad.addColorStop(1, '#d4e4f4');
        ctx.fillStyle = driftGrad;
        ctx.fill();

        // Crisp 1px bright frosty crest edge
        ctx.beginPath();
        ctx.moveTo(0, height - drift[0]);
        for (var j = 1; j < BINS; j++) {
            ctx.lineTo(j * stepX, height - drift[j]);
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    function renderFrame(dt) {
        if (!ctx || width <= 0 || height <= 0) return;

        ctx.clearRect(0, 0, width, height);

        if (dt > 0) {
            windPhase += dt * 0.25;
            var globalWind = Math.sin(windPhase) * 6;

            for (var i = 0; i < flakes.length; i++) {
                var f = flakes[i];
                f.y += f.vy * dt;
                f.x += (f.vx + globalWind + Math.sin(windPhase * 2.0 + f.phase) * f.swayAmp) * dt;

                if (f.x < -4) f.x = width + 3;
                else if (f.x > width + 4) f.x = -3;

                var floorY = height - driftHeightAt(f.x);
                if (f.y >= floorY) {
                    depositSnow(f.x, f.r);
                    flakes[i] = makeFlake(false);
                }
            }
        }

        // Crisp small dot snowflakes (no blurry halo glow)
        for (var k = 0; k < flakes.length; k++) {
            var fl = flakes[k];
            var alpha = Math.min(0.92, Math.max(0.28, fl.alpha));
            ctx.fillStyle = 'rgba(235, 244, 255, ' + alpha.toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
            ctx.fill();
        }

        drawSnowdrift();

        if (window.CEC && window.CEC.HeroSanta && typeof window.CEC.HeroSanta.updateAndDraw === 'function') {
            window.CEC.HeroSanta.updateAndDraw(ctx, dt, width, height, driftHeightAt);
        }
    }

    function loop(ts) {
        if (!running) return;
        if (!isVisible()) {
            stop();
            wasHidden = true;
            return;
        }
        var dt = lastTime ? Math.min((ts - lastTime) / 1000, 0.05) : 0.016;
        lastTime = ts;
        renderFrame(dt);
        rafId = requestAnimationFrame(loop);
    }

    function stop() {
        running = false;
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function start() {
        if (running || rafId !== null) return;
        if (!isVisible() || !canvas || !ctx) {
            wasHidden = true;
            return;
        }
        if (reducedMotion) {
            renderFrame(0);
            return;
        }
        running = true;
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
    }

    function syncSizeAndState() {
        if (!canvas || !heroEl || !ctx) return;
        if (!isVisible()) {
            stop();
            if (canvas.width > 0 && canvas.height > 0) {
                ctx.clearRect(0, 0, width, height);
            }
            wasHidden = true;
            return;
        }

        var rect = heroEl.getBoundingClientRect();
        var nextW = rect.width;
        var nextH = rect.height;
        var majorJump = Math.abs(nextW - width) > 40 || Math.abs(nextH - height) > 40;
        var needReseed = wasHidden || majorJump || flakes.length !== FLAKE_COUNT;

        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = nextW;
        height = nextH;
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (needReseed) {
            stop();
            seedFlakes();
            lastTime = 0;
            wasHidden = false;
        }

        if (reducedMotion) {
            renderFrame(0);
        } else if (!running) {
            start();
        }
    }

    function reset() {
        stop();
        seedDrift();
        wasHidden = true;
        syncSizeAndState();
    }

    function getDebugState() {
        return {
            count: flakes.length,
            running: running,
            hasRaf: rafId !== null,
            width: Math.round(width),
            height: Math.round(height)
        };
    }

    function init() {
        canvas = document.getElementById('cec-hero-snow');
        heroEl = canvas ? canvas.closest('.figma-hero') : null;
        if (!canvas || !heroEl || !canvas.getContext) return;
        ctx = canvas.getContext('2d');
        seedDrift();
        wasHidden = true;
        syncSizeAndState();

        window.addEventListener('resize', syncSizeAndState, { passive: true });
        document.addEventListener('visibilitychange', syncSizeAndState);

        if (typeof ResizeObserver === 'function') {
            resizeObserver = new ResizeObserver(syncSizeAndState);
            resizeObserver.observe(heroEl);
        }
    }

    window.CEC.HeroSnow = {
        start: start,
        stop: stop,
        reset: reset,
        getDebugState: getDebugState
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
