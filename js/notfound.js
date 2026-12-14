/* ==========================================================================
   NOT FOUND — full-screen 404 overlay
   Shows the 404 design whenever a link or button leads to a section that
   doesn't exist (e.g. the project rows), instead of doing nothing.
   ========================================================================== */
(function () {
  "use strict";

  var nf = document.getElementById("nf");
  if (!nf) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pathEl = document.getElementById("nf-path");
  var homeEl = document.getElementById("nf-home");
  var yearEl = document.getElementById("nf-year");
  var canvas = document.getElementById("nf-field");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var digits = [].slice.call(nf.querySelectorAll(".nf-digit"));

  var open = false;
  var lastFocus = null;
  var started = 0;

  var CH = "01{}<>/;=+*#$%&_[]()";
  function rc() {
    return CH.charAt(Math.floor(Math.random() * CH.length));
  }

  /* ---- the 404 digits flicker while the overlay is open ---- */
  var flicker = null;
  var fin = digits.map(function () {
    return "4";
  });
  var hover = digits.map(function () {
    return 0;
  });
  var lock = digits.map(function () {
    return 0;
  });

  digits.forEach(function (s, i) {
    function on() {
      hover[i] = 1;
      lock[i] = performance.now() + 1600;
    }
    s.addEventListener("pointerenter", on);
    s.addEventListener("pointerdown", on);
    s.addEventListener("pointerleave", function () {
      hover[i] = 0;
    });
  });

  function startFlicker() {
    if (reduce || !digits.length || flicker) return;
    started = performance.now();
    flicker = window.setInterval(function () {
      if (!open || document.hidden) return;
      var now = performance.now();
      digits.forEach(function (s, i) {
        var held = hover[i] || now < lock[i];
        var chaos = now - started < 1000 ? 1 : 0.12;
        if (held || Math.random() > chaos) {
          s.textContent = fin[i];
          s.classList.remove("nf-g");
        } else {
          s.textContent = rc();
          s.classList.add("nf-g");
        }
        s.classList.toggle("nf-held", !!held);
      });
    }, 90);
  }

  function stopFlicker() {
    window.clearInterval(flicker);
    flicker = null;
    digits.forEach(function (s, i) {
      s.textContent = fin[i];
      s.classList.remove("nf-g", "nf-held");
      hover[i] = 0;
      lock[i] = 0;
    });
  }

  /* ---- background: dim code that lights up around the pointer ---- */
  var CW = 20,
    CHH = 26,
    R = 200,
    cols,
    rows,
    grid,
    base,
    dpr,
    W,
    H,
    mx = -999,
    my = -999,
    tx = 0,
    ty = 0,
    moved = false,
    t0 = performance.now(),
    raf = null;
  var FONT = '14px "JetBrains Mono",monospace';

  function build() {
    if (!ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    cols = Math.ceil(W / CW);
    rows = Math.ceil(H / CHH);
    grid = [];
    for (var i = 0; i < cols * rows; i++) grid.push(rc());
    base = document.createElement("canvas");
    base.width = canvas.width;
    base.height = canvas.height;
    var g = base.getContext("2d");
    g.scale(dpr, dpr);
    g.font = FONT;
    g.textBaseline = "middle";
    g.fillStyle = "rgba(255,255,255,.06)";
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++) g.fillText(grid[r * cols + c], c * CW + 3, r * CHH + CHH / 2);
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(base, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = FONT;
    ctx.textBaseline = "middle";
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
        ctx.fillStyle = "#000";
        ctx.fillRect(x, y, CW, CHH);
        ctx.fillStyle =
          k > 0.55 ? "rgba(232,123,200," + (0.3 + k * 0.6) + ")" : "rgba(255,255,255," + (0.06 + k * 0.4) + ")";
        ctx.fillText(grid[i], x + 3, y + CHH / 2);
      }
  }

  function loop(now) {
    if (!open) {
      raf = null;
      return;
    }
    if (!moved) {
      var t = (now - t0) / 1000;
      tx = W * (0.5 + 0.4 * Math.sin(t * 0.3));
      ty = H * (0.5 + 0.3 * Math.sin(t * 0.47 + 1));
    }
    if (mx < -900) {
      mx = tx;
      my = ty;
    }
    mx += (tx - mx) * 0.12;
    my += (ty - my) * 0.12;
    if (!document.hidden) draw();
    raf = requestAnimationFrame(loop);
  }

  function startField() {
    if (reduce || !ctx) return;
    build();
    t0 = performance.now();
    moved = false;
    mx = -999;
    my = -999;
    if (raf === null) raf = requestAnimationFrame(loop);
  }

  function stopField() {
    if (raf !== null) window.cancelAnimationFrame(raf);
    raf = null;
  }

  /* ---- show / hide ---- */
  function setPath(href) {
    if (!pathEl) return;
    var loc = href || location.pathname + location.search;
    if (loc.charAt(0) === "#") loc = location.pathname + loc;
    pathEl.textContent = "";
    var b = document.createElement("b");
    b.textContent = "GET ";
    pathEl.appendChild(b);
    pathEl.appendChild(document.createTextNode(loc + "  \u2192  404 not found"));
  }

  function show(href) {
    if (open) {
      setPath(href);
      return;
    }
    open = true;
    lastFocus = document.activeElement;
    setPath(href);

    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    /* keep the page from scrolling behind the overlay */
    var sw = window.innerWidth - document.documentElement.clientWidth;
    if (sw > 0) document.body.style.paddingRight = sw + "px";
    document.body.classList.add("nf-open");

    nf.hidden = false;
    nf.setAttribute("aria-hidden", "false");
    startFlicker();
    startField();

    window.setTimeout(function () {
      if (open && homeEl) homeEl.focus({ preventScroll: true });
    }, 40);
  }

  function hide() {
    if (!open) return;
    open = false;
    nf.hidden = true;
    nf.setAttribute("aria-hidden", "true");
    document.body.classList.remove("nf-open");
    document.body.style.paddingRight = "";
    stopFlicker();
    stopField();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ---- which links are "dead"? ---- */
  function deadTarget(el) {
    if (el.hasAttribute("data-404")) {
      var marker = el.getAttribute("data-404");
      return marker || el.getAttribute("href") || el.textContent.trim();
    }
    var href = el.getAttribute("href");
    if (!href || href.charAt(0) !== "#" || href.length < 2) return null;
    return document.getElementById(href.slice(1)) ? null : href;
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    /* clicks inside the overlay: only the close links do anything */
    if (nf.contains(t)) {
      if (t.closest("[data-nf-close]")) hide();
      return;
    }

    var el = t.closest("a[href], [data-404]");
    if (!el) return;

    var target = deadTarget(el);
    if (!target) return;

    e.preventDefault();
    show(target);
  });

  /* ---- keyboard: H / Escape close, Tab stays inside ---- */
  function focusables() {
    return [].slice
      .call(nf.querySelectorAll('a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) {
        return el.offsetParent !== null;
      });
  }

  document.addEventListener("keydown", function (e) {
    if (!open) return;

    if (e.key === "Escape") {
      e.preventDefault();
      hide();
      return;
    }

    if (e.key === "h" || e.key === "H") {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
      e.preventDefault();
      hide();
      var home = document.getElementById("home");
      if (home) home.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      return;
    }

    if (e.key === "Tab") {
      var f = focusables();
      if (!f.length) return;
      var first = f[0],
        last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---- keep the field in sync ---- */
  nf.addEventListener("pointermove", function (e) {
    tx = e.clientX;
    ty = e.clientY;
    moved = true;
  });
  nf.addEventListener("pointerleave", function () {
    moved = false;
    t0 = performance.now();
  });
  window.addEventListener("resize", function () {
    if (open && !reduce) build();
  });
})();
