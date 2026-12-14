/* RUABench — macOS traffic lights only on an opened video (the player); thumbnails stay plain. The red light closes the player. */
(() => {
  'use strict';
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
