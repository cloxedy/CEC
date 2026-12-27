/* =========================================================
   CEC — Exact WebGL2 Port of Figma Pattern Refraction Shader
   Node 18:222 (CodeComponentId_8b149d5270f8d80ad8281db6fa72c4f467bb4ab2_8363)
   Params: {
     iorDispersion: 4, frost: 0,
     centerHandle: { x: 50, y: 50, radius: 64, angle: 45 },
     amount: 50, patternType: 0 (Lenticular),
     seamlessness: 0, pixelWrapMode: 0 (Zero)
   }
   Input shape: 500x244, border 23px solid #ffffff, border-radius 19px
   ========================================================= */

window.CEC = window.CEC || {};

window.CEC.RefractShader = (() => {
    const LOGICAL_W = 500;
    const LOGICAL_H = 244;

    function buildInputCanvas(scale) {
        const w = Math.round(LOGICAL_W * scale);
        const h = Math.round(LOGICAL_H * scale);
        const src = document.createElement('canvas');
        src.width = w;
        src.height = h;
        const ctx = src.getContext('2d');

        const rOuter = 19 * scale;
        const border = 23 * scale;
        const rInner = Math.max(0, rOuter - border);

        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#ffffff';

        // Outer rounded rect (500x244, r=19)
        ctx.beginPath();
        ctx.roundRect(0, 0, w, h, rOuter);
        ctx.fill();

        // Punch out inner hole (border = 23px -> inner corners sharp since 19 - 23 < 0)
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        if (rInner > 0) {
            ctx.roundRect(border, border, w - border * 2, h - border * 2, rInner);
        } else {
            ctx.rect(border, border, w - border * 2, h - border * 2);
        }
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';

        return src;
    }

    function render(canvas) {
        if (!canvas) return;
        const renderScale = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
        const physW = Math.round(LOGICAL_W * renderScale);
        const physH = Math.round(LOGICAL_H * renderScale);
        canvas.width = physW;
        canvas.height = physH;

        const srcCanvas = buildInputCanvas(renderScale);
        const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false });

        if (!gl) {
            // Fallback if WebGL2 unavailable
            const ctx2d = canvas.getContext('2d');
            if (ctx2d) ctx2d.drawImage(srcCanvas, 0, 0);
            return;
        }

        const vsSource = `#version 300 es
        layout(location = 0) in vec2 a_pos;
        layout(location = 1) in vec2 a_uv;
        out vec2 v_uv;
        void main() {
            gl_Position = vec4(a_pos, 0.0, 1.0);
            v_uv = a_uv;
        }`;

        const fsSource = `#version 300 es
        precision highp float;

        in vec2 v_uv;
        out vec4 outColor;

        uniform sampler2D u_tex;
        uniform vec2 u_dims;
        uniform vec2 u_centerPos;
        uniform float u_angle;
        uniform float u_size;
        uniform float u_amount;
        uniform float u_seamlessness;
        uniform float u_iorDispersion;
        uniform float u_renderScale;

        const float PI = 3.14159265358979323846;

        float patternHeight(vec2 p, mat2 patternRotation, float invSize) {
            vec2 pos = p - u_centerPos;
            pos = patternRotation * pos;
            pos *= invSize;

            vec2 gridPos = fract(pos) * 2.0 - 1.0;
            float s = max(0.0, sin((gridPos.x * 0.5 + 0.5) * PI));
            float height = clamp(pow(s, 0.7), 0.0, 1.0);
            height *= pow(max(height, 1e-12), u_seamlessness);
            return height;
        }

        vec3 patternNormals(vec2 p, mat2 patternRotation, float invSize) {
            float height = patternHeight(p, patternRotation, invSize);
            vec2 offset = vec2(0.125, 0.0);
            float h1 = patternHeight(p + offset.xy, patternRotation, invSize);
            float v1 = patternHeight(p + offset.yx, patternRotation, invSize);
            return normalize(vec3(height - vec2(h1, v1), 0.0125));
        }

        vec4 sampleZero(vec2 pixelPos) {
            vec2 sampleUv = pixelPos / u_dims;
            if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) {
                return vec4(0.0);
            }
            return texture(u_tex, clamp(sampleUv, vec2(0.0), vec2(1.0)));
        }

        void main() {
            vec2 localPos = v_uv * u_dims;

            const int msaaSamples = 6;
            float msaaScale = 1.0 / u_renderScale;
            vec3 ray = vec3(0.0, 0.0, -1.0);
            float angleCos = cos(u_angle);
            float angleSin = sin(u_angle);
            // Column-major mat2 matching WGSL mat2x2f(angleCos, angleSin, -angleSin, angleCos)
            mat2 patternRotation = mat2(angleCos, angleSin, -angleSin, angleCos);
            float invSize = 1.0 / u_size;

            float iorR = 1.333 + u_iorDispersion;
            float iorG = 1.333;
            float iorB = 1.333 - u_iorDispersion;

            vec4 accum = vec4(0.0);

            for (int i = 0; i < msaaSamples; i++) {
                for (int j = 0; j < msaaSamples; j++) {
                    vec2 offset = vec2(float(i), float(j)) / float(msaaSamples)
                                - (float(msaaSamples) - 1.0) / float(msaaSamples) * 0.5;
                    vec2 samplePos = localPos + offset * msaaScale;

                    vec3 nor = patternNormals(samplePos, patternRotation, invSize);

                    vec3 rDirR = refract(ray, nor, iorR);
                    vec3 rDirG = refract(ray, nor, iorG);
                    vec3 rDirB = refract(ray, nor, iorB);

                    vec4 colR = sampleZero(localPos + rDirR.xy * u_amount);
                    vec4 colG = sampleZero(localPos + rDirG.xy * u_amount);
                    vec4 colB = sampleZero(localPos + rDirB.xy * u_amount);

                    accum.r += colR.r;
                    accum.g += colG.g;
                    accum.b += colB.b;
                    accum.a += max(colR.a, max(colG.a, colB.a));
                }
            }

            outColor = accum / float(msaaSamples * msaaSamples);
        }`;

        function compile(type, src) {
            const sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
                console.error('RefractShader compile error:', gl.getShaderInfoLog(sh));
                gl.deleteShader(sh);
                return null;
            }
            return sh;
        }

        const vs = compile(gl.VERTEX_SHADER, vsSource);
        const fs = compile(gl.FRAGMENT_SHADER, fsSource);
        if (!vs || !fs) return;

        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

        // Exact quad from Figma WGSL setup(): (-1, 1) -> uv (0, 0) top-left; (1, -1) -> uv (1, 1) bottom-right
        const quadData = new Float32Array([
            -1, -1, 0, 1,
             1, -1, 1, 1,
            -1,  1, 0, 0,
            -1,  1, 0, 0,
             1, -1, 1, 1,
             1,  1, 1, 0,
        ]);

        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, quadData, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);

        gl.viewport(0, 0, physW, physH);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);

        // Exact Figma render() angle (-45deg): outward hooks clip flush at y=0 and y=244 via sampleZero!
        const centerX = 0.5 * LOGICAL_W;
        const centerY = 0.5 * LOGICAL_H;
        const angle = -45.0 * (Math.PI / 180.0);
        const size = 20.0 + 0.64 * 980.0;       // 647.2
        const amount = 50.0 * 10.0;             // 500.0
        const seamlessness = 0.001;
        const iorDispersion = (4.0 / 100.0) * 0.25; // 0.01

        gl.uniform1i(gl.getUniformLocation(prog, 'u_tex'), 0);
        gl.uniform2f(gl.getUniformLocation(prog, 'u_dims'), LOGICAL_W, LOGICAL_H);
        gl.uniform2f(gl.getUniformLocation(prog, 'u_centerPos'), centerX, centerY);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_angle'), angle);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_size'), size);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_amount'), amount);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_seamlessness'), seamlessness);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_iorDispersion'), iorDispersion);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_renderScale'), renderScale);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function init() {
        render(document.getElementById('cec-refract-canvas'));
    }

    return { init, render };
})();

window.addEventListener('DOMContentLoaded', () => {
    window.CEC.RefractShader.init();
});
