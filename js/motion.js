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

async function loadLenis(gsap) {
  if (!gsap || !window.ScrollTrigger) return null;
  await loadScript("https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.42/dist/lenis.min.js");
  if (typeof window.Lenis !== "function") return null;

  try {
    const lenis = new window.Lenis({
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 0.88,
      touchMultiplier: 1
    });

    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    window.ScrollTrigger.update();
    return lenis;
  } catch {
    return null;
  }
}

function decryptElement(element) {
  if (reducedMotion()) return;

  const original = element.textContent.trim();
  if (!original) return;

  const characters = document.documentElement.lang === "si"
    ? "අ ආ ක ග ද න ප ස ය ර ල ව ශ හ"
    : "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345";

  const glyphs = [...characters].filter((character) => character !== " ");
  const started = performance.now();
  const duration = 620;

  const update = (now) => {
    const progress = Math.min((now - started) / duration, 1);
    const visibleCount = Math.floor(progress * original.length);
    let next = "";

    [...original].forEach((character, index) => {
      if (character === " " || index < visibleCount) {
        next += character;
      } else {
        next += glyphs[Math.floor(Math.random() * glyphs.length)] ?? character;
      }
    });

    element.textContent = next;
    if (progress < 1) {
      window.requestAnimationFrame(update);
    } else {
      element.textContent = original;
    }
  };

  window.requestAnimationFrame(update);
}

function setupDecrypts() {
  const elements = [...document.querySelectorAll("[data-decrypt]")];
  elements.forEach((element, index) => {
    window.setTimeout(() => decryptElement(element), 180 + index * 90);
  });
}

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
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    targets.forEach((target) => observer.observe(target));
  } else {
    targets.forEach((target) => target.classList.add("is-revealed"));
  }
}

function setupGsapReveals(gsap) {
  if (!gsap) return;

  const hero = document.querySelector(".hero");
  if (hero) {
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".hero__topline", { opacity: 0, y: -12, duration: 0.55 })
      .from(".hero__copy", { opacity: 0, x: -28, duration: 0.9 }, "-=0.25")
      .from(".hero__portrait-wrap", { opacity: 0, scale: 0.96, y: 18, duration: 1.05 }, "-=0.75")
      .from(".interface-telemetry", { opacity: 0, y: 10, duration: 0.55 }, "-=0.35");
  }

  if (!window.ScrollTrigger) return;

  gsap.utils.toArray("[data-reveal]").forEach((target) => {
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
      duration: 0.72,
      ease: "power2.out",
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

  const gsap = await loadGsap();
  if (!gsap) return;

  setupGsapReveals(gsap);
  setupHeroParallax(gsap);
  setupPointerPolish(gsap);
  await loadLenis(gsap);

  document.addEventListener("site:languagechange", () => {
    window.setTimeout(setupDecrypts, 100);
  });
}
