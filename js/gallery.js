/* RUABench — 02 tasks as four stacks (macOS Dock "Stacks"), one per embodiment, following the official
   grouped task list (window.RONDO_GROUPS: order, numbering, names). Closed, each embodiment is a small pile of
   its rollout stills. Clicking a pile deals its cards out of the pile into a grid (FLIP: every tile starts on
   the pile, rotated like its card, and springs to its slot); Back gathers them into the pile again. A tile with
   footage previews on hover and opens the shared player (genie, js/library.js); a task without published
   footage is a "Recording" card. */
(() => {
  'use strict';
  const root = document.getElementById('gal'); if (!root) return;
  const GROUPS = window.RONDO_GROUPS || [];
  const hover = matchMedia('(hover: hover)').matches, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROT = [-7, 4, -2, 0];                                // card tilt in the pile, bottom → top
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const SETS = GROUPS.map(G => {
    const items = G.secs.flatMap(s => s.items.map(it => {
      const base = `media/${G.dir}${it.id}`, q = window.RondoFootage ? window.RondoFootage.ver(`${G.dir}${it.id}`) : '';
      return { ...it, sec: s.name, poster: it.v ? `${base}/poster.jpg${q}` : '', prev: `${base}/sm.mp4${q}`,
        open: el => window.RondoPlayer && (window.RondoPlayer.open(`${G.dir}${it.id}`, 'md', el) || window.RondoPlayer.openItem({ id: `${it.no} · ${it.id}`, name: it.name, meta: `Expert rollout · ${G.name}`, src: `${base}/md.mp4${q}`, poster: `${base}/poster.jpg${q}` }, el)) };
    }));
    return { ...G, items, nv: items.filter(i => i.v).length };
  });
  /* the same 73 configurations regrouped by primary capability (window.RONDO_CAPS / RONDO_CAP); inside a
     capability pile the dealt grid is sectioned by embodiment */
  const CAP = window.RONDO_CAP || {};
  const GLYPH = {
    TS: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>',
    PC: '<path d="M2 12h6M16 12h6M5 9l3 3-3 3M19 9l-3 3 3 3M12 4v16"/>',
    MA: '<path d="M3 19C6 9 12 5 21 5" stroke-dasharray="2.2 2.6"/><circle cx="4.5" cy="17" r="2.4"/><path d="M17 2.5L21 5l-3 3.6"/>',
    FR: '<path d="M3.5 17a8.5 8.5 0 0 1 17 0"/><path d="M12 17l4.5-5.5"/><circle cx="12" cy="17" r="1.6"/><path d="M5.5 11.5l1.4 1M18.5 11.5l-1.4 1M12 8.5v1.8"/>',
    LHP: '<circle cx="4.5" cy="18" r="2.2"/><circle cx="12" cy="11" r="2.2"/><circle cx="19.5" cy="4.5" r="2.2"/><path d="M6.2 16.4l4.1-3.8M13.7 9.4l4.1-3.3"/>',
  };
  const CSETS = (window.RONDO_CAPS || []).map(C => {
    const secs = [], items = [];
    SETS.forEach(S => { const own = S.items.filter(it => CAP[S.dir + it.id] === C.k).map(it => ({ ...it, sec: S.name }));
      if (own.length) { secs.push({ name: S.name }); items.push(...own); } });
    return { k: C.k, name: C.name, secs, items, nv: items.filter(i => i.v).length, fold: true };
  }).filter(C => C.items.length);

  root.innerHTML = `<div class="stacks">
      <div class="stack-row"><div class="stack-k">By embodiment</div><div class="stack-grid" style="--n:${SETS.length}"></div></div>
      <div class="stack-row"><div class="stack-k">By capability</div><div class="stack-grid" style="--n:${CSETS.length}"></div></div></div>
    <div class="deal" hidden><div class="deal-bar"><button type="button" class="deal-back"><span aria-hidden="true">‹</span> All tasks</button>
      <div class="deal-title"><b></b><span></span></div></div><div class="deal-grid"></div></div>`;
  const rowsEl = root.querySelectorAll('.stack-grid'), deal = root.querySelector('.deal'), grid = root.querySelector('.deal-grid');

  /* ---------- the piles: four embodiments, then five capabilities ---------- */
  [[SETS, rowsEl[0]], [CSETS, rowsEl[1]]].forEach(([sets, row]) => sets.forEach(S => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'stack' + (S.nv ? '' : ' stack--soon');
    b.setAttribute('aria-label', `${S.name}: ${S.items.length} tasks. Open.`);
    const top = S.items.filter(i => i.v).slice(0, 4).reverse();          // last appended = top of the pile
    const cards = [0, 1, 2, 3].map(i => { const it = top[i - (4 - top.length)];
      return `<span class="pc" style="--r:${ROT[i]}deg;--j:${i}">${it ? `<img alt="" src="${it.poster}" loading="lazy" decoding="async">` : ''}</span>`; }).join('');
    if (S.fold) {                                             // a macOS folder: back with tab, papers, front flap
      b.className += ' fold';
      const docs = S.items.filter(i => i.v).slice(0, 3).map((it, i) => `<span class="fd-doc" style="--i:${i}"><img alt="" src="${it.poster}" loading="lazy" decoding="async"></span>`).join('');
      b.innerHTML = `<span class="fd"><svg class="fd-back" viewBox="0 0 100 80" aria-hidden="true"><path d="M6 9.5Q6 5 10.5 5H35Q38.3 5 40.2 7.6L42.6 11H89.5Q94 11 94 15.5V73.5Q94 78 89.5 78H10.5Q6 78 6 73.5Z"/></svg>
        <span class="fd-mouth">${docs}</span>
        <span class="fd-front"><svg class="fd-glyph" viewBox="0 0 24 24" aria-hidden="true">${GLYPH[S.k] || ''}</svg></span></span>
        <span class="stack-name">${esc(S.name)}</span><span class="stack-n">${S.items.length} tasks</span>`;
    } else b.innerHTML = `<span class="pile">${cards}${S.nv ? '' : '<span class="pile-rec"><i></i>Recording</span>'}</span>
      <span class="stack-name">${esc(S.name)}</span><span class="stack-n">${S.items.length} tasks</span>`;
    // a folder first presses down and swings its flap open (anticipation), then the cards come out of its mouth
    b.addEventListener('click', () => { if (busy || cur) return;
      if (S.fold && !reduce) { b.classList.add('is-opening'); busy = true; setTimeout(() => { busy = false; open(S); }, 230); } else open(S); });
    row.appendChild(b); S.el = b;
  }));

  /* ---------- a tile in the dealt grid ---------- */
  function tile(it) {
    const a = document.createElement(it.v ? 'button' : 'div');
    a.className = 'gt' + (it.v ? '' : ' gt--rec');
    const cap = `<span class="gt-cap"><b>${esc(it.name)}</b><i>${esc(it.no)} · ${esc(it.id)}</i></span>`;
    if (!it.v) {
      a.innerHTML = `<span class="gt-in"><span class="gt-rec"><i></i>Recording</span>${cap}</span>`;
      return a;
    }
    a.type = 'button';
    a.setAttribute('aria-label', `${it.no} ${it.id}: ${it.name}. Watch the rollout.`);
    a.innerHTML = `<span class="gt-in"><img alt="" decoding="async" src="${it.poster}">${cap}</span>`;
    let v = null;
    if (hover) {
      a.addEventListener('pointerenter', () => {
        if (!root.classList.contains('is-open')) return;
        if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.src = it.prev; a.firstChild.insertBefore(v, a.querySelector('.gt-cap')); }
        v.play().catch(() => {}); a.classList.add('is-live');
      });
      a.addEventListener('pointerleave', () => { if (v) v.pause(); a.classList.remove('is-live'); });
    }
    a.addEventListener('click', () => { if (v) v.pause(); a.classList.remove('is-live'); it.open(a); });
    return a;
  }

  /* ---------- deal out / gather in ---------- */
  let cur = null, busy = false;
  const pileOf = S => S.el.querySelector('.pile, .fd-mouth');
  const colsFor = n => n <= 5 ? n : n <= 12 ? 5 : 8;
  // transform that puts a tile exactly over the pile's top card
  function onPile(tileR, pileR, i, fold) {
    const s = pileR.width / tileR.width * (fold ? .62 : 1);
    const dx = pileR.left + pileR.width / 2 - (tileR.left + tileR.width / 2), dy = pileR.top + pileR.height / 2 - (tileR.top + tileR.height / 2);
    return `translate(${dx}px, ${dy}px) scale(${s}) rotate(${i < 4 && !fold ? ROT[3 - i] : 0}deg)`;
  }
  function open(S) {
    if (busy || cur) return; busy = true; cur = S;
    const pileR = pileOf(S).getBoundingClientRect();
    grid.innerHTML = ''; grid.style.setProperty('--cols', colsFor(S.items.length));
    const tiles = []; let sec;
    S.items.forEach(it => {
      if (S.secs.length > 1 && it.sec !== sec) { sec = it.sec; const h = document.createElement('div'); h.className = 'deal-sec'; h.textContent = sec; grid.appendChild(h); }
      const t = tile(it); tiles.push(t); grid.appendChild(t);
    });
    deal.querySelector('.deal-title b').textContent = S.name;
    deal.querySelector('.deal-title span').textContent = `${S.items.length} tasks`;
    deal.hidden = false; root.classList.add('is-open'); S.el.classList.add('is-src');
    // opened from the lower (capability) row: the grid starts at the top of the gallery, so glide the page up to it
    const gTop = root.getBoundingClientRect().top;
    if (!reduce && gTop < 60) scrollTo({ top: scrollY + gTop - 120, behavior: 'smooth' });
    const n = tiles.length;
    tiles.forEach((t, i) => { const r = t.getBoundingClientRect(); t.style.transition = 'none'; t.style.transform = onPile(r, pileR, i, S.fold); t.style.opacity = i < 4 && !S.fold ? 1 : 0; t.style.zIndex = n - i; });
    grid.offsetWidth;                                         // commit the start state
    tiles.forEach((t, i) => {
      const d = reduce ? 0 : Math.min(i, 24) * 18;
      t.style.transition = reduce ? 'none' : `transform .78s cubic-bezier(.25,1.18,.4,1) ${d}ms, opacity ${S.fold ? '.18s' : '.3s'} ease ${d}ms`;
      t.style.transform = ''; t.style.opacity = '';
    });
    setTimeout(() => { tiles.forEach(t => { t.style.transition = ''; t.style.zIndex = ''; }); busy = false; deal.querySelector('.deal-back').focus({ preventScroll: true }); }, reduce ? 0 : 780 + Math.min(n, 24) * 18);
  }
  /* Gather (macOS Stacks closing): only the first four cards — the ones that form the pile — travel back;
     every other card shrinks a little where it is and fades out row by row, so nothing crosses the screen.
     If the visitor has scrolled down the grid, the page first glides back so the pile is in view. */
  function close() {
    if (busy || !cur) return; busy = true; const S = cur;
    const top = root.getBoundingClientRect().top, navH = 90;
    const needScroll = !reduce && (top < navH - 4 || top > innerHeight * .4);
    if (needScroll) scrollTo({ top: scrollY + top - navH - 30, behavior: 'smooth' });
    setTimeout(() => gather(S), needScroll ? 420 : 0);
  }
  function gather(S) {
    const tiles = [...grid.querySelectorAll('.gt')], n = tiles.length;
    const pileR = pileOf(S).getBoundingClientRect();        // the pile sits under the grid while open
    const rows = new Map(); tiles.forEach(t => { const y = Math.round(t.getBoundingClientRect().top); rows.set(y, rows.size); });
    const HOME = Math.min(12, n), STEP = 35, FLY = reduce ? 0 : 520, LAST_FLY = (HOME - 1) * STEP;
    tiles.forEach((t, i) => {
      const r = t.getBoundingClientRect();
      if (i < HOME) {                                         // the first twelve fly home, deepest first; the top four
        const d = reduce ? 0 : (HOME - 1 - i) * STEP + 60;    // land last and form the pile, the others fade as they land
        t.style.zIndex = 50 - i;
        const fades = i >= 4 || S.fold;
        t.style.transition = reduce ? 'none' : `transform ${FLY}ms cubic-bezier(.45,0,.15,1) ${d}ms` + (fades ? `, opacity .2s ease ${d + FLY - 160}ms` : '');
        t.style.transform = onPile(r, pileR, i, S.fold);
        if (fades) t.style.opacity = 0;
      } else {                                                // the rest: settle and fade in place, row by row
        const d = reduce ? 0 : Math.min(rows.get(Math.round(r.top)), 6) * 28;
        t.style.transition = reduce ? 'none' : `transform .3s ease ${d}ms, opacity .22s ease ${d}ms`;
        t.style.transform = 'scale(.94)'; t.style.opacity = 0;
      }
    });
    root.classList.add('is-closing');
    setTimeout(() => {
      root.classList.remove('is-open', 'is-closing'); S.el.classList.remove('is-src', 'is-opening');
      deal.hidden = true; grid.innerHTML = ''; cur = null; busy = false; S.el.focus({ preventScroll: true });
    }, reduce ? 0 : FLY + LAST_FLY + 80);
  }
  deal.querySelector('.deal-back').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur && !document.querySelector('dialog.pl[open]')) close(); });
})();
