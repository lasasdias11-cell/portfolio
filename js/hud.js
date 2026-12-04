import { skillCategories, skillStages } from "../data/skills.js";

const filterText = {
  en: { all: "ALL DIVISIONS", label: "Filter skills" },
  si: { all: "සියලු අංශ", label: "කුසලතා පෙරහන් කරන්න" }
};

const localized = (value, language) => value?.[language] ?? value?.en ?? "";

function createElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function renderSkillCards(grid, language) {
  const cards = skillCategories.map((category) => {
    const card = createElement("article", "skill-card");
    card.dataset.skillCategory = category.id;

    const heading = createElement("div", "skill-card__heading");
    const number = createElement("span", "skill-card__index", category.number);
    const symbol = createElement("span", "skill-card__symbol", category.symbol);
    symbol.setAttribute("aria-hidden", "true");
    heading.append(number, symbol);

    const title = createElement("h3", "", localized(category.title, language));
    const description = createElement("p", "", localized(category.description, language));
    const list = createElement("ul", "skill-list");

    category.skills.forEach((skill) => {
      const row = createElement("li");
      const name = createElement("span", "", localized(skill.name, language));
      const stage = createElement("span", "skill-status", localized(skillStages[skill.stage], language));
      row.append(name, stage);
      list.append(row);
    });

    card.append(heading, title, description, list);
    return card;
  });

  grid.replaceChildren(...cards);
}

export function initHud() {
  const grid = document.querySelector(".skills-grid");
  const filters = document.querySelector("[data-skill-filters]");
  const panels = [...document.querySelectorAll("[data-mindset-panel]")];
  if (!grid || !filters) return;

  let activeFilter = "all";

  const language = () => document.documentElement.lang === "si" ? "si" : "en";

  const selectMindset = (selectedPanel) => {
    panels.forEach((panel) => {
      const selected = panel === selectedPanel;
      panel.setAttribute("aria-pressed", String(selected));
      panel.classList.toggle("is-selected", selected);
    });
  };

  panels.forEach((panel) => {
    panel.addEventListener("click", () => selectMindset(panel));
    panel.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      selectMindset(panel);
    });
  });

  if (panels.length) selectMindset(panels[0]);

  const applyFilter = () => {
    grid.querySelectorAll("[data-skill-category]").forEach((card) => {
      card.hidden = activeFilter !== "all" && card.dataset.skillCategory !== activeFilter;
    });

    filters.querySelectorAll('[role="tab"]').forEach((tab) => {
      const selected = tab.dataset.skillFilter === activeFilter;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    const selectedTab = filters.querySelector(`[data-skill-filter="${activeFilter}"]`);
    if (selectedTab) grid.setAttribute("aria-labelledby", selectedTab.id);
  };

  const renderFilters = (locale) => {
    const entries = [
      { id: "all", title: filterText[locale].all },
      ...skillCategories.map((category) => ({
        id: category.id,
        title: localized(category.title, locale)
      }))
    ];

    filters.setAttribute("aria-label", filterText[locale].label);
    filters.replaceChildren(...entries.map((entry) => {
      const tab = createElement("button", "skill-filter", entry.title);
      tab.type = "button";
      tab.id = `skill-filter-${entry.id}`;
      tab.setAttribute("role", "tab");
      tab.dataset.skillFilter = entry.id;
      tab.setAttribute("aria-controls", "skills-grid");
      return tab;
    }));
    applyFilter();
  };

  const render = () => {
    renderSkillCards(grid, language());
    renderFilters(language());
  };

  grid.id = "skills-grid";
  grid.setAttribute("role", "tabpanel");
  grid.tabIndex = 0;
  filters.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-skill-filter]");
    if (!tab || !filters.contains(tab)) return;
    activeFilter = tab.dataset.skillFilter;
    applyFilter();
  });

  filters.addEventListener("keydown", (event) => {
    const tabs = [...filters.querySelectorAll('[role="tab"]')];
    const currentIndex = tabs.indexOf(event.target);
    if (currentIndex < 0) return;

    let nextIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    tabs[nextIndex].focus();
    activeFilter = tabs[nextIndex].dataset.skillFilter;
    applyFilter();
  });

  document.addEventListener("site:languagechange", render);
  render();
}
