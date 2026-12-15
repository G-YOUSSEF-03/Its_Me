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
      audioCtx.resume().catch(() => { });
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
  const navWrapper = document.querySelector(".nav-wrapper");

  if (menuToggle && mobilePanel) {
    const toggleMenu = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      mobilePanel.setAttribute("aria-hidden", String(!open));
      mobilePanel.classList.toggle("is-open", open);
      if (navWrapper) navWrapper.classList.toggle("menu-open", open);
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

  // 2b. Navbar: flush and transparent at the top, floating pill after scrolling
  if (navWrapper) {
    let navTicking = false;

    const updateNav = () => {
      navTicking = false;
      navWrapper.classList.toggle("is-scrolled", window.scrollY > 20);
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!navTicking) {
          navTicking = true;
          requestAnimationFrame(updateNav);
        }
      },
      { passive: true }
    );

    updateNav();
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

  // 7. FAQ Accordion (05 // Section)
  const faqItems = Array.from(document.querySelectorAll(".faq .item"));
  faqItems.forEach((item) => {
    const btn = item.querySelector(".q");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        const q = other.querySelector(".q");
        if (q) q.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // 8. Client Side Form Validation & Sent State (06 // Section)
  const contactForm = document.getElementById("f");
  const contactWrap = document.getElementById("wrap");
  const againBtn = document.getElementById("again");

  const setFieldBad = (id, isBad) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("bad", isBad);
  };

  if (contactForm && contactWrap) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = contactForm.name.value.trim();
      const emailVal = contactForm.email.value.trim();
      const briefVal = contactForm.brief.value.trim();

      const okName = nameVal.length > 0;
      const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      const okBrief = briefVal.length > 0;

      setFieldBad("fn", !okName);
      setFieldBad("fe", !okEmail);
      setFieldBad("fb", !okBrief);

      if (!(okName && okEmail && okBrief)) {
        (!okName
          ? contactForm.name
          : !okEmail
          ? contactForm.email
          : contactForm.brief
        ).focus();
        return;
      }

      const whoEl = document.getElementById("who");
      const toEl = document.getElementById("to");
      if (whoEl) whoEl.textContent = nameVal.split(" ")[0];
      if (toEl) toEl.textContent = emailVal;
      contactWrap.classList.add("sent");
    });
  }

  if (againBtn && contactForm && contactWrap) {
    againBtn.addEventListener("click", () => {
      contactForm.reset();
      contactWrap.classList.remove("sent");
      contactForm.name.focus();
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
      body: `Your privacy matters.<br><br>
           Any information you share through the contact form is used only to respond to your messages and discuss potential collaborations.<br><br>
           Your personal information is never sold or shared with third parties.<br><br>
           No unnecessary tracking or analytics cookies are used on this website.<br><br>
           <strong>Have questions?</strong> Feel free to reach out directly.`,
    },
    terms: {
      title: "Terms of use",
      body: `By accessing this website, you agree to use its content for personal and informational purposes only.<br><br>
           All content, including designs, text, projects, and visuals, belongs to Cipher unless otherwise stated.<br><br>
           You may not copy, reproduce, or redistribute any material without prior permission.<br><br>
           You agree not to misuse this website, interfere with its functionality, or attempt unauthorized access.<br><br>
           External links are provided for convenience.<br><br>
           I am not responsible for the content or practices of third-party websites.<br><br>
           These terms may be updated at any time without prior notice.<br><br>
           <strong>Last updated:</strong> December 2026`,
    },
  };

  document.querySelectorAll("[data-legal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-legal");
      const content = legalCopy[key];
      if (!content || !legalModal) return;
      if (legalTitle) legalTitle.textContent = content.title;
      if (legalBody) legalBody.innerHTML = content.body;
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
  const clockEl = document.getElementById("clock");
  const tickClock = () => {
    if (!clockEl) return;
    try {
      clockEl.textContent =
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Casablanca",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date()) + " local";
    } catch {
      clockEl.textContent = "";
    }
  };

  if (clockEl) {
    tickClock();
    setInterval(tickClock, 1000);
  }

  const copyBtn = document.getElementById("copy");
  const emailEl = document.getElementById("email");

  if (copyBtn && emailEl) {
    copyBtn.addEventListener("click", () => {
      const text = emailEl.textContent || "youssefelgourari1@gmail.com";
      const done = () => {
        copyBtn.textContent = "Copied";
        setTimeout(() => {
          copyBtn.textContent = "Copy email";
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, () => { });
      }
    });
  }

  // 11. Footer Year
  const yearSpan = document.getElementById("yearSpan");
  if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());
})();
