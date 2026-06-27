/* ============================================================
   app.js — interactions for the editorial portfolio
   ============================================================ */
(function () {
  "use strict";

  // Opt into the hidden-until-revealed states ONLY now that JS is running.
  // If anything below stalls, a failsafe removes this class so content shows.
  document.documentElement.classList.add("js");

  /* ---- hero entrance ---- */
  const hero = document.querySelector(".hero");
  setTimeout(() => hero && hero.classList.add("loaded"), 30);
  // masthead must NEVER be stranded hidden: lock the shown end-state shortly
  // after load regardless of whether the animation clock advanced.
  setTimeout(() => {
    document.querySelectorAll(".hero h1 .ln > span").forEach((s) => {
      s.style.animation = "none";
      s.style.transform = "none";
    });
  }, 1500);

  /* ---- nav: scrolled state + mobile menu ---- */
  const bar = document.querySelector(".bar");
  const onScroll = () => bar && bar.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const menuBtn = document.querySelector(".menu-btn");
  const closeMenu = () => document.body.classList.remove("nav-open");
  if (menuBtn) menuBtn.addEventListener("click", (e) => { e.stopPropagation(); document.body.classList.toggle("nav-open"); });
  document.querySelectorAll(".bar nav a").forEach((a) => a.addEventListener("click", closeMenu));
  // tap the scrim / anywhere outside the open sheet to dismiss
  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("nav-open")) return;
    if (e.target.closest(".bar nav") || e.target.closest(".menu-btn")) return;
    closeMenu();
  });
  // Escape closes it too
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---- reveal on scroll (with failsafe) ---- */
  let ioFired = false;
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) { ioFired = true; e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".rv").forEach((el) => io.observe(el));
  // If the observer never fires (throttled / frozen animation clock), force every
  // still-hidden section to its visible state with NO transition \u2014 so a stalled
  // clock can never strand content invisible.
  setTimeout(() => {
    if (ioFired) return;
    document.querySelectorAll(".rv:not(.in)").forEach((el) => {
      el.style.transition = "none";
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }, 1500);

  /* ---- kinetic "currently" word ---- */
  const fw = document.querySelector(".focus-now .w");
  if (fw) {
    const words = ["agent orchestration", "long-horizon agents", "agent memory", "RAG systems", "MCP tooling"];
    let i = 0;
    fw.textContent = words[0];
    setInterval(() => {
      fw.style.transition = "opacity .35s, transform .35s";
      fw.style.opacity = "0"; fw.style.transform = "translateY(-6px)";
      setTimeout(() => {
        i = (i + 1) % words.length;
        fw.textContent = words[i];
        fw.style.transform = "translateY(6px)";
        requestAnimationFrame(() => { fw.style.opacity = "1"; fw.style.transform = "none"; });
      }, 360);
    }, 2600);
  }

  /* ---- portrait: warm shimmer until the image is ready ---- */
  const portraitPlate = document.getElementById("portraitPlate");
  if (portraitPlate) {
    const slot = portraitPlate.querySelector("image-slot");
    const url = slot && slot.getAttribute("src");
    const reveal = () => portraitPlate.classList.replace("is-loading", "is-loaded");
    if (url) {
      const pre = new Image();
      pre.onload = reveal;
      pre.onerror = reveal; // never strand the shimmer if the fetch fails
      pre.src = url;
      if (pre.complete) reveal(); // already cached
    } else {
      reveal();
    }
    // failsafe: reveal no later than 6s regardless
    setTimeout(reveal, 6000);
  }

  /* ---- work entries: accordion ---- */
  document.querySelectorAll(".entry").forEach((entry) => {
    const head = entry.querySelector(".entry-head");
    head.addEventListener("click", () => {
      const isOpen = entry.classList.contains("open");
      // accordion: close siblings for a tidy index feel
      document.querySelectorAll(".entry.open").forEach((o) => { if (o !== entry) o.classList.remove("open"); });
      entry.classList.toggle("open", !isOpen);
    });
  });
  // open the first entry by default so the section isn't a wall of titles
  const first = document.querySelector(".entry");
  if (first) first.classList.add("open");

  /* ---- work: show more / fewer ---- */
  const moreBtn = document.getElementById("moreBtn");
  const workMore = document.getElementById("workMore");
  if (moreBtn && workMore) {
    moreBtn.addEventListener("click", () => {
      const open = workMore.classList.toggle("open");
      moreBtn.classList.toggle("open", open);
      moreBtn.setAttribute("aria-expanded", String(open));
      moreBtn.querySelector(".ml").textContent = open ? "Show fewer projects" : "Show 2 more projects";
    });
  }

  /* ---- subtle hero parallax (desktop, fine pointer) ---- */
  if (window.matchMedia("(pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const h1 = document.querySelector(".hero h1");
    if (h1) {
      window.addEventListener("mousemove", (e) => {
        const dx = (e.clientX / window.innerWidth - 0.5);
        const dy = (e.clientY / window.innerHeight - 0.5);
        h1.style.transform = `translate(${dx * 10}px, ${dy * 6}px)`;
      });
    }
  }
})();
