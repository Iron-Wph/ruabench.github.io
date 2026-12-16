(function () {
  var key = 'ruabench-docs-theme';
  var saved;
  try { saved = localStorage.getItem(key); } catch (e) { saved = null; }
  document.documentElement.dataset.theme = saved === 'dark' ? 'dark' : 'light';

  function sync() {
    var light = document.documentElement.dataset.theme === 'light';
    document.querySelectorAll('.theme-toggle').forEach(function (button) {
      button.setAttribute('aria-pressed', light ? 'false' : 'true');
    });
  }

  function toggleTheme() {
    var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(key, next); } catch (e) { /* Storage may be disabled. */ }
    sync();
  }

  // The two links, round pivot and split claw follow the RUABench stopwatch mark.
  function pullSwitch(button) {
    button.classList.add('pulling');
    button.insertAdjacentHTML('beforeend', `
      <svg class="theme-pull" viewBox="-144 0 176 144" aria-hidden="true" focusable="false"
           stroke-linejoin="round" stroke-linecap="round">
        <defs>
          <linearGradient id="arm-red" x2="0" y2="1">
            <stop stop-color="#ff493d"/><stop offset=".45" stop-color="#f20a0a"/><stop offset="1" stop-color="#bc0809"/>
          </linearGradient>
        </defs>
        <g class="pendant" fill="none">
          <path d="M0 -9V-112" stroke="#535560" stroke-width="2.6"/>
          <path d="M0 -9V-112" stroke="#e1e4ec" stroke-width="1.8" stroke-dasharray=".7 3.5"/>
          <circle r="8.5" stroke="#763806" stroke-width="5"/>
          <circle r="8.5" stroke="#ffb42b" stroke-width="3.5"/>
          <path d="M-7 0a7 7 0 0 1 14 0" stroke="#fff2b2" stroke-width="1.3"/>
          <rect x="-3" y="-13" width="6" height="6" rx="1.5" fill="#ffbf46" stroke="#934710"/>
        </g>
        <rect x="-7" y="0" width="14" height="3.5" rx="1.75" fill="#f20a0a"/>
        <g class="arm" stroke="#fff" stroke-width="1.6" fill="url(#arm-red)">
          <rect x="-13" y="-13" width="26" height="26" rx="4"/>
          <path d="M-9 -9h.1M9 -9h.1M-9 9h.1M9 9h.1" stroke-width="2.8"/>
          <rect class="upper" x="-8" y="-8" width="64" height="16" rx="8"/>
          <g class="elbow">
            <path class="forearm" d="M0 -9L60 -4V4L0 9Z"/>
            <circle r="11"/><circle r="4.6" fill="#fff" stroke="none"/>
          </g>
          <g class="claw">
            <circle cx="-22" r="6"/>
            <path class="jaw" d="M-14 -1L-8 -9H1L7 -4L5 -1L0 -4H-6L-10 1Z"/>
            <path class="jaw" d="M-14 -1L-8 -9H1L7 -4L5 -1L0 -4H-6L-10 1Z"/>
            <rect x="-21" y="-7" width="8" height="14" rx="2"/>
          </g>
        </g>
        <path class="click-rays" d="M16 -6l5 -4M18 0h7M16 6l5 4" fill="none" stroke="var(--time)" stroke-width="2.6"/>
      </svg>`);

    const svg = button.querySelector('.theme-pull');
    const icon = button.querySelector('span');
    const pendant = svg.querySelector('.pendant');
    const arm = svg.querySelector('.arm');
    const upper = arm.querySelector('.upper');
    const elbow = arm.querySelector('.elbow');
    const forearm = arm.querySelector('.forearm');
    const claw = arm.querySelector('.claw');
    const jaws = claw.querySelectorAll('.jaw');
    const rays = svg.querySelector('.click-rays');
    const degrees = 180 / Math.PI;
    const switchAt = 550; // Bottom of the pull, in milliseconds.
    const start = performance.now();
    let switched = false;
    let frame;

    // Solve the elbow from the wrist so the links stay rigid as the ring moves.
    function pose(x, y, pitch, open) {
      const a = 48, b = 60;
      const wx = x - 22 * Math.cos(pitch), wy = y - 22 * Math.sin(pitch);
      const d = Math.hypot(wx, wy);
      const angle = Math.atan2(wy, wx) + Math.acos((d * d + a * a - b * b) / (2 * a * d));
      const ex = a * Math.cos(angle), ey = a * Math.sin(angle);
      upper.setAttribute('transform', `rotate(${angle * degrees})`);
      elbow.setAttribute('transform', `translate(${ex} ${ey})`);
      forearm.setAttribute('transform', `rotate(${Math.atan2(wy - ey, wx - ex) * degrees})`);
      claw.setAttribute('transform', `translate(${x} ${y}) rotate(${pitch * degrees})`);
      jaws[0].setAttribute('transform', `rotate(${-open} -13 0)`);
      jaws[1].setAttribute('transform', `scale(1 -1) rotate(${-open} -13 0)`);
    }

    function finish() {
      cancelAnimationFrame(frame);
      svg.remove();
      button.classList.remove('pulling');
      icon.style.removeProperty('transform');
      cancelPull = null;
    }

    function draw(now) {
      const t = now - start;
      function ease(from, to) {
        const p = Math.max(0, Math.min(1, (t - from) / (to - from)));
        return p * p * (3 - 2 * p);
      }

      const scale = ease(30, 190) - ease(820, 1020);
      const retract = ease(670, 920);
      const reach = ease(90, 365) - retract;
      const grip = ease(352, 427) - ease(590, 660);
      const pull = ease(430, switchAt);
      const drop = ease(0, 210) - ease(824, 1010);
      const release = ease(660, 776);
      const bounce = 4 * (ease(135, 205) - ease(205, 275)) - 6 * (release - ease(776, 838));
      // The fingers and ring travel 34 units together, then recoil independently.
      const ringY = -14 + 78 * drop + bounce + 34 * (pull - release);
      const fingerY = 30 - 31.5 * reach + 34 * (pull - retract);
      pendant.setAttribute('transform', `translate(0 ${ringY})`);
      arm.setAttribute('transform', `translate(-112 68) scale(${scale})`);
      pose(44 + 60 * reach, fingerY, (-72 + 54 * reach) / degrees, 19 * (1 - grip));

      if (!switched && t >= switchAt) {
        toggleTheme();
        switched = true;
      }
      const flash = ease(535, 575) - ease(590, 730);
      rays.setAttribute('opacity', flash);
      rays.setAttribute('transform', `translate(0 ${ringY}) scale(${.7 + .45 * ease(535, 710)})`);
      const pop = 1 - .28 * pull + .46 * ease(switchAt, 655) - .18 * ease(655, 800);
      icon.style.transform = `scale(${pop})`;
      if (t < 1020) frame = requestAnimationFrame(draw);
      else finish();
    }

    draw(start);
    // A second click reverses the request, even during the first half of a pull.
    return function () {
      finish();
      if (switched) toggleTheme();
    };
  }

  let cancelPull;
  document.addEventListener('DOMContentLoaded', function () {
    sync();
    document.querySelectorAll('.theme-toggle').forEach(function (button) {
      button.addEventListener('click', function () {
        if (cancelPull) return cancelPull();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return toggleTheme();
        cancelPull = pullSwitch(button);
      });
    });
  });
}());
