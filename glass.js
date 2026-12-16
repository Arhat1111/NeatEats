/* Original procedural optical glass renderer. No external assets or libraries. */
(() => {
    'use strict';
    const hero = document.querySelector('.hero'), field = document.querySelector('.glassfield'), intro = document.querySelector('.intro'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const vs = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
    const fs = `precision highp float;
uniform vec2 size; uniform vec4 balls[7]; uniform float mode;
vec3 bg(vec2 p){float y=clamp(p.y/size.y,0.,1.); vec3 a=vec3(.35,.075,.12),b=vec3(.909804,.345098,.345098),c=vec3(.921569,.623529,.439216),d=vec3(.99,.92,.89);return y<.33?mix(a,b,smoothstep(0.,.33,y)):y<.72?mix(b,c,smoothstep(.33,.72,y)):mix(c,d,smoothstep(.72,1.,y));}
vec3 optical(vec2 p,vec4 s,vec3 behind){vec2 q=(p-s.xy)/s.z;float rr=dot(q,q);if(rr>=1.||s.w<.001)return behind;float z=sqrt(max(0.,1.-rr));vec3 n=vec3(q,z);float edge=pow(1.-z,3.2);float rim=exp(-pow((1.-sqrt(rr))*125.,1.3));float light=clamp(.55+.45*q.x-.12*q.y,0.,1.);vec3 col=behind;vec2 bend=q*s.z*(.18+.20*edge);vec3 refr=bg(p-bend);col=mix(col,refr,.28+.35*edge);col*=1.-.20*pow(1.-light,1.5)-.42*edge*(1.-light);col+=vec3(.78,.48,.38)*edge*light*.37;col=mix(col,vec3(1.,.91,.83),rim*light*.85);col=mix(col,vec3(.25,.035,.055),rim*(1.-light)*.78);float halo=exp(-pow((1.-sqrt(rr))*18.,2.));col+=vec3(.32,.17,.12)*halo*light*.42;float glint=pow(max(0.,dot(n,normalize(vec3(.85,-.42,.28)))),65.);col+=glint*vec3(.40,.27,.18);float grain=fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5;col+=grain*.004;return mix(behind,col,s.w*smoothstep(0.,1.5/s.z,1.-sqrt(rr)));}
void main(){vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);vec3 col=bg(p);for(int i=0;i<7;i++){vec4 s=balls[i];if(s.z>0.&&s.w>0.){vec2 q=(p-s.xy)/s.z;float rr=dot(q,q);if(rr<1.){float z=sqrt(1.-rr);vec2 sampleP=p-q*s.z*(.12+.25*(1.-z));vec3 through=bg(sampleP);for(int j=0;j<7;j++){if(j<i&&balls[j].z>0.)through=optical(sampleP,balls[j],through);}col=optical(p,s,mix(col,through,.66));}}}gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
    function renderer(parent, nodes) { const canvas = document.createElement('canvas'); canvas.className = 'optical-glass'; canvas.setAttribute('aria-hidden', 'true'); parent.prepend(canvas); const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false }); if (!gl) {
        canvas.remove();
        return null;
    } function shader(type, src) { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh)); return sh; } try {
        const program = gl.createProgram();
        gl.attachShader(program, shader(gl.VERTEX_SHADER, vs));
        gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fs));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(program, 'a');
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        const uSize = gl.getUniformLocation(program, 'size'), uBalls = gl.getUniformLocation(program, 'balls[0]');
        const values = new Float32Array(28), previous = new Float32Array(28).fill(NaN);
        let previousW = 0, previousH = 0;
        parent.classList.add('optical-ready');
        canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); parent.classList.remove('optical-ready'); canvas.style.display = 'none'; });
        return () => { if (gl.isContextLost())
            return; const box = parent.getBoundingClientRect(); if (!box.width || !box.height || box.bottom < 0 || box.top > innerHeight)
            return; const ratio = Math.min(devicePixelRatio || 1, 1.25, 1280 / box.width, Math.sqrt(1050000 / (box.width * box.height))), w = Math.round(box.width * ratio), h = Math.round(box.height * ratio); if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
            gl.viewport(0, 0, w, h);
        } values.fill(0); nodes.forEach((node, i) => { const r = node.getBoundingClientRect(); values.set([(r.left - box.left + r.width / 2) * ratio, (r.top - box.top + r.height / 2) * ratio, Math.max(1, r.width / 2 * ratio), Number(getComputedStyle(node).opacity)], i * 4); }); if (previousW === w && previousH === h && values.every((v, i) => Math.abs(v - previous[i]) < .08))
            return; previous.set(values); previousW = w; previousH = h; gl.uniform2f(uSize, w, h); gl.uniform4fv(uBalls, values); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    }
    catch (e) {
        canvas.remove();
        return null;
    } }
    const drawHero = renderer(hero, [...hero.querySelectorAll('.orb')]), drawField = renderer(field, [...field.querySelectorAll('.glass')]);
    const track = hero.parentElement;
    let pending = false;
    const clamp = x => Math.max(0, Math.min(1, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, seg = (p, a, b) => ease((p - a) / (b - a));
    function update() { pending = false; const r = hero.getBoundingClientRect(), t = track.getBoundingClientRect(), raw = reduced.matches ? 0 : clamp(-t.top / Math.max(1, track.offsetHeight - hero.offsetHeight)), p = siteMotion.sample("hero", raw); const w = r.width, h = r.height, move = seg(p, 0, .68), wipe = seg(raw, .20, .84); const set = (k, v) => hero.style.setProperty(k, String(v)); set('--exit-shade', .22 * move); set('--exit-copy', 1 - seg(p, .04, .42)); set('--home-copy-lift', `${-h * .15 * move}px`); set('--hero-depth', `${-h * .33 * move}px`); set('--front-depth', `${-h * .37 * move}px`); set('--rear-scale', 1 + .16 * move); set('--front-scale', 1 + .65 * move); set('--cue-opacity', 1 - seg(p, 0, .22)); const cy = 1.10 - .60 * wipe; set('--wipe-center', `${cy * 100}%`); set('--wipe-radius', `${Math.hypot(w / 2, h * Math.max(cy, 1 - cy)) * 1.025 * wipe}px`); if (wipe < .999)
        drawHero?.(); if (intro.getBoundingClientRect().top <= 0 && getComputedStyle(field.parentElement).visibility !== 'hidden')
        drawField?.(); }
    siteMotion.add(update);
})();
