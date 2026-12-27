/* =========================================================
   CEC — 3D Holographic Card Physics Engine
   Smooth rAF lerp tilt, multi-layer foil coordinates,
   accessible click/keyboard flip without breaking Copy/Code.
   ========================================================= */

window.CEC = window.CEC || {};

window.CEC.Cards3D = (() => {
    const activeControllers = new Set();
    const prefersReducedMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function destroyAll() {
        activeControllers.forEach(ctrl => ctrl.destroy());
        activeControllers.clear();
    }

    function attach(root = document) {
        destroyAll();
        const scenes = root.querySelectorAll('.card-scene');
        scenes.forEach(scene => {
            const ctrl = createCardController(scene);
            activeControllers.add(ctrl);
        });
    }

    function createCardController(scene) {
        const tilt = scene.querySelector('.card-tilt');
        let rafId = null;
        let isHovering = false;

        // Current & target interpolated states
        let curRx = 0, curRy = 0, curScale = 1;
        let tgtRx = 0, tgtRy = 0, tgtScale = 1;
        let curPx = 0.5, curPy = 0.5;
        let tgtPx = 0.5, tgtPy = 0.5;
        let curGlare = 0, tgtGlare = 0;

        const LERP = 0.14;
        const EPS = 0.004;

        function startLoop() {
            if (rafId !== null) return;
            rafId = requestAnimationFrame(tick);
        }

        function tick() {
            curRx += (tgtRx - curRx) * LERP;
            curRy += (tgtRy - curRy) * LERP;
            curScale += (tgtScale - curScale) * LERP;
            curPx += (tgtPx - curPx) * LERP;
            curPy += (tgtPy - curPy) * LERP;
            curGlare += (tgtGlare - curGlare) * LERP;

            if (tilt) {
                tilt.style.transform =
                    `rotateX(${curRx.toFixed(3)}deg) rotateY(${curRy.toFixed(3)}deg) scale3d(${curScale.toFixed(4)}, ${curScale.toFixed(4)}, 1)`;
            }

            const mx = (curPx * 100).toFixed(1);
            const my = (curPy * 100).toFixed(1);
            const bgX = (15 + curPx * 70).toFixed(1);
            const bgY = (15 + curPy * 70).toFixed(1);
            const angle = (102 + (curPx - 0.5) * 68 + (curPy - 0.5) * 18).toFixed(1);
            const lightShift = (0.5 - curPy) * 2 * curGlare; // +1 top (brighter), -1 bottom (darker)

            scene.style.setProperty('--mx', `${mx}%`);
            scene.style.setProperty('--my', `${my}%`);
            scene.style.setProperty('--bg-x', `${bgX}%`);
            scene.style.setProperty('--bg-y', `${bgY}%`);
            scene.style.setProperty('--angle', `${angle}deg`);
            scene.style.setProperty('--glare-opacity', curGlare.toFixed(3));
            scene.style.setProperty('--light-up', Math.max(0, lightShift).toFixed(3));
            scene.style.setProperty('--light-down', Math.max(0, -lightShift).toFixed(3));

            const settled =
                !isHovering &&
                Math.abs(tgtRx - curRx) < EPS &&
                Math.abs(tgtRy - curRy) < EPS &&
                Math.abs(tgtScale - curScale) < 0.0005 &&
                Math.abs(tgtGlare - curGlare) < EPS;

            if (settled) {
                if (tilt) {
                    tilt.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
                }
                scene.style.setProperty('--glare-opacity', '0');
                scene.style.setProperty('--light-up', '0');
                scene.style.setProperty('--light-down', '0');
                rafId = null;
                return;
            }

            rafId = requestAnimationFrame(tick);
        }

        function onPointerMove(e) {
            if (prefersReducedMotion || e.pointerType === 'touch') return;
            const rect = scene.getBoundingClientRect();
            const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
            const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

            const isFlipped = scene.classList.contains('is-flipped');
            // Subtle tilt on back face so JSON remains crisp and easy to read
            const maxTilt = isFlipped ? 4.5 : 13;

            isHovering = true;
            tgtPx = px;
            tgtPy = py;
            tgtRy = (px - 0.5) * (maxTilt * 2);
            tgtRx = (0.5 - py) * (maxTilt * 2);
            tgtScale = isFlipped ? 1.008 : 1.022;
            tgtGlare = 1;

            startLoop();
        }

        function onPointerLeave() {
            isHovering = false;
            tgtRx = 0;
            tgtRy = 0;
            tgtScale = 1;
            tgtPx = 0.5;
            tgtPy = 0.5;
            tgtGlare = 0;
            startLoop();
        }

        function toggleFlip() {
            const flipped = scene.classList.toggle('is-flipped');
            scene.setAttribute('aria-pressed', flipped ? 'true' : 'false');
            if (isHovering) {
                // Re-damp tilt amplitude immediately after flip
                tgtRx *= flipped ? 0.35 : 1;
                tgtRy *= flipped ? 0.35 : 1;
                tgtScale = flipped ? 1.008 : 1.022;
                startLoop();
            }
        }

        function onClick(e) {
            // Do not flip if user clicked Copy button or is selecting code text
            if (e.target.closest('[data-no-flip]')) return;
            const sel = window.getSelection && window.getSelection().toString();
            if (sel && sel.length > 0) return;
            toggleFlip();
        }

        function onKeyDown(e) {
            if (e.target.closest('[data-no-flip]')) return;
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFlip();
            }
        }

        scene.addEventListener('pointermove', onPointerMove);
        scene.addEventListener('pointerleave', onPointerLeave);
        scene.addEventListener('click', onClick);
        scene.addEventListener('keydown', onKeyDown);

        return {
            destroy() {
                if (rafId !== null) cancelAnimationFrame(rafId);
                scene.removeEventListener('pointermove', onPointerMove);
                scene.removeEventListener('pointerleave', onPointerLeave);
                scene.removeEventListener('click', onClick);
                scene.removeEventListener('keydown', onKeyDown);
            }
        };
    }

    return { attach, destroyAll };
})();
