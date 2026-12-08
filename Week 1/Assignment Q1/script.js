/**
 * Minimal Portfolio Interactions
 * - Sticky header state & active section tracking
 * - Accessible mobile navigation drawer
 * - Gentle scroll-triggered reveal animations
 * - Contact form validation & status feedback
 */

(() => {
  "use strict";

  const siteHeader = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navAnchors = document.querySelectorAll('.nav-menu a[href^="#"]');
  const navLinks = document.querySelectorAll(".nav-link");
  const currentYearEl = document.getElementById("currentYear");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  /* Set current year in footer */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* Header scrolled border transition */
  const updateHeaderState = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 16);
  };

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  /* Mobile menu toggle */
  const setMenuOpen = (isOpen) => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navMenu.classList.toggle("is-open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    navAnchors.forEach((anchor) => {
      anchor.addEventListener("click", () => {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* Active navigation link tracking */
  const trackedSectionIds = Array.from(navLinks)
    .map((link) => link.getAttribute("href"))
    .filter((href) => href && href.startsWith("#"))
    .map((href) => href.slice(1));

  const setActiveNavLink = (activeId) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", matches);
    });
  };

  if ("IntersectionObserver" in window && trackedSectionIds.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNavLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    trackedSectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* Gentle reveal animations */
  const revealItems = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const heroReveals = document.querySelectorAll(".hero .reveal");
    heroReveals.forEach((el, index) => {
      el.style.transitionDelay = `${index * 90}ms`;
      requestAnimationFrame(() => {
        el.classList.add("is-visible");
      });
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.12,
      }
    );

    revealItems.forEach((el) => {
      if (!el.closest(".hero")) {
        revealObserver.observe(el);
      }
    });
  }

  /* Contact form validation and inline feedback */
  if (contactForm && formStatus) {
    const nameInput = document.getElementById("senderName");
    const emailInput = document.getElementById("senderEmail");
    const messageInput = document.getElementById("senderMessage");

    const clearInvalidState = (field) => {
      field.classList.remove("is-invalid");
    };

    [nameInput, emailInput, messageInput].forEach((field) => {
      if (field) {
        field.addEventListener("input", () => clearInvalidState(field));
      }
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formStatus.classList.remove("is-error");

      const nameVal = nameInput ? nameInput.value.trim() : "";
      const emailVal = emailInput ? emailInput.value.trim() : "";
      const messageVal = messageInput ? messageInput.value.trim() : "";
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!nameVal) {
        if (nameInput) {
          nameInput.classList.add("is-invalid");
          nameInput.focus();
        }
        formStatus.textContent = "Please enter your name.";
        formStatus.classList.add("is-error");
        return;
      }

      if (!emailPattern.test(emailVal)) {
        if (emailInput) {
          emailInput.classList.add("is-invalid");
          emailInput.focus();
        }
        formStatus.textContent = "Please enter a valid email address.";
        formStatus.classList.add("is-error");
        return;
      }

      if (messageVal.length < 5) {
        if (messageInput) {
          messageInput.classList.add("is-invalid");
          messageInput.focus();
        }
        formStatus.textContent = "Please write a short message before sending.";
        formStatus.classList.add("is-error");
        return;
      }

      formStatus.textContent =
        "Thank you — your message has been validated. Connect a form service or mailto link to receive submissions directly.";
      contactForm.reset();
    });
  }

  /* Horizontal Projects Carousel Controls */
  const projectsTrack = document.getElementById("projectsTrack");
  const projectsPrev = document.getElementById("projectsPrev");
  const projectsNext = document.getElementById("projectsNext");

  if (projectsTrack && projectsPrev && projectsNext) {
    const getCardStep = () => {
      const firstCard = projectsTrack.querySelector(".project-card");
      if (!firstCard) return projectsTrack.clientWidth * 0.8;
      const trackStyles = window.getComputedStyle(projectsTrack);
      const gap = parseFloat(trackStyles.columnGap || trackStyles.gap || "0") || 0;
      return firstCard.getBoundingClientRect().width + gap;
    };

    const updateCarouselButtons = () => {
      const maxScrollLeft = projectsTrack.scrollWidth - projectsTrack.clientWidth;
      const tolerance = 2;
      projectsPrev.disabled = projectsTrack.scrollLeft <= tolerance;
      projectsNext.disabled = projectsTrack.scrollLeft >= maxScrollLeft - tolerance;
    };

    const scrollCarouselBy = (direction) => {
      const step = getCardStep();
      projectsTrack.scrollBy({
        left: direction * step,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    };

    projectsPrev.addEventListener("click", () => scrollCarouselBy(-1));
    projectsNext.addEventListener("click", () => scrollCarouselBy(1));

    projectsTrack.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollCarouselBy(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollCarouselBy(-1);
      }
    });

    projectsTrack.addEventListener("scroll", updateCarouselButtons, { passive: true });
    window.addEventListener("resize", updateCarouselButtons);
    updateCarouselButtons();
  }
})();
