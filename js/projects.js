const PREVIEW_CANDIDATES = (id) => [
  `./assets/images/${id}.webp`,
  `./assets/images/${id}.png`,
  `./assets/images/${id}.jpg`
];

const previewCache = new Map();

function probeImage(url) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(url);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

async function resolvePreview(id) {
  if (previewCache.has(id)) return previewCache.get(id);
  let found = null;
  for (const url of PREVIEW_CANDIDATES(id)) {
    found = await probeImage(url);
    if (found) break;
  }
  previewCache.set(id, found);
  return found;
}

function enhanceProjectPreviews(grid) {
  grid.querySelectorAll("[data-project-id]").forEach((card) => {
    const id = card.dataset.projectId;
    const visual = card.querySelector(".project-card__visual");
    if (!id || !visual || visual.querySelector(".project-card__preview")) return;

    void resolvePreview(id).then((url) => {
      if (!url || !card.isConnected) return;
      const image = document.createElement("img");
      image.className = "project-card__preview";
      image.src = url;
      image.alt = "";
      image.setAttribute("aria-hidden", "true");
      image.loading = "lazy";
      image.decoding = "async";
      visual.prepend(image);
      visual.classList.add("has-preview");
    });
  });
}

export function initProjects() {
  const grid = document.querySelector("[data-project-grid]");
  const dialog = document.querySelector("[data-project-dialog]");
  const detail = document.querySelector("[data-project-detail]");
  if (!grid) return;

  enhanceProjectPreviews(grid);

  if (!dialog || !detail || typeof dialog.showModal !== "function") return;

  const blocks = [...detail.querySelectorAll(".case-study")];
  let returnFocus = null;

  const showProject = (id) => {
    const active = blocks.find((block) => block.dataset.caseStudy === id);
    if (!active) return;
    blocks.forEach((block) => {
      block.hidden = block !== active;
    });
    dialog.setAttribute("aria-labelledby", active.querySelector("h2")?.id ?? "case-study-title");
    dialog.showModal();
  };

  grid.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-open-project]");
    if (!trigger || !grid.contains(trigger)) return;
    returnFocus = trigger;
    showProject(trigger.dataset.openProject);
  });

  dialog.querySelector("[data-project-dialog-close]")?.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", () => {
    const trigger = returnFocus;
    returnFocus = null;
    window.requestAnimationFrame(() => trigger?.focus());
  });
}
