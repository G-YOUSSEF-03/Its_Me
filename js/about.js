/* ==========================================================================
   ABOUT — local clock, copy email, name decode
   ========================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- local time (Casablanca) ---- */
  var clock = document.getElementById("about-clock");
  if (clock) {
    var tick = function () {
      try {
        clock.textContent = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Casablanca",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
      } catch (e) {
        clock.textContent = "";
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---- copy email ---- */
  var copyBtn = document.getElementById("about-copy");
  var emailEl = document.getElementById("about-email");
  if (copyBtn && emailEl) {
    copyBtn.addEventListener("click", function () {
      var text = emailEl.textContent || "youssefelgourari1@gmail.com";
      var done = function () {
        copyBtn.textContent = "Copied";
        setTimeout(function () {
          copyBtn.textContent = "Copy email";
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  }

  /* ---- name decodes on load, and again on hover ---- */
  var title = document.getElementById("about-title");
  if (!title) return;

  var CH = "01{}<>/;=+*#$%&_[]()";
  function rc() {
    return CH.charAt(Math.floor(Math.random() * CH.length));
  }

  var cells = [];
  [].slice.call(title.querySelectorAll("[data-t]")).forEach(function (line) {
    var text = line.getAttribute("data-t") || "";
    line.textContent = "";
    for (var i = 0; i < text.length; i++) {
      var s = document.createElement("span");
      s.className = "c";
      var space = text.charAt(i) === " ";
      s.textContent = space ? "\u00a0" : text.charAt(i);
      line.appendChild(s);
      cells.push({ el: s, ch: space ? "\u00a0" : text.charAt(i), sp: space });
    }
  });

  var busy = false;
  function decode() {
    if (busy || !cells.length) return;
    busy = true;
    var start = performance.now();
    var n = cells.length;

    cells.forEach(function (c, i) {
      c.at = 350 + i * (900 / n) + Math.random() * 300;
    });

    (function step(now) {
      var elapsed = now - start;
      var done = true;
      cells.forEach(function (c) {
        if (c.sp) return;
        if (elapsed >= c.at) {
          c.el.textContent = c.ch;
          c.el.classList.remove("g");
        } else {
          done = false;
          c.el.textContent = rc();
          c.el.classList.add("g");
        }
      });
      if (done) busy = false;
      else requestAnimationFrame(step);
    })(start);
  }

  if (!reduce) {
    decode();
    title.addEventListener("mouseenter", decode);
  }
})();
