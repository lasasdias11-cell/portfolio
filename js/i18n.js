import { translations } from "../data/translations.js";

const LANGUAGE_KEY = "redline-serene-language";
const LEGACY_LANGUAGE_KEY = "redline-language";

let originalNodes = null;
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

function getTextNodes(element) {
  return [...element.childNodes].filter((node) =>
    node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()
  );
}

function captureOriginalNodes() {
  if (originalNodes) return originalNodes;

  originalNodes = [...document.querySelectorAll("[data-i18n]")].map((element) => ({
    element,
    key: element.dataset.i18n,
    textNode: getTextNodes(element)[0] ?? null,
    originalText: getTextNodes(element)[0]?.nodeValue ?? "",
    attribute: element.dataset.i18nAttr ?? null,
    originalAttribute: element.dataset.i18nAttr
      ? element.getAttribute(element.dataset.i18nAttr) ?? ""
      : ""
  }));

  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    if (!element.dataset.i18nOriginalAriaLabel) {
      element.dataset.i18nOriginalAriaLabel = element.getAttribute("aria-label") ?? "";
    }
  });

  return originalNodes;
}

function applyDictionary(language) {
  const dictionary = translations[language] ?? translations.en;

  captureOriginalNodes().forEach((record) => {
    const value = dictionary[record.key];

    if (record.attribute) {
      record.element.setAttribute(
        record.attribute,
        typeof value === "string" ? value : record.originalAttribute
      );
      return;
    }

    if (!record.textNode || !record.textNode.isConnected) {
      const freshNode = getTextNodes(record.element)[0] ?? null;
      record.textNode = freshNode;
    }
    if (!record.textNode) return;
    if (typeof value !== "string") {
      record.textNode.nodeValue = record.originalText;
      return;
    }

    const match = record.originalText.match(/^(\s*)(.*?)(\s*)$/s);
    record.textNode.nodeValue =
      `${match?.[1] ?? ""}${value}${match?.[3] ?? ""}`;
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    const key = element.dataset.i18nAriaLabel;
    const original = element.dataset.i18nOriginalAriaLabel ?? "";
    element.setAttribute("aria-label", typeof dictionary[key] === "string"
      ? dictionary[key]
      : original);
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

    applyDictionary(selected);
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
