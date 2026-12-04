import { projects } from "../data/projects.js";

const copy = {
  en: {
    project: "PROJECT",
    inspect: "INSPECT CASE STUDY",
    problem: "Problem",
    concept: "Concept",
    stack: "Stack",
    challenges: "Challenges",
    learnings: "Learning goals",
    links: "Links",
    noStack: "No stack has been selected yet.",
    noLinks: "No public project links have been published yet."
  },
  si: {
    project: "ව්‍යාපෘතිය",
    inspect: "ව්‍යාපෘති විස්තර බලන්න",
    problem: "ගැටලුව",
    concept: "සංකල්පය",
    stack: "තාක්ෂණික මෙවලම්",
    challenges: "අභියෝග",
    learnings: "ඉගෙනුම් අරමුණු",
    links: "සබැඳි",
    noStack: "තාක්ෂණික මෙවලම් තවම තෝරාගෙන නැත.",
    noLinks: "ප්‍රසිද්ධ ව්‍යාපෘති සබැඳි තවම පළ කර නැත."
  }
};

const localized = (value, language) => value?.[language] ?? value?.en ?? "";

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function makeProjectCard(project, language, canInspect) {
  const card = element("article", "project-card");
  card.dataset.projectId = project.id;

  const top = element("div", "project-card__top");
  top.append(
    element("span", "project-card__index", `${project.number} / ${copy[language].project}`),
    element("span", "project-card__status", localized(project.status, language))
  );

  const visual = element("div", `project-card__visual project-card__visual--${project.visualClass}`);
  visual.setAttribute("aria-hidden", "true");
  visual.append(element("span", "", project.visual));
  for (let index = 0; index < 3; index += 1) visual.append(element("i"));

  const category = element("p", "project-card__category", localized(project.category, language));
  const title = element("h3", "", localized(project.name, language));
  const summary = element("p", "", localized(project.summary, language));
  card.append(top, visual, category, title, summary);

  if (project.stack.length) {
    const pills = element("ul", "project-card__pills");
    project.stack.forEach((item) => {
      pills.append(element("li", "project-card__pill", item));
    });
    card.append(pills);
  } else {
    card.append(element("p", "project-card__stack-note", localized(project.stackLabel, language)));
  }

  if (canInspect) {
    const openButton = element("button", "button button--quiet project-card__inspect", copy[language].inspect);
    openButton.type = "button";
    openButton.dataset.openProject = project.id;
    openButton.setAttribute("aria-haspopup", "dialog");
    openButton.setAttribute("aria-label", `${copy[language].inspect}: ${localized(project.name, language)}`);
    card.append(openButton);
  }

  return card;
}

function appendDetailSection(container, title, content) {
  const section = element("section", "case-study-section");
  section.append(element("h3", "", title), element("p", "", content));
  container.append(section);
}

function appendStackSection(container, project, language) {
  const section = element("section", "case-study-section");
  const heading = element("h3", "", `${copy[language].stack} · ${localized(project.stackLabel, language)}`);
  section.append(heading);

  if (project.stack.length === 0) {
    section.append(element("p", "", copy[language].noStack));
  } else {
    const list = element("ul", "case-study-list");
    project.stack.forEach((item) => list.append(element("li", "", item)));
    section.append(list);
  }

  container.append(section);
}

function appendLinksSection(container, project, language) {
  const section = element("section", "case-study-section");
  section.append(element("h3", "", copy[language].links));

  const links = (project.links ?? []).filter((link) => {
    try {
      const url = new URL(link.url);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  });

  if (links.length === 0) {
    section.append(element("p", "", copy[language].noLinks));
  } else {
    const list = element("ul", "case-study-links");
    links.forEach((link) => {
      const item = element("li");
      const anchor = element("a", "", localized(link.label, language));
      anchor.href = link.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      item.append(anchor);
      list.append(item);
    });
    section.append(list);
  }

  container.append(section);
}

function renderProjectDetail(container, project, language) {
  container.replaceChildren();

  const header = element("header", "case-study-header");
  header.append(
    element("p", "section-kicker", `${project.number} / ${localized(project.status, language)}`),
    element("h2", "", localized(project.name, language)),
    element("p", "case-study-category", localized(project.category, language))
  );
  header.querySelector("h2").id = "case-study-title";
  container.append(header);

  appendDetailSection(container, copy[language].problem, localized(project.problem, language));
  appendDetailSection(container, copy[language].concept, localized(project.concept, language));
  appendStackSection(container, project, language);
  appendDetailSection(container, copy[language].challenges, localized(project.challenges, language));
  appendDetailSection(container, copy[language].learnings, localized(project.learnings, language));
  appendLinksSection(container, project, language);
}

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

  let activeProjectId = null;
  let returnFocusProjectId = null;
  const canInspect = Boolean(dialog && detail && typeof dialog.showModal === "function");

  const language = () => document.documentElement.lang === "si" ? "si" : "en";
  const getProject = (id) => projects.find((project) => project.id === id);

  const render = () => {
    const locale = language();
    grid.replaceChildren(...projects.map((project) => makeProjectCard(project, locale, canInspect)));
    enhanceProjectPreviews(grid);

    if (dialog?.open && activeProjectId) {
      const activeProject = getProject(activeProjectId);
      if (activeProject) renderProjectDetail(detail, activeProject, locale);
    }
  };

  if (canInspect) {
    grid.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-project]");
      if (!trigger || !grid.contains(trigger)) return;

      const project = getProject(trigger.dataset.openProject);
      if (!project) return;

      activeProjectId = project.id;
      returnFocusProjectId = project.id;
      renderProjectDetail(detail, project, language());
      dialog.showModal();
    });

    dialog.querySelector("[data-project-dialog-close]")?.addEventListener("click", () => {
      dialog.close();
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      dialog.close();
    });

    dialog.addEventListener("close", () => {
      activeProjectId = null;
      const projectId = returnFocusProjectId;
      returnFocusProjectId = null;
      if (!projectId) return;

      window.requestAnimationFrame(() => {
        const trigger = [...grid.querySelectorAll("[data-open-project]")]
          .find((button) => button.dataset.openProject === projectId);
        trigger?.focus();
      });
    });
  }

  document.addEventListener("site:languagechange", render);
  render();
}
