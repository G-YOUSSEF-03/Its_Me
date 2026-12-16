/* ==========================================================================
   LOGO INTRO — draws the Cipher mark, then flies it into the hero logo.
   Click or press any key to skip. Sets window.introPending so later scripts
   (headline decode) can wait for the intro to finish.
   ========================================================================== */
(function () {
  "use strict";

  var el = document.getElementById("logoIntro");
  if (!el) return;

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce) {
    el.hidden = true;
    root.classList.remove("intro-pending");
    return;
  }

  var svg = el.querySelector("svg");
  var mark = document.querySelector(".lp-mark");

  /* The hero mark sits behind the intro, so drop its own entrance animation
     and keep the fly-to target in its final position. */
  if (mark) mark.style.animation = "none";

  var gone = false;
  var timer;

  window.introPending = true;
  root.classList.add("intro-pending");

  function leave() {
    if (gone) return;
    gone = true;
    clearTimeout(timer);

    if (mark) {
      var a = svg.getBoundingClientRect();
      var b = mark.getBoundingClientRect();
      if (b.bottom > 0 && b.top < window.innerHeight) {
        mark.style.visibility = "hidden";
        svg.style.transform =
          "translate(" +
          (b.left - a.left) +
          "px," +
          (b.top - a.top) +
          "px) scale(" +
          b.width / a.width +
          ")";
      } else {
        svg.style.opacity = 0;
      }
    }

    el.classList.add("is-out");
    root.classList.remove("intro-pending");
    window.introPending = false;
    window.dispatchEvent(new Event("introdone"));

    setTimeout(function () {
      el.hidden = true;
      if (mark) mark.style.visibility = "";
    }, 800);
  }

  timer = setTimeout(leave, 2300);
  el.addEventListener("click", leave);
  window.addEventListener("keydown", leave, { once: true });
})();
