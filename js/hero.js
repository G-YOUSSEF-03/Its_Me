/* ==========================================================================
   HERO & NAVIGATION — Vanilla JavaScript
   ========================================================================== */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const heroSection = document.getElementById("home");
  const parallaxBuilding = document.getElementById("heroParallaxBuilding");
  const parallaxBlueprint = document.getElementById("heroParallaxBlueprint");
  const parallaxCode = document.getElementById("heroParallaxCode");
  const terrainCanvas = document.getElementById("heroTerrainCanvas");

  // 1. Trigger entrance animation on load
  if (heroSection && !prefersReducedMotion) {
    requestAnimationFrame(() => {
      heroSection.classList.add("hero-animate-in");
    });
  }

  // 2. Mouse-following spotlight & subtle architectural parallax
  if (heroSection && !prefersReducedMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const updateParallax = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      if (parallaxBuilding) {
        parallaxBuilding.style.transform = `translate3d(${currentX * -12}px, ${currentY * -8}px, 0)`;
      }
      if (parallaxBlueprint) {
        parallaxBlueprint.style.transform = `translate3d(${currentX * 14}px, ${currentY * 10}px, 0)`;
      }
      if (parallaxCode) {
        parallaxCode.style.transform = `translate3d(${currentX * 20}px, ${currentY * 14}px, 0)`;
      }

      if (
        Math.abs(targetX - currentX) > 0.001 ||
        Math.abs(targetY - currentY) > 0.001
      ) {
        rafId = requestAnimationFrame(updateParallax);
      } else {
        rafId = null;
      }
    };

    heroSection.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const rect = heroSection.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      heroSection.style.setProperty("--spot-x", `${(relX * 100).toFixed(2)}%`);
      heroSection.style.setProperty("--spot-y", `${(relY * 100).toFixed(2)}%`);

      targetX = (relX - 0.5) * 2;
      targetY = (relY - 0.5) * 2;

      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    });

    heroSection.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    });
  }

  // 3. Subtle Animated Terrain Wireframe Canvas
  if (terrainCanvas) {
    const ctx = terrainCanvas.getContext("2d");
    let width = 0;
    let height = 0;
    let time = 0;
    let terrainRaf = null;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = terrainCanvas.clientWidth;
      height = terrainCanvas.clientHeight;
      terrainCanvas.width = Math.floor(width * dpr);
      terrainCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawTerrain = (t) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const cols = width < 640 ? 28 : 48;
      const rows = 14;
      const isDev = document.body.classList.contains("dev-mode-active");
      const baseAlpha = isDev ? 0.28 : 0.16;

      // Compute projected 3D topographic mesh
      const points = [];
      for (let r = 0; r < rows; r++) {
        const rowPts = [];
        const depth = r / (rows - 1); // 0 = back, 1 = front
        const yBase = height * (0.34 + depth * 0.66);

        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1);
          const x = nx * (width * 1.06) - width * 0.03;

          // Undulating terrain hills stronger on left/center-left like reference
          const hillEnvelope = Math.max(0.2, 1.15 - nx * 0.65);
          const wave1 = Math.sin(nx * 6.2 + t * 0.55 + r * 0.35) * 22;
          const wave2 = Math.cos(nx * 11.4 - t * 0.35 + r * 0.52) * 10;
          const ridge = Math.sin(nx * 3.1 + r * 0.24) * 16;
          const elevation = (wave1 + wave2 + ridge) * hillEnvelope * (0.45 + depth * 0.65);

          rowPts.push({ x, y: yBase - elevation, depth, nx });
        }
        points.push(rowPts);
      }

      ctx.lineWidth = 0.75;

      // Horizontal contour lines
      for (let r = 0; r < rows; r++) {
        const depth = r / (rows - 1);
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = points[r][c];
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        const alpha = baseAlpha * (0.25 + depth * 0.75);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.stroke();
      }

      // Cross-grid longitudinal lines
      for (let c = 0; c < cols; c++) {
        const nx = c / (cols - 1);
        const fadeRight = Math.max(0.12, 1 - nx * 0.75);
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const p = points[r][c];
          if (r === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        const alpha = baseAlpha * 0.7 * fadeRight;
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.stroke();
      }
    };

    const animateTerrain = () => {
      time += 0.012;
      drawTerrain(time);
      terrainRaf = requestAnimationFrame(animateTerrain);
    };

    resizeCanvas();
    window.addEventListener("resize", () => {
      resizeCanvas();
      if (prefersReducedMotion) drawTerrain(0);
    });

    if (prefersReducedMotion) {
      drawTerrain(0);
    } else {
      terrainRaf = requestAnimationFrame(animateTerrain);
    }
  }

  // 4. Interactive Dev Mode Toggle
  const devModeToggle = document.getElementById("devModeToggle");
  const devModeLabel = document.getElementById("devModeLabel");
  let isDevMode = false;

  if (devModeToggle) {
    devModeToggle.addEventListener("click", () => {
      isDevMode = !isDevMode;
      devModeToggle.setAttribute("aria-pressed", String(isDevMode));
      document.body.classList.toggle("dev-mode-active", isDevMode);

      if (devModeLabel) {
        devModeLabel.textContent = isDevMode ? "Dev Mode: ON" : "Dev Mode";
      }
    });
  }

  // 5. Mobile Navigation Drawer
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("is-open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("is-open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 6. Active Nav Link & Vertical Section Rail Synchronization
  const navLinks = document.querySelectorAll(".site-nav__link, .mobile-drawer__link");
  const railDots = document.querySelectorAll(".section-rail__dot");
  const sections = ["home", "about", "projects", "skills", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveSection = (id) => {
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("is-active", href === `#${id}`);
    });
    railDots.forEach((dot) => {
      const target = dot.getAttribute("data-section");
      dot.classList.toggle("is-active", target === id);
    });
  };

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  // 7. Smooth Scrolling for Anchor Links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const targetEl = document.querySelector(id);
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  });

  // 8. Watch Intro Modal
  const watchIntroBtn = document.getElementById("watchIntroBtn");
  const introModal = document.getElementById("introModal");
  const closeIntroModal = document.getElementById("closeIntroModal");
  const introModalCta = document.getElementById("introModalCta");

  const openModal = () => {
    if (!introModal) return;
    introModal.classList.add("is-open");
    introModal.setAttribute("aria-hidden", "false");
    if (closeIntroModal) closeIntroModal.focus();
  };

  const closeModal = () => {
    if (!introModal) return;
    introModal.classList.remove("is-open");
    introModal.setAttribute("aria-hidden", "true");
    if (watchIntroBtn) watchIntroBtn.focus();
  };

  if (watchIntroBtn && introModal) {
    watchIntroBtn.addEventListener("click", openModal);
    if (closeIntroModal) closeIntroModal.addEventListener("click", closeModal);
    if (introModalCta) introModalCta.addEventListener("click", closeModal);

    introModal.addEventListener("click", (e) => {
      if (e.target === introModal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && introModal.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  // 9. Tactile Architectural Click Sounds (Web Audio API — Zero Dependencies)
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  const getAudioContext = () => {
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  };

  const playClickSound = (type = "click") => {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === "toggle-on" || type === "toggle-off") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";

      const startFreq = type === "toggle-on" ? 480 : 660;
      const endFreq = type === "toggle-on" ? 720 : 420;

      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.055);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    // Crisp mechanical UI click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type === "cta" ? "triangle" : "sine";
    const fStart = type === "cta" ? 680 : 920;
    const fEnd = type === "cta" ? 190 : 260;
    const dur = type === "cta" ? 0.055 : 0.036;

    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(type === "cta" ? 0.09 : 0.065, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  };

  document.addEventListener("click", (e) => {
    const target = e.target.closest(
      'a, button, [role="button"], .section-rail__dot, .filter-btn'
    );
    if (!target) return;

    if (target.id === "devModeToggle") {
      playClickSound(
        document.body.classList.contains("dev-mode-active")
          ? "toggle-on"
          : "toggle-off"
      );
      return;
    }

    if (
      target.classList.contains("btn-primary-pill") ||
      target.id === "watchIntroBtn"
    ) {
      playClickSound("cta");
      return;
    }

    playClickSound("click");
  });
})();
