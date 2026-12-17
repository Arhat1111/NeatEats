'use strict';
const $ = s => document.querySelector(s), clamp = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, seg = (p, a, b) => ease((p - a) / (b - a));
const nav = $('#nav'), menu = $('.menu'), links = $('#links'), intro = $('.intro'), pin = $('.intro-pin'), detailsSection = $('#details'), glass = [...document.querySelectorAll('.glass')], reduced = matchMedia('(prefers-reduced-motion: reduce)');
function closeMenu() { menu.setAttribute('aria-expanded', 'false'); links.classList.remove('open'); menu.textContent = 'Menu'; }
menu.addEventListener('click', () => { if (links.classList.contains('open'))
    return closeMenu(); menu.setAttribute('aria-expanded', 'true'); links.classList.add('open'); menu.textContent = 'Close menu'; });
links.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape')
    closeMenu(); });
const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) {
    e.target.classList.add('visible');
    observer.unobserve(e.target);
} }), { threshold: .1 });
document.querySelectorAll('.reveal').forEach(e => observer.observe(e));
const progress = el => clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight));
const style = (el, props) => Object.assign(el.style, props);
let queued = false;
function render() {
    queued = false;
    const h = innerHeight, w = innerWidth, raw = progress(intro), p = siteMotion.sample("intro", raw);
    nav.classList.toggle('light', detailsSection.getBoundingClientRect().top < 40 && $('#contact').getBoundingClientRect().top > 40);
    if (reduced.matches) {
        pin.style.background = "";
        $(".intro-copy").style.opacity = "";
        $(".intro-copy").style.transform = "";
        return;
    }
    // The first screen scrolls away intact; a diamond grows out of the second screen.
    const top = intro.getBoundingClientRect().top, entry = clamp(1 - top / h);
    pin.style.background = top <= 0 ? "#a52e3b" : "transparent";
    const arrival = seg(entry, .50, .94), a = seg(p, .04, .29), cy = mix(110, 50, a), r = mix(0, 110, a);
    style($('.gateway'), { visibility: a > .0001 ? 'visible' : 'hidden', clipPath: `polygon(50% ${cy - r}%, ${50 + r * h / w}% ${cy}%, 50% ${cy + r}%, ${50 - r * h / w}% ${cy}%)` });
    if (a > .985)
        style($('.gateway'), { visibility: a > .0001 ? 'visible' : 'hidden', clipPath: 'inset(0)' });
    style($('.intro-copy'), { transform: `translate(-50%,${-50 - 35 * seg(p, .03, .22)}%)`, opacity: arrival * (1 - seg(p, .11, .27)) });
    // A single circle divides, changes axis, and gives way to a field of spheres.
    const split = seg(p, .25, .39), turn = seg(p, .39, .50), scatter = seg(p, .50, .68), vanish = seg(p, .65, .77), unit = Math.min(h, w * 1.15);
    const poses = [[0, 0, .83], [-.25, 0, .77], [.25, 0, .77], [-.72, -.23, .93], [.65, -.33, .35], [.46, .36, .72], [-.19, .58, .26]];
    glass.forEach((g, i) => { let x, y, d, o; if (i === 0) {
        x = 0;
        y = 0;
        d = .83;
        o = 1 - split;
    }
    else if (i < 3) {
        let sign = i === 1 ? -1 : 1;
        x = mix(sign * .25, -sign * .17, turn) * split;
        y = sign * .28 * turn;
        d = mix(.77, .56, turn);
        x = mix(x, poses[i][0], scatter);
        y = mix(y, i === 1 ? -.12 : .12, scatter);
        o = split;
    }
    else {
        [x, y, d] = poses[i];
        o = scatter;
    } if (i === 1 || i === 2)
        d = mix(d, .48, scatter); d *= unit; style(g, { width: unit + 'px', height: unit + 'px', transform: `translate(calc(-50% + ${x * unit}px),calc(-50% + ${y * unit}px)) scale(${d / unit})`, opacity: o * (1 - vanish) }); });
    // The product footage is scrubbed by the same scroll timeline as the surrounding scene.
    // Macro reveal and pullback into the optical frame.
    const enter = seg(p, .655, .705);
    const pullback = seg(p, .675, .855);
    const rotation = clamp((p - .68) / .26);
    const copy = seg(p, .49, .59);
    const scene = $('.product-scene');
    scene.style.opacity = enter;
    scene.style.setProperty('--bottle-zoom', mix(3.15, 1, pullback));
    scene.style.setProperty('--bottle-offset', `${mix(10, 0, pullback)}%`);
    scene.style.setProperty('--frame-reveal', seg(p, .77, .90));
    scene.style.setProperty('--frame-depth', mix(1.32, 1, seg(p, .77, .90)));
    window.productSequenceProgress = rotation;
    style($('.stage-copy'), { opacity: copy, transform: `translateY(${(1 - copy) * 35}px)` });
    style($('.stage-facts'), { opacity: seg(p, .58, .89) });
}
siteMotion.add(render);
document.querySelectorAll('a[href="#product"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: intro.offsetTop + (intro.offsetHeight - innerHeight) * .94, behavior: reduced.matches ? 'auto' : 'smooth' }); }));
document.querySelectorAll('a[href="#about"]').forEach(a => a.addEventListener('click', e => { if (reduced.matches)
    return; e.preventDefault(); history.replaceState(null, '', '#about'); window.scrollTo({ top: window.scrollY + intro.getBoundingClientRect().top, behavior: 'smooth' }); }));
