import { ATTR_TEXT } from "./i18n-attrs.js";

const LANGUAGE_KEY = "redline-serene-language";
const LEGACY_LANGUAGE_KEY = "redline-language";

let activeLanguage = "en";
let fadeTimer = null;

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
    // Language remains usable for the current visit when storage is unavailable.
  }
}

export function getSavedLanguage() {
  const saved = readStorage(LANGUAGE_KEY) ?? readStorage(LEGACY_LANGUAGE_KEY);
  return saved === "si" ? "si" : "en";
}

function applyAttributes(language) {
  const dictionary = ATTR_TEXT[language] ?? ATTR_TEXT.en;

  document.querySelectorAll("[data-i18n-attr]").forEach((element) => {
    const key = element.dataset.i18n;
    const attribute = element.dataset.i18nAttr;
    const value = dictionary[key];
    if (attribute && typeof value === "string") {
      element.setAttribute(attribute, value);
    }
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    const value = dictionary[element.dataset.i18nAriaLabel];
    if (typeof value === "string") {
      element.setAttribute("aria-label", value);
    }
  });
}

export function setLanguage(language, options = {}) {
  const selected = language === "si" ? "si" : "en";
  const persist = options.persist !== false;
  const animate = options.animate !== false;
  const root = document.documentElement;

  if (!root) return "en";

  const fadeTarget = document.querySelector("main") ?? document.body;
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  if (animate && !prefersReduced && fadeTarget) {
    fadeTarget.classList.add("is-language-fading");
  }

  if (fadeTimer) window.clearTimeout(fadeTimer);

  fadeTimer = window.setTimeout(() => {
    activeLanguage = selected;
    root.lang = selected;

    document.querySelectorAll("[data-language-choice]").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.languageChoice === selected)
      );
    });

    applyAttributes(selected);
    if (persist) writeStorage(LANGUAGE_KEY, selected);

    document.dispatchEvent(new CustomEvent("site:languagechange", {
      detail: { language: selected }
    }));

    if (fadeTarget) {
      fadeTimer = window.setTimeout(() => {
        fadeTarget.classList.remove("is-language-fading");
        fadeTimer = null;
      }, 90);
    }
  }, animate && !prefersReduced ? 70 : 0);

  return selected;
}

export function getLanguage() {
  return activeLanguage;
}

export function initI18n(options = {}) {
  if (!document.documentElement) return "en";

  activeLanguage = getSavedLanguage();
  setLanguage(activeLanguage, { persist: false, animate: options.animate === true });

  document.querySelectorAll("[data-language-choice]").forEach((button) => {
    if (button.dataset.languageListenerAttached === "true") return;
    button.dataset.languageListenerAttached = "true";
    button.addEventListener("click", () => {
      setLanguage(button.dataset.languageChoice);
    });
  });

  return activeLanguage;
}
