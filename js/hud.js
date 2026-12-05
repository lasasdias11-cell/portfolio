export function initHud() {
  const grid = document.querySelector(".skills-grid");
  const filters = document.querySelector("[data-skill-filters]");
  const panels = [...document.querySelectorAll("[data-mindset-panel]")];
  if (!grid || !filters) return;

  let activeFilter = "all";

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
  };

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

  applyFilter();
}
