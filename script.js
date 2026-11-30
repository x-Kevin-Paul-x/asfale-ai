/* ==========================================================================
   Asfale AI — Silky Frame-Rate-Independent Motion & UI
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Header Scroll State & Mobile Navigation
     ------------------------------------------------------------------------ */
  const header = document.getElementById("siteHeader");
  const mobileToggle = document.getElementById("mobileToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 28);
  };
  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileToggle.classList.toggle("is-open");
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
      mobileDrawer.hidden = !isOpen;
    });

    mobileDrawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        mobileToggle.classList.remove("is-open");
        mobileToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Unified Hero Motion Engine
        - Frame-rate-independent exponential damping for mouse + scroll parallax
        - Continuous dual-axis organic levitation on the ribbon protein
        - Soft hover zoom when inspecting the reticle
     ------------------------------------------------------------------------ */
  const hero = document.getElementById("hero");
  const heroStage = document.getElementById("heroStage");
  const heroProteinAnchor = document.getElementById("heroProteinAnchor");
  const heroProtein = document.getElementById("heroProtein");
  const proteinHotspot = document.getElementById("proteinHotspot");

  let isHeroVisible = true;
  let isInspecting = false;

  if (hero && proteinHotspot) {
    proteinHotspot.addEventListener("pointerenter", () => {
      isInspecting = true;
      hero.classList.add("is-inspecting");
    });

    proteinHotspot.addEventListener("pointerleave", () => {
      isInspecting = false;
      hero.classList.remove("is-inspecting");
    });
  }

  if (hero && heroStage && !prefersReducedMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    let targetScroll = 0;
    let currentScroll = 0;

    let currentScale = 1;
    let elapsed = 0;
    let lastTime = performance.now();

    const MAX_SHIFT_X = 7.5;
    const MAX_SHIFT_Y = 5;

    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = -nx * MAX_SHIFT_X * 2;
      targetY = -ny * MAX_SHIFT_Y * 2;
    });

    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
    });

    window.addEventListener(
      "scroll",
      () => {
        const y = Math.min(Math.max(window.scrollY, 0), hero.offsetHeight);
        targetScroll = y * 0.075;
      },
      { passive: true }
    );

    const tickHero = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isHeroVisible) {
        elapsed += dt;

        // Frame-rate-independent exponential smoothing
        const parallaxEase = 1 - Math.exp(-dt * 4.5);
        const scrollEase = 1 - Math.exp(-dt * 6.5);
        const scaleEase = 1 - Math.exp(-dt * 5.0);

        currentX += (targetX - currentX) * parallaxEase;
        currentY += (targetY - currentY) * parallaxEase;
        currentScroll += (targetScroll - currentScroll) * scrollEase;

        const targetScale = isInspecting ? 1.028 : 1;
        currentScale += (targetScale - currentScale) * scaleEase;

        // Subtle scale buffer (1.018) keeps artwork edges seamless during parallax
        heroStage.style.transform =
          `translate3d(calc(-50% + ${currentX.toFixed(3)}px), calc(-50% + ${(currentY + currentScroll).toFixed(3)}px), 0) scale(1.018)`;

        // Independent foreground depth offset on the ribbon protein anchor
        if (heroProteinAnchor) {
          const px = -currentX * 0.62;
          const py = -currentY * 0.62;
          heroProteinAnchor.style.transform =
            `translate3d(calc(-50% + ${px.toFixed(3)}px), calc(-50% + ${py.toFixed(3)}px), 0)`;
        }

        // Smooth continuous dual-frequency levitation on the ribbon protein itself
        if (heroProtein) {
          const floatY = Math.sin(elapsed * 0.78) * 6.2;
          const floatX = Math.cos(elapsed * 0.46) * 2.0;
          const floatRot = Math.sin(elapsed * 0.52) * 1.1;
          heroProtein.style.transform =
            `translate3d(${floatX.toFixed(3)}px, ${floatY.toFixed(3)}px, 0) rotate(${floatRot.toFixed(3)}deg) scale3d(${currentScale.toFixed(4)}, ${currentScale.toFixed(4)}, 1)`;
        }
      }

      requestAnimationFrame(tickHero);
    };

    requestAnimationFrame(tickHero);
  }

  /* ------------------------------------------------------------------------
     3. Silky Damped Magnetic Pull on Hero Buttons
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;
      let raf = null;
      let last = performance.now();

      const updateBtn = (now) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const ease = 1 - Math.exp(-dt * 11);

        cx += (tx - cx) * ease;
        cy += (ty - cy) * ease;

        if (Math.abs(tx - cx) < 0.02 && Math.abs(ty - cy) < 0.02) {
          cx = tx;
          cy = ty;
          btn.style.transform = cx === 0 && cy === 0 ? "" : `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
          raf = null;
          return;
        }

        btn.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
        raf = requestAnimationFrame(updateBtn);
      };

      const start = () => {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(updateBtn);
        }
      };

      btn.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        tx = dx * 3.5;
        ty = dy * 2.4;
        start();
      });

      btn.addEventListener("pointerleave", () => {
        tx = 0;
        ty = 0;
        start();
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Ambient Molecular Particle Field (Frame-Rate-Independent Canvas)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("ambientCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let lastParticleTime = performance.now();

    const PARTICLE_COUNT = 26;

    const resizeCanvas = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedParticles = () => {
      particles = Array.from({ length: PARTICLE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.5) * 8 - 1.8,
        r: 1 + Math.random() * 1.4,
        baseAlpha: 0.08 + Math.random() * 0.13,
        phase: Math.random() * Math.PI * 2,
        isForest: Math.random() > 0.42,
      }));
    };

    const drawParticles = (now) => {
      const dt = Math.min((now - lastParticleTime) / 1000, 0.05);
      lastParticleTime = now;

      if (isHeroVisible) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.phase += dt * 0.65;
          p.x += (p.vx + Math.sin(p.phase) * 2.4) * dt;
          p.y += p.vy * dt;

          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;

          const alpha = p.baseAlpha * (0.82 + 0.18 * Math.sin(p.phase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.isForest
            ? `rgba(15, 54, 38, ${alpha.toFixed(3)})`
            : `rgba(88, 92, 86, ${(alpha * 0.85).toFixed(3)})`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 13000) {
              const lineAlpha = (1 - distSq / 13000) * 0.052;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(15, 54, 38, ${lineAlpha.toFixed(4)})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(drawParticles);
    };

    resizeCanvas();
    seedParticles();
    requestAnimationFrame(drawParticles);

    window.addEventListener("resize", () => {
      resizeCanvas();
      seedParticles();
    });
  }

  if ("IntersectionObserver" in window && hero) {
    new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    ).observe(hero);
  }

  /* ------------------------------------------------------------------------
     5. Scroll-Triggered Section Reveals
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".scroll-reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     6. Get In Touch Modal
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("accessModal");
  const modalClose = document.getElementById("modalClose");
  const modalDoneBtn = document.getElementById("modalDoneBtn");
  const modalFormView = document.getElementById("modalFormView");
  const modalSuccessView = document.getElementById("modalSuccessView");
  const accessForm = document.getElementById("accessForm");

  const openModal = () => {
    if (!modal) return;
    if (modalFormView) modalFormView.hidden = false;
    if (modalSuccessView) modalSuccessView.hidden = true;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("is-open"));
    document.body.style.overflow = "hidden";
    modal.querySelector("input")?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => {
      modal.hidden = true;
    }, 300);
  };

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", openModal);
  });

  modalClose?.addEventListener("click", closeModal);
  modalDoneBtn?.addEventListener("click", closeModal);

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  accessForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!accessForm.checkValidity()) {
      accessForm.reportValidity();
      return;
    }
    if (modalFormView) modalFormView.hidden = true;
    if (modalSuccessView) modalSuccessView.hidden = false;
    accessForm.reset();
  });
})();
