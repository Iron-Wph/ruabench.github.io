/* Visit counter (busuanzi). The busuanzi server often answers 502 (about 4 in 10 requests) or cannot be
   reached on overseas routes; neither counts the visit (tested), so retrying does not double-count. */
(function () {
  var tries = 0, done = false;
  function fill(d) {
    done = true;
    ['site_pv', 'site_uv', 'page_pv'].forEach(function (k) {
      var v = document.getElementById('busuanzi_value_' + k), c = document.getElementById('busuanzi_container_' + k);
      if (v && d[k] != null) v.textContent = d[k];
      if (c) c.style.display = 'inline';
    });
  }
  function go() {
    if (done || tries >= 6) return;
    tries++;
    var cb = 'BusuanziCallback_' + Math.floor(Math.random() * 1e12), s = document.createElement('script');
    window[cb] = function (d) {
      var f = function () { fill(d); };
      document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f();
      s.remove();
    };
    s.src = 'https://busuanzi.ibruce.info/busuanzi?jsonpCallback=' + cb;
    s.referrerPolicy = 'no-referrer-when-downgrade';
    s.onerror = function () { s.remove(); setTimeout(go, 600 * tries); };
    document.head.appendChild(s);
  }
  go();
})();
