(() => {
    'use strict';

    const host = document.querySelector('.product-sequence');
    if (!host) return;

    const canvas = host.querySelector('canvas');
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return;

    const frameCount = 192;
    const frames = new Array(frameCount);
    const requested = new Set();
    const failed = new Set();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const intro = document.querySelector('#about');
    let target = 0;
    let displayed = -1;
    let activeRequests = 0;
    let started = false;

    function paint() {
        let index = target;
        if (!frames[index]) {
            for (let distance = 1; distance < frameCount; distance++) {
                if (frames[target - distance]) { index = target - distance; break; }
                if (frames[target + distance]) { index = target + distance; break; }
            }
        }
        if (!frames[index] || displayed === index) return;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.imageSmoothingQuality = "high";
        context.drawImage(frames[index], 0, 0, canvas.width, canvas.height);
        displayed = index;
        host.classList.add('sequence-ready');
    }

    function load(index) {
        if (requested.has(index)) return;
        requested.add(index);
        activeRequests++;
        const image = new Image();
        image.onload = () => {
            frames[index] = image;
            activeRequests--;
            paint();
            pump();
        };
        image.onerror = () => {
            failed.add(index);
            activeRequests--;
            pump();
        };
        image.src = `assets/rotation/${String(index).padStart(3, '0')}.webp`;
    }

    function pump() {
        if (!started) return;
        if (reduced.matches) {
            if (!requested.has(target)) load(target);
            return;
        }
        // Prioritize the current frame and neighboring frames in both directions.
        for (let distance = 0; distance < frameCount && activeRequests < 6; distance++) {
            const ahead = target + distance;
            const behind = target - distance;
            if (ahead < frameCount && !requested.has(ahead)) load(ahead);
            if (activeRequests < 6 && behind >= 0 && !requested.has(behind)) load(behind);
        }
    }

    function render() {
        const progress = window.productSequenceProgress || 0;
        target = reduced.matches ? frameCount - 1 : Math.round(progress * (frameCount - 1));
        // Begin loading ahead of the reveal, without delaying the home banner.
        if (!started && (reduced.matches || intro.getBoundingClientRect().top < innerHeight * 2)) {
            started = true;
        }
        paint();
        pump();
    }

    window.siteMotion.add(render);
    window.addEventListener('load', () => {
        started = true;
        pump();
    }, { once: true });
})();
