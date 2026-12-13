/* RUABench — every framed window gets a macOS title bar: red / yellow / green traffic lights (and, where it helps,
   a title). The bar floats over the top of the frame like a unified macOS title bar, so no layout changes; overlays
   that sat in the top-left corner move below it (css: .has-mac). In the video player the red light closes it. */
(() => {
  'use strict';
  const WINDOWS = [
    ['.sc', ''], ['.tw-media', ''], ['.clk-media', ''], ['.glyph-screen', ''], ['.cl-card', ''], ['.cl-c', ''],
    ['.euler-card', ''], ['.lb-cta', 'ruabench.github.io/leaderboard'], ['.bib', 'ruabench.bib'],
  ];
  const bar = title => {
    const b = document.createElement('span'); b.className = 'mac-bar'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<i></i><i></i><i></i>' + (title ? `<span>${title}</span>` : '');
    return b;
  };
  function apply(root) {
    WINDOWS.forEach(([sel, title]) => (root.matches && root.matches(sel) ? [root] : []).concat([...(root.querySelectorAll ? root.querySelectorAll(sel) : [])]).forEach(el => {
      if (el.classList.contains('has-mac')) return;
      el.classList.add('has-mac'); el.prepend(bar(title));
    }));
  }
  apply(document);
  // windows built later (timing clocks, chapter glyphs) get theirs as they appear
  let q = [];
  new MutationObserver(ms => { ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && q.push(n)));
    if (q.length) requestAnimationFrame(() => { const nodes = q; q = []; nodes.forEach(apply); }); })
    .observe(document.body, { childList: true, subtree: true });

  // the player: traffic lights in its top bar, red = close (same path as the × button and Esc)
  const pl = document.querySelector('dialog.pl');
  if (pl) {
    const top = pl.querySelector('.pl-top'), x = pl.querySelector('.pl-x');
    const lights = document.createElement('div'); lights.className = 'mac-lights';
    lights.innerHTML = '<button type="button" class="ml-close" aria-label="Close"></button><i></i><i></i>';
    lights.querySelector('button').addEventListener('click', () => x && x.click());
    top.prepend(lights); pl.classList.add('has-lights');
  }
})();
