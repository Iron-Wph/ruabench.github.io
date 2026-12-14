(function () {
  "use strict";
  const legacy = {
    "home": "index.html",
    "installation": "installation.html",
    "quick-evaluation": "quick-evaluation.html",
    "configuration": "configuration.html",
    "policy-integration": "policy-integration.html",
    "evaluation-protocol": "evaluation-protocol.html",
    "leaderboard": "leaderboard.html",
    "installation-issues": "installation-issues.html",
    "evaluation-issues": "evaluation-issues.html",
    "overview": "index.html",
    "task-directory": "simulation.html",
    "task-directory/sim-overview": "simulation.html",
    "task-directory/sim-timing": "timing-modes.html",
    "task-directory/sim-randomization": "domain-randomization.html",
    "task-directory/sim-capabilities": "simulation.html#task-catalog",
    "task-directory/cap-target-selection": "simulation.html#ts",
    "task-directory/cap-precise-execution": "simulation.html#pe",
    "task-directory/cap-motion-prediction": "simulation.html#mp",
    "task-directory/cap-reactive-control": "simulation.html#rc",
    "task-directory/cap-long-horizon-planning": "simulation.html#lh"
  };
  const zh = document.documentElement.lang === 'zh-Hans';
  const tower = document.querySelector('.sidebar .tower');
  for (const link of tower.querySelectorAll('.tw-row')) {
    const url = link.getAttribute('href');
    legacy['task-directory/workflow-' + url.slice(0, -5)] = url;
  }

  function mountGuideNavigation() {
    const simulation = tower.querySelector('.simulation-group');
    const simulationLink = simulation.querySelector('[aria-current="page"]');
    const showGuides = !simulationLink && !window.matchMedia('(max-width: 52rem)').matches;
    for (const group of tower.querySelectorAll('.doc-group')) group.open = showGuides;
    const destinations = new Map();
    for (const link of tower.querySelectorAll('.doc-group a')) {
      destinations.set(link.getAttribute('href'), link);
    }
    const sidebar = tower.closest(".sidebar");
    let current = tower.querySelector('[aria-current="page"]');
    function revealTarget(target) {
      if (simulation.contains(target)) {
        const bottom = simulation.offsetTop + simulation.offsetHeight;
        sidebar.scrollTop = Math.min(simulation.offsetTop - 16, bottom - sidebar.clientHeight + 12);
      }
      const row = target.getBoundingClientRect();
      const bounds = sidebar.getBoundingClientRect();
      if (row.top < bounds.top || row.bottom > bounds.bottom - 16) {
        sidebar.scrollTop += row.top - bounds.top - (sidebar.clientHeight - row.height) / 2;
      }
    }
    function selectDestination() {
      const page = location.pathname.split("/").pop() || "index.html";
      // Coverage is the verification step of a suite run on the shared results page.
      const hash = location.hash === "#leaderboard-verify-the-result-package"
        ? "#leaderboard-evaluate-a-pinned-suite" : location.hash;
      const section = hash && destinations.get(page + hash);
      const next = section || destinations.get(page) || simulationLink;
      if (!next) return;
      if (current && current !== next) current.removeAttribute("aria-current");
      current = next;
      if (page === "leaderboard.html") {
        const label = next.closest(".doc-group").querySelector(".tw-cap").textContent;
        document.querySelector(".kicker-t").textContent = (zh ? "文档 · " : "Docs · ") + label;
      }
      next.setAttribute("aria-current", section ? "location" : "page");
      // An overview link such as simulation.html#ts targets a capability.
      const category = page === "simulation.html" && location.hash
        ? Array.from(simulation.querySelectorAll(".tw-group")).find(item => item.classList.contains(location.hash.slice(1)))
        : null;
      const target = category ? category.querySelector("summary") : next;
      for (let group = target.closest("details"); group; group = group.parentElement.closest("details")) {
        group.open = true;
      }
      revealTarget(target);
      // Font loading can change the height of wrapped task names.
      if (document.fonts.status === "loading") {
        document.fonts.ready.then(() => {
          if (current === next && target.getClientRects().length) revealTarget(target);
        });
      }
    }
    selectDestination();
    window.addEventListener("hashchange", selectDestination);

    const menuButton = document.querySelector(".menu-btn");
    function closeMobileMenu() {
      document.body.classList.remove("nav-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
    // A same-page section link leaves the mobile drawer open unless we dismiss it.
    tower.addEventListener("click", function (event) {
      if (event.target.closest("a[href]") && document.body.classList.contains("nav-open")) {
        closeMobileMenu();
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && document.body.classList.contains("nav-open") &&
          !event.target.closest(".search-modal, .lightbox")) {
        closeMobileMenu();
        menuButton.focus();
      }
    });
  }
  mountGuideNavigation();

  // The guide translations use the same heading IDs on both sides.
  const localeLink = document.querySelector(".doc-locale");
  if (localeLink) {
    const alternate = localeLink.getAttribute("href");
    function syncGuideAnchor() {
      const target = document.getElementById(location.hash.slice(1));
      localeLink.href = alternate + (target ? location.hash : "");
      if (target && target.matches("details[data-jump]")) target.open = true;
    }
    syncGuideAnchor();
    window.addEventListener("hashchange", syncGuideAnchor);
  }


  function followPreviousDocLink() {
    if (!/(?:\/|\/index\.html)$/.test(location.pathname)) return;
    const hash = location.hash.slice(1);
    if (!hash) return;
    const [page, section] = hash.split("/");
    let target = Object.hasOwn(legacy, hash) && legacy[hash];
    if (!target && section && Object.hasOwn(legacy, page)) target = legacy[page].split("#")[0] + "#" + section;
    if (target) location.replace(target);
  }
  followPreviousDocLink();
  window.addEventListener("hashchange", followPreviousDocLink);

  document.addEventListener("click", async function (event) {
    const button = event.target.closest("button.copy");
    if (!button) return;
    const code = button.closest(".codebox").querySelector("pre code");
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = zh ? "已复制" : "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = document.execCommand("copy") ? (zh ? "已复制" : "Copied") : (zh ? "已选中文本" : "Text selected");
    }
    setTimeout(function () { button.textContent = zh ? "复制" : "Copy"; }, 1600);
  });
})();
