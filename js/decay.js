/* RUABench — main result (paper, Sec. 5.2 and Table 5): SR and subtask Score of every evaluated system under the
   four timing modes, per embodiment. Robot-use agents fall steeply as the clock speeds up; end-to-end policies stay
   nearly flat, so the ranking flips by Online-Real-Time. Numbers are copied verbatim from Table 5. */
(() => {
  'use strict';
  const svg = document.getElementById('dc-chart'); if (!svg) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

  const MODES = [['Offline', ''], ['Online-Slow', '\\rho = 0.125'], ['Online-Medium', '\\rho = 0.25'], ['Online-Real-Time', '\\rho = 1']];
  // [name, policy?, SR × 4 modes, Score × 4 modes]  (Table 5; Offline, Slow, Medium, Real-Time)
  const T = {
    'Single-arm gripper': [
      ['GPT-6.2 Astra', 0, [13.81, 8.41, 9.21, 2.22], [30.03, 23.12, 23.64, 10.76]],
      ['Claude Opus 5.5', 0, [16.67, 4.76, 7.14, 4.76], [28.57, 18.90, 19.40, 10.36]],
      ['Qwen4-Max', 0, [2.70, 2.06, 0.95, 0.16], [10.43, 7.68, 4.98, 2.65]],
      ['MiniMax-M4', 0, [2.22, 1.43, 0.48, 0.63], [10.91, 6.57, 4.58, 2.51]],
      ['DeepSeek-V4.1-Flash', 0, [1.27, 0.79, 0.48, 0.00], [5.08, 3.96, 2.90, 1.29]],
      ['π0.5', 1, [5.71, 6.19, 4.44, 5.87], [17.18, 17.19, 16.55, 16.33]],
      ['FastWAM', 1, [2.22, 2.38, 2.38, 2.38], [7.71, 7.44, 7.46, 6.55]],
      ['GR00T N1.7', 1, [1.27, 1.59, 1.75, 1.36], [6.63, 7.07, 6.92, 6.36]],
    ],
    'Dual-arm gripper': [
      ['GPT-6.2 Astra', 0, [4.44, 1.85, 0.37, 0.00], [16.28, 7.59, 4.21, 1.94]],
      ['Claude Opus 5.5', 0, [5.56, 0.00, 0.00, 0.00], [11.88, 3.89, 11.33, 6.39]],
      ['MiniMax-M4', 0, [1.11, 0.00, 0.00, 0.00], [6.34, 3.24, 2.82, 2.56]],
      ['Qwen4-Max', 0, [1.11, 0.00, 0.00, 0.00], [5.55, 2.61, 2.56, 2.56]],
      ['DeepSeek-V4.1-Flash', 0, [0.00, 0.00, 0.00, 0.00], [1.28, 3.07, 2.69, 2.61]],
      ['π0.5', 1, [8.15, 7.41, 6.30, 5.19], [23.04, 22.61, 21.28, 19.35]],
      ['FastWAM', 1, [1.85, 1.11, 1.48, 0.37], [8.84, 7.93, 8.06, 6.21]],
      ['GR00T N1.7', 1, [0.00, 0.00, 0.00, 0.00], [5.81, 6.51, 6.31, 5.17]],
    ],
    'Single-arm dexterous hand': [
      ['GPT-6.2 Astra', 0, [5.83, 0.00, 0.00, 0.00], [13.99, 5.11, 5.35, 3.64]],
      ['Claude Opus 5.5', 0, [0.00, 0.00, 0.00, 0.00], [13.12, 15.00, 2.50, 6.25]],
      ['Qwen4-Max', 0, [0.00, 0.00, 0.00, 0.00], [3.62, 2.22, 1.67, 3.05]],
      ['MiniMax-M4', 0, [0.00, 0.00, 0.00, 0.00], [3.06, 2.47, 1.50, 1.84]],
      ['DeepSeek-V4.1-Flash', 0, [0.00, 0.00, 0.00, 0.00], [1.71, 1.64, 0.96, 1.29]],
      ['π0.5', 1, [0.00, 1.67, 4.17, 0.00], [5.58, 7.04, 6.92, 0.25]],
      ['GR00T N1.7', 1, [1.67, 0.83, 0.83, 0.83], [10.13, 9.21, 8.30, 3.29]],
    ],
    'Dual-arm dexterous hand': [
      ['Claude Opus 5.5', 0, [0, 0, 0, 0], [22.80, 5.40, 6.80, 6.00]],
      ['GPT-6.2 Astra', 0, [0, 0, 0, 0], [7.61, 7.24, 4.80, 1.87]],
      ['MiniMax-M4', 0, [0, 0, 0, 0], [7.71, 5.95, 5.87, 1.80]],
      ['Qwen4-Max', 0, [0, 0, 0, 0], [4.97, 5.12, 3.27, 0.00]],
      ['DeepSeek-V4.1-Flash', 0, [0, 0, 0, 0], [4.73, 5.51, 2.20, 0.13]],
    ],
  };
  const EMB = Object.keys(T), METRICS = [['Score', 3], ['SR', 2]];
  let emb = EMB[0], met = 0, hot = null;

  const segEmb = document.getElementById('dc-emb'), segMet = document.getElementById('dc-met');
  const read = document.getElementById('dc-read');
  segEmb.innerHTML = EMB.map((e, i) => `<button type="button" class="${i ? '' : 'is-on'}">${e}</button>`).join('');
  segMet.innerHTML = METRICS.map(([m], i) => `<button type="button" class="${i ? '' : 'is-on'}">${m === 'SR' ? 'Success rate' : 'Subtask score'}</button>`).join('');
  const pick = (seg, i) => seg.querySelectorAll('button').forEach((b, j) => b.classList.toggle('is-on', i === j));
  segEmb.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = [...segEmb.children].indexOf(b); pick(segEmb, i); emb = EMB[i]; hot = null; draw(true); });
  segMet.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = [...segMet.children].indexOf(b); pick(segMet, i); met = i; draw(true); });

  const W = 1200, H = 470, L = 56, R = 250, TOP = 34, B = 66;
  const X = i => L + (W - L - R) * i / 3;
  const nice = m => m <= 10 ? 10 : m <= 20 ? 20 : m <= 25 ? 25 : m <= 30 ? 30 : m <= 40 ? 40 : 50;
  const fmt = v => v.toFixed(2);
  const best = (rows, pol, k) => rows.filter(r => r[1] === pol).sort((a, b) => b[k][0] - a[k][0])[0];

  function draw(animate) {
    const rows = T[emb], k = METRICS[met][1];
    const top = nice(Math.max(...rows.flatMap(r => r[k])) * 1.05);
    const Y = v => TOP + (H - TOP - B) * (1 - v / top);
    const ba = best(rows, 0, k), bp = best(rows, 1, k);
    svg.innerHTML = '';
    const g0 = el('g', {}, svg);
    const step = top % 10 === 0 && top > 10 ? 10 : 5;
    for (let t = 0; t <= top + 1e-9; t += step) {
      el('line', { x1: L, x2: W - R + 14, y1: Y(t), y2: Y(t), class: 'eu-grid' }, g0);
      el('text', { x: L - 30, y: Y(t) + 4, 'text-anchor': 'end', class: 'eu-t' }, g0).textContent = Math.round(t);
    }
    MODES.forEach(([m], i) => {
      el('line', { x1: X(i), x2: X(i), y1: TOP, y2: H - B, class: 'dc-col' }, g0);
      el('text', { x: X(i), y: H - B + 24, 'text-anchor': 'middle', class: 'eu-t dc-mode' }, g0).textContent = m;
      if (MODES[i][1]) el('text', { x: X(i), y: H - B + 42, 'text-anchor': 'middle', class: 'eu-t dc-rho' }, g0).textContent = MODES[i][1].replace('\\rho', 'ρ');
    });
    el('text', { x: L - 30, y: TOP - 16, 'text-anchor': 'end', class: 'eu-t' }, g0).textContent = met ? 'SR (%)' : 'Score';
    // thin lines first, the two leaders on top
    const order = [...rows].sort((a, b) => (a === ba || a === bp) - (b === ba || b === bp));
    const labels = [];
    order.forEach((r, n) => {
      const lead = r === ba || r === bp, pol = r[1];
      const g = el('g', { class: `dc-line ${pol ? 'is-pol' : 'is-agent'}${lead ? ' is-lead' : ''}`, tabindex: 0 }, svg);
      const d = r[k].map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
      el('path', { d, class: 'dc-hit' }, g);
      const p = el('path', { d, class: 'dc-path' }, g);
      r[k].forEach((v, i) => el('circle', { cx: X(i), cy: Y(v), r: lead ? 4.5 : 3, class: 'dc-pt', style: `--d:${i}` }, g));
      if (lead) r[k].forEach((v, i) => { const other = r === ba ? bp : ba, up = !other || v >= other[k][i];
        el('text', { x: X(i), y: Y(v) + (up ? -13 : 22), 'text-anchor': 'middle', class: 'eu-t dc-val' }, g).textContent = fmt(v); });
      labels.push({ y: Y(r[k][3]), name: r[0], g, lead, pol });
      if (animate && !reduce) { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.getBoundingClientRect(); p.style.transition = `stroke-dashoffset 1.1s cubic-bezier(.5,0,.2,1) ${n * 40}ms`; p.style.strokeDashoffset = 0; }
      g.addEventListener('pointerenter', () => setHot(r)); g.addEventListener('focus', () => setHot(r));
      g.addEventListener('pointerleave', () => setHot(null)); g.addEventListener('blur', () => setHot(null));
      r.g = g;
    });
    // end labels on the right, nudged apart so they never overlap
    labels.sort((a, b) => a.y - b.y);
    for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 16);
    const over = labels.length ? labels[labels.length - 1].y - (H - B) : 0;
    if (over > 0) { labels.forEach(l => l.y -= over); for (let i = labels.length - 2; i >= 0; i--) labels[i].y = Math.min(labels[i].y, labels[i + 1].y - 16); }
    labels.forEach(l => { el('text', { x: W - R + 22, y: l.y + 4, class: `eu-t dc-name${l.lead ? ' is-lead' : ''}${l.pol ? ' is-pol' : ''}` }, l.g).textContent = l.name; });
    // readout: how far the best agent and the best policy move from Offline to Real-Time
    const drop = r => r && r[k][0] ? Math.round((r[k][3] - r[k][0]) / r[k][0] * 100) : 0;
    const cell = (who, r) => r ? `<div><span>${who} · ${r[0]}</span><b>${fmt(r[k][0])} → ${fmt(r[k][3])}</b>${r[k][0] ? `<em>${drop(r) > 0 ? '+' : ''}${drop(r)}%</em>` : ''}</div>` : '';
    read.innerHTML = cell('Best agent', ba) + cell('Best policy', bp) +
      `<p>${bp ? (bp[k][3] > ba[k][3] ? `Under Online-Real-Time, ${bp[0]} overtakes every agent.` : `Agents keep the lead on this embodiment.`) : 'No end-to-end policy is evaluated on this embodiment.'}</p>`;
  }
  function setHot(r) { hot = r; svg.classList.toggle('has-hot', !!r); T[emb].forEach(x => x.g && x.g.classList.toggle('is-hot', x === r)); }

  let shown = false;
  draw(false); svg.classList.add('is-wait');
  new IntersectionObserver(es => { if (es[0].isIntersecting && !shown) { shown = true; svg.classList.remove('is-wait'); draw(true); } }, { threshold: .35 }).observe(svg);
})();
