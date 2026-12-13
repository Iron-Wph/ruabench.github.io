/* RUABench — byline: hovering an affiliation lights up its authors, hovering an author lights up their affiliations */
(() => {
  'use strict';
  const sec = document.getElementById('authors'); if (!sec) return;
  const au = [...sec.querySelectorAll('.au')], af = [...sec.querySelectorAll('.aff')];
  const set = (ids) => {
    sec.classList.toggle('is-linking', !!ids);
    au.forEach(a => a.classList.toggle('is-on', !!ids && a.dataset.aff.split(' ').some(i => ids.includes(i))));
    af.forEach(a => a.classList.toggle('is-on', !!ids && ids.includes(a.dataset.aff)));
  };
  au.forEach(a => { a.addEventListener('mouseenter', () => set(a.dataset.aff.split(' '))); a.addEventListener('mouseleave', () => set(null)); });
  af.forEach(a => { a.addEventListener('mouseenter', () => set([a.dataset.aff])); a.addEventListener('mouseleave', () => set(null)); });
})();
