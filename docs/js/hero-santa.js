/* =========================================================
   CEC — Test-Mode Santa & Reindeer Sleigh on Hero Snowdrift
   Plugs into window.CEC.HeroSnow via updateAndDraw(ctx, dt, w, h, driftAt).
   Occasionally glides across the snowdrift with trotting reindeer,
   gentle slope tilt, subtle glowing Rudolph nose, and snow spray.
   ========================================================= */
(function () {
    'use strict';

    window.CEC = window.CEC || {};

    var TRAIN_LEN = 124;
    var active = false;
    var x = -TRAIN_LEN;
    var speed = 82; // px/s
    var gallopPhase = 0;
    var cooldown = 3.2; // first pass appears shortly after load for testing
    var sprays = [];

    function scheduleNext() {
        cooldown = 18 + Math.random() * 14;
    }

    function trigger(startX) {
        active = true;
        x = typeof startX === 'number' ? startX : -TRAIN_LEN - 20;
        speed = 78 + Math.random() * 18;
        sprays = [];
    }

    function spawnSpray(sx, sy) {
        if (sprays.length > 26) return;
        sprays.push({
            x: sx + (Math.random() - 0.5) * 6,
            y: sy - Math.random() * 2,
            vx: -18 - Math.random() * 26,
            vy: -14 - Math.random() * 22,
            r: 0.7 + Math.random() * 1.1,
            life: 0.45 + Math.random() * 0.35,
            age: 0
        });
    }

    function drawReindeer(ctx, rx, ry, phase, isLead) {
        ctx.save();
        ctx.translate(rx, ry);

        var legA = Math.sin(phase) * 4.2;
        var legB = Math.sin(phase + Math.PI) * 4.2;
        var bob = Math.abs(Math.sin(phase)) * -1.4;
        ctx.translate(0, bob);

        ctx.strokeStyle = 'rgba(222, 236, 250, 0.9)';
        ctx.fillStyle = 'rgba(222, 236, 250, 0.92)';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Legs (4 slender animated legs)
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        // Back legs
        ctx.moveTo(-5, -6);
        ctx.lineTo(-7 - legA * 0.6, -1);
        ctx.moveTo(-4, -6);
        ctx.lineTo(-4 - legB * 0.6, -1);
        // Front legs
        ctx.moveTo(4, -6);
        ctx.lineTo(6 + legA * 0.65, -1);
        ctx.moveTo(5, -6);
        ctx.lineTo(3 + legB * 0.65, -1);
        ctx.stroke();

        // Body
        ctx.beginPath();
        ctx.ellipse(0, -8, 6.5, 2.7, -0.06, 0, Math.PI * 2);
        ctx.fill();

        // Short tail
        ctx.beginPath();
        ctx.moveTo(-6, -9);
        ctx.lineTo(-8.5, -11);
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Neck & Head
        ctx.beginPath();
        ctx.moveTo(4.5, -9);
        ctx.lineTo(8.5, -14.5);
        ctx.lineTo(12.2, -13.5);
        ctx.lineTo(8.2, -12);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(9.5, -14, 3.1, 1.7, 0.15, 0, Math.PI * 2);
        ctx.fill();

        // Antlers
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(8.2, -15.5);
        ctx.lineTo(6.2, -20.5);
        ctx.moveTo(7.2, -18);
        ctx.lineTo(9.4, -19.5);
        ctx.moveTo(9.2, -15.5);
        ctx.lineTo(10.5, -20);
        ctx.stroke();

        // Rudolph's subtle glowing red nose on the lead deer
        if (isLead) {
            ctx.fillStyle = '#ff5a5f';
            ctx.shadowColor = 'rgba(255, 90, 95, 0.85)';
            ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.arc(12.6, -13.5, 1.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        ctx.restore();
    }

    function drawSleighAndSanta(ctx, sx, sy, slopeAngle) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(slopeAngle);

        // Curved runners
        ctx.strokeStyle = 'rgba(235, 245, 255, 0.95)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-18, -1.2);
        ctx.lineTo(14, -1.2);
        ctx.quadraticCurveTo(20, -1.2, 21, -5.8);
        ctx.stroke();

        // Runner struts
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-11, -1.2);
        ctx.lineTo(-10, -5);
        ctx.moveTo(7, -1.2);
        ctx.lineTo(8, -5);
        ctx.stroke();

        // Gift sack behind Santa
        ctx.fillStyle = 'rgba(189, 245, 121, 0.72)';
        ctx.beginPath();
        ctx.ellipse(-9.5, -10.5, 5.2, 4.4, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Santa torso + subtle red coat & hat
        ctx.fillStyle = '#e5484d';
        ctx.beginPath();
        ctx.ellipse(2.5, -11.5, 4.2, 4.8, 0.1, 0, Math.PI * 2);
        ctx.fill();

        // Santa head & beard
        ctx.fillStyle = '#f4f8fc';
        ctx.beginPath();
        ctx.arc(4, -17, 2.3, 0, Math.PI * 2);
        ctx.fill();

        // Santa hat
        ctx.fillStyle = '#e5484d';
        ctx.beginPath();
        ctx.moveTo(1.8, -18.2);
        ctx.lineTo(5.8, -18.2);
        ctx.lineTo(0.8, -22.2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0.4, -22.2, 1.1, 0, Math.PI * 2);
        ctx.fill();

        // Classic sleigh hull
        ctx.fillStyle = 'rgba(226, 238, 250, 0.94)';
        ctx.beginPath();
        ctx.moveTo(-17, -11);
        ctx.quadraticCurveTo(-15, -5, -9, -5);
        ctx.lineTo(13, -5);
        ctx.quadraticCurveTo(17.5, -5.5, 18.5, -10.5);
        ctx.lineTo(11, -9.5);
        ctx.quadraticCurveTo(6, -8.5, -2, -9.5);
        ctx.lineTo(-14, -12.5);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    function updateAndDraw(ctx, dt, width, height, driftHeightAt) {
        if (!ctx || width < 320 || height < 120) return;

        if (!active) {
            if (dt > 0) {
                cooldown -= dt;
                if (cooldown <= 0) {
                    trigger();
                }
            }
            return;
        }

        if (dt > 0) {
            x += speed * dt;
            gallopPhase += dt * 11.5;

            if (Math.random() < 0.55) {
                var tailX = x - 14;
                var tailY = height - driftHeightAt(Math.max(0, Math.min(width, tailX)));
                spawnSpray(tailX, tailY);
            }

            // Update snow spray particles
            for (var s = sprays.length - 1; s >= 0; s--) {
                var p = sprays[s];
                p.age += dt;
                if (p.age >= p.life) {
                    sprays.splice(s, 1);
                    continue;
                }
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += 45 * dt;
            }

            if (x - 40 > width + 30) {
                active = false;
                sprays = [];
                scheduleNext();
                return;
            }
        }

        var sleighX = x;
        var sampleL = Math.max(0, Math.min(width, sleighX - 14));
        var sampleR = Math.max(0, Math.min(width, sleighX + 14));
        var yL = height - driftHeightAt(sampleL);
        var yR = height - driftHeightAt(sampleR);
        var sleighY = (yL + yR) * 0.5 + 1.2;
        var slope = Math.atan2(yR - yL, Math.max(1, sampleR - sampleL));
        slope = Math.max(-0.22, Math.min(0.22, slope));

        var deerOffsets = [44, 72, 100];
        var deerPositions = [];
        for (var i = 0; i < deerOffsets.length; i++) {
            var dx = sleighX + deerOffsets[i];
            var dy = height - driftHeightAt(Math.max(0, Math.min(width, dx))) + 0.8;
            deerPositions.push({ x: dx, y: dy });
        }

        // Harness reins from sleigh to all 3 reindeer
        ctx.save();
        ctx.strokeStyle = 'rgba(215, 232, 248, 0.45)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(sleighX + 14, sleighY - 9);
        for (var r = 0; r < deerPositions.length; r++) {
            ctx.lineTo(deerPositions[r].x + 3, deerPositions[r].y - 10);
        }
        ctx.stroke();
        ctx.restore();

        // Draw snow spray behind sleigh
        for (var j = 0; j < sprays.length; j++) {
            var sp = sprays[j];
            var a = (1 - sp.age / sp.life) * 0.72;
            ctx.fillStyle = 'rgba(240, 248, 255, ' + a.toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw sleigh & Santa
        drawSleighAndSanta(ctx, sleighX, sleighY, slope);

        // Draw 3 reindeer (lead deer has tiny red nose)
        for (var d = 0; d < deerPositions.length; d++) {
            drawReindeer(
                ctx,
                deerPositions[d].x,
                deerPositions[d].y,
                gallopPhase - d * 1.15,
                d === deerPositions.length - 1
            );
        }
    }

    function reset() {
        active = false;
        sprays = [];
        cooldown = 3.2;
    }

    window.CEC.HeroSanta = {
        updateAndDraw: updateAndDraw,
        trigger: trigger,
        reset: reset,
        isActive: function () { return active; }
    };
})();
