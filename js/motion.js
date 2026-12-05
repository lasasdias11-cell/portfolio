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

const LENS_TEXT_SELECTOR = "p,h1,h2,h3,h4,h5,h6,span,a,button,label,li,strong,em";

function ensureLensFilter() {
  if (document.getElementById("lens-fringe-filter")) return;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  svg.innerHTML = `
    <defs>
      <filter id="lens-fringe-filter" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="lensRed"/>
        <feOffset id="lens-fringe-red" in="lensRed" dx="0.8" dy="0" result="lensRedShift"/>
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="lensCyan"/>
        <feOffset id="lens-fringe-cyan" in="lensCyan" dx="-0.8" dy="0" result="lensCyanShift"/>
        <feBlend in="lensRedShift" in2="lensCyanShift" mode="screen"/>
      </filter>
    </defs>`;
  document.body.append(svg);
}

function setupCursorTracker() {
  if (!desktopPointer() || reducedMotion()) return;
  if (document.querySelector("[data-cursor-tracker]")) return;
  ensureLensFilter();

  const tracker = document.createElement("div");
  tracker.className = "cursor-tracker";
  tracker.dataset.cursorTracker = "";
  tracker.setAttribute("aria-hidden", "true");
  tracker.innerHTML =
    '<div class="cursor-tracker__fringe" aria-hidden="true"></div>' +
    '<div class="cursor-tracker__glass" aria-hidden="true"></div>' +
    '<div class="cursor-tracker__prism" aria-hidden="true"></div>';
  document.body.append(tracker);

  const redOffset = document.getElementById("lens-fringe-red");
  const cyanOffset = document.getElementById("lens-fringe-cyan");

  const interactiveSelector = 'a, button, summary, input, textarea, [role="button"], [role="tab"]';

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let lensScale = 1;
  let lensScaleTarget = 1;
  let visible = false;
  let rafId = 0;
  let aberration = 0.8;
  let aberrationTarget = 0.8;
  let lastFringeDx = -1;

  const tick = () => {
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;
    lensScale += (lensScaleTarget - lensScale) * 0.14;
    tracker.style.setProperty("--lens-scale", lensScale.toFixed(3));
    tracker.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(var(--lens-scale, 1))`;

    aberration += (aberrationTarget - aberration) * 0.09;
    if (redOffset && cyanOffset && Math.abs(aberration - aberrationTarget) > 0.01) {
      const dx = aberration.toFixed(3);
      if (dx !== lastFringeDx) {
        lastFringeDx = dx;
        redOffset.setAttribute("dx", dx);
        cyanOffset.setAttribute("dx", (-aberration).toFixed(3));
      }
    }

    const settled =
      Math.abs(targetX - currentX) <= 0.2 &&
      Math.abs(targetY - currentY) <= 0.2 &&
      Math.abs(lensScaleTarget - lensScale) <= 0.004 &&
      Math.abs(aberrationTarget - aberration) <= 0.01;

    if (settled) {
      rafId = 0;
      return;
    }

    rafId = window.requestAnimationFrame(tick);
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || !desktopPointer()) {
      tracker.classList.remove("is-visible");
      visible = false;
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

    const target = event.target;
    const interactive = Boolean(target?.closest?.(interactiveSelector));
    const overText = Boolean(
      target?.closest?.(LENS_TEXT_SELECTOR) && !target.closest("dialog[open]")
    );

    tracker.classList.toggle("is-interactive", interactive);
    tracker.classList.toggle("is-over-text", overText);
    lensScaleTarget = interactive ? 1.4 : 1;
    aberrationTarget = overText ? 2.2 : 0.8;

    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    visible = false;
    tracker.classList.remove("is-visible", "is-interactive", "is-over-text");
  });
}

function decryptElement(element) {
  if (reducedMotion()) return;

  if (typeof element._decryptCancel === "function") {
    element._decryptCancel();
  }

  const isSinhala = document.documentElement.lang === "si";
  const langTarget = element.querySelector(isSinhala ? ".lang-si" : ".lang-en");
  const target = langTarget ?? element;
  const original = target.textContent.trim();
  if (!original) return;
  element._decryptOriginal = original;
  element._decryptTarget = target;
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
    target.textContent = original;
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

    target.textContent = next;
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

  stage.addEventListener("pointermove", frameThrottle((event) => {
    if (!desktopPointer()) return;
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / bounds.width;
    const y = (event.clientY - bounds.top - bounds.height / 2) / bounds.height;
    gsap.to(portrait, { x: x * 10, y: y * 7, duration: 0.55, overwrite: "auto" });
    if (display) gsap.to(display, { x: x * -5, y: y * -3, duration: 0.7, overwrite: "auto" });
  }), { passive: true });

  stage.addEventListener("pointerleave", () => {
    gsap.to([portrait, display].filter(Boolean), { x: 0, y: 0, duration: 0.7, overwrite: "auto" });
  });
}

function frameThrottle(fn) {
  let frameId = 0;
  return (event) => {
    if (frameId) return;
    frameId = window.requestAnimationFrame(() => {
      frameId = 0;
      fn(event);
    });
  };
}

function setupPointerPolish(gsap) {
  if (!gsap || !desktopPointer() || reducedMotion()) return;

  document.querySelectorAll("[data-magnetic], .button").forEach((button) => {
    if (button.dataset.pointerBound === "true") return;
    button.dataset.pointerBound = "true";
    button.dataset.magnetic = "";
    button.addEventListener("pointermove", frameThrottle((event) => {
      const bounds = button.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      gsap.to(button, { x: x * 0.12, y: y * 0.12, duration: 0.28, overwrite: "auto" });
    }), { passive: true });
    button.addEventListener("pointerleave", () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.42, overwrite: "auto" });
    });
  });

  document.querySelectorAll(".project-card, .skill-card, .mindset-panel").forEach((card) => {
    if (card.dataset.pointerBound === "true") return;
    card.dataset.pointerBound = "true";
    card.classList.add("is-pointer-active");
    card.addEventListener("pointermove", frameThrottle((event) => {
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
    }), { passive: true });
    card.addEventListener("pointerleave", () => {
      gsap.to(card, { rotationY: 0, rotationX: 0, y: 0, duration: 0.45, overwrite: "auto" });
    });
  });
}

function setupScrollProgress() {
  if (document.querySelector("[data-scroll-progress]")) return;

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.dataset.scrollProgress = "";
  bar.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  bar.append(fill);
  document.body.append(bar);

  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    fill.style.transform = `scaleX(${progress})`;
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

const GLITCH_TARGET_SELECTOR = "h2, h3, .desktop-nav a, .mobile-nav a, .button, .hero__display";

function glitchTextOf(node, isSinhala) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE || node.hidden) return "";
  if (node.classList.contains("lang-en")) return isSinhala ? "" : node.textContent;
  if (node.classList.contains("lang-si")) return isSinhala ? node.textContent : "";
  let text = "";
  node.childNodes.forEach((child) => {
    text += glitchTextOf(child, isSinhala);
  });
  return text;
}

function syncGlitchText() {
  const isSinhala = document.documentElement.lang === "si";
  document.querySelectorAll(".glitch-target").forEach((el) => {
    el.dataset.text = el.classList.contains("hero__display")
      ? "PORTFOLIO"
      : glitchTextOf(el, isSinhala).replace(/\s+/g, " ").trim();
  });
}

function setupMaskedGlitch() {
  if (reducedMotion() || !desktopPointer()) return;

  document.querySelectorAll(GLITCH_TARGET_SELECTOR).forEach((el) => {
    el.classList.add("glitch-target");
  });
  syncGlitchText();
  new MutationObserver(syncGlitchText).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  const display = document.querySelector(".hero__display");
  let active = null;

  const clearActive = () => {
    if (!active) return;
    active.classList.remove("is-glitching");
    active.style.removeProperty("--glitch-x");
    active.style.removeProperty("--glitch-y");
    active = null;
  };

  const onMove = frameThrottle((event) => {
    const x = event.clientX;
    const y = event.clientY;

    if (display) {
      const bounds = display.getBoundingClientRect();
      const inside =
        x >= bounds.left - 60 && x <= bounds.right + 60 &&
        y >= bounds.top - 60 && y <= bounds.bottom + 60;
      display.classList.toggle("is-glitching", inside);
      if (inside) {
        display.style.setProperty("--glitch-x", `${x - bounds.left}px`);
        display.style.setProperty("--glitch-y", `${y - bounds.top}px`);
      } else {
        display.style.removeProperty("--glitch-x");
        display.style.removeProperty("--glitch-y");
      }
    }

    const next = event.target?.closest?.(".glitch-target") ?? null;
    if (next === display) return clearActive();
    if (next !== active) {
      clearActive();
      active = next;
    }
    if (!active) return;

    const bounds = active.getBoundingClientRect();
    active.style.setProperty("--glitch-x", `${x - bounds.left}px`);
    active.style.setProperty("--glitch-y", `${y - bounds.top}px`);
    active.classList.add("is-glitching");
  });

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", clearActive);
}

function splitHeadingWords(heading) {
  const langSpans = heading.querySelectorAll(".lang-en, .lang-si");
  const targets = langSpans.length ? [...langSpans] : [heading];

  targets.forEach((span) => {
    const words = span.textContent.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    span.textContent = "";
    words.forEach((word, index) => {
      const mask = document.createElement("span");
      mask.className = "tw";
      const inner = document.createElement("span");
      inner.className = "tw-in";
      inner.textContent = word;
      mask.append(inner);
      span.append(mask);
      if (index < words.length - 1) span.append(document.createTextNode(" "));
    });
  });
}

function setupTextSplit(gsap) {
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  const headings = gsap.utils.toArray(".section-heading h2, .contact-copy h2");
  headings.forEach(splitHeadingWords);

  headings.forEach((el) => {
    const words = el.querySelectorAll(".tw-in");
    if (!words.length) return;
    gsap.fromTo(
      words,
      { yPercent: 115, filter: "blur(8px)", opacity: 0.001 },
      {
        yPercent: 0,
        filter: "blur(0px)",
        opacity: 1,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.055,
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          end: "top 55%",
          scrub: 0.7
        }
      }
    );
  });

  if (desktopPointer()) {
    const about = document.querySelector("#about");
    if (about) {
      ScrollTrigger.create({
        trigger: about,
        start: "top 70px",
        end: "+=55%",
        pin: true,
        pinSpacing: true,
        anticipatePin: 1
      });
    }
  }
}

function setupRipples() {
  if (reducedMotion()) return;

  document.addEventListener("click", (event) => {
    const button = event.target?.closest?.(".button");
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const diameter = Math.max(rect.width, rect.height) * 1.1;
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - rect.left - diameter / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - diameter / 2}px`;
    button.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
}

export async function initMotion() {
  document.documentElement.classList.add("js-enhanced");
  setupFallbackReveals();
  setupDecrypts();
  setupScrollProgress();
  setupRipples();

  if (reducedMotion()) return;

  setupCursorTracker();
  setupMaskedGlitch();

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
  setupTextSplit(gsapInstance);
  setupHeroParallax(gsapInstance);
  setupPointerPolish(gsapInstance);
}
