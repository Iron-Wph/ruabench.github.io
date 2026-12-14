/* Byline backdrop: a static wall of task stills behind the author card (no motion). */
(() => {
  const wall = document.querySelector('.bl-wall');
  if (!wall) return;
  const N = 73, ROWS = 8, COLS = 14;
  let k = 0, html = '';
  for (let r = 0; r < ROWS; r++) {
    html += '<div class="bl-wall-row">';
    for (let c = 0; c < COLS; c++, k += 5) {
      html += `<img src="media/wall/${String(k % N).padStart(2, '0')}.webp" alt="" loading="lazy" decoding="async">`;
    }
    html += '</div>';
  }
  wall.innerHTML = html;
})();
