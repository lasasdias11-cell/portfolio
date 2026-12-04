const THEME_KEY = "redline-serene-theme";
const LEGACY_THEME_KEY = "redline-theme";

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // State remains usable for the current visit when storage is unavailable.
  }
}

export function getSavedTheme() {
  const saved = readStorage(THEME_KEY) ?? readStorage(LEGACY_THEME_KEY);
  if (saved === "dark" || saved === "light") return saved;

  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function updateToggleLabels(selected) {
  const isSi = document.documentElement.lang === "si";
  const label = selected === "light"
    ? (isSi ? "REDLINE අඳුරු තේමාවට මාරු වන්න" : "Switch to REDLINE dark mode")
    : (isSi ? "SERENE ආලෝක තේමාවට මාරු වන්න" : "Switch to SERENE light mode");

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(selected === "light"));
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  });
}

export function setTheme(theme, persist = true) {
  const selected = theme === "light" ? "light" : "dark";
  const x = window.scrollX;
  const y = window.scrollY;

  document.documentElement.dataset.theme = selected;

  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    const active = button.dataset.themeChoice === selected;
    button.setAttribute("aria-pressed", String(active));
  });

  updateToggleLabels(selected);

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.content = selected === "light" ? "#F7F7F9" : "#0A0A0C";
  }

  if (persist) writeStorage(THEME_KEY, selected);
  window.requestAnimationFrame(() => window.scrollTo(x, y));
  document.dispatchEvent(new CustomEvent("site:themechange", {
    detail: { theme: selected }
  }));
  return selected;
}

export function initTheme() {
  const root = document.documentElement;
  if (!root) return getSavedTheme();

  const selected = getSavedTheme();
  setTheme(selected, false);

  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    if (button.dataset.themeListenerAttached === "true") return;
    button.dataset.themeListenerAttached = "true";
    button.addEventListener("click", () => setTheme(button.dataset.themeChoice));
  });

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    if (button.dataset.themeListenerAttached === "true") return;
    button.dataset.themeListenerAttached = "true";
    button.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      setTheme(current === "light" ? "dark" : "light");
    });
  });

  document.addEventListener("site:languagechange", () => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    updateToggleLabels(current);
  });

  return selected;
}
