const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const desktopPointer = () => window.matchMedia?.("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches ?? false;

function loadScript(url) {
  return new Promise((resolve) => {
    const existing = [...document.scripts].find((script) => script.src === url);
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve(true);
        return;
      }
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = url;
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.addEventListener("load", () => {
      script.dataset.loaded = "true";
      resolve(true);
    }, { once: true });
    script.addEventListener("error", () => resolve(false), { once: true });
    document.head.append(script);
  });
}

async function loadGsap() {
  if (window.gsap && window.ScrollTrigger) return window.gsap;

  await loadScript("https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js");
  if (window.gsap) {
    await loadScript("https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js");
  }

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }
  return window.gsap ?? null;
}

function setupCursorTracker() {
  if (!desktopPointer() || reducedMotion()) return;
  if (document.querySelector("[data-cursor-tracker]")) return;

  const tracker = document.createElement("div");
  tracker.className = "cursor-tracker";
  tracker.dataset.cursorTracker = "";
  tracker.setAttribute("aria-hidden", "true");
  document.body.append(tracker);

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let visible = false;
  let rafId = 0;

  const interactiveSelector = 'a, button, summary, input, textarea, [role="button"], [role="tab"]';

  const tick = () => {
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;
    tracker.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

    if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || !desktopPointer()) {
      tracker.classList.remove("is-visible");
      return;
    }

    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      currentX = targetX;
      currentY = targetY;
      visible = true;
      tracker.classList.add("is-visible");
    }

    const isInteractive = Boolean(event.target.closest?.(interactiveSelector));
    tracker.classList.toggle("is-interactive", isInteractive);

    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    visible = false;
    tracker.classList.remove("is-visible", "is-interactive");
  });
}

function decryptElement(element) {
  if (reducedMotion()) return;

  if (typeof element._decryptCancel === "function") {
    element._decryptCancel();
  }

  const original = element.textContent.trim();
  if (!original) return;
  element._decryptOriginal = original;

  const isSinhala = document.documentElement.lang === "si";
  const characters = isSinhala
    ? "අ ආ ක ග ද න ප ස ය ර ල ව ශ හ"
    : "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345";

  const glyphs = [...characters].filter((character) => character !== " ");
  const units = typeof Intl !== "undefined" && Intl.Segmenter
    ? [...new Intl.Segmenter(document.documentElement.lang || "en", { granularity: "grapheme" }).segment(original)].map((s) => s.segment)
    : [...original];

  const started = performance.now();
  const duration = 560;
  let rafId = 0;

  const cleanup = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    element.textContent = original;
    element._decryptCancel = null;
  };
  element._decryptCancel = cleanup;

  const update = (now) => {
    const progress = Math.min((now - started) / duration, 1);
    const visibleCount = Math.floor(progress * units.length);
    let next = "";

    units.forEach((unit, index) => {
      if (unit === " " || index < visibleCount) {
        next += unit;
      } else {
        next += glyphs[Math.floor(Math.random() * glyphs.length)] ?? unit;
      }
    });

    element.textContent = next;
    if (progress < 1) {
      rafId = window.requestAnimationFrame(update);
    } else {
      cleanup();
    }
  };

  rafId = window.requestAnimationFrame(update);
}

let decryptTimerIds = [];

function setupDecrypts() {
  decryptTimerIds.forEach((id) => window.clearTimeout(id));
  decryptTimerIds = [];

  const elements = [...document.querySelectorAll("[data-decrypt]")];
  elements.forEach((element, index) => {
    if (typeof element._decryptCancel === "function") {
      element._decryptCancel();
    }
    const id = window.setTimeout(() => decryptElement(element), 180 + index * 90);
    decryptTimerIds.push(id);
  });
}

let fallbackObserver = null;

function setupFallbackReveals() {
  const targets = [
    ...document.querySelectorAll(".section-heading"),
    ...document.querySelectorAll(".mindset-panel"),
    ...document.querySelectorAll(".principle"),
    ...document.querySelectorAll(".skill-card"),
    ...document.querySelectorAll(".project-card"),
    ...document.querySelectorAll(".contact-copy"),
    ...document.querySelectorAll(".contact-form")
  ];

  targets.forEach((target, index) => {
    if (target.dataset.reveal) return;
    target.dataset.reveal = index % 3 === 0 ? "left" : "up";
  });

  if (reducedMotion()) {
    targets.forEach((target) => target.classList.add("is-revealed"));
    return;
  }

  if ("IntersectionObserver" in window) {
    fallbackObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        fallbackObserver?.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    targets.forEach((target) => fallbackObserver.observe(target));
  } else {
    targets.forEach((target) => target.classList.add("is-revealed"));
  }
}

function setupGsapReveals(gsap) {
  if (!gsap) return;

  if (fallbackObserver) {
    fallbackObserver.disconnect();
    fallbackObserver = null;
  }

  const hero = document.querySelector(".hero");
  if (hero && window.scrollY < 160) {
    gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform,opacity" } })
      .from(".hero__topline", { opacity: 0, y: -10, duration: 0.45 })
      .from(".hero__display", { opacity: 0, y: 14, duration: 0.7 }, "-=0.3")
      .from(".hero__copy", { opacity: 0, x: -20, duration: 0.72 }, "-=0.5")
      .from(".hero__portrait-wrap", { opacity: 0, scale: 0.97, y: 14, duration: 0.85 }, "-=0.6")
      .from(".interface-telemetry", { opacity: 0, y: 8, duration: 0.45 }, "-=0.35");
  }

  if (!window.ScrollTrigger) return;

  gsap.utils.toArray("[data-reveal]").forEach((target) => {
    if (target.classList.contains("is-revealed")) return;

    const direction = target.dataset.reveal ?? "up";
    const from = direction === "left"
      ? { x: -22, opacity: 0 }
      : direction === "right"
        ? { x: 22, opacity: 0 }
        : { y: 22, opacity: 0 };

    gsap.fromTo(target, from, {
      x: 0,
      y: 0,
      opacity: 1,
      duration: 0.65,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: target,
        start: "top 88%",
        once: true
      },
      onStart: () => target.classList.add("is-revealed")
    });
  });
}

function setupHeroParallax(gsap) {
  if (!gsap || !desktopPointer() || reducedMotion()) return;

  const portrait = document.querySelector(".hero__portrait-wrap");
  const display = document.querySelector(".hero__display");
  const stage = document.querySelector(".hero__stage");
  if (!portrait || !stage) return;

  if (window.ScrollTrigger) {
    gsap.to(portrait, {
      yPercent: -4,
      ease: "none",
      scrollTrigger: {
        trigger: stage,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.6
      }
    });
    if (display) {
      gsap.to(display, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8
        }
      });
    }
  }

  stage.addEventListener("pointermove", (event) => {
    if (!desktopPointer()) return;
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / bounds.width;
    const y = (event.clientY - bounds.top - bounds.height / 2) / bounds.height;
    gsap.to(portrait, { x: x * 10, y: y * 7, duration: 0.55, overwrite: "auto" });
    if (display) gsap.to(display, { x: x * -5, y: y * -3, duration: 0.7, overwrite: "auto" });
  });

  stage.addEventListener("pointerleave", () => {
    gsap.to([portrait, display].filter(Boolean), { x: 0, y: 0, duration: 0.7, overwrite: "auto" });
  });
}

function setupPointerPolish(gsap) {
  if (!gsap || !desktopPointer() || reducedMotion()) return;

  document.querySelectorAll("[data-magnetic], .button").forEach((button) => {
    if (button.dataset.pointerBound === "true") return;
    button.dataset.pointerBound = "true";
    button.dataset.magnetic = "";
    button.addEventListener("pointermove", (event) => {
      const bounds = button.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      gsap.to(button, { x: x * 0.12, y: y * 0.12, duration: 0.28, overwrite: "auto" });
    });
    button.addEventListener("pointerleave", () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.42, overwrite: "auto" });
    });
  });

  document.querySelectorAll(".project-card, .skill-card, .mindset-panel").forEach((card) => {
    if (card.dataset.pointerBound === "true") return;
    card.dataset.pointerBound = "true";
    card.classList.add("is-pointer-active");
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      gsap.to(card, {
        rotationY: x * 3,
        rotationX: y * -3,
        y: -2,
        duration: 0.28,
        overwrite: "auto",
        transformPerspective: 900
      });
    });
    card.addEventListener("pointerleave", () => {
      gsap.to(card, { rotationY: 0, rotationX: 0, y: 0, duration: 0.45, overwrite: "auto" });
    });
  });
}

export async function initMotion() {
  document.documentElement.classList.add("js-enhanced");
  setupFallbackReveals();
  setupDecrypts();

  if (reducedMotion()) return;

  setupCursorTracker();

  let gsapInstance = null;
  document.addEventListener("site:languagechange", () => {
    window.setTimeout(() => {
      setupDecrypts();
      if (gsapInstance) setupPointerPolish(gsapInstance);
    }, 100);
  });

  gsapInstance = await loadGsap();
  if (!gsapInstance) return;

  setupGsapReveals(gsapInstance);
  setupHeroParallax(gsapInstance);
  setupPointerPolish(gsapInstance);
}
