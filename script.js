// =========================
// PAPER / BLUEPRINT SWITCH
// =========================

const root = document.documentElement;
const themeBtn = document.getElementById("theme");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  if (themeMeta) {
    themeMeta.setAttribute("content", theme === "blueprint" ? "#0d2743" : "#f4f0e6");
  }
}

applyTheme(root.getAttribute("data-theme") || "paper");

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "blueprint" ? "paper" : "blueprint";
    applyTheme(next);
    try {
      localStorage.setItem("ck-theme", next);
    } catch (e) {
      // private mode etc. The switch still works for this visit.
    }
  });
}

// =========================
// MOBILE MENU
// =========================

const menuBtn = document.getElementById("menu");
const nav = document.getElementById("nav");

function closeMenu() {
  nav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
}

if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
}

// =========================
// ACTIVE NAV LINK
// =========================

const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];
const watched = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && watched.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const on = link.getAttribute("href") === `#${entry.target.id}`;
          if (on) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    // a thin band a little above the middle of the screen decides which section is "current"
    { rootMargin: "-40% 0px -55% 0px" },
  );

  watched.forEach((section) => spy.observe(section));
}

// =========================
// TOY TASK: PLAY THE RUN
// =========================

const run = document.getElementById("run");

if (run) {
  const WEIGHTS = { tools: 25, query: 25, plan: 20, answer: 30 };

  const RUNS = {
    ref: {
      scores: { tools: 25, query: 25, plan: 20, answer: 30 },
      verdict: "It should be. I wrote the answer key.",
    },
    fail: {
      scores: { tools: 10, query: 5, plan: 5, answer: 0 },
      verdict: "A confident email with the wrong number in it.",
    },
  };

  const STEP_MS = 480;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tabs = Array.from(run.querySelectorAll('[role="tab"]'));
  const panels = { ref: document.getElementById("run-ref"), fail: document.getElementById("run-fail") };
  const rows = Array.from(run.querySelectorAll(".rubric [data-key]"));
  const totalEl = document.getElementById("total");
  const verdictEl = document.getElementById("verdict");
  const replayBtn = document.getElementById("replay");

  let current = "ref";
  let timers = [];

  function stopTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  // which = "ref" | "fail" shows that run's scores; null shows an ungraded rubric
  function grade(which) {
    let total = 0;

    rows.forEach((row) => {
      const key = row.dataset.key;
      const weight = WEIGHTS[key];
      const score = which ? RUNS[which].scores[key] : null;

      row.querySelector(".fill").style.width = score === null ? "0%" : `${(score / weight) * 100}%`;
      row.querySelector(".score").textContent = score === null ? `--/${weight}` : `${score}/${weight}`;
      row.classList.toggle("low", score !== null && score < weight);

      if (score !== null) total += score;
    });

    totalEl.textContent = which ? `${total}/100` : "--/100";
    verdictEl.textContent = which ? RUNS[which].verdict : "Running...";
  }

  function play(which, animate) {
    stopTimers();
    current = which;

    tabs.forEach((tab) => {
      const on = tab.dataset.run === which;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });

    Object.keys(panels).forEach((key) => {
      panels[key].hidden = key !== which;
    });

    const steps = Array.from(panels[which].querySelectorAll(".step"));
    steps.forEach((step) => step.classList.remove("on", "cur"));

    if (!animate || calm) {
      steps.forEach((step) => step.classList.add("on"));
      grade(which);
      return;
    }

    grade(null);

    steps.forEach((step, i) => {
      timers.push(
        setTimeout(() => {
          steps.forEach((s) => s.classList.remove("cur"));
          step.classList.add("on", "cur");
        }, 300 + i * STEP_MS),
      );
    });

    timers.push(
      setTimeout(() => {
        steps.forEach((s) => s.classList.remove("cur"));
        grade(which);
      }, 300 + steps.length * STEP_MS + 150),
    );
  }

  run.classList.add("armed");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => play(tab.dataset.run, true));

    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const other = tabs[(tabs.indexOf(tab) + 1) % tabs.length];
      other.focus();
      play(other.dataset.run, true);
    });
  });

  if (replayBtn) replayBtn.addEventListener("click", () => play(current, true));

  // Show the finished reference run until the panel scrolls into view, then play it once.
  play("ref", false);

  if ("IntersectionObserver" in window && !calm) {
    const once = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          once.disconnect();
          play("ref", true);
        }
      },
      { threshold: 0.35 },
    );
    once.observe(run);
  }
}

// =========================
// PROJECT FILTER
// =========================

const chips = Array.from(document.querySelectorAll(".chip"));
const projects = Array.from(document.querySelectorAll(".proj"));

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const kind = chip.dataset.filter;

    chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));

    projects.forEach((project) => {
      project.hidden = kind !== "all" && project.dataset.kind !== kind;
    });
  });
});

// =========================
// COPY EMAIL
// =========================

const copyBtn = document.getElementById("copy");

if (copyBtn && navigator.clipboard) {
  copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(copyBtn.dataset.copy).then(() => {
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1600);
    });
  });
} else if (copyBtn) {
  copyBtn.hidden = true;
}

// =========================
// FOOTER YEAR
// =========================

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
