// Gemini-Style Star Assembly Preloader
// Set ENABLE_WARP_ANIMATION to false to bypass the preloader and show the site instantly.
const ENABLE_WARP_ANIMATION = true;

function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function waitForGsap(timeoutMs = 3500) {
  return new Promise((resolve) => {
    if (window.gsap) return resolve(window.gsap);
    const started = Date.now();
    const tick = () => {
      if (window.gsap) return resolve(window.gsap);
      if (Date.now() - started > timeoutMs) return resolve(null);
      window.setTimeout(tick, 60);
    };
    tick();
  });
}

function drawFourPointStar(ctx, x, y, radius, alpha, colorRgb) {
  if (alpha <= 0.01 || radius <= 0.1) return;
  ctx.save();
  ctx.translate(x, y);

  // Soft outer glow
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.4);
  glow.addColorStop(0, `rgba(${colorRgb}, ${alpha * 0.55})`);
  glow.addColorStop(1, `rgba(${colorRgb}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 4-point Gemini-style star flare
  const inner = radius * 0.24;
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15)})`;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(inner, -inner, radius, 0);
  ctx.quadraticCurveTo(inner, inner, 0, radius);
  ctx.quadraticCurveTo(-inner, inner, -radius, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function collectAssemblyGroups() {
  const groups = [
    [
      document.querySelector(".hero h1"),
      document.querySelector(".hero__portrait-wrap"),
      document.querySelector(".hero__hud--left"),
      document.querySelector(".hero__hud--right")
    ],
    [...document.querySelectorAll("#about .mindset-panel")],
    [...document.querySelectorAll("#arsenal .skill-card")],
    [...document.querySelectorAll("#missions .project-card")],
    [
      document.querySelector("#contact .contact-form"),
      document.querySelector(".footer-glass") || document.querySelector("footer")
    ]
  ];
  return groups.map((group) => group.filter(Boolean)).filter((group) => group.length > 0);
}

function getSupportingElements() {
  return [
    document.querySelector(".site-header"),
    document.querySelector(".hero__topline"),
    document.querySelector(".hero__display"),
    document.querySelector(".hero__copy"),
    document.querySelector(".interface-telemetry"),
    ...document.querySelectorAll(".section-heading")
  ].filter(Boolean);
}

export async function initPreloader() {
  const overlay = document.getElementById("warp-overlay");
  const canvas = document.getElementById("warp-canvas");
  if (!overlay || !canvas) return;

  const groups = collectAssemblyGroups();
  const targetElements = groups.flat();
  const supportingElements = getSupportingElements();
  const allElements = [...new Set([...targetElements, ...supportingElements])];

  const cleanupDom = () => {
    allElements.forEach((el) => {
      el.style.removeProperty("opacity");
      el.style.removeProperty("transform");
    });
    overlay.remove();
    window.__warpFadeStarted = true;
    document.dispatchEvent(new CustomEvent("site:warpcomplete"));
  };

  if (!ENABLE_WARP_ANIMATION || reducedMotion() || document.documentElement.classList.contains("low-perf")) {
    cleanupDom();
    return;
  }

  // Hide UI immediately to prevent flash before GSAP loads
  allElements.forEach((el) => {
    el.style.opacity = "0";
  });

  // Build backdrop + shockwave elements inside #warp-overlay
  const backdrop = document.createElement("div");
  backdrop.className = "warp-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  overlay.prepend(backdrop);

  const shockwave = document.createElement("div");
  shockwave.className = "warp-shockwave";
  shockwave.setAttribute("aria-hidden", "true");
  overlay.append(shockwave);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    cleanupDom();
    return;
  }

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let cx = vw / 2;
  let cy = vh / 2;
  let rafId = 0;
  let done = false;
  let assemblyStarted = false;
  let masterReady = false;

  const resize = () => {
    // Once the GSAP assembly is running, a resize would misalign every
    // measured bounding box — bail out cleanly instead.
    if (assemblyStarted && !done) {
      if (masterReady) master.kill();
      stopAll();
      cleanupDom();
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = overlay.clientWidth || window.innerWidth;
    vh = overlay.clientHeight || window.innerHeight;
    cx = vw / 2;
    cy = vh / 2;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const isLight = () => document.documentElement.dataset.theme === "light";
  const accentRgb = () => (isLight() ? "119, 107, 137" : "230, 25, 46");
  const secondaryRgb = () => (isLight() ? "167, 139, 250" : "167, 139, 250");

  const compact = vw < 768 || window.matchMedia?.("(pointer: coarse)").matches;
  const coreCount = compact ? 14 : 26;
  const builderCount = compact ? 4 : 6;

  // Phase 1 Core Stars (Gemini-style sparkles, reduced on mobile)
  const coreStars = Array.from({ length: coreCount }, (_, i) => {
    const angle = (i / coreCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const popDist = 16 + Math.random() * 34;
    return {
      x: cx + (Math.random() - 0.5) * 6,
      y: cy + (Math.random() - 0.5) * 6,
      popX: cx + Math.cos(angle) * popDist,
      popY: cy + Math.sin(angle) * popDist,
      dropX: cx + Math.cos(angle) * (popDist * 0.55) + (Math.random() - 0.5) * 14,
      dropY: cy + Math.min(vh * 0.28, 220) + (Math.random() - 0.5) * 18,
      size: 2.5 + Math.random() * 4.5,
      alpha: 0.95,
      useSecondary: i % 3 === 0
    };
  });

  // Active builder stars & border outlines for Phase 3
  const builderStars = [];
  const activeBorders = [];

  const renderFrame = () => {
    if (done) return;
    ctx.clearRect(0, 0, vw, vh);

    const primary = accentRgb();
    const secondary = secondaryRgb();

    // Draw Phase 1 Core Stars
    for (let i = 0; i < coreStars.length; i += 1) {
      const s = coreStars[i];
      if (s.alpha > 0.01) {
        drawFourPointStar(ctx, s.x, s.y, s.size, s.alpha, s.useSecondary ? secondary : primary);
      }
    }

    // Draw Phase 3 Rounded Borders
    for (let i = 0; i < activeBorders.length; i += 1) {
      const b = activeBorders[i];
      if (b.alpha <= 0.01 || b.progress <= 0.01) continue;
      const perimeter = 2 * (b.w + b.h);
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.strokeStyle = isLight() ? "rgba(119, 107, 137, 0.85)" : "rgba(255, 42, 60, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = isLight() ? "rgba(167, 139, 250, 0.6)" : "rgba(230, 25, 46, 0.7)";
      ctx.shadowBlur = 10;
      ctx.setLineDash([perimeter * b.progress, perimeter]);
      traceRoundedRect(ctx, b.x, b.y, b.w, b.h, b.r);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Phase 3 Builder Stars
    for (let i = 0; i < builderStars.length; i += 1) {
      const s = builderStars[i];
      if (s.alpha > 0.01) {
        drawFourPointStar(ctx, s.x, s.y, s.size, s.alpha, s.useSecondary ? secondary : primary);
      }
    }

    rafId = window.requestAnimationFrame(renderFrame);
  };

  rafId = window.requestAnimationFrame(renderFrame);

  const stopAll = () => {
    if (done) return;
    done = true;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pagehide", stopAll);
  };

  // Hard failsafe in case GSAP CDN fails or rAF is throttled
  const failsafeId = window.setTimeout(() => {
    if (!done) {
      if (masterReady) master.kill();
      stopAll();
      cleanupDom();
    }
  }, 6500);

  const gsap = await waitForGsap();
  if (!gsap || done) {
    window.clearTimeout(failsafeId);
    stopAll();
    cleanupDom();
    return;
  }

  // Initial GSAP state for target elements
  gsap.set(targetElements, { opacity: 0, scale: 0.96 });
  gsap.set(supportingElements, { opacity: 0 });

  const dropCenterY = cy + Math.min(vh * 0.28, 220);
  gsap.set(shockwave, { top: `${dropCenterY}px`, left: `${cx}px` });

  const master = gsap.timeline({
    onComplete: () => {
      window.clearTimeout(failsafeId);
      stopAll();
      gsap.set(allElements, { clearProps: "opacity,transform" });
      overlay.remove();
      document.dispatchEvent(new CustomEvent("site:warpcomplete"));
    }
  });

  masterReady = true;
  assemblyStarted = true;

  // =========================================================================
  // PHASE 1: The Core (0.0s - 1.0s)
  // Stars cluster tightly at center, pop outward, then drop to center-bottom.
  // =========================================================================
  master.to(coreStars, {
    x: (i) => coreStars[i].popX,
    y: (i) => coreStars[i].popY,
    duration: 0.45,
    ease: "back.out(1.7)",
    stagger: { each: 0.006, from: "center" }
  }, 0);

  master.to(coreStars, {
    x: (i) => coreStars[i].dropX,
    y: (i) => coreStars[i].dropY,
    duration: 0.55,
    ease: "power2.in",
    stagger: { each: 0.005, from: "random" }
  }, 0.45);

  // =========================================================================
  // PHASE 2: The Shockwave (1.0s - 1.5s)
  // Glowing circular ring expands outward; dark backdrop fades to reveal stage.
  // =========================================================================
  master.to(coreStars, {
    alpha: 0,
    duration: 0.25,
    ease: "power2.out"
  }, 1.0);

  master.fromTo(
    shockwave,
    { scale: 0, opacity: 0.95 },
    { scale: 24, opacity: 0, duration: 0.55, ease: "expo.out" },
    1.0
  );

  master.to(backdrop, {
    opacity: 0,
    duration: 0.48,
    ease: "power2.inOut"
  }, 1.02);

  // =========================================================================
  // PHASE 3: The Star Assembly / UI Materialization (1.5s - 3.5s)
  // Cascade: Hero -> About -> Skills -> Projects -> Contact & Footer.
  // =========================================================================
  window.__warpFadeStarted = true;
  document.dispatchEvent(new CustomEvent("site:warpfade"));

  // Fade in supporting chrome (header, hero copy, section headings) smoothly
  master.to(
    [document.querySelector(".site-header"), document.querySelector(".hero__topline"), document.querySelector(".hero__copy"), document.querySelector(".hero__display"), document.querySelector(".interface-telemetry")].filter(Boolean),
    { opacity: 1, duration: 0.5, ease: "power2.out", stagger: 0.05 },
    1.55
  );
  master.to(
    document.querySelectorAll(".section-heading"),
    { opacity: 1, duration: 0.45, ease: "power2.out", stagger: 0.12 },
    1.85
  );

  let cursorTime = 1.5;

  groups.forEach((group, groupIndex) => {
    const groupStart = cursorTime;

    group.forEach((el, elIndex) => {
      const startAt = groupStart + elIndex * 0.07;
      const rect = el.getBoundingClientRect();
      const computedRadius = Number.parseFloat(window.getComputedStyle(el).borderRadius) || 10;

      // Elements fully below/above the fold can't be seen assembling —
      // skip their stars/border and just materialize opacity on schedule.
      const onscreen = rect.bottom > -40 && rect.top < vh + 40;
      if (!onscreen) {
        master.to(el, {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: "power2.out"
        }, startAt + 0.3);
        return;
      }

      // Clamp coordinates to viewport for smooth visual assembly even on shorter mobile screens
      const bx = Math.max(8, Math.min(vw - 24, rect.left));
      const bw = Math.max(40, Math.min(vw - bx - 8, rect.width || 160));
      const by = Math.max(8, Math.min(vh - 28, rect.top));
      const bh = Math.max(36, Math.min(vh - by - 8, rect.height || 80));

      const borderObj = { x: bx, y: by, w: bw, h: bh, r: computedRadius, progress: 0, alpha: 1 };
      activeBorders.push(borderObj);

      // Spawn builder stars per element at center (fewer on mobile)
      const cornerTargets = [
        { x: bx, y: by },
        { x: bx + bw, y: by },
        { x: bx + bw, y: by + bh },
        { x: bx, y: by + bh }
      ];
      const edgeTargets = [
        { x: bx + bw / 2, y: by },
        { x: bx + bw / 2, y: by + bh }
      ];
      const targets = compact ? cornerTargets : [...cornerTargets.slice(0, 2), ...edgeTargets, ...cornerTargets.slice(2)];

      const elStars = targets.map((pt, idx) => {
        const star = {
          x: cx,
          y: cy,
          tx: pt.x,
          ty: pt.y,
          size: 3 + (idx % 2) * 1.4,
          alpha: 0,
          useSecondary: (groupIndex + idx) % 2 === 1
        };
        builderStars.push(star);
        return star;
      });

      // 1. Fly 6 builder stars from center to corners/edges
      master.to(elStars, {
        x: (i) => elStars[i].tx,
        y: (i) => elStars[i].ty,
        alpha: 1,
        duration: 0.34,
        ease: "power3.out",
        stagger: 0.018
      }, startAt);

      // 2. Draw rounded-rect border as stars reach corners
      master.to(borderObj, {
        progress: 1,
        duration: 0.26,
        ease: "power2.inOut"
      }, startAt + 0.16);

      // 3. Materialize element while builder stars & border fade out
      master.to(el, {
        opacity: 1,
        scale: 1,
        duration: 0.32,
        ease: "power2.out"
      }, startAt + 0.32);

      master.to([...elStars, borderObj], {
        alpha: 0,
        duration: 0.26,
        ease: "power2.out"
      }, startAt + 0.36);
    });

    cursorTime += Math.min(0.42, 0.24 + group.length * 0.06);
  });

  window.addEventListener("pagehide", () => {
    if (masterReady) master.kill();
    stopAll();
    cleanupDom();
  }, { once: true });
}
