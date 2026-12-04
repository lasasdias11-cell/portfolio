async function loadPortrait(slot) {
  const source = slot.dataset.portraitSrc;
  if (!source || slot.dataset.portraitEnabled !== "true") {
    slot.dataset.portraitState = "placeholder";
    return;
  }

  let objectUrl;
  try {
    const response = await fetch(source, { credentials: "same-origin" });
    if (!response.ok) {
      slot.dataset.portraitState = "unavailable";
      return;
    }

    objectUrl = URL.createObjectURL(await response.blob());
    const image = new Image();
    image.className = "hero__portrait-image";
    image.alt = "Portrait of Lasas Dias";
    image.src = objectUrl;
    await image.decode();
    slot.append(image);
    slot.dataset.portraitState = "loaded";
    updatePortraitLabel(slot);
  } catch {
    slot.dataset.portraitState = "unavailable";
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

function updatePortraitLabel(slot) {
  const language = document.documentElement.lang === "si" ? "si" : "en";
  slot.setAttribute(
    "aria-label",
    language === "si" ? "ලසස් ඩයස්ගේ ඡායාරූපය" : "Portrait of Lasas Dias"
  );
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
  let pointerCoordinates = null;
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
    if (event.pointerType === "touch" || compactLayout.matches) return;

    const bounds = stage.getBoundingClientRect();
    pointerCoordinates = {
      x: Math.round(((event.clientX - bounds.left) / bounds.width) * 100),
      y: Math.round(((event.clientY - bounds.top) / bounds.height) * 100)
    };
    renderCoordinates();
  });

  stage.addEventListener("pointerleave", () => {
    pointerCoordinates = null;
    renderCoordinates();
  });
}
