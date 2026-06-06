/* ============================================================
   diagram.js — living "how I think" constellation
   Gentle node drift + signal pulses flowing inward to the core.
   Scales with the SVG viewBox (mobile-safe), pauses off-screen,
   and degrades to a static layout under reduced-motion.
   ============================================================ */
(function () {
  "use strict";
  const svg = document.getElementById("methodDiagram");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;

  const cx = 260, cy = 210;

  // node[0] is the core; the rest are satellites. amp = drift radius (px).
  const nodes = [
    { bx: cx, by: cy, r: 9, core: true, amp: 3, sx: 0.21, sy: 0.27, px: 0.0, py: 1.5 },
    { bx: 96,  by: 78,  r: 5.5,          amp: 8, sx: 0.33, sy: 0.29, px: 0.5, py: 2.1 },
    { bx: 430, by: 96,  r: 5.5, hi: true, amp: 7, sx: 0.27, sy: 0.35, px: 1.2, py: 0.4 },
    { bx: 74,  by: 320, r: 5,   hi: true, amp: 9, sx: 0.31, sy: 0.24, px: 2.0, py: 1.1 },
    { bx: 446, by: 332, r: 6,            amp: 8, sx: 0.25, sy: 0.33, px: 0.8, py: 2.6 },
    { bx: 262, by: 44,  r: 4.5,          amp: 6, sx: 0.36, sy: 0.28, px: 1.7, py: 0.9 },
  ];
  const core = nodes[0];
  const edges = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], // spokes into the core
    [1, 5], [2, 4], [3, 4],                  // perimeter links
  ];
  const spokes = [1, 2, 3, 4, 5];

  const gEdges = svg.querySelector(".dg-edges");
  const gPulses = svg.querySelector(".dg-pulses");
  const gNodes = svg.querySelector(".dg-nodes");

  const edgeEls = edges.map(([a, b]) => {
    const l = document.createElementNS(NS, "line");
    l.setAttribute("class", "dline");
    gEdges.appendChild(l);
    return { a, b, el: l };
  });

  const ring = document.createElementNS(NS, "circle");
  ring.setAttribute("class", "dring");
  ring.setAttribute("r", "22");
  gNodes.appendChild(ring);

  nodes.forEach((n) => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("class", "dnode" + (n.core ? " core" : "") + (n.hi ? " h" : ""));
    c.setAttribute("r", n.r);
    gNodes.appendChild(c);
    n.el = c;
  });

  const pulses = spokes.map((ni, i) => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("class", "dg-pulse");
    c.setAttribute("r", "2.6");
    gPulses.appendChild(c);
    return { ni, el: c, p: i / spokes.length, speed: 0.16 + Math.random() * 0.12 };
  });

  function place(t) {
    for (const n of nodes) {
      n.x = n.bx + Math.sin(t * n.sx + n.px) * n.amp;
      n.y = n.by + Math.cos(t * n.sy + n.py) * n.amp;
      n.el.setAttribute("cx", n.x.toFixed(2));
      n.el.setAttribute("cy", n.y.toFixed(2));
    }
    ring.setAttribute("cx", core.x.toFixed(2));
    ring.setAttribute("cy", core.y.toFixed(2));
    for (const e of edgeEls) {
      const A = nodes[e.a], B = nodes[e.b];
      e.el.setAttribute("x1", A.x.toFixed(2));
      e.el.setAttribute("y1", A.y.toFixed(2));
      e.el.setAttribute("x2", B.x.toFixed(2));
      e.el.setAttribute("y2", B.y.toFixed(2));
    }
    for (const pl of pulses) {
      const A = nodes[pl.ni]; // travels satellite -> core
      const x = A.x + (core.x - A.x) * pl.p;
      const y = A.y + (core.y - A.y) * pl.p;
      pl.el.setAttribute("cx", x.toFixed(2));
      pl.el.setAttribute("cy", y.toFixed(2));
      const o = Math.sin(pl.p * Math.PI); // fade in/out at both ends
      pl.el.setAttribute("opacity", (0.12 + 0.88 * o).toFixed(3));
    }
  }

  if (reduce) {
    place(0);
    pulses.forEach((p) => p.el.setAttribute("opacity", "0"));
    return;
  }

  let raf = null, startTs = null, lastTs = null, running = false;
  function frame(ts) {
    if (startTs === null) { startTs = ts; lastTs = ts; }
    const t = (ts - startTs) / 1000;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    for (const pl of pulses) {
      pl.p += pl.speed * dt;
      if (pl.p > 1) pl.p -= 1;
    }
    place(t);
    raf = requestAnimationFrame(frame);
  }
  function startA() { if (running) return; running = true; startTs = null; lastTs = null; raf = requestAnimationFrame(frame); }
  function stopA() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }

  place(0);

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => (e.isIntersecting ? startA() : stopA()));
    }, { threshold: 0.05 });
    io.observe(svg);
  } else {
    startA();
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? stopA() : startA()));
})();
