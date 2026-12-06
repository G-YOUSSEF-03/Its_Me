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
      r.addEventListener("click", function (e) {
        e.preventDefault();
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
      dur = 1400;

    (function f(now) {
      var k = Math.min(1, (now - t0) / dur),
        e = 1 - Math.pow(1 - k, 3);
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
