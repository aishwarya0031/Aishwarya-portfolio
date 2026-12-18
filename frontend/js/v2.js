(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const dialog = (id, label, html) => {
    const d = document.createElement('dialog');
    d.id = id; d.className = 'dlg'; d.setAttribute('aria-label', label);
    d.innerHTML = `<div class="dlg-box">${html}</div>`;
    document.body.append(d);
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { root.style.overflow = ''; });
    $$('.dlg-x', d).forEach(b => b.addEventListener('click', () => d.close()));
    return d;
  };
  const openDlg = d => { d.showModal(); root.style.overflow = 'hidden'; };

  /* 1. Hero terminal (illustrative commands) */
  const term = $('#term');
  if (term) {
    const steps = [
      ['git pull origin main', ['Already up to date.']],
      ['python3 -m venv .venv', []],
      ['javac Main.java && java Main', ['Hello, World!']],
      ['npm start', ['Portfolio API running at http://localhost:5001']],
      ['git commit -m "Update portfolio"', ['1 file changed']]
    ];
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const draw = lines => { term.textContent = lines.slice(-7).join('\n'); };
    if (reduced) draw(steps.flatMap(([c, o]) => ['$ ' + c, ...o]));
    else {
      let run = 0;
      const play = async id => {
        let lines = [];
        for (const [cmd, out] of steps) {
          let typed = '$ '; lines.push(typed);
          for (const ch of cmd) { if (id !== run) return; typed += ch; lines[lines.length - 1] = typed; draw(lines); await sleep(26); }
          await sleep(350); if (id !== run) return;
          lines.push(...out); draw(lines); await sleep(1000);
        }
        await sleep(2500); if (id === run) play(id);
      };
      new IntersectionObserver(([e]) => { run++; if (e.isIntersecting) play(run); }).observe(term);
    }
  }

  /* 2. Project cards: Details button + modal */
  const cards = $$('.card:not(.more)');
  if (cards.length) {
    const pm = dialog('pm', 'Project details',
      `<button class="dlg-x" type="button" aria-label="Close">&times;</button><div class="pm-img" hidden><img alt=""></div><div class="pm-body"><h3></h3><p></p><ul class="tags"></ul><div class="pm-links"><a class="btn primary" target="_blank" rel="noopener">View on GitHub <span class="arr">&nearr;</span></a></div></div>`);
    const box = $('.pm-img', pm), img = $('img', box);
    img.addEventListener('load', () => { box.hidden = false; });
    img.addEventListener('error', () => { box.hidden = true; });
    const show = c => {
      const title = $('h3', c).textContent;
      const src = ($('.shot', c).style.getPropertyValue('--img').match(/url\(["']?(.*?)["']?\)/) || [])[1];
      box.hidden = true; img.alt = `Screenshot of ${title}`;
      if (src) img.src = src.replace(/^\.\.\//, '');
      $('h3', pm).textContent = title;
      $('.pm-body p', pm).textContent = $('.body p', c).textContent;
      $('.tags', pm).replaceChildren(...$$('.tags li', c).map(li => li.cloneNode(true)));
      $('.pm-links a', pm).href = $('a.gh', c).href;
      openDlg(pm);
    };
    cards.forEach(c => {
      const gh = $('a.gh', c), row = document.createElement('div'), b = document.createElement('button');
      row.className = 'card-actions'; b.type = 'button'; b.className = 'btn-d'; b.innerHTML = 'Details <span class="arr">+</span>';
      b.setAttribute('aria-label', `Open details for ${$('h3', c).textContent}`);
      gh.replaceWith(row); row.append(gh, b);
      b.addEventListener('click', () => show(c));
      c.addEventListener('click', e => { if (!e.target.closest('a,button')) show(c); });
    });
  }

  /* 3. Resume preview (desktop); small screens open the PDF normally */
  const rl = $('#menu a.btn.small[href$="Resume.pdf"]');
  let rd;
  if (rl) {
    const href = rl.getAttribute('href');
    rd = dialog('rd', 'Resume preview',
      `<div class="rd-bar"><h3>Resume</h3><div><a class="btn small" href="${href}" download>Download</a><a class="btn small" href="${href}" target="_blank" rel="noopener">Open in new tab</a><button class="dlg-x" type="button" aria-label="Close">&times;</button></div></div><iframe class="rd-frame" title="Resume preview"></iframe>`);
    rl.addEventListener('click', e => {
      if (matchMedia('(max-width: 720px)').matches) return;
      e.preventDefault();
      const f = $('iframe', rd); if (!f.getAttribute('src')) f.src = href + '#view=FitH';
      openDlg(rd);
    });
  }

  /* 4. Command palette: Cmd/Ctrl + K */
  const go = id => () => $('#' + id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const cmds = [['About', 'about'], ['Skills', 'skills'], ['Projects', 'projects'], ['Activity', 'github'], ['Exploring', 'exploring'], ['Contact', 'contact']]
    .filter(([, id]) => $('#' + id)).map(([label, id]) => ({ label, hint: 'Section', run: go(id) }));
  if (rl) cmds.push({ label: 'Preview resume', hint: 'Action', run: () => rl.click() });
  const cp = dialog('cp', 'Command palette',
    `<input class="cp-in" type="text" role="combobox" aria-expanded="true" aria-controls="cp-list" aria-label="Search sections" placeholder="Go to..." autocomplete="off"><ul id="cp-list" role="listbox"></ul><p class="cp-hint">Up/Down to move, Enter to open, Esc to close</p>`);
  const input = $('.cp-in', cp), list = $('#cp-list', cp);
  let shown = [], idx = 0;
  const paint = () => {
    list.replaceChildren(...shown.map((c, i) => {
      const li = document.createElement('li');
      li.id = 'cp-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(i === idx));
      li.innerHTML = `${c.label}<span>${c.hint}</span>`;
      li.addEventListener('click', () => pick(i));
      return li;
    }));
    input.setAttribute('aria-activedescendant', shown.length ? 'cp-' + idx : '');
  };
  const filter = () => { const q = input.value.trim().toLowerCase(); shown = cmds.filter(c => c.label.toLowerCase().includes(q)); idx = 0; paint(); };
  const pick = i => { const c = shown[i]; if (!c) return; cp.close(); setTimeout(c.run, 60); };
  input.addEventListener('input', filter);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!shown.length) return;
      idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; paint(); $('#cp-' + idx, list).scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { e.preventDefault(); pick(idx); }
  });
  const toggleCp = () => { if (cp.open) return cp.close(); if ($('dialog[open]')) return; input.value = ''; filter(); openDlg(cp); input.focus(); };
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggleCp(); } });
  const menu = $('#menu');
  if (menu) {
    const hint = document.createElement('button');
    hint.type = 'button'; hint.className = 'cp-btn'; hint.setAttribute('aria-label', 'Open command palette');
    hint.textContent = (/Mac|iPhone|iPad/.test(navigator.platform) ? '\u2318' : 'Ctrl') + ' K';
    hint.addEventListener('click', toggleCp);
    menu.insertBefore(hint, $('.btn.small', menu));
  }

  /* 5. Journey line fills on scroll */
  const tl = $('.tl');
  if (tl && window.gsap && window.ScrollTrigger && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.fromTo(tl, { '--fill': 0 }, { '--fill': 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 75%', end: 'bottom 60%', scrub: 0.4 } });
  }

  /* 6. Back to top */
  const up = document.createElement('button');
  up.type = 'button'; up.className = 'to-top'; up.setAttribute('aria-label', 'Back to top');
  up.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.append(up);
  let tick = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { up.classList.toggle('show', scrollY > 700); tick = false; }); } }, { passive: true });
  up.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* 7. Contribution graph tooltip */
  const graph = $('#graph');
  if (graph) {
    const tip = document.createElement('div');
    tip.className = 'gh-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.append(tip);
    const fmt = t => {
      const m = t.match(/^(\d+) contributions? on (\d{4}-\d{2}-\d{2})$/); if (!m) return t;
      const n = +m[1], d = new Date(m[2] + 'T00:00:00');
      return `${n ? n + (n === 1 ? ' contribution' : ' contributions') : 'No contributions'} on ${d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}`;
    };
    let last = null, pending = 0;
    const move = e => {
      const r = e.target.closest && e.target.closest('rect');
      if (!r || !graph.contains(r)) { tip.hidden = true; return; }
      const t = r.querySelector('title'); if (t) { r.dataset.t = t.textContent.trim().replace(/\s+/g, ' '); t.remove(); }
      if (!r.dataset.t) return;
      tip.textContent = fmt(r.dataset.t); tip.hidden = false; last = e;
      if (!pending) pending = requestAnimationFrame(() => {
        pending = 0; const w = tip.offsetWidth;
        tip.style.transform = `translate(${Math.min(Math.max(8, last.clientX - w / 2), innerWidth - w - 8)}px,${last.clientY - 44}px)`;
      });
    };
    graph.addEventListener('pointermove', move);
    graph.addEventListener('pointerdown', move);
    graph.addEventListener('pointerleave', () => { tip.hidden = true; });
  }

  /* 8. Contact success animation (only when main.js marks the request successful) */
  const form = $('#form'), status = $('#status');
  if (form && status) {
    new MutationObserver(() => {
      if (!status.classList.contains('ok') || $('.sent', form)) return;
      const o = document.createElement('div');
      o.className = 'sent';
      o.innerHTML = '<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 14-16"/></svg><h3>Message sent</h3><p>Thanks for reaching out.</p><button type="button" class="btn ghost">Send another</button>';
      form.append(o);
      const b = $('button', o); b.focus();
      b.addEventListener('click', () => { o.remove(); const n = form.elements.name; if (n) n.focus(); });
    }).observe(status, { attributes: true, attributeFilter: ['class'] });
  }
})();