/* Shared frame scheduler; native scrolling, time-based damping, no wheel interception. */
(() => { const jobs = []; let frame = 0, last = 0, dirty = true; const values = new Map(); let moving = false, dt = 16.67; const reduced = matchMedia('(prefers-reduced-motion: reduce)'); function sample(key, target, immediate = false) { let v = values.get(key); if (v === undefined || immediate || reduced.matches || Math.abs(v - target) < .001 || target === 0 || target === 1)
    v = target;
else {
    v += (target - v) * (1 - Math.exp(-dt / 65));
    moving = true;
} values.set(key, v); return v; } function tick(now) { frame = 0; dt = last ? Math.min(50, Math.max(1, now - last)) : 16.67; last = now; moving = false; dirty = false; for (const job of jobs)
    job(); if (moving || dirty)
    wake();
else
    last = 0; } function wake() { dirty = true; if (!frame)
    frame = requestAnimationFrame(tick); } window.siteMotion = { add(fn) { jobs.push(fn); wake(); }, sample, wake }; addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { values.clear(); wake(); }, { passive: true }); reduced.addEventListener('change', () => { values.clear(); wake(); }); })();
