/* ==========================================================================
   LANDING — Headline decode + interactive glyph field
   ========================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CH = "01{}<>/;=+*#$%&_[]()";
  function rc() {
    return CH.charAt(Math.floor(Math.random() * CH.length));
  }

  /* ---- headline decodes once on load, and again on hover ---- */
  var lines = [].slice.call(document.querySelectorAll("#h1 .ln"));
  var cells = [];
  lines.forEach(function (l) {
    var t = l.getAttribute("data-t");
    for (var i = 0; i < t.length; i++) {
      var s = document.createElement("span");
      s.className = "c";
      s.textContent = t[i] === " " ? "\u00a0" : t[i];
      l.appendChild(s);
      cells.push({ el: s, ch: t[i] === " " ? "\u00a0" : t[i], sp: t[i] === " " });
    }
  });

  var busy = false;
  function decode() {
    if (busy) return;
    busy = true;
    var start = performance.now(),
      n = cells.length;
    cells.forEach(function (c, i) {
      c.at = 500 + i * (1100 / n) + Math.random() * 350;
    });
    (function step(now) {
      var e = now - start,
        done = true;
      cells.forEach(function (c) {
        if (c.sp) return;
        if (e >= c.at) {
          c.el.textContent = c.ch;
          c.el.classList.remove("g");
        } else {
          done = false;
          c.el.textContent = rc();
          c.el.classList.add("g");
        }
      });
      if (done) {
        busy = false;
      } else requestAnimationFrame(step);
    })(start);
  }

  var h1 = document.getElementById("h1");
  if (!reduce && h1) {
    /* hold the decode until the logo intro has flown away */
    if (window.introPending) {
      window.addEventListener("introdone", decode, { once: true });
    } else decode();
    h1.addEventListener("mouseenter", decode);
  }

  /* ---- glyph field: dim code that lights up around the cursor ---- */
  var cv = document.getElementById("field");
  var hero = document.getElementById("home");
  if (!cv || !hero) return;

  var cx = cv.getContext("2d");
  var CW = 20,
    CHH = 26,
    cols,
    rows,
    grid,
    base,
    dpr,
    W,
    H;
  var mx = -999,
    my = -999,
    tx = -999,
    ty = -999,
    moved = false,
    R = 190;

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth;
    H = hero.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    cols = Math.ceil(W / CW);
    rows = Math.ceil(H / CHH);
    grid = [];
    for (var i = 0; i < cols * rows; i++) grid.push(rc());
    base = document.createElement("canvas");
    base.width = cv.width;
    base.height = cv.height;
    var b = base.getContext("2d");
    b.scale(dpr, dpr);
    b.font = '14px "JetBrains Mono",monospace';
    b.textBaseline = "middle";
    b.fillStyle = "rgba(255,255,255,.075)";
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++) b.fillText(grid[r * cols + c], c * CW + 3, r * CHH + CHH / 2);
    draw(true);
  }

  function draw(still) {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.drawImage(base, 0, 0);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (still || mx < -900) return;
    cx.font = '14px "JetBrains Mono",monospace';
    cx.textBaseline = "middle";
    var c0 = Math.max(0, Math.floor((mx - R) / CW)),
      c1 = Math.min(cols - 1, Math.ceil((mx + R) / CW));
    var r0 = Math.max(0, Math.floor((my - R) / CHH)),
      r1 = Math.min(rows - 1, Math.ceil((my + R) / CHH));
    for (var r = r0; r <= r1; r++)
      for (var c = c0; c <= c1; c++) {
        var x = c * CW,
          y = r * CHH,
          d = Math.hypot(x + CW / 2 - mx, y + CHH / 2 - my);
        if (d > R) continue;
        var k = 1 - d / R,
          i = r * cols + c;
        if (Math.random() < 0.04) grid[i] = rc();
        cx.fillStyle = "#000";
        cx.fillRect(x, y, CW, CHH);
        cx.fillStyle =
          k > 0.55 ? "rgba(232,123,200," + (0.35 + k * 0.65) + ")" : "rgba(255,255,255," + (0.08 + k * 0.5) + ")";
        cx.fillText(grid[i], x + 3, y + CHH / 2);
      }
  }

  var t0 = performance.now();
  function loop(now) {
    if (!moved && !reduce) {
      /* no pointer yet (touch devices): drift on its own */
      var t = (now - t0) / 1000;
      tx = W * (0.5 + 0.38 * Math.sin(t * 0.35));
      ty = H * (0.5 + 0.3 * Math.sin(t * 0.52 + 1));
    }
    if (mx < -900) {
      mx = tx;
      my = ty;
    }
    mx += (tx - mx) * 0.14;
    my += (ty - my) * 0.14;
    draw(false);
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", build);
  hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    tx = e.clientX - r.left;
    ty = e.clientY - r.top;
    moved = true;
    var h = document.querySelector(".lp-hint");
    if (h) h.style.opacity = 0;
  });
  hero.addEventListener("pointerleave", function () {
    moved = false;
    t0 = performance.now();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(build);
  } else build();
  build();
  if (!reduce) requestAnimationFrame(loop);
})();
