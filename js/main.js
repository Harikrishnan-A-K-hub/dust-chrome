/* ═══════════════════════════════════════════════
   DUST & CHROME — interactions
   ═══════════════════════════════════════════════ */
(() => {
  "use strict";

  const doc = document.documentElement;
  doc.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── theme toggle ─────────────────────────── */
  const toggle = document.getElementById("themeToggle");
  const saved = localStorage.getItem("dc-theme");
  if (saved === "night" || saved === "frontier") doc.dataset.theme = saved;

  toggle.addEventListener("click", () => {
    const next = doc.dataset.theme === "night" ? "frontier" : "night";
    doc.dataset.theme = next;
    localStorage.setItem("dc-theme", next);
  });

  /* ── nav: scrolled state + mobile menu ────── */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("navBurger");
  const links = document.getElementById("navLinks");

  const onScrollNav = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    })
  );

  /* ── scroll reveals ───────────────────────── */
  const revealObs = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObs.unobserve(e.target);
        }
      }
    },
    { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  /* ── count-up numbers ─────────────────────── */
  const countObs = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        countObs.unobserve(e.target);
        const el = e.target;
        const target = parseInt(el.dataset.count, 10);
        if (reduceMotion) { el.textContent = target; continue; }
        const dur = 1600;
        const t0 = performance.now();
        const step = (t) => {
          const p = Math.min((t - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(target * eased);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll("[data-count]").forEach((el) => countObs.observe(el));

  /* ── stat bars fill ───────────────────────── */
  const barObs = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("filled");
          barObs.unobserve(e.target);
        }
      }
    },
    { threshold: 0.35 }
  );
  document.querySelectorAll(".game-card").forEach((el) => barObs.observe(el));

  /* ── hero parallax (scroll + mouse) ───────── */
  const scene = document.getElementById("heroScene");
  const layers = scene ? [...scene.querySelectorAll(".plx")] : [];
  let mx = 0, my = 0, tx = 0, ty = 0, scrollY0 = 0;

  if (scene && !reduceMotion) {
    window.addEventListener("scroll", () => { scrollY0 = window.scrollY; }, { passive: true });
    window.addEventListener("mousemove", (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const loop = () => {
      mx += (tx - mx) * 0.045;
      my += (ty - my) * 0.045;
      for (const layer of layers) {
        const d = parseFloat(layer.dataset.depth || "0.2");
        const sy = Math.min(scrollY0, window.innerHeight) * d * 0.35;
        layer.style.transform = `translate(${(-mx * 22 * d).toFixed(2)}px, ${(sy - my * 10 * d).toFixed(2)}px)`;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ── custom cursor ────────────────────────── */
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  if (finePointer && dot && ring && !reduceMotion) {
    let cx = -100, cy = -100, rx = -100, ry = -100;
    window.addEventListener("mousemove", (e) => { cx = e.clientX; cy = e.clientY; }, { passive: true });
    const cursorLoop = () => {
      rx += (cx - rx) * 0.16;
      ry += (cy - ry) * 0.16;
      dot.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
      ring.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px) translate(-50%,-50%)`;
      requestAnimationFrame(cursorLoop);
    };
    cursorLoop();

    document.querySelectorAll("[data-hover]").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
    });
  }

  /* ── magnetic buttons ─────────────────────── */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.28}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transition = "transform 0.5s cubic-bezier(0.22,1,0.36,1)";
        btn.style.transform = "translate(0,0)";
        setTimeout(() => { btn.style.transition = ""; }, 500);
      });
    });
  }

  /* ── game card tilt ───────────────────────── */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transition = "transform 0.6s cubic-bezier(0.22,1,0.36,1), border-color 0.4s, box-shadow 0.4s";
        card.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
        setTimeout(() => { card.style.transition = ""; }, 600);
      });
    });
  }

  /* ── newsletter (local only, no network) ──── */
  const form = document.getElementById("newsForm");
  const toast = document.getElementById("toast");
  let toastTimer;

  if (form && toast) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const isNight = doc.dataset.theme === "night";
      toast.textContent = isNight
        ? "⚡ Jacked in. Welcome to the posse, choom."
        : "🌵 Saddle up — you're riding with us now.";
      toast.classList.add("show");
      form.reset();
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
    });
  }
})();
