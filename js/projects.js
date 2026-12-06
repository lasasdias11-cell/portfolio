// Project card preview images. Add an entry here ONLY after uploading the
// matching file to assets/images/ — probing for missing files generates 404s.
// Convention: "<project-id>": "./assets/images/<project-id>.webp"
const PROJECT_PREVIEWS = {
  // "ai-vision-4d": "./assets/images/ai-vision-4d.webp",
  // "thursday-cricket": "./assets/images/thursday-cricket.webp",
  // "aironix": "./assets/images/aironix.webp"
};

function enhanceProjectPreviews(grid) {
  grid.querySelectorAll("[data-project-id]").forEach((card) => {
    const id = card.dataset.projectId;
    const url = PROJECT_PREVIEWS[id];
    const visual = card.querySelector(".project-card__visual");
    if (!id || !url || !visual || visual.querySelector(".project-card__preview")) return;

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
