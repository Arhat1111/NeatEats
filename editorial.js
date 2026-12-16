(() => {
    'use strict';
    const section = document.querySelector('.product-editorial'), chapters = [...section.querySelectorAll('.chapter')], count = section.querySelector('.chapter-count'), motion = matchMedia('(prefers-reduced-motion: reduce)'), short = matchMedia('(max-height:600px) and (max-width:760px)');
    const clamp = x => Math.max(0, Math.min(1, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
    let pending = false;
    function render() { pending = false; if (motion.matches || short.matches) {
        chapters.forEach(c => { c.removeAttribute('inert'); c.removeAttribute('aria-hidden'); });
        return;
    } const p = siteMotion.sample("editorial", clamp(-section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - innerHeight))), a = ease((p - .19) / .21), b = ease((p - .61) / .21), mobile = innerWidth <= 760; const set = (k, v) => section.style.setProperty(k, v); set('--progress', p); set('--art-y', `${Math.sin(p * Math.PI * 2) * (mobile ? 12 : 42)}px`); set('--art-rot', `${mix(-12, 9, a) - 17 * b}deg`); set('--art-scale', mix(1, 1.18, a) - .23 * b); set('--disc-y', `${(p - .5) * (mobile ? 30 : 110)}px`); set('--disc-scale', 1 + .16 * Math.sin(p * Math.PI)); set('--word-y', `${(p - .5) * (mobile ? -35 : -130)}px`); const rgb = [235, 159, 112].map((x, i) => Math.round(mix(x, [232, 88, 88][i], a) - b * ([0, -38, -22][i]))); set('--art-bg', `rgb(${rgb.join(',')})`); const opacity = [1 - a, a * (1 - b), b], active = p < .295 ? 0 : p < .715 ? 1 : 2; chapters.forEach((c, i) => { c.style.opacity = opacity[i]; c.style.visibility = opacity[i] > .001 ? 'visible' : 'hidden'; c.style.transform = `translateY(${i === 0 ? -45 * a : i === 1 ? 45 * (1 - a) - 45 * b : 45 * (1 - b)}px)`; c.style.pointerEvents = i === active ? 'auto' : 'none'; c.toggleAttribute('inert', i !== active); c.setAttribute('aria-hidden', String(i !== active)); }); count.textContent = String(active + 1).padStart(2, '0'); }
    siteMotion.add(render);
    short.addEventListener("change", siteMotion.wake);
})();
