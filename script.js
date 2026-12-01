/* ==========================================================================
   Asfale AI — Silky Motion, Movable 3D Protein & URL-Synced Style Lab
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. Style Lab Variant Switcher + Shareable URL Query Params
        Supports: ?theme=alabaster|sage|olive|seagreen
                  ?lens=reticle|magnifier|none
                  ?hands=on|off
                  ?clean=1 (hides the Style Lab pill for clean demos)
     ------------------------------------------------------------------------ */
  const VALID_THEMES = ["alabaster", "sage", "olive", "seagreen"];
  const VALID_LENSES = ["reticle", "magnifier", "lensclip", "none"];
  const VALID_HANDS = ["on", "off"];

  const styleLab = document.getElementById("styleLab");
  const styleLabToggle = document.getElementById("styleLabToggle");
  const styleLabPanel = document.getElementById("styleLabPanel");
  const copyPresetBtn = document.getElementById("copyPresetBtn");

  let particleRGBPrimary = "15, 54, 38";
  let particleRGBSecondary = "88, 92, 86";

  const refreshParticleColors = () => {
    const styles = getComputedStyle(root);
    particleRGBPrimary = styles.getPropertyValue("--particle-primary").trim() || "15, 54, 38";
    particleRGBSecondary = styles.getPropertyValue("--particle-secondary").trim() || "88, 92, 86";
  };

  const syncLabChips = () => {
    const theme = root.dataset.theme || "alabaster";
    const lens = root.dataset.lens || "reticle";
    const hands = root.dataset.hands || "on";

    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.setTheme === theme);
    });
    document.querySelectorAll("[data-set-lens]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.setLens === lens);
    });
    document.querySelectorAll("[data-set-hands]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.setHands === hands);
    });
  };

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("theme", root.dataset.theme || "alabaster");
    url.searchParams.set("lens", root.dataset.lens || "reticle");
    url.searchParams.set("hands", root.dataset.hands || "on");
    url.searchParams.delete("clean");
    return url.toString();
  };

  const pushStateQuietly = () => {
    try {
      window.history.replaceState(null, "", buildShareUrl());
    } catch {
      // Ignore if file:// protocol restricts replaceState
    }
  };

  const applyInitialParams = () => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("theme");
    const l = params.get("lens");
    const h = params.get("hands");
    const clean = params.get("clean");

    if (t && VALID_THEMES.includes(t)) root.dataset.theme = t;
    if (l && VALID_LENSES.includes(l)) root.dataset.lens = l;
    if (h && VALID_HANDS.includes(h)) {
      root.dataset.hands = h;
    } else if (window.innerWidth <= 1180) {
      // Automatically load without hands on screens smaller than a standard laptop
      root.dataset.hands = "off";
    }
    if (clean === "1" && styleLab) styleLab.hidden = true;

    syncLabChips();
    refreshParticleColors();
  };

  applyInitialParams();

  if (styleLabToggle && styleLabPanel) {
    styleLabToggle.addEventListener("click", () => {
      const willOpen = styleLabPanel.hidden;
      styleLabPanel.hidden = !willOpen;
      styleLabToggle.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (e) => {
      if (styleLab && !styleLab.contains(e.target) && !styleLabPanel.hidden) {
        styleLabPanel.hidden = true;
        styleLabToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.dataset.theme = btn.dataset.setTheme;
      syncLabChips();
      refreshParticleColors();
      pushStateQuietly();
    });
  });

  document.querySelectorAll("[data-set-lens]").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.dataset.lens = btn.dataset.setLens;
      syncLabChips();
      pushStateQuietly();
    });
  });

  document.querySelectorAll("[data-set-hands]").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.dataset.hands = btn.dataset.setHands;
      syncLabChips();
      pushStateQuietly();
    });
  });

  if (copyPresetBtn) {
    copyPresetBtn.addEventListener("click", async () => {
      const shareUrl = buildShareUrl();
      try {
        await navigator.clipboard.writeText(shareUrl);
        copyPresetBtn.textContent = "Copied!";
      } catch {
        copyPresetBtn.textContent = "URL updated";
      }
      setTimeout(() => {
        copyPresetBtn.textContent = "Copy share link";
      }, 1800);
    });
  }

  /* ------------------------------------------------------------------------
     2. Header Scroll State & Mobile Navigation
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
     3. Unified Hero Motion Engine + Touch/Mouse Draggable 3D Protein
        - Drag the protein with mouse or finger (rubber-band elastic spring-back)
        - Smooth 3D perspective tilt while moving
        - Frame-rate-independent exponential damping for parallax & levitation
     ------------------------------------------------------------------------ */
  const hero = document.getElementById("hero");
  const heroStage = document.getElementById("heroStage");
  const proteinLensViewport = document.getElementById("proteinLensViewport");
  const heroProteinAnchor = document.getElementById("heroProteinAnchor");
  const heroProtein = document.getElementById("heroProtein");

  let isHeroVisible = true;
  let isInspecting = false;
  let isDragging = false;

  // Elastic drag displacement + spring velocity
  let dragTargetX = 0;
  let dragTargetY = 0;
  let dragX = 0;
  let dragY = 0;
  let dragVelX = 0;
  let dragVelY = 0;

  let pointerStartX = 0;
  let pointerStartY = 0;
  let activeDragTarget = null;

  const rubberBand = (val, limit) => {
    const sign = Math.sign(val);
    const abs = Math.abs(val);
    return sign * (limit * (1 - Math.exp(-abs / (limit * 1.15))));
  };

  const bindDragSurface = (el) => {
    if (!hero || !el) return;

    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") {
        isInspecting = true;
        hero.classList.add("is-inspecting");
      }
    });

    el.addEventListener("pointerleave", () => {
      if (!isDragging) {
        isInspecting = false;
        hero.classList.remove("is-inspecting");
      }
    });

    el.addEventListener("pointerdown", (e) => {
      if (isDragging) return;
      isDragging = true;
      isInspecting = true;
      activeDragTarget = el;
      hero.classList.add("is-inspecting", "has-interacted");
      heroProteinAnchor?.classList.add("is-dragging");
      proteinLensViewport?.classList.add("is-dragging");
      pointerStartX = e.clientX - dragX;
      pointerStartY = e.clientY - dragY;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unsupported
      }
    });

    el.addEventListener("pointermove", (e) => {
      if (!isDragging || activeDragTarget !== el) return;
      const rawX = e.clientX - pointerStartX;
      const rawY = e.clientY - pointerStartY;
      const isClip = root.dataset.lens === "lensclip";
      const isMobile = window.innerWidth <= 860;
      const maxPull = isClip
        ? (isMobile ? 115 : 155)
        : (isMobile ? 52 : 64);
      dragTargetX = rubberBand(rawX, maxPull);
      dragTargetY = rubberBand(rawY, maxPull);
    });

    const endDrag = (e) => {
      if (!isDragging || activeDragTarget !== el) return;
      isDragging = false;
      activeDragTarget = null;
      dragTargetX = 0;
      dragTargetY = 0;
      heroProteinAnchor?.classList.remove("is-dragging");
      proteinLensViewport?.classList.remove("is-dragging");
      if (e.pointerType !== "mouse") {
        isInspecting = false;
        hero.classList.remove("is-inspecting");
      }
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
  };

  bindDragSurface(heroProteinAnchor);
  bindDragSurface(proteinLensViewport);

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
      if (e.pointerType !== "mouse" || window.innerWidth <= 860) return;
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
        const isMobile = window.innerWidth <= 860;

        // Frame-rate-independent exponential smoothing
        const parallaxEase = 1 - Math.exp(-dt * 4.5);
        const scrollEase = 1 - Math.exp(-dt * 6.5);
        const scaleEase = 1 - Math.exp(-dt * 6.0);

        if (isMobile) {
          currentX = 0;
          currentY = 0;
          currentScroll = 0;
        } else {
          currentX += (targetX - currentX) * parallaxEase;
          currentY += (targetY - currentY) * parallaxEase;
          currentScroll += (targetScroll - currentScroll) * scrollEase;

          heroStage.style.transform =
            `translate3d(calc(-50% + ${currentX.toFixed(3)}px), calc(-50% + ${(currentY + currentScroll).toFixed(3)}px), 0) scale(1.018)`;
        }

        // Smooth under-damped spring physics for draggable movable protein
        if (isDragging) {
          const followEase = 1 - Math.exp(-dt * 18);
          const prevX = dragX;
          const prevY = dragY;
          dragX += (dragTargetX - dragX) * followEase;
          dragY += (dragTargetY - dragY) * followEase;
          dragVelX = (dragX - prevX) / Math.max(dt, 0.008);
          dragVelY = (dragY - prevY) / Math.max(dt, 0.008);
        } else {
          const stiffness = 115;
          const damping = 13;
          const ax = -stiffness * dragX - damping * dragVelX;
          const ay = -stiffness * dragY - damping * dragVelY;
          dragVelX += ax * dt;
          dragVelY += ay * dt;
          dragX += dragVelX * dt;
          dragY += dragVelY * dt;
          if (Math.abs(dragX) < 0.02 && Math.abs(dragVelX) < 0.05) { dragX = 0; dragVelX = 0; }
          if (Math.abs(dragY) < 0.02 && Math.abs(dragVelY) < 0.05) { dragY = 0; dragVelY = 0; }
        }

        const isClip = root.dataset.lens === "lensclip";
        const baseScale = isClip ? 1.12 : 1;
        const targetScale = isDragging
          ? baseScale * 1.05
          : isInspecting
            ? baseScale * 1.028
            : baseScale;
        currentScale += (targetScale - currentScale) * scaleEase;

        // Position protein anchor (parallax + drag offset)
        if (heroProteinAnchor) {
          const px = (isMobile ? 0 : -currentX * 0.62) + dragX;
          const py = (isMobile ? 0 : -currentY * 0.62) + dragY;
          heroProteinAnchor.style.transform =
            `translate3d(calc(-50% + ${px.toFixed(3)}px), calc(-50% + ${py.toFixed(3)}px), 0)`;
        }

        // Continuous organic levitation + responsive 3D perspective tilt when dragged
        if (heroProtein) {
          const floatY = Math.sin(elapsed * 0.78) * 5.8;
          const floatX = Math.cos(elapsed * 0.46) * 1.9;
          const floatRot = Math.sin(elapsed * 0.52) * 1.1;

          const tiltFactor = isClip ? 0.14 : 0.28;
          const tiltY = dragX * tiltFactor;
          const tiltX = -dragY * tiltFactor;

          heroProtein.style.transform =
            `translate3d(${floatX.toFixed(3)}px, ${floatY.toFixed(3)}px, 0) ` +
            `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) ` +
            `rotateZ(${floatRot.toFixed(3)}deg) ` +
            `scale3d(${currentScale.toFixed(4)}, ${currentScale.toFixed(4)}, 1)`;
        }
      }

      requestAnimationFrame(tickHero);
    };

    requestAnimationFrame(tickHero);
  }

  /* ------------------------------------------------------------------------
     4. Silky Damped Magnetic Pull on Hero Buttons (Desktop Pointer Only)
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
     5. Ambient Molecular Particle Field (Theme-Aware & Frame-Rate Independent)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("ambientCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let lastParticleTime = performance.now();

    const resizeCanvas = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedParticles = () => {
      const count = window.innerWidth <= 860 ? 16 : 26;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.5) * 8 - 1.8,
        r: 1 + Math.random() * 1.4,
        baseAlpha: 0.09 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        isPrimary: Math.random() > 0.42,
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
          ctx.fillStyle = p.isPrimary
            ? `rgba(${particleRGBPrimary}, ${alpha.toFixed(3)})`
            : `rgba(${particleRGBSecondary}, ${(alpha * 0.85).toFixed(3)})`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 13000) {
              const lineAlpha = (1 - distSq / 13000) * 0.06;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(${particleRGBPrimary}, ${lineAlpha.toFixed(4)})`;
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
     6. Scroll-Triggered Section Reveals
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
     7. Get In Touch Modal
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
