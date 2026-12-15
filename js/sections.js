/* ==========================================================================
   SECTIONS — Statement reveal, work filters/preview, process rail, proof
   ========================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- STATEMENT: words light up as you scroll ---- */
  var st = document.getElementById("st");
  if (st) {
    var txt = st.textContent.trim().split(/\s+/);
    var hot = { fast: 1, clear: 1, "last,": 1 };
    st.setAttribute("aria-label", txt.join(" "));
    st.textContent = "";
    var ws = txt.map(function (w, i) {
      var s = document.createElement("span");
      s.className = "w" + (hot[w] ? " hot" : "");
      s.setAttribute("aria-hidden", "true");
      s.textContent = w;
      st.appendChild(s);
      if (i < txt.length - 1) st.appendChild(document.createTextNode(" "));
      return s;
    });

    var light = function () {
      var r = st.getBoundingClientRect(),
        vh = window.innerHeight;
      var p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var n = Math.round(p * ws.length);
      ws.forEach(function (w, i) {
        w.classList.toggle("on", i < n);
      });
    };

    window.addEventListener("scroll", light, { passive: true });
    window.addEventListener("resize", light);
    light();
  }

  /* ---- WORK: filters ---- */
  var rows = [].slice.call(document.querySelectorAll("#workList .row"));
  var btns = [].slice.call(document.querySelectorAll(".work .filters button"));
  var count = document.getElementById("count");

  function apply(f) {
    var n = 0;
    rows.forEach(function (r) {
      var show = f === "all" || r.dataset.k.split(" ").indexOf(f) > -1;
      r.hidden = !show;
      if (show) n++;
    });
    if (count) count.textContent = n + (n === 1 ? " project" : " projects");
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.f === f));
    });
  }

  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      apply(b.dataset.f);
    });
  });
  if (rows.length) apply("all");

  /* ---- WORK: cursor-following preview ---- */
  var peek = document.getElementById("peek"),
    pn = document.getElementById("pn"),
    pt = document.getElementById("pt");

  if (peek && pn && pt) {
    var x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      on = false;

    rows.forEach(function (r) {
      r.addEventListener("mouseenter", function () {
        peek.style.background = r.dataset.c;
        pn.textContent = r.dataset.n;
        pt.textContent = r.querySelector("h3").textContent;
        peek.classList.add("show");
        on = true;
      });
      r.addEventListener("mouseleave", function () {
        peek.classList.remove("show");
        on = false;
      });
      r.addEventListener("mousemove", function (e) {
        tx = e.clientX + 28;
        ty = e.clientY - 105;
      });
    });

    (function loop() {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      peek.style.transform = "translate(" + x + "px," + y + "px) scale(" + (on ? 1 : 0.92) + ")";
      requestAnimationFrame(loop);
    })();
  }

  /* ---- PROCESS: line fills with scroll; steps light as it reaches them ---- */
  var steps = document.getElementById("steps"),
    fill = document.getElementById("fill");

  if (steps && fill) {
    var items = [].slice.call(steps.querySelectorAll(".step"));

    var prog = function () {
      var r = steps.getBoundingClientRect(),
        vh = window.innerHeight,
        mark = vh * 0.55;
      var h = Math.max(0, Math.min(r.height, mark - r.top));
      fill.style.height = (reduce ? r.height : h) + "px";
      items.forEach(function (s) {
        var d = s.querySelector(".dot").getBoundingClientRect().top;
        s.classList.toggle("on", reduce || d < mark);
      });
    };

    window.addEventListener("scroll", prog, { passive: true });
    window.addEventListener("resize", prog);
    prog();
  }

  /* ---- PROOF: numbers count up once when they appear ---- */
  var nums = [].slice.call(document.querySelectorAll(".proof .num b"));

  function run(el) {
    var to = parseFloat(el.dataset.to),
      d = +el.dataset.d,
      s = el.dataset.s || "",
      t0 = performance.now(),
      dur = 2000;

    (function f(now) {
      var k = Math.min(1, (now - t0) / dur),
        e = 1 - Math.pow(1 - k, 4);
      el.classList.toggle("is-counting", k < 0.8);
      el.textContent = (to * e).toFixed(d) + s;
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }

  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            run(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    nums.forEach(function (n) {
      n.textContent = (0).toFixed(+n.dataset.d) + (n.dataset.s || "");
      io.observe(n);
    });
  }
})();

/* ==========================================================================
   GAME — Bug hunt mini game
   ========================================================================== */
(function () {
  "use strict";

  var arena = document.getElementById("arena"),
    ov = document.getElementById("ov"),
    gs = document.getElementById("gs"),
    gt = document.getElementById("gt"),
    ge = document.getElementById("ge"),
    gb = document.getElementById("gb"),
    ot = document.getElementById("ot"),
    op = document.getElementById("op"),
    go = document.getElementById("go"),
    gl = document.getElementById("gl"),
    hire = document.getElementById("hire");

  if (!arena || !ov || !go) return;

  /* edit these to change the jokes */
  var BUGS = [
    "undefined",
    "NaN",
    "null",
    "404",
    "TODO",
    "segfault",
    "off-by-one",
    "<div/>",
    "console.log",
    "// fix later",
    "works on my machine",
    "merge conflict",
  ];
  var QUIPS = [
    "it’s not a bug, it’s a feature",
    "git blame: not me",
    "have you tried turning it off and on?",
    "copied from Stack Overflow",
    "tests? what tests?",
    "that was in production?!",
    "squashed. two more appeared.",
  ];

  var DURATION = 30,
    items = [],
    running = false,
    score = 0,
    esc = 0,
    time = DURATION,
    last = 0,
    acc = 0,
    best = 0;
  try {
    best = parseInt(localStorage.getItem("cipher-bug-best"), 10) || 0;
  } catch (e) {}
  gb.textContent = best;

  function rnd(a) {
    return a[(Math.random() * a.length) | 0];
  }
  function hud() {
    gs.textContent = score;
    gt.textContent = Math.max(0, Math.ceil(time));
    ge.textContent = esc;
  }

  function pop(x, y, txt, cls) {
    var p = document.createElement("div");
    p.className = "pop" + (cls ? " " + cls : "");
    p.textContent = txt;
    p.style.left =
      Math.max(8, Math.min(x, arena.clientWidth - 170)) + "px";
    p.style.top = Math.max(8, y) + "px";
    arena.appendChild(p);
    setTimeout(function () {
      p.remove();
    }, 1150);
  }
  function clear() {
    items.forEach(function (i) {
      i.el.remove();
    });
    items = [];
  }

  function spawn() {
    var r = Math.random(),
      type = r < 0.11 ? "bad" : r < 0.19 ? "good" : "bug";
    var el = document.createElement("button");
    el.type = "button";
    el.className = "it " + type;
    el.textContent =
      type === "bad"
        ? "Deploy on Friday"
        : type === "good"
        ? "☕ coffee"
        : rnd(BUGS);
    el.tabIndex = -1;
    arena.appendChild(el);
    var w = el.offsetWidth,
      W = arena.clientWidth;
    var it = {
      el: el,
      type: type,
      x: Math.random() * Math.max(1, W - w),
      y: -44,
      w: w,
      ph: Math.random() * 6,
      vy: 110 + (DURATION - time) * 4.5 + Math.random() * 90,
      wob: 20 + Math.random() * 40,
    };
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      hit(it);
    });
    items.push(it);
  }

  function hit(it) {
    if (!running) return;
    var i = items.indexOf(it);
    if (i < 0) return;
    items.splice(i, 1);
    it.el.remove();
    if (it.type === "bug") {
      score++;
      pop(it.x, it.y, Math.random() < 0.28 ? rnd(QUIPS) : "+1", "p");
    } else if (it.type === "good") {
      time = Math.min(45, time + 3);
      pop(it.x, it.y, "+3s ☕ nice", "p");
    } else {
      score = Math.max(0, score - 3);
      pop(it.x, it.y, "-3  never deploy on Friday");
      arena.classList.remove("shake");
      void arena.offsetWidth;
      arena.classList.add("shake");
    }
    hud();
  }

  function rating(s) {
    if (s < 10)
      return [
        "Intern",
        "We all started somewhere. Mostly by breaking production.",
      ];
    if (s < 20)
      return ["Junior dev", "Promising. Please stop pushing straight to main."];
    if (s < 30)
      return [
        "Mid-level dev",
        "Solid. Roughly 40% of your fixes came from Stack Overflow.",
      ];
    if (s < 45)
      return [
        "Senior dev",
        "You say “it depends” a lot, and you’re usually right.",
      ];
    return [
      "10x engineer",
      "Legend. The bugs have started filing complaints about you.",
    ];
  }

  function end() {
    running = false;
    clear();
    var r = rating(score),
      isBest = score > best;
    if (isBest) {
      best = score;
      gb.textContent = best;
      try {
        localStorage.setItem("cipher-bug-best", String(best));
      } catch (e) {}
    }
    ot.textContent = r[0];
    op.textContent =
      score +
      " bugs squashed, " +
      esc +
      " escaped to prod. " +
      r[1] +
      (isBest && score > 0 ? " New best!" : "");
    gl.textContent = "Play again";
    hire.hidden = false;
    ov.hidden = false;
  }

  function loop(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time -= dt;
    if (time <= 0) {
      time = 0;
      hud();
      end();
      return;
    }
    acc += dt;
    var gap = Math.max(0.3, 0.78 - (DURATION - time) * 0.014);
    while (acc > gap) {
      acc -= gap;
      spawn();
    }
    var H = arena.clientHeight,
      W = arena.clientWidth;
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      it.y += it.vy * dt;
      var x = it.x + Math.sin(it.y / 46 + it.ph) * it.wob;
      x = Math.max(0, Math.min(W - it.w, x));
      it.el.style.transform = "translate(" + x + "px," + it.y + "px)";
      if (it.y > H) {
        if (it.type === "bug") esc++;
        it.el.remove();
        items.splice(i, 1);
      }
    }
    hud();
    requestAnimationFrame(loop);
  }

  function start() {
    clear();
    score = 0;
    esc = 0;
    time = DURATION;
    acc = 0;
    running = true;
    ov.hidden = true;
    hud();
    last = performance.now();
    requestAnimationFrame(loop);
  }
  go.addEventListener("click", start);
})();
