(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const g = window.gsap, ST = window.ScrollTrigger;

  /* 1. Hero constellation */
  const hero = $('.hero');
  if (hero) {
    const LABELS = ['Java', 'Python', 'JS', 'React', 'Node', 'MySQL', 'Mongo', 'Git'];
    const cv = document.createElement('canvas');
    cv.className = 'net'; cv.setAttribute('aria-hidden', 'true'); hero.prepend(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, nodes = [], visible = true, raf = 0;
    const mouse = { x: -999, y: -999 };

    const size = () => {
      const r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? 26 : Math.min(70, Math.round(W / 22));
      nodes = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, l: LABELS[i] || null }));
    };
    const frame = () => {
      raf = 0; if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, W, H); ctx.font = '11px ui-monospace,Menlo,Consolas,monospace';
      for (const p of nodes) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 150 && d > 0) { p.vx += dx / d * .04; p.vy += dy / d * .04; }
        p.vx *= .99; p.vy *= .99; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) { ctx.strokeStyle = `rgba(167,139,250,${(1 - d / 130) * .32})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const m = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (m < 170) { ctx.strokeStyle = `rgba(196,181,253,${(1 - m / 170) * .5})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        ctx.fillStyle = a.l ? 'rgba(196,181,253,.55)' : 'rgba(167,139,250,.75)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.l ? 2.4 : 1.6, 0, 6.283); ctx.fill();
        if (a.l) { ctx.fillStyle = 'rgba(196,181,253,.5)'; ctx.fillText(a.l, a.x + 7, a.y + 4); }
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
    size(); start();
    new ResizeObserver(size).observe(hero);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(hero);
    document.addEventListener('visibilitychange', start);
    if (fine) addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
  }

  if (!g || !ST) return;

  /* 2. Hero name reacts to cursor */
  const name = $('#name');
  if (name && fine) {
    g.delayedCall((window.__heroDelay ?? 1.15) + 2.1, () => name.classList.add('free'));
    const chars = $$('.ch', name); let px = -999, py = -999, ticking = false;
    const update = () => {
      ticking = false;
      chars.forEach(c => {
        const r = c.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py), k = Math.max(0, 1 - d / 150);
        g.to(c, { y: -k * 16, color: k > .05 ? '#C4B5FD' : '#F5F3FA', duration: .45, ease: 'power3.out', overwrite: 'auto' });
      });
    };
    name.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!ticking) { ticking = true; requestAnimationFrame(update); } });
    name.addEventListener('pointerleave', () => { px = py = -999; update(); });
  }

  /* 3. Headings decode on scroll */
  const GLYPHS = '!<>-_\\/[]{}=+*^?#01';
  $$('.h').forEach(el => {
    const text = el.textContent; el.setAttribute('aria-label', text);
    ST.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => {
      const o = { p: 0 };
      g.to(o, { p: 1, duration: 1, ease: 'power2.out',
        onUpdate: () => { const n = Math.floor(o.p * text.length); el.textContent = text.slice(0, n) + [...text.slice(n)].map(c => c === ' ' ? ' ' : GLYPHS[Math.random() * GLYPHS.length | 0]).join(''); },
        onComplete: () => { el.textContent = text; } });
    } });
  });

  /* 4. Scroll progress */
  const bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
  g.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: .3 } });

  /* 5. Card tilt and light */
  if (fine) $$('.card:not(.more),.skills article').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      g.to(el, { rotationY: (x - .5) * 8, rotationX: (.5 - y) * 8, y: -6, transformPerspective: 900, duration: .5, ease: 'power3.out', overwrite: 'auto' });
    });
    el.addEventListener('pointerleave', () => g.to(el, { rotationX: 0, rotationY: 0, y: 0, duration: .7, ease: 'power3.out', overwrite: 'auto' }));
  });
})();