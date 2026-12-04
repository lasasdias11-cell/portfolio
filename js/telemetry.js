import { projects } from "../data/projects.js";
import { skillCategories } from "../data/skills.js";

function getLanguageLabel(language) {
  return language === "si" ? "සිං" : "EN";
}

function getThemeLabel(theme) {
  return theme === "light" ? "SERENE" : "REDLINE";
}

export function initTelemetry() {
  const projectCount = document.querySelector("[data-telemetry-project-count]");
  const divisionCount = document.querySelector("[data-telemetry-division-count]");
  const themeCount = document.querySelector("[data-telemetry-theme]");
  const languageCount = document.querySelector("[data-telemetry-language]");
  const clock = document.querySelector("[data-telemetry-clock]");
  if (!projectCount && !divisionCount && !themeCount && !languageCount && !clock) return;

  if (projectCount) projectCount.textContent = String(projects.length);
  if (divisionCount) divisionCount.textContent = String(skillCategories.length);

  const updateState = () => {
    const theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const language = document.documentElement.lang === "si" ? "si" : "en";
    if (themeCount) themeCount.textContent = getThemeLabel(theme);
    if (languageCount) languageCount.textContent = getLanguageLabel(language);
  };

  const updateClock = () => {
    if (!clock) return;
    const now = new Date();
    clock.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    clock.setAttribute("datetime", now.toISOString());
  };

  updateState();
  updateClock();

  document.addEventListener("site:themechange", updateState);
  document.addEventListener("site:languagechange", updateState);

  const existing = document.documentElement.dataset.telemetryInterval;
  if (existing === "true") return;
  document.documentElement.dataset.telemetryInterval = "true";

  window.setInterval(updateClock, 1000);
}
