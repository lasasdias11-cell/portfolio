function loadPortrait(slot) {
  const source = slot.dataset.portraitSrc;
  const existingImg = slot.querySelector("[data-portrait-img]");

  if (!source || slot.dataset.portraitEnabled !== "true") {
    if (existingImg) existingImg.remove();
    slot.dataset.portraitState = "placeholder";
    return;
  }

  const markLoaded = () => {
    slot.dataset.portraitState = "loaded";
    slot.querySelector(".hero__portrait-mark")?.setAttribute("hidden", "");
    slot.querySelector(".hero__portrait-note")?.setAttribute("hidden", "");
    updatePortraitLabel(slot);
  };

  const markFailed = () => {
    if (existingImg) existingImg.remove();
    slot.querySelector(".hero__portrait-mark")?.removeAttribute("hidden");
    slot.querySelector(".hero__portrait-note")?.removeAttribute("hidden");
    slot.dataset.portraitState = "unavailable";
  };

  if (existingImg) {
    if (existingImg.complete) {
      if (existingImg.naturalWidth > 0) markLoaded();
      else markFailed();
      return;
    }

    existingImg.addEventListener("load", markLoaded, { once: true });
    existingImg.addEventListener("error", markFailed, { once: true });
    return;
  }

  const image = new Image();
  image.className = "hero__portrait-image";
  image.decoding = "async";
  image.alt = document.documentElement.lang === "si"
    ? "ලසස් ඩයස්ගේ ඡායාරූපය"
    : "Portrait of Lasas Dias";
  image.addEventListener("load", () => {
    slot.append(image);
    markLoaded();
  }, { once: true });
  image.addEventListener("error", markFailed, { once: true });
  image.src = source;
}

function updatePortraitLabel(slot) {
  const language = document.documentElement.lang === "si" ? "si" : "en";
  const label = language === "si" ? "ලසස් ඩයස්ගේ ඡායාරූපය" : "Portrait of Lasas Dias";
  slot.setAttribute("aria-label", label);
  const image = slot.querySelector(".hero__portrait-image");
  if (image) image.alt = label;
}

export function initHero() {
  const slot = document.querySelector("[data-portrait-slot]");
  if (slot) void loadPortrait(slot);
  if (slot) {
    document.addEventListener("site:languagechange", () => {
      if (slot.dataset.portraitState === "loaded") updatePortraitLabel(slot);
    });
  }

  const stage = document.querySelector(".hero__stage");
  const readout = document.querySelector("[data-hud-coordinate]");
  if (!stage || !readout) return;

  const compactLayout = window.matchMedia("(max-width: 620px)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let pointerCoordinates = null;
  let bounds = null;
  let pendingFrame = 0;
  let pendingX = 0;
  let pendingY = 0;
  const measure = () => {
    bounds = stage.getBoundingClientRect();
  };
  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure);
  measure();
  const renderCoordinates = () => {
    const language = document.documentElement.lang === "si" ? "si" : "en";
    if (!pointerCoordinates) {
      readout.textContent = language === "si" ? "දර්ශකය / සූදානම්" : "POINTER / STANDBY";
      return;
    }

    const label = language === "si" ? "දර්ශකය" : "POINTER";
    readout.textContent = `${label} / X ${pointerCoordinates.x} · Y ${pointerCoordinates.y}`;
  };

  const setHudLayout = () => {
    stage.toggleAttribute("data-hud-compact", compactLayout.matches);
  };

  setHudLayout();
  compactLayout.addEventListener("change", setHudLayout);
  document.addEventListener("site:languagechange", renderCoordinates);

  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || compactLayout.matches || !finePointer.matches) return;

    pendingX = event.clientX;
    pendingY = event.clientY;
    if (pendingFrame) return;
    pendingFrame = window.requestAnimationFrame(() => {
      pendingFrame = 0;
      const rect = bounds ?? stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerCoordinates = {
        x: Math.round(((pendingX - rect.left) / rect.width) * 100),
        y: Math.round(((pendingY - rect.top) / rect.height) * 100)
      };
      renderCoordinates();
    });
  }, { passive: true });

  stage.addEventListener("pointerleave", () => {
    pointerCoordinates = null;
    renderCoordinates();
  });
}
