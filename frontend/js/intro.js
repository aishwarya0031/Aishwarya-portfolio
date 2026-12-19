(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;
  const root = document.documentElement, g = window.gsap;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !g) { window.__heroDelay = reduced ? 0 : 0.2; intro.remove(); return; }
  window.__heroDelay = 2.5;
  root.classList.add('intro-on'); root.style.overflow = 'hidden';

  const $ = s => intro.querySelector(s), $$ = s => [...intro.querySelectorAll(s)];
  const mark = $('#iMark'), num = $('#iNum'), bar = $('.i-line b'), name = $('#iName');
  name.innerHTML = [...name.textContent].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');

  const counter = { v: 0 };
  const paint = () => { num.textContent = String(Math.round(counter.v)).padStart(3, '0'); g.set(bar, { scaleX: counter.v / 100 }); };

  g.set($$('.i-nodes circle'), { scale: 0, transformOrigin: '50% 50%' });
  g.set($('.i-ring'), { transformOrigin: '50% 50%' });

  /* Build: grid, construction guides, letter strokes, then the signature bridge */
  const tl = g.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.i-grid', { opacity: 1, duration: 0.6 }, 0)
    .to($$('.g'), { strokeDashoffset: 0, duration: 0.9, stagger: 0.06, ease: 'power2.inOut' }, 0.1)
    .to($$('.i-nodes circle'), { opacity: 1, scale: 1, duration: 0.4, stagger: 0.05, ease: 'back.out(3)' }, 0.5)
    .to([$('.i-a'), $('.i-d')], { strokeDashoffset: 0, duration: 0.85, stagger: 0.15, ease: 'power2.inOut' }, 0.55)
    .to($('.i-bridge'), { strokeDashoffset: 0, duration: 0.4, ease: 'power3.inOut' }, 1.35)
    .fromTo($('.i-ring'), { opacity: 0.9, scale: 0.4 }, { opacity: 0, scale: 3.2, duration: 0.6 }, 1.7)
    .from($$('.i-name span'), { yPercent: 120, duration: 0.6, stagger: 0.02 }, 1.3)
    .from('.i-sub', { opacity: 0, y: 8, duration: 0.5 }, 1.55)
    .to('.i-guides', { opacity: 0.4, duration: 0.5 }, 1.7)
    .to(counter, { v: 99, duration: 1.9, ease: 'power1.inOut', onUpdate: paint }, 0);

  const ready = new Promise(res => {
    if (document.readyState === 'complete') res(); else addEventListener('load', res, { once: true });
    setTimeout(res, 5000);   // never block the site
  });

  /* Exit: curtain splits, mark flies to the navbar logo and swaps with it */
  let done = false;
  const exit = () => {
    if (done) return; done = true;
    counter.v = 100; paint();
    const target = document.querySelector('.brand .mark');
    const a = mark.getBoundingClientRect(), b = target && target.getBoundingClientRect();
    const out = g.timeline({ onComplete: () => { intro.remove(); root.style.overflow = ''; root.classList.remove('intro-on'); } });
    out.to($$('.i-grid,.i-name,.i-sub,.i-count,.i-skip'), { opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
       .to($$('.i-guides,.i-nodes'), { opacity: 0, duration: 0.3 }, 0)
       .to('.i-p.t', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, 0.25)
       .to('.i-p.b', { yPercent: 100, duration: 0.9, ease: 'power4.inOut' }, 0.25);
    if (b && b.width) {
      out.to(mark, { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), scale: b.width / a.width, duration: 0.9, ease: 'power4.inOut' }, 0.25)
         .add(() => { root.classList.remove('intro-on'); }, 1.14)
         .to(mark, { opacity: 0, duration: 0.1 }, 1.15);
    } else out.to(mark, { opacity: 0, duration: 0.4 }, 0.5);
  };

  tl.eventCallback('onComplete', () => ready.then(exit));
  const skip = () => { tl.progress(1); exit(); };
  intro.addEventListener('click', skip);
  addEventListener('keydown', e => { if (['Escape', 'Enter', ' '].includes(e.key)) skip(); }, { once: true });
})();