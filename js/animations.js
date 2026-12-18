/* ==========================================================================
   LANDING ANIMATIONS
   Ported from the AegiLabs landing page. Each effect is isolated in its own
   IIFE and respects prefers-reduced-motion; nothing here replaces or depends
   on the existing portfolio scripts.
   ========================================================================== */

/* ==========================================================================
   1. HERO — rotating blur word with gradient letters
   ========================================================================== */
(function () {
  "use strict";

  var rotor = document.getElementById("rotor");
  if (!rotor) return;

  var WORDS = ["websites", "web apps", "dashboards", "automations"];
  var COLORS = ["#eca8d6", "#a78bfa", "#67e8f9", "#fbbf24", "#eca8d6"];
  var STAGGER = 45;
  var DURATION = 500;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce) {
    rotor.textContent = WORDS[0];
    return;
  }

  var index = 0;
  var timers = [];

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function hex2rgb(hex) {
    return [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16),
    ];
  }

  function renderWord(word) {
    clearTimers();
    rotor.classList.remove("settled", "is-animating");
    rotor.innerHTML = "";

    var frag = document.createDocumentFragment();
    var len = word.length;

    for (var i = 0; i < len; i++) {
      var span = document.createElement("span");
      span.className = "lp-rotor-letter";
      span.textContent = word[i] === " " ? "\u00a0" : word[i];

      var colorIndex = (i / Math.max(len - 1, 1)) * (COLORS.length - 1);
      var lower = Math.floor(colorIndex);
      var upper = Math.min(lower + 1, COLORS.length - 1);
      var t = colorIndex - lower;
      var c1 = hex2rgb(COLORS[lower]);
      var c2 = hex2rgb(COLORS[upper]);
      var r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
      var g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
      var b = Math.round(c1[2] + (c2[2] - c1[2]) * t);

      span.style.setProperty("--c", "rgb(" + r + "," + g + "," + b + ")");
      span.style.setProperty("--d", i * STAGGER + "ms");
      frag.appendChild(span);
    }

    rotor.appendChild(frag);
    /* force a reflow so the letter animations start from the beginning */
    void rotor.offsetWidth;
    rotor.classList.add("is-animating");

    var hold = len * STAGGER + DURATION + 200;
    timers.push(
      setTimeout(function () {
        rotor.classList.add("settled");
      }, hold)
    );
  }

  function showWord(i) {
    index = ((i % WORDS.length) + WORDS.length) % WORDS.length;
    renderWord(WORDS[index]);
  }

  showWord(0);
  setInterval(function () {
    showWord(index + 1);
  }, 2500);
})();

/* ==========================================================================
   2. SCROLL REVEALS + CARD SPOTLIGHTS + FOOTER CTA SPOTLIGHT
   ========================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- staggered scroll reveals ---- */
  if (!reduce) {
    var groups = [
      { sel: ".lp-strengths h2", step: 0 },
      { sel: ".lp-strengths .lp-col", step: 90 },
      { sel: ".work .head", step: 0 },
      { sel: ".work .count", step: 80 },
      { sel: ".work .row", step: 100 },
      { sel: ".process h2", step: 0 },
      { sel: ".process .step", step: 110 },
      { sel: ".proof .proof-head", step: 0 },
      { sel: ".proof .num", step: 110 },
      { sel: ".ascii-showcase .ascii-overlay", step: 0 },
      { sel: ".game h2, .game .lead, .game .hud", step: 80 },
      { sel: ".cipher-footer .cta h2", step: 0 },
      { sel: ".cipher-footer .cta .mail", step: 120 },
    ];

    var targets = [];

    groups.forEach(function (group) {
      var els = [].slice.call(document.querySelectorAll(group.sel));
      els.forEach(function (el, i) {
        el.classList.add("anim-reveal");
        el.style.setProperty("--anim-delay", i * group.step + "ms");
        targets.push(el);
      });
    });

    if ("IntersectionObserver" in window) {
      var revealIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              revealIO.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      targets.forEach(function (el) {
        revealIO.observe(el);
      });
    } else {
      targets.forEach(function (el) {
        el.classList.add("is-in");
      });
    }
  }

  /* ---- benefits cards: halo that follows the cursor ---- */
  [].slice.call(document.querySelectorAll(".lp .lp-col")).forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });

  /* ---- footer CTA: radial spotlight follows the cursor ---- */
  var cta = document.querySelector(".cipher-footer .cta");
  if (cta) {
    cta.addEventListener("pointermove", function (e) {
      var r = cta.getBoundingClientRect();
      cta.style.setProperty("--mx", e.clientX - r.left + "px");
      cta.style.setProperty("--my", e.clientY - r.top + "px");
    });
  }
})();

/* ==========================================================================
   3. BENEFITS — floating particle canvas (mouse-reactive)
   ========================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("benefitsField");
  var section = document.getElementById("benefits");
  if (!canvas || !section) return;

  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0,
    H = 0,
    t = 0,
    raf = 0,
    running = false,
    visible = false;
  var mouse = { x: 0.5, y: 0.5 };

  var COUNT = 38;
  var particles = [];
  for (var i = 0; i < COUNT; i++) {
    var seed = i * 1.618;
    particles.push({
      bx: (seed * 127.1) % 1,
      by: (seed * 311.7) % 1,
      phase: seed * Math.PI * 2,
      speed: 0.4 + (seed % 0.4),
      radius: 1.2 + (seed % 2.2),
      pink: i % 3 === 0,
    });
  }

  function resize() {
    var rect = section.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    var mx = mouse.x;
    var my = mouse.y;

    for (var k = 0; k < particles.length; k++) {
      var p = particles[k];
      var flowX = Math.sin(t * p.speed * 0.4 + p.phase) * 38;
      var flowY = Math.cos(t * p.speed * 0.3 + p.phase * 0.7) * 24;

      var bx = p.bx * W;
      var by = p.by * H;
      var dx = p.bx - mx;
      var dy = p.by - my;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var influence = Math.max(0, 1 - dist * 2.8);

      var x = bx + flowX + influence * Math.cos(t + p.phase) * 36;
      var y = by + flowY + influence * Math.sin(t + p.phase) * 36;

      var pulse = Math.sin(t * p.speed + p.phase) * 0.5 + 0.5;
      var alpha = 0.08 + pulse * 0.18 + influence * 0.3;

      ctx.beginPath();
      ctx.arc(x, y, p.radius + pulse * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = p.pink
        ? "rgba(232, 123, 200, " + alpha + ")"
        : "rgba(255, 255, 255, " + alpha + ")";
      ctx.fill();
    }
  }

  function frame() {
    if (!running) return;
    draw();
    t += 0.016;
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduce || running || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function onResize() {
    resize();
    if (reduce) draw();
  }

  window.addEventListener("resize", onResize);
  if ("ResizeObserver" in window) {
    new ResizeObserver(onResize).observe(section);
  }

  section.addEventListener(
    "pointermove",
    function (e) {
      var r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = (e.clientY - r.top) / r.height;
    },
    { passive: true }
  );
  section.addEventListener("pointerleave", function () {
    mouse.x = 0.5;
    mouse.y = 0.5;
  });

  resize();
  draw();

  if (reduce) return;

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible) start();
          else stop();
        });
      },
      { rootMargin: "180px" }
    );
    io.observe(canvas);
  } else {
    visible = true;
    start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (visible) start();
  });
})();

/* ==========================================================================
   4. PROOF — dot grid background, dot graphs, live clock
   ========================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("proofGrid");
  var section = document.getElementById("proof");
  if (!canvas || !section) return;

  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0,
    H = 0,
    t = 0,
    raf = 0,
    running = false,
    visible = false;

  function resize() {
    var rect = section.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    var gridSize = 60;

    for (var x = 0; x < W; x += gridSize) {
      for (var y = 0; y < H; y += gridSize) {
        var wave = Math.sin(x * 0.01 + y * 0.01 + t) * 0.5 + 0.5;
        var size = 1 + wave * 2;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
        ctx.fill();
      }
    }

    var pulseY = ((t * 30) % H + H) % H;
    ctx.strokeStyle = "rgba(232, 123, 200, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, pulseY);
    ctx.lineTo(W, pulseY);
    ctx.stroke();
  }

  function frame() {
    if (!running) return;
    draw();
    t += 0.02;
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduce || running || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function onResize() {
    resize();
    if (reduce) draw();
  }

  window.addEventListener("resize", onResize);
  if ("ResizeObserver" in window) {
    new ResizeObserver(onResize).observe(section);
  }

  resize();
  draw();

  if (reduce) return;

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible) start();
          else stop();
        });
      },
      { rootMargin: "180px" }
    );
    io.observe(canvas);
  } else {
    visible = true;
    start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (visible) start();
  });
})();

/* ---- proof: small wave dot graphs ---- */
(function () {
  "use strict";

  var canvases = [].slice.call(document.querySelectorAll(".lp .dot-graph"));
  if (!canvases.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var configs = [
    {
      color: "white",
      height: 34,
      freq1: 0.28,
      freq2: 0.09,
      freqT: 0.5,
      speed: 0.018,
      baseline: 0.35,
      amplitude: 0.55,
    },
    {
      color: "pink",
      height: 26,
      freq1: 0.45,
      freq2: 0.18,
      freqT: 1.1,
      speed: 0.032,
      baseline: 0.4,
      amplitude: 0.45,
    },
    {
      color: "white",
      height: 26,
      freq1: 0.22,
      freq2: 0.07,
      freqT: 0.4,
      speed: 0.015,
      baseline: 0.25,
      amplitude: 0.6,
    },
  ];

  var graphs = [];

  canvases.forEach(function (canvas, idx) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var cfg = configs[idx % configs.length];

    canvas.style.height = cfg.height + "px";

    var state = {
      canvas: canvas,
      ctx: ctx,
      cfg: cfg,
      W: 0,
      t: idx * 1.3,
      raf: 0,
      running: false,
      visible: false,
    };

    state.resize = function () {
      var w = canvas.clientWidth || canvas.offsetWidth || 300;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      state.W = w;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.round(cfg.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    state.draw = function () {
      var width = state.W;
      var height = cfg.height;
      if (!width) return;
      ctx.clearRect(0, 0, width, height);
      var time = state.t;
      var cols = Math.floor(width / 8);

      for (var i = 0; i < cols; i++) {
        var raw =
          cfg.baseline +
          cfg.amplitude *
            Math.sin(i * cfg.freq1 + time) *
            Math.cos(i * cfg.freq2 + time * cfg.freqT);
        var v = Math.max(0, Math.min(1, raw));
        var dotY = height - 4 - v * (height - 8);
        var x = i * 8 + 4;
        var alpha = 0.15 + v * 0.55;
        var radius = 1.5 + v * 1.2;

        ctx.beginPath();
        ctx.arc(x, dotY, radius, 0, Math.PI * 2);
        ctx.fillStyle =
          cfg.color === "pink"
            ? "rgba(232, 123, 200, " + alpha + ")"
            : "rgba(255, 255, 255, " + alpha + ")";
        ctx.fill();
      }
    };

    state.frame = function () {
      if (!state.running) return;
      state.draw();
      state.t += cfg.speed;
      state.raf = requestAnimationFrame(state.frame);
    };

    state.start = function () {
      if (reduce || state.running || document.hidden) return;
      state.running = true;
      state.raf = requestAnimationFrame(state.frame);
    };

    state.stop = function () {
      state.running = false;
      cancelAnimationFrame(state.raf);
    };

    state.resize();
    state.draw();
    graphs.push(state);
  });

  if (!graphs.length) return;

  window.addEventListener("resize", function () {
    graphs.forEach(function (g) {
      g.resize();
    });
  });
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () {
      graphs.forEach(function (g) {
        g.resize();
      });
    });
    graphs.forEach(function (g) {
      ro.observe(g.canvas.parentElement || g.canvas);
    });
  }

  if (reduce) return;

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var graph = null;
          for (var i = 0; i < graphs.length; i++) {
            if (graphs[i].canvas === entry.target) {
              graph = graphs[i];
              break;
            }
          }
          if (!graph) return;
          graph.visible = entry.isIntersecting;
          if (graph.visible) graph.start();
          else graph.stop();
        });
      },
      { rootMargin: "180px" }
    );
    graphs.forEach(function (g) {
      io.observe(g.canvas);
    });
  } else {
    graphs.forEach(function (g) {
      g.visible = true;
      g.start();
    });
  }

  document.addEventListener("visibilitychange", function () {
    graphs.forEach(function (g) {
      if (document.hidden) g.stop();
      else if (g.visible) g.start();
    });
  });
})();

/* ---- proof: live UTC clock ---- */
(function () {
  "use strict";

  var el = document.getElementById("proofTime");
  if (!el) return;

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function tick() {
    var d = new Date();
    el.textContent =
      pad(d.getUTCHours()) +
      ":" +
      pad(d.getUTCMinutes()) +
      ":" +
      pad(d.getUTCSeconds()) +
      " UTC";
  }

  tick();
  setInterval(tick, 1000);
})();

/* ==========================================================================
   5. ASCII SHOWCASE — 3D torus knot rendered in characters
   ========================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("asciiScene");
  if (!canvas) return;

  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var section = canvas.parentElement || canvas;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CHARS = " .:-=+*#%@";

  var W = 0,
    H = 0,
    t = 0,
    raf = 0,
    running = false,
    visible = false;
  var mouse = { x: 0.5, y: 0.5 };

  function generateTorusKnot(p, q, segments, tubeSegments) {
    var points = [];
    for (var i = 0; i < segments; i++) {
      for (var j = 0; j < tubeSegments; j++) {
        var u = (i / segments) * Math.PI * 2;
        var v = (j / tubeSegments) * Math.PI * 2;

        var r = 2 + Math.cos(q * u);
        var x = r * Math.cos(p * u);
        var y = r * Math.sin(p * u);
        var z = -Math.sin(q * u);

        var tubeRadius = 0.4;
        var nx = Math.cos(p * u) * Math.cos(v);
        var ny = Math.sin(p * u) * Math.cos(v);
        var nz = Math.sin(v);

        points.push({
          x: x + tubeRadius * nx,
          y: y + tubeRadius * ny,
          z: z + tubeRadius * nz,
        });
      }
    }
    return points;
  }

  function rotatePoint(point, ax, ay, az) {
    var x = point.x,
      y = point.y,
      z = point.z;

    var cosX = Math.cos(ax),
      sinX = Math.sin(ax);
    var y1 = y * cosX - z * sinX;
    var z1 = y * sinX + z * cosX;
    y = y1;
    z = z1;

    var cosY = Math.cos(ay),
      sinY = Math.sin(ay);
    var x1 = x * cosY + z * sinY;
    z = -x * sinY + z * cosY;
    x = x1;

    var cosZ = Math.cos(az),
      sinZ = Math.sin(az);
    var fx = x * cosZ - y * sinZ;
    var fy = x * sinZ + y * cosZ;

    return { x: fx, y: fy, z: z };
  }

  function project(point, cx, cy, scale) {
    var perspective = 5;
    var factor = perspective / (perspective + point.z);
    return {
      x: cx + point.x * scale * factor,
      y: cy + point.y * scale * factor,
      z: point.z,
    };
  }

  var torusKnot = generateTorusKnot(2, 3, 96, 12);

  function resize() {
    var rect = section.getBoundingClientRect();
    W = rect.width || canvas.offsetWidth;
    H = rect.height || canvas.offsetHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!W || !H) return;

    var centerX = W * 0.5;
    var centerY = H * 0.5;
    var scale = Math.min(W, H) * 0.27;

    ctx.clearRect(0, 0, W, H);

    var influenceX = (mouse.x - 0.5) * 0.5;
    var influenceY = (mouse.y - 0.5) * 0.5;
    var angleX = t * 0.3 + influenceY;
    var angleY = t * 0.5 + influenceX;
    var angleZ = t * 0.2;

    var projected = [];
    for (var i = 0; i < torusKnot.length; i++) {
      var rotated = rotatePoint(torusKnot[i], angleX, angleY, angleZ);
      projected.push(project(rotated, centerX, centerY, scale));
    }
    projected.sort(function (a, b) {
      return a.z - b.z;
    });

    var charSize = Math.max(12, Math.min(W, H) * 0.03);
    ctx.font = charSize + 'px "Geist Mono", "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (var j = 0; j < projected.length; j++) {
      var point = projected[j];
      var nz = (point.z + 3) / 6;
      if (nz < 0) nz = 0;
      else if (nz > 1) nz = 1;

      var ci = Math.floor(nz * (CHARS.length - 1));
      var ch = CHARS[Math.max(0, Math.min(CHARS.length - 1, ci))];
      var brightness = 0.2 + nz * 0.8;
      var red = Math.floor(170 + nz * 85);
      var green = Math.floor(80 + nz * 110);
      var blue = Math.floor(150 + nz * 90);

      ctx.fillStyle =
        "rgba(" + red + ", " + green + ", " + blue + ", " + brightness + ")";
      ctx.fillText(ch, point.x, point.y);
    }

    var particleCount = 50;
    for (var k = 0; k < particleCount; k++) {
      var px = (Math.sin(t * 0.5 + k * 0.5) * 0.3 + 0.5) * W;
      var py = (Math.cos(t * 0.3 + k * 0.7) * 0.3 + 0.5) * H;
      var pz = Math.sin(t + k) * 0.5 + 0.5;
      ctx.fillStyle = "rgba(232, 123, 200, " + pz * 0.3 + ")";
      ctx.fillText(CHARS[Math.floor(pz * (CHARS.length - 1))], px, py);
    }
  }

  function frame() {
    if (!running) return;
    draw();
    t += 0.008;
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduce || running || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function onResize() {
    resize();
    if (reduce) draw();
  }

  window.addEventListener("resize", onResize);
  if ("ResizeObserver" in window) {
    new ResizeObserver(onResize).observe(section);
  }
  window.addEventListener(
    "mousemove",
    function (e) {
      if (reduce) return;
      var r = section.getBoundingClientRect();
      if (!r.width || !r.height) return;
      mouse.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      mouse.y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    },
    { passive: true }
  );

  resize();
  draw();

  if (reduce) return;

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible) start();
          else stop();
        });
      },
      { rootMargin: "160px" }
    );
    io.observe(canvas);
  } else {
    visible = true;
    start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (visible) start();
  });
})();

/* ==========================================================================
   6. PROCESS — auto-cycling active step with progress line
   ========================================================================== */
(function () {
  "use strict";

  var wrap = document.getElementById("steps");
  if (!wrap) return;

  var steps = [].slice.call(wrap.querySelectorAll(".step"));
  if (!steps.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var active = 0;
  var timer = null;
  var visible = false;

  function mark(i, restart) {
    active = ((i % steps.length) + steps.length) % steps.length;
    steps.forEach(function (step, idx) {
      var on = idx === active;
      if (!on) {
        step.classList.remove("active");
        return;
      }
      if (restart) {
        step.classList.remove("active");
        void step.offsetWidth;
      }
      step.classList.add("active");
    });
  }

  function start() {
    if (reduce || timer) return;
    mark(active, true);
    timer = setInterval(function () {
      mark(active + 1, false);
    }, 6000);
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  steps.forEach(function (step, idx) {
    step.addEventListener("click", function () {
      mark(idx, true);
      if (!reduce) {
        stop();
        if (visible) start();
      }
    });
  });

  if (reduce) return;

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible) start();
          else stop();
        });
      },
      { threshold: 0.15 }
    );
    io.observe(wrap);
  } else {
    visible = true;
    start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (visible) start();
  });
})();

/* ==========================================================================
   8. FOOTER WORDMARK — staggered letter reveal on scroll
   ========================================================================== */
(function () {
  "use strict";

  var mark = document.querySelector(".cipher-footer .mark");
  if (!mark) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  mark.classList.add("mark-anim");

  var light = function () {
    mark.classList.add("is-lit");
  };

  if (!("IntersectionObserver" in window)) {
    light();
    return;
  }

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          light();
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  io.observe(mark);
})();

/* ==========================================================================
   7. WORK — replay row slide-in when filters change
   ========================================================================== */
(function () {
  "use strict";

  var buttons = [].slice.call(
    document.querySelectorAll(".work .filters button")
  );
  var rows = [].slice.call(document.querySelectorAll("#workList .row"));
  if (!buttons.length || !rows.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      requestAnimationFrame(function () {
        var visibleRows = rows.filter(function (r) {
          return !r.hidden;
        });
        visibleRows.forEach(function (row, i) {
          if (row.classList.contains("anim-reveal")) row.classList.add("is-in");
          row.classList.remove("row-in");
          row.style.setProperty("--row-delay", i * 60 + "ms");
          void row.offsetWidth;
          row.classList.add("row-in");
        });
      });
    });
  });
})();
