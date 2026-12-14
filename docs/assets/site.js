(function () {
  // ---- mobile menu ----
  var menuBtn = document.querySelector('.menu-btn');
  menuBtn.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  document.querySelector('.main-frame').addEventListener('click', function () {
    document.body.classList.remove('nav-open');
    menuBtn.setAttribute('aria-expanded', 'false');
  });

  // keep the current page visible in the sidebar
  var cur = document.querySelector('.sidebar a[aria-current="page"]');
  if (cur) {
    var sb = document.querySelector('.sidebar');
    var r = cur.getBoundingClientRect();
    if (r.top > window.innerHeight - 80) sb.scrollTop = cur.offsetTop - window.innerHeight / 2;
  }

  // ---- TOC highlight ----
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  var heads = tocLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var guide = document.querySelector('main.guide-page');
  function onScroll() {
    var idx = 0;
    for (var i = 0; i < heads.length; i++) {
      if (heads[i] && heads[i].getBoundingClientRect().top < 120) idx = i;
    }
    // The final guide headings may be too close to the footer to reach the header.
    if (guide && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
      var target = heads.indexOf(document.querySelector('main.guide-page :target'));
      var headerHeight = document.querySelector('.header').offsetHeight;
      idx = target >= 0 && heads[target].getBoundingClientRect().top >= headerHeight ? target : heads.length - 1;
    }
    tocLinks.forEach(function (a, i) { a.classList.toggle('active', i === idx); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (guide) window.addEventListener('hashchange', onScroll);
  onScroll();

  // ---- lightbox ----
  var lb = document.querySelector('.lightbox');
  document.addEventListener('click', function (ev) {
    var img = ev.target.closest('figure.wide img');
    if (!img) return;
    lb.querySelector('img').src = img.src;
    var cap = img.parentNode.querySelector('figcaption');
    lb.querySelector('p').textContent = cap ? cap.textContent : '';
    lb.hidden = false;
  });
  lb.addEventListener('click', function () { lb.hidden = true; });

  // ---- search ----
  var modal = document.querySelector('.search-modal');
  var input = modal.querySelector('input');
  var list = modal.querySelector('.search-results');
  var index = window.SEARCH_INDEX || [];
  var selIdx = 0;

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mark(text, terms) {
    // Match raw text once. Later terms must never match markup or entities.
    if (!terms.length) return esc(text);
    var alternatives = terms.slice().sort((a, b) => b.length - a.length)
      .map(term => term.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&'));
    var regex = new RegExp(alternatives.join('|'), 'gi');
    var offset = 0, out = '';
    for (const match of text.matchAll(regex)) {
      out += esc(text.slice(offset, match.index)) + '<mark>' + esc(match[0]) + '</mark>';
      offset = match.index + match[0].length;
    }
    return out + esc(text.slice(offset));
  }
  function snippet(text, term) {
    var i = text.toLowerCase().indexOf(term);
    if (i < 0) return text.slice(0, 110) + (text.length > 110 ? '…' : '');
    var s = Math.max(0, i - 45);
    return (s > 0 ? '…' : '') + text.slice(s, s + 120) + (s + 120 < text.length ? '…' : '');
  }
  function render() {
    var q = input.value.trim().toLowerCase();
    var terms = q.split(/\s+/).filter(Boolean);
    var res = index.map(function (d) {
      var hay = (d.t + ' ' + d.g + ' ' + d.e.join(' ') + ' ' + (d.a || []).join(' ') + ' ' + d.x).toLowerCase();
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        if (hay.indexOf(terms[i]) < 0) return null;
        if ((d.a || []).some(function (id) { return id.toLowerCase() === terms[i]; })) score += 20;
        if (d.t.toLowerCase().indexOf(terms[i]) >= 0) score += 10;
        if (d.g.toLowerCase().indexOf(terms[i]) >= 0) score += 3;
        score += 1;
      }
      return { d: d, s: score };
    }).filter(Boolean);
    if (terms.length) res.sort(function (a, b) { return b.s - a.s; });
    res = res.slice(0, 40);
    if (!res.length) { list.innerHTML = '<li class="empty">' + (document.documentElement.lang === 'zh-Hans' ? '未找到相关结果 · “' : 'No results for “') + esc(q) + '”</li>'; return; }
    selIdx = 0;
    list.innerHTML = res.map(function (r, i) {
      var d = r.d;
      var meta = d.g + (d.e.length ? ' · ' + d.e.join(' ') : '');
      var snip = terms.length && d.x ? '<span class="sr-snip">' + mark(snippet(d.x, terms[terms.length - 1]), terms) + '</span>' : '';
      var no = d.n ? '<span class="sr-no">' + esc(d.n) + '</span>' : '';
      return '<li><a href="' + d.u + '"' + (i === 0 ? ' class="sel"' : '') + '>' + no + '<strong>' + mark(d.t, terms) + '</strong> <span class="sr-meta">' + esc(meta) + '</span>' + snip + '</a></li>';
    }).join('');
  }
  function openSearch() { modal.hidden = false; input.value = ''; render(); input.focus(); }
  function closeSearch() { modal.hidden = true; }
  document.querySelector('.search-btn').addEventListener('click', openSearch);
  modal.querySelector('.search-close').addEventListener('click', closeSearch);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeSearch(); });
  list.addEventListener('click', function (ev) { if (ev.target.closest('a')) closeSearch(); });
  input.addEventListener('input', render);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.hidden ? openSearch() : closeSearch(); return; }
    if (e.key === 'Escape') { closeSearch(); lb.hidden = true; return; }
    if (modal.hidden) return;
    var links = list.querySelectorAll('a');
    if (!links.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      links[selIdx].classList.remove('sel');
      selIdx = (selIdx + (e.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length;
      links[selIdx].classList.add('sel');
      links[selIdx].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault(); closeSearch(); location.href = links[selIdx].getAttribute('href');
    }
  });
})();
