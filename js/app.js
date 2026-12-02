function initPortfolio() {
  document.body.classList.add("animations-ready");

  const nav = document.querySelector(".side-nav");
  const navClose = document.querySelector(".nav-close");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNavigation = document.querySelector("#mobileNavigation");
  const navLinks = [...document.querySelectorAll(".side-nav .nav-link")];
  const mobileNavLinks = [...document.querySelectorAll(".mobile-nav .nav-link")];
  const allNavLinks = [...document.querySelectorAll(".nav-link")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const animatedItems = document.querySelectorAll("[data-animate]");
  const counters = document.querySelectorAll("[data-count]");
  const typeTarget = document.querySelector("#typeTarget");
  const projectTracks = [...document.querySelectorAll(".project-track")];
  const projectCards = [...document.querySelectorAll(".project-card[data-title]")];
  const projectModal = document.querySelector(".project-modal");
  const projectModalDialog = document.querySelector(".project-modal-dialog");
  const projectModalClose = document.querySelector(".project-modal-close");
  const projectModalBanner = document.querySelector(".project-modal-banner");
  const projectModalTitle = document.querySelector("#projectModalTitle");
  const projectModalDescription = document.querySelector("#projectModalDescription");
  const projectCodeLink = document.querySelector(".project-code-link");
  const skillStack = document.querySelector(".skill-stack");
  const toolkitSlider = document.querySelector(".toolkit-slider");

  const roles = ["Web Developer", "Frontend Builder", "UI Enthusiast"];
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let lastFocusedProject = null;

  function addProjectQRCodes(cards) {
    let activeQR = null;
    let pinnedQR = false;
    let aligningQR = false;

    function closeQR() {
      if (!activeQR) return;
      activeQR.trigger.setAttribute("aria-expanded", "false");
      activeQR.popover.setAttribute("aria-hidden", "true");
      activeQR.popover.classList.remove("is-open");
      activeQR = null;
      pinnedQR = false;
    }

    function openQR(preview, pinned = false) {
      if (activeQR !== preview) closeQR();
      activeQR = preview;
      pinnedQR = pinned;
      preview.trigger.setAttribute("aria-expanded", "true");
      preview.popover.setAttribute("aria-hidden", "false");
      preview.popover.classList.add("is-open");

      if (pinned) {
        aligningQR = true;
        preview.trigger.closest(".project-card").scrollIntoView({
          behavior: "instant",
          block: "nearest",
          inline: "nearest",
        });
        requestAnimationFrame(() => { aligningQR = false; });
      }
    }

    const qrObserver = new ResizeObserver((entries) => {
      entries.forEach(({ target }) => {
        const card = target.closest(".project-card");
        const trigger = card.querySelector(".project-qr");
        const popover = card.querySelector(".project-qr-popover");
        const width = popover.offsetWidth;
        const height = popover.offsetHeight;
        if (!width || !height) return;
        const iconCenter = trigger.offsetLeft + trigger.offsetWidth / 2;
        const center = Math.min(
          card.clientWidth - width / 2 - 8,
          Math.max(card.clientWidth / 2, iconCenter - width / 2 + 20)
        );
        const tip = iconCenter - center + width / 2;
        const surface = popover.querySelector(".project-qr-surface");

        popover.style.setProperty("--qr-popover-left", `${center}px`);
        popover.style.setProperty("--qr-arrow-center", `${tip}px`);
        surface.setAttribute("viewBox", `0 0 ${width} ${height}`);
        surface.querySelector("path").setAttribute("d", [
          `M 12 0 H ${tip - 7}`,
          `L ${tip - 1} -7 Q ${tip} -8 ${tip + 1} -7 L ${tip + 7} 0`,
          `H ${width - 12} Q ${width} 0 ${width} 12`,
          `V ${height - 12} Q ${width} ${height} ${width - 12} ${height}`,
          `H 12 Q 0 ${height} 0 ${height - 12} V 12 Q 0 0 12 0 Z`,
        ].join(" "));
      });
    });

    cards.forEach((card, index) => {
      const destination = card.dataset.code;
      const title = card.dataset.title || "project";
      if (!destination) return;

      const parameters = new URLSearchParams({
        data: destination,
        size: "220x220",
        format: "png",
        ecc: "M",
        color: "59c8e8",
        bgcolor: "071018",
        qzone: "4",
      });
      const qrTrigger = document.createElement("button");
      const qrPopover = document.createElement("span");
      const qrImage = document.createElement("img");
      const qrLabel = document.createElement("span");
      const qrSurface = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const qrOutline = document.createElementNS("http://www.w3.org/2000/svg", "path");

      qrTrigger.className = "project-qr";
      qrTrigger.type = "button";
      qrTrigger.setAttribute("aria-expanded", "false");
      qrTrigger.setAttribute("aria-controls", `project-qr-preview-${index + 1}`);
      qrTrigger.setAttribute("aria-label", `QR code preview for ${title}`);
      qrTrigger.innerHTML = '<i class="bi bi-qr-code" aria-hidden="true"></i>';
      qrPopover.className = "project-qr-popover";
      qrPopover.id = `project-qr-preview-${index + 1}`;
      qrPopover.setAttribute("role", "img");
      qrPopover.setAttribute("aria-hidden", "true");
      qrPopover.setAttribute("aria-label", `QR code for ${title}`);
      qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?${parameters}`;
      qrImage.alt = "";
      qrImage.width = 220;
      qrImage.height = 220;
      qrLabel.textContent = "SCAN TO OPEN";
      qrSurface.classList.add("project-qr-surface");
      qrSurface.setAttribute("aria-hidden", "true");
      qrSurface.append(qrOutline);

      qrPopover.append(qrSurface, qrImage, qrLabel);
      const preview = { trigger: qrTrigger, popover: qrPopover };

      qrTrigger.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse" && activeQR !== preview) openQR(preview);
      });
      qrTrigger.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse" && activeQR === preview && !pinnedQR) closeQR();
      });
      qrTrigger.addEventListener("focus", () => {
        if (qrTrigger.matches(":focus-visible")) openQR(preview);
      });
      qrTrigger.addEventListener("blur", () => {
        if (activeQR === preview && !pinnedQR) closeQR();
      });
      qrTrigger.addEventListener("click", (event) => {
        event.stopPropagation();
        if (activeQR === preview && pinnedQR) closeQR();
        else openQR(preview, true);
      });
      qrPopover.addEventListener("click", (event) => event.stopPropagation());

      card.classList.add("has-qr");
      card.append(qrTrigger, qrPopover);
      qrObserver.observe(card);
      qrObserver.observe(qrPopover);
    });

    document.addEventListener("pointerdown", (event) => {
      if (!event.target.closest(".project-qr, .project-qr-popover")) closeQR();
    }, { passive: true });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" || event.key === "Tab") closeQR();
    });
    window.addEventListener("resize", closeQR, { passive: true });
    projectTracks.forEach((track) => track.addEventListener("scroll", () => {
      if (!aligningQR) closeQR();
    }, { passive: true }));
  }

  addProjectQRCodes(projectCards);

  function setupSkillStack(stack) {
    const stage = stack?.querySelector(".skill-stack-stage");
    const cards = [...(stage?.querySelectorAll(".core-skill-card") || [])];
    if (!stage || cards.length < 2) return;

    let progress = 0;
    let startX = 0;
    let startProgress = 0;
    let isDragging = false;

    const clamp = (value) => Math.max(0, Math.min(1, value));
    const isMobileLayout = () => window.innerWidth <= 640;

    const updateStack = () => {
      if (isMobileLayout()) {
        cards.forEach((card) => {
          card.style.width = "";
          card.style.left = "";
          card.style.position = "";
        });
        stage.style.minHeight = "";
        return;
      }

      const stageWidth = stage.clientWidth;
      if (!stageWidth) return;

      const isCompact = stageWidth < 640;
      const cardWidth = isCompact
        ? Math.min(Math.max(120, stageWidth - 16), 190)
        : Math.min(290, Math.max(170, (stageWidth - 54) / cards.length));
      const collapsedGap = Math.min(26, cardWidth * 0.12);
      const expandedGap = Math.max(0, (stageWidth - cardWidth) / (cards.length - 1));

      cards.forEach((card, index) => {
        const collapsedLeft = index * collapsedGap;
        const expandedLeft = index * expandedGap;
        card.style.width = `${cardWidth}px`;
        card.style.left = `${collapsedLeft + (expandedLeft - collapsedLeft) * progress}px`;
        card.style.position = "absolute";
      });

      stage.style.minHeight = "300px";

      stack.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      stack.setAttribute("aria-valuetext", `${Math.round(progress * 100)}% expanded`);
    };

    const setProgress = (nextProgress) => {
      progress = clamp(nextProgress);
      updateStack();
    };

    stage.addEventListener("pointerdown", (event) => {
      if (isMobileLayout()) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      isDragging = true;
      startX = event.clientX;
      startProgress = progress;
      stack.classList.add("is-dragging");
      stage.setPointerCapture?.(event.pointerId);
    });

    stage.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      setProgress(startProgress + (event.clientX - startX) / Math.min(stage.clientWidth * 0.55, 360));
    });

    const stopDragging = (event) => {
      if (!isDragging) return;
      isDragging = false;
      stack.classList.remove("is-dragging");
      stage.releasePointerCapture?.(event.pointerId);
    };

    stage.addEventListener("pointerup", stopDragging);
    stage.addEventListener("pointercancel", stopDragging);

    stack.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setProgress(progress + 0.2);
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setProgress(progress - 0.2);
      }
    });

    const resizeObserver = new ResizeObserver(updateStack);
    resizeObserver.observe(stage);
    updateStack();
  }

  setupSkillStack(skillStack);

  function setupToolkitSlider(slider) {
    if (!slider) return;

    let startX = 0;
    let startScrollLeft = 0;
    let isDragging = false;

    slider.addEventListener("wheel", (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      slider.scrollLeft += event.deltaY;
      event.preventDefault();
    }, { passive: false });

    slider.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;

      isDragging = true;
      startX = event.clientX;
      startScrollLeft = slider.scrollLeft;
      slider.classList.add("is-dragging");
      slider.setPointerCapture?.(event.pointerId);
    });

    slider.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      slider.scrollLeft = startScrollLeft - (event.clientX - startX);
    });

    const stopDragging = (event) => {
      if (!isDragging) return;
      isDragging = false;
      slider.classList.remove("is-dragging");
      slider.releasePointerCapture?.(event.pointerId);
    };

    slider.addEventListener("pointerup", stopDragging);
    slider.addEventListener("pointercancel", stopDragging);
  }

  setupToolkitSlider(toolkitSlider);

  function sizeProjectCards() {
    const isDesktop = window.innerWidth >= 992;

    projectTracks.forEach((track) => {
      if (!isDesktop) {
        track.style.removeProperty("--project-card-width");
        return;
      }

      const cardWidth = Math.max(0, (track.clientWidth - 66) / 4);
      track.style.setProperty("--project-card-width", `${cardWidth}px`);
    });
  }

  const projectTrackObserver = new ResizeObserver(sizeProjectCards);
  projectTracks.forEach((track) => projectTrackObserver.observe(track));
  sizeProjectCards();

  const mobileOffcanvas = mobileNavigation && window.bootstrap
    ? window.bootstrap.Offcanvas.getOrCreateInstance(mobileNavigation)
    : null;

  menuToggle?.addEventListener("click", () => {
    mobileOffcanvas?.toggle();
  });

  mobileNavigation?.addEventListener("shown.bs.offcanvas", () => {
    menuToggle?.setAttribute("aria-expanded", "true");
  });

  mobileNavigation?.addEventListener("hidden.bs.offcanvas", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
  });

  navClose?.addEventListener("click", () => {
    const isCollapsed = document.body.classList.toggle("nav-collapsed");
    const closeIcon = navClose.querySelector("i");

    navClose.setAttribute("aria-label", isCollapsed ? "Expand navigation" : "Collapse navigation");
    closeIcon?.classList.toggle("bi-chevron-right", isCollapsed);
    closeIcon?.classList.toggle("bi-chevron-left", !isCollapsed);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));

      if (target) {
        event.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top, left: 0, behavior: "auto" });
        history.replaceState(null, "", link.getAttribute("href"));
      }

    });
  });

  mobileNavLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;

      event.preventDefault();
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY,
        left: 0,
        behavior: "auto",
      });
      history.replaceState(null, "", link.getAttribute("href"));
      mobileOffcanvas?.hide();
    });
  });

  function updateScrolledNav() {
    if (window.innerWidth < 992) {
      document.body.classList.remove("nav-collapsed", "nav-scrolled");
      return;
    }

    document.body.classList.toggle("nav-scrolled", window.scrollY > 80);
  }

  updateScrolledNav();
  window.addEventListener("scroll", updateScrolledNav, { passive: true });
  window.addEventListener("resize", updateScrolledNav, { passive: true });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  animatedItems.forEach((item) => revealObserver.observe(item));

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        allNavLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );

  sections.forEach((section) => navObserver.observe(section));

  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const target = Number(entry.target.dataset.count);
        const duration = 1100;
        const start = performance.now();

        const update = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const value = Math.floor(progress * target);
          entry.target.textContent = target === 100 ? `${value}%` : `${value}+`;

          if (progress < 1) {
            requestAnimationFrame(update);
          } else {
            entry.target.textContent = target === 100 ? "100%" : `${target}+`;
          }
        };

        requestAnimationFrame(update);
        countObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => countObserver.observe(counter));

  function typeRole() {
    if (!typeTarget) return;

    const currentRole = roles[roleIndex];
    const nextText = isDeleting
      ? currentRole.slice(0, charIndex - 1)
      : currentRole.slice(0, charIndex + 1);

    typeTarget.textContent = nextText;
    charIndex = nextText.length;

    if (!isDeleting && nextText === currentRole) {
      isDeleting = true;
      setTimeout(typeRole, 1200);
      return;
    }

    if (isDeleting && nextText === "") {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }

    setTimeout(typeRole, isDeleting ? 44 : 78);
  }

  typeRole();

  function openProjectModal(card) {
    if (!projectModal || !projectModalBanner || !projectModalTitle || !projectModalDescription || !projectCodeLink) return;

    lastFocusedProject = card;
    projectModalBanner.className = `project-modal-banner ${card.dataset.banner || ""}`;
    projectModalTitle.textContent = card.dataset.title || "Project";
    projectModalDescription.textContent = card.dataset.description || "";
    projectCodeLink.href = card.dataset.code || "#";
    projectCodeLink.textContent = card.dataset.cta || "View Project";
    projectModal.classList.add("is-open");
    projectModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    projectModalClose?.focus();
  }

  function closeProjectModal() {
    if (!projectModal) return;

    projectModal.classList.remove("is-open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastFocusedProject?.focus();
  }

  projectCards.forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest(".project-qr, .project-qr-popover")) return;
      openProjectModal(card);
    });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openProjectModal(card);
    });
  });

  projectModalClose?.addEventListener("click", closeProjectModal);
  projectModal?.addEventListener("click", (event) => {
    if (event.target === projectModal) closeProjectModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && projectModal?.classList.contains("is-open")) {
      closeProjectModal();
    }

    if (event.key === "Tab" && projectModal?.classList.contains("is-open") && projectModalDialog) {
      const focusable = [...projectModalDialog.querySelectorAll("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

initPortfolio();
