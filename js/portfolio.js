/* ==========================================================================
   PORTFOLIO INTERACTIONS — Vanilla JavaScript
   ========================================================================== */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // 1. Tactile Click Sounds (Web Audio API)
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  const playClick = (isPrimary = false) => {
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = isPrimary ? "triangle" : "sine";
    osc.frequency.setValueAtTime(isPrimary ? 640 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(isPrimary ? 180 : 240, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isPrimary ? 0.08 : 0.055, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  };

  document.addEventListener("click", (e) => {
    const el = e.target.closest("a, button");
    if (!el) return;
    playClick(el.classList.contains("btn-primary"));
  });

  // 2. Mobile Menu Toggle & Staggered Link Entrance (B7)
  const menuToggle = document.getElementById("menuToggle");
  const mobilePanel = document.getElementById("mobilePanel");

  if (menuToggle && mobilePanel) {
    const toggleMenu = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      mobilePanel.setAttribute("aria-hidden", String(!open));
      mobilePanel.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      toggleMenu(!isOpen);
    });

    mobilePanel.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => toggleMenu(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobilePanel.classList.contains("is-open")) {
        toggleMenu(false);
        menuToggle.focus();
      }
    });
  }

  // 3. Active Navigation Sync via IntersectionObserver (B7, B9)
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle(
                "is-active",
                link.getAttribute("href") === `#${id}`
              );
            });
          }
        });
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // 4. Scroll Reveals (Once Only, IntersectionObserver per B7)
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 5. Mandatory Tagline Word by Word Reveal (B11)
  const taglineEl = document.getElementById("taglineReveal");
  if (taglineEl) {
    const rawText = taglineEl.textContent.trim();
    const words = rawText.split(/\s+/);
    taglineEl.textContent = "";

    const wordSpans = words.map((word, idx) => {
      const span = document.createElement("span");
      span.className = "tagline-reveal__word";
      span.textContent = word;
      if (prefersReducedMotion) span.classList.add("is-lit");
      taglineEl.appendChild(span);
      if (idx < words.length - 1) {
        taglineEl.appendChild(document.createTextNode(" "));
      }
      return span;
    });

    if (!prefersReducedMotion) {
      let ticking = false;

      const updateWords = () => {
        ticking = false;
        const rect = taglineEl.getBoundingClientRect();
        const vh = window.innerHeight;
        const start = vh * 0.82;
        const end = vh * 0.32;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        const litCount = Math.floor(progress * wordSpans.length);

        wordSpans.forEach((span, i) => {
          span.classList.toggle("is-lit", i < litCount);
        });
      };

      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateWords);
        }
      };

      const taglineObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              window.addEventListener("scroll", onScroll, { passive: true });
              updateWords();
            } else {
              window.removeEventListener("scroll", onScroll);
            }
          });
        },
        { threshold: 0 }
      );

      taglineObserver.observe(taglineEl);
    }
  }

  // 6. Project Filtering with Empty State (B9)
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  const emptyState = document.getElementById("projectsEmpty");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const cats = (card.getAttribute("data-category") || "").split(" ");
        const show = filter === "all" || cats.includes(filter);
        card.style.display = show ? "flex" : "none";
        if (show) visibleCount++;
      });

      if (emptyState) {
        emptyState.classList.toggle("is-visible", visibleCount === 0);
      }
    });
  });

  // 7. FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      faqItems.forEach((other) => {
        other.classList.remove("is-open");
        const t = other.querySelector(".faq-trigger");
        if (t) t.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  // 8. Client Side Form Validation (B9, B10)
  const contactForm = document.getElementById("contactForm");
  const nameInput = document.getElementById("nameInput");
  const emailInput = document.getElementById("emailInput");
  const briefInput = document.getElementById("briefInput");
  const nameError = document.getElementById("nameError");
  const emailError = document.getElementById("emailError");
  const briefError = document.getElementById("briefError");
  const formStatus = document.getElementById("formStatus");

  const setError = (el, show, msg) => {
    if (!el) return;
    if (msg) el.textContent = msg;
    el.classList.toggle("is-visible", show);
  };

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      const nameVal = (nameInput?.value || "").trim();
      const emailVal = (emailInput?.value || "").trim();
      const briefVal = (briefInput?.value || "").trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (nameVal.length < 2) {
        setError(nameError, true, "Enter your name so we know who to reply to.");
        valid = false;
      } else {
        setError(nameError, false);
      }

      if (!emailRegex.test(emailVal)) {
        setError(emailError, true, "Enter a valid email address.");
        valid = false;
      } else {
        setError(emailError, false);
      }

      if (briefVal.length < 10) {
        setError(briefError, true, "Add at least 10 characters describing your scope.");
        valid = false;
      } else {
        setError(briefError, false);
      }

      if (!valid) return;

      if (formStatus) {
        formStatus.textContent = `Brief received from ${nameVal}. Youssef will reply within one business day.`;
        formStatus.classList.add("is-visible");
      }
      contactForm.reset();
    });
  }

  // 9. Legal Modals (Privacy & Terms — Zero Dead Links per B9, B10)
  const legalModal = document.getElementById("legalModal");
  const legalTitle = document.getElementById("legalTitle");
  const legalBody = document.getElementById("legalBody");
  const closeLegal = document.getElementById("closeLegal");

  const legalCopy = {
    privacy: {
      title: "Privacy policy",
      body: "Contact form submissions are used solely to respond to your project inquiry. No third party tracking cookies or analytics scripts are loaded on this site.",
    },
    terms: {
      title: "Terms of use",
      body: "All structural engineering case studies and software code samples are presented for portfolio evaluation. Formal consulting engagements are governed by a separate written agreement.",
    },
  };

  document.querySelectorAll("[data-legal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-legal");
      const content = legalCopy[key];
      if (!content || !legalModal) return;
      if (legalTitle) legalTitle.textContent = content.title;
      if (legalBody) legalBody.textContent = content.body;
      legalModal.classList.add("is-open");
      legalModal.setAttribute("aria-hidden", "false");
      if (closeLegal) closeLegal.focus();
    });
  });

  const closeLegalModal = () => {
    if (!legalModal) return;
    legalModal.classList.remove("is-open");
    legalModal.setAttribute("aria-hidden", "true");
  };

  if (closeLegal) closeLegal.addEventListener("click", closeLegalModal);
  if (legalModal) {
    legalModal.addEventListener("click", (e) => {
      if (e.target === legalModal) closeLegalModal();
    });
  }

  // 10. Footer Live Casablanca Clock & Copy Email
  const timeEl = document.getElementById("casablancaTime");
  const clockHour = document.getElementById("clockHour");
  const clockMinute = document.getElementById("clockMinute");
  const clockSecond = document.getElementById("clockSecond");

  const updateClock = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Casablanca",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).formatToParts(now);

    const getPart = (type) => parts.find((p) => p.type === type)?.value || "00";
    const hStr = getPart("hour");
    const mStr = getPart("minute");
    const sStr = getPart("second");
    const dayPeriod = getPart("dayPeriod").toUpperCase();

    if (timeEl) {
      timeEl.textContent = `${hStr}:${mStr} ${dayPeriod} GMT+1`;
    }

    const h = parseInt(hStr, 10) % 12;
    const m = parseInt(mStr, 10);
    const s = parseInt(sStr, 10);

    if (clockHour) {
      clockHour.setAttribute("transform", `rotate(${h * 30 + m * 0.5} 32 32)`);
    }
    if (clockMinute) {
      clockMinute.setAttribute("transform", `rotate(${m * 6 + s * 0.1} 32 32)`);
    }
    if (clockSecond) {
      clockSecond.setAttribute("transform", `rotate(${s * 6} 32 32)`);
    }
  };

  if (timeEl || clockHour) {
    updateClock();
    setInterval(updateClock, 1000);
  }

  const copyBtn = document.getElementById("copyEmailBtn");
  const copyTextBtn = document.getElementById("copyEmailTextBtn");
  const copyLabel = document.getElementById("copyEmailLabel");

  const handleCopyEmail = () => {
    const email = copyTextBtn?.getAttribute("data-email") || "dana@example.com";
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    if (copyLabel) {
      copyLabel.textContent = "Copied";
      setTimeout(() => {
        copyLabel.textContent = "Copy email";
      }, 2000);
    }
  };

  if (copyBtn) copyBtn.addEventListener("click", handleCopyEmail);
  if (copyTextBtn) copyTextBtn.addEventListener("click", handleCopyEmail);

  // 11. Footer Year
  const yearSpan = document.getElementById("yearSpan");
  if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());
})();
