
// ==================== i18n-attrs.js ====================
// Generated attribute strings for bilingual UI (aria-labels, placeholders).
// Visible text uses .lang-en / .lang-si spans instead.
const ATTR_TEXT = {
  en: {
    "mobile-menu-label": "Open or close navigation menu",
    "mobile-navigation-label": "Mobile navigation",
    "telemetry-clock-label": "Local clock",
    "form-name-placeholder": "Your name",
    "primary-navigation-label": "Primary navigation",
    "telemetry-label": "INTERFACE TELEMETRY",
    "form-message-placeholder": "Write your message...",
    "footer-navigation-label": "Footer navigation",
    "brand-home": "Lasas Dias — home",
    "form-email-placeholder": "you@example.com",
    "brand-top": "Lasas Dias — back to top",
    "portrait-placeholder-label": "Portrait placeholder for Lasas Dias",
    "signature-landmark-label": "Closing statement",
    "form-subject-placeholder": "What would you like to discuss?",
    "skill-filter-label": "Filter skills",
    "language-switcher-label": "Language switcher",
    "inspect-ai-vision-4d": "INSPECT CASE STUDY: AI VISION 4D",
    "inspect-thursday-cricket": "INSPECT CASE STUDY: THURSDAY CRICKET",
    "inspect-aironix": "INSPECT CASE STUDY: AIRONIX"
  },
  si: {
    "mobile-menu-label": "සංචාලන මෙනුව විවෘත හෝ වසන්න",
    "mobile-navigation-label": "ජංගම සංචාලනය",
    "telemetry-clock-label": "දේශීය ඔරලෝසුව",
    "form-name-placeholder": "ඔබගේ නම",
    "primary-navigation-label": "ප්‍රධාන සංචාලනය",
    "telemetry-label": "අතුරුමුහුණත් දත්ත",
    "form-message-placeholder": "ඔබගේ පණිවිඩය ලියන්න…",
    "footer-navigation-label": "පාදක සංචාලනය",
    "brand-home": "ලසස් ඩයස් — මුල් පිටුව",
    "form-email-placeholder": "you@example.com",
    "brand-top": "ලසස් ඩයස් — පිටුවේ ඉහළට",
    "portrait-placeholder-label": "ලසස් ඩයස්ගේ ඡායාරූපය සඳහා ස්ථානය",
    "signature-landmark-label": "අවසන් ප්‍රකාශය",
    "form-subject-placeholder": "ඔබ කතා කිරීමට කැමති දේ",
    "skill-filter-label": "කුසලතා පෙරහන් කරන්න",
    "language-switcher-label": "භාෂාව තෝරන්න",
    "inspect-ai-vision-4d": "ව්‍යාපෘති විස්තර බලන්න: AI VISION 4D",
    "inspect-thursday-cricket": "ව්‍යාපෘති විස්තර බලන්න: THURSDAY CRICKET",
    "inspect-aironix": "ව්‍යාපෘති විස්තර බලන්න: AIRONIX"
  }
};

// ==================== theme.js ====================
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

function getSavedTheme() {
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

function setTheme(theme, persist = true) {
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

function initTheme() {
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

// ==================== i18n.js ====================

const LANGUAGE_KEY = "redline-serene-language";
const LEGACY_LANGUAGE_KEY = "redline-language";

let activeLanguage = "en";
let fadeTimer = null;

function getSavedLanguage() {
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

function setLanguage(language, options = {}) {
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

function getLanguage() {
  return activeLanguage;
}

function initI18n(options = {}) {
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

// ==================== contact.js ====================
const messages = {
  en: {
    ready: "READY TO CONNECT.",
    prepared: "MESSAGE PREPARED.",
    preparedDetail: "Your email app should open. Send the prepared message there to complete delivery.",
    copied: "MESSAGE COPIED TO CLIPBOARD.",
    copiedDetail: "Your message is formatted and ready to paste into any email or chat.",
    copiedFallback: "MESSAGE PREPARED. Use COPY MESSAGE if you want to paste it into your email app.",
    accepted: "THANK YOU FOR REACHING OUT.",
    sending: "SENDING TO THE CONFIGURED FORM SERVICE…",
    invalid: "CHECK THE REQUIRED FIELDS.",
    failed: "MESSAGE NOT ACCEPTED. Please try again or copy your message.",
    formUnavailable: "FORM SERVICE UNAVAILABLE. Please try again or copy your message."
  },
  si: {
    ready: "සම්බන්ධ වීමට සූදානම්.",
    prepared: "පණිවිඩය සකස් කර ඇත.",
    preparedDetail: "ඔබගේ විද්‍යුත් තැපැල් යෙදුම විවෘත විය යුතුය. යැවීම සම්පූර්ණ කිරීමට එහි සකස් කළ පණිවිඩය යවන්න.",
    copied: "පණිවිඩය පිටපත් කර ඇත.",
    copiedDetail: "ඔබගේ පණිවිඩය ඊමේල් හෝ පණිවිඩ යෙදුමක ඇලවීමට සූදානම්ය.",
    copiedFallback: "පණිවිඩය සකස් කර ඇත. ඔබගේ ඊමේල් යෙදුමේ ඇලවීමට COPY MESSAGE භාවිතා කරන්න.",
    accepted: "ඔබ සම්බන්ධ වීම ගැන ස්තුතියි.",
    sending: "වින්‍යාස කළ පෝරම සේවාවට යවමින්…",
    invalid: "අවශ්‍ය සියලු ක්ෂේත්‍ර පරීක්ෂා කරන්න.",
    failed: "පණිවිඩය පිළිගත්තේ නැත. නැවත උත්සාහ කරන්න හෝ පණිවිඩය පිටපත් කරන්න.",
    formUnavailable: "පෝරම සේවාව ලබාගත නොහැක. නැවත උත්සාහ කරන්න හෝ පණිවිඩය පිටපත් කරන්න."
  }
};

function initContact() {
  const form = document.querySelector("[data-contact-form]");
  const status = document.querySelector("[data-contact-status]");
  if (!form || !status) return;

  const submitButton = form.querySelector('[type="submit"]');
  const copyButton = form.querySelector("[data-copy-message]");
  const language = () => document.documentElement.lang === "si" ? "si" : "en";
  let currentStatus = "ready";
  let currentDetail = "";

  const setStatus = (key, detail = "") => {
    currentStatus = key;
    currentDetail = detail;
    status.textContent = [messages[language()][key], detail && messages[language()][detail]]
      .filter(Boolean)
      .join(" ");
  };

  const buildPayload = () => {
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const subject = String(fields.get("subject") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();
    const formatted = [
      `Subject: ${subject}`,
      `From: ${name} <${email}>`,
      "",
      message
    ].join("\n");
    return { name, email, subject, message, formatted };
  };

  const copyToClipboard = async (text) => {
    if (!navigator.clipboard?.writeText) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const emailMessage = () => {
    const recipient = form.dataset.mailtoRecipient?.trim();
    if (
      !recipient ||
      recipient.includes("replace-with-your-email") ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)
    ) return false;

    const { name, email, subject, message } = buildPayload();
    const body = [`Name: ${name}`, `Email: ${email}`, "", message].join("\n");
    const mailto = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    return true;
  };

  const submitToService = async (endpoint) => {
    let url;
    try {
      url = new URL(endpoint, window.location.href);
    } catch {
      return false;
    }

    if (url.protocol !== "https:") return false;

    if (submitButton) submitButton.disabled = true;
    setStatus("sending");

    try {
      const response = await fetch(url, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });

      if (response.ok) {
        form.reset();
        setStatus("accepted");
        return true;
      }

      setStatus("failed");
    } catch {
      setStatus("formUnavailable");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
    return true;
  };

  copyButton?.addEventListener("click", async () => {
    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("invalid");
      return;
    }

    const { formatted } = buildPayload();
    const copied = await copyToClipboard(formatted);
    setStatus(copied ? "copied" : "prepared", copied ? "copiedDetail" : "copiedFallback");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("invalid");
      return;
    }

    const endpoint = form.dataset.externalFormAction?.trim();
    if (endpoint) {
      const handled = await submitToService(endpoint);
      if (handled) return;
    }

    if (emailMessage()) {
      setStatus("prepared", "preparedDetail");
      return;
    }

    const { formatted } = buildPayload();
    const copied = await copyToClipboard(formatted);
    setStatus(copied ? "copied" : "prepared", copied ? "copiedDetail" : "copiedFallback");
  });

  document.addEventListener("site:languagechange", () => {
    setStatus(currentStatus, currentDetail);
  });

  setStatus("ready");
}

// ==================== hero.js ====================
function loadPortrait(slot) {
  const source = slot.dataset.portraitSrc;
  const existingImg = slot.querySelector("[data-portrait-img]");

  if (!source || slot.dataset.portraitEnabled !== "true") {
    if (existingImg) existingImg.remove();
    slot.dataset.portraitState = "placeholder";
    return;
  }

  const markLoaded = () => {
    slot.dataset.portraitState = "loaded";
    slot.querySelector(".hero__portrait-mark")?.setAttribute("hidden", "");
    slot.querySelector(".hero__portrait-note")?.setAttribute("hidden", "");
    updatePortraitLabel(slot);
  };

  const markFailed = () => {
    if (existingImg) existingImg.remove();
    slot.querySelector(".hero__portrait-mark")?.removeAttribute("hidden");
    slot.querySelector(".hero__portrait-note")?.removeAttribute("hidden");
    slot.dataset.portraitState = "unavailable";
  };

  if (existingImg) {
    if (existingImg.complete) {
      if (existingImg.naturalWidth > 0) markLoaded();
      else markFailed();
      return;
    }

    existingImg.addEventListener("load", markLoaded, { once: true });
    existingImg.addEventListener("error", markFailed, { once: true });
    return;
  }

  const image = new Image();
  image.className = "hero__portrait-image";
  image.decoding = "async";
  image.alt = document.documentElement.lang === "si"
    ? "ලසස් ඩයස්ගේ ඡායාරූපය"
    : "Portrait of Lasas Dias";
  image.addEventListener("load", () => {
    slot.append(image);
    markLoaded();
  }, { once: true });
  image.addEventListener("error", markFailed, { once: true });
  image.src = source;
}

function updatePortraitLabel(slot) {
  const language = document.documentElement.lang === "si" ? "si" : "en";
  const label = language === "si" ? "ලසස් ඩයස්ගේ ඡායාරූපය" : "Portrait of Lasas Dias";
  slot.setAttribute("aria-label", label);
  const image = slot.querySelector(".hero__portrait-image");
  if (image) image.alt = label;
}

function initHero() {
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
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let pointerCoordinates = null;
  let bounds = null;
  let pendingFrame = 0;
  let pendingX = 0;
  let pendingY = 0;
  let scrollRaf = 0;
  const measure = () => {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(() => {
      scrollRaf = 0;
      bounds = stage.getBoundingClientRect();
    });
  };
  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure);
  measure();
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
    if (event.pointerType === "touch" || compactLayout.matches || !finePointer.matches) return;

    pendingX = event.clientX;
    pendingY = event.clientY;
    if (pendingFrame) return;
    pendingFrame = window.requestAnimationFrame(() => {
      pendingFrame = 0;
      const rect = bounds ?? stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerCoordinates = {
        x: Math.round(((pendingX - rect.left) / rect.width) * 100),
        y: Math.round(((pendingY - rect.top) / rect.height) * 100)
      };
      renderCoordinates();
    });
  }, { passive: true });

  stage.addEventListener("pointerleave", () => {
    pointerCoordinates = null;
    renderCoordinates();
  });
}

// ==================== hud.js ====================
function initHud() {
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

// ==================== navigation.js ====================
function initNavigation() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const menu = header.querySelector("[data-mobile-menu-toggle]");
  const menuSummary = menu?.querySelector("summary");
  const menuLinks = menu ? [...menu.querySelectorAll("a[href^='#']")] : [];
  const navLinks = [...header.querySelectorAll(".desktop-nav a[href^='#'], .mobile-nav a[href^='#']")];
  const sections = [...document.querySelectorAll("main section[id]")];

  const updateScrolledState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  updateScrolledState();
  window.addEventListener("scroll", updateScrolledState, { passive: true });

  const setActiveSection = (sectionId) => {
    navLinks.forEach((link) => {
      const active = link.hash === `#${sectionId}`;
      link.classList.toggle("is-active", active);

      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  setActiveSection(sections[0]?.id ?? "home");

  if ("IntersectionObserver" in window) {
    const visibleRatios = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visibleRatios.set(entry.target.id, entry.intersectionRatio);
        } else {
          visibleRatios.delete(entry.target.id);
        }
      });

      const best = [...visibleRatios.entries()].sort((a, b) => b[1] - a[1])[0];
      if (best) setActiveSection(best[0]);
    }, {
      rootMargin: "-18% 0px -65% 0px",
      threshold: [0, 0.15, 0.35, 0.6]
    });

    sections.forEach((section) => observer.observe(section));
  }

  menuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (menu) menu.open = false;
    });
  });

  document.addEventListener("click", (event) => {
    if (menu?.open && !menu.contains(event.target)) menu.open = false;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu?.open) return;
    menu.open = false;
    menuSummary?.focus();
  });
}

// ==================== projects.js ====================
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

function initProjects() {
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

// ==================== telemetry.js ====================
function getLanguageLabel(language) {
  return language === "si" ? "සිං" : "EN";
}

function getThemeLabel(theme) {
  return theme === "light" ? "SERENE" : "REDLINE";
}

function initTelemetry() {
  const projectCount = document.querySelector("[data-telemetry-project-count]");
  const divisionCount = document.querySelector("[data-telemetry-division-count]");
  const themeCount = document.querySelector("[data-telemetry-theme]");
  const languageCount = document.querySelector("[data-telemetry-language]");
  const clock = document.querySelector("[data-telemetry-clock]");
  if (!projectCount && !divisionCount && !themeCount && !languageCount && !clock) return;

  if (projectCount) projectCount.textContent = String(document.querySelectorAll(".project-card").length);
  if (divisionCount) divisionCount.textContent = String(document.querySelectorAll(".skill-card").length);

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

// ==================== accessibility.js ====================
function initAccessibility() {
  const main = document.querySelector("main");
  if (main && !main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");

  const skip = document.querySelector('.skip-link[href="#main-content"]');
  if (skip) {
    skip.addEventListener("click", () => {
      window.requestAnimationFrame(() => main?.focus());
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    const dismissible = document.querySelector("[data-accessible-dismiss][aria-expanded='true']");
    if (!dismissible) return;
    dismissible.setAttribute("aria-expanded", "false");
    dismissible.dispatchEvent(new CustomEvent("a11y:dismiss"));
  });

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (!reduced) return;

  const coordinate = (event) => {
    document.documentElement.classList.toggle("reduce-motion", event.matches);
  };
  document.documentElement.classList.toggle("reduce-motion", reduced.matches);
  if (reduced.addEventListener) {
    reduced.addEventListener("change", coordinate);
  } else if (reduced.addListener) {
    reduced.addListener(coordinate);
  }
}

// ==================== brand-logo.js ====================
const LOGO_BASE = "./assets/images/";
const LOGO_CANDIDATES = {
  dark: ["logo-redline.png", "logo-redline.webp", "logo-redline.svg"],
  light: ["logo-serene.png", "logo-serene.webp", "logo-serene.svg"]
};

const resolvedLogos = { dark: undefined, light: undefined };
let slots = [];
let requestId = 0;

function probe(url) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(url);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

async function resolveLogo(theme) {
  if (resolvedLogos[theme] !== undefined) return resolvedLogos[theme];

  for (const file of LOGO_CANDIDATES[theme] ?? []) {
    const url = `${LOGO_BASE}${file}`;
    const found = await probe(url);
    if (found) {
      resolvedLogos[theme] = url;
      return url;
    }
  }

  return null;
}

function renderSlot(slot, url) {
  if (!slot.dataset.brandLogoFallback) {
    slot.dataset.brandLogoFallback = slot.textContent.trim() || "LD";
  }

  const existing = slot.querySelector(".brand__logo-image");

  if (!url) {
    existing?.remove();
    slot.classList.remove("brand__monogram--logo");
    if (!slot.textContent.trim()) slot.textContent = slot.dataset.brandLogoFallback;
    return;
  }

  let image = existing;
  if (!image) {
    image = document.createElement("img");
    image.className = "brand__logo-image";
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    image.decoding = "async";
    image.draggable = false;
    slot.textContent = "";
    slot.append(image);
  }
  if (image.getAttribute("src") !== url) image.src = url;
  slot.classList.add("brand__monogram--logo");
}

async function updateLogos() {
  const id = ++requestId;
  const theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
  const url = await resolveLogo(theme);
  if (id !== requestId) return;
  slots.forEach((slot) => renderSlot(slot, url));
}

function initBrandLogos() {
  slots = [...document.querySelectorAll("[data-brand-logo]")];
  if (!slots.length) return;

  void updateLogos();
  document.addEventListener("site:themechange", () => void updateLogos());
}

// ==================== scene3d.js ====================
const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const COLORS = {
  dark: { wire: 0xe6192e, points: 0xff2a3c, particle: 0x8a8a93 },
  light: { wire: 0x7c6cf0, points: 0xa78bfa, particle: 0xb9b3c7 }
};

// OS-level "reduce motion" is intentionally bypassed for the full experience.
function reducedMotion() {
  return false;
}

function desktopPointer() {
  return window.matchMedia?.("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches ?? false;
}

async function loadThree() {
  try {
    return await import(/* @vite-ignore */ THREE_CDN);
  } catch {
    return null;
  }
}

async function initScene3D() {
  if (!desktopPointer()) return;

  const host = document.querySelector(".hero");
  if (!host || host.querySelector(".hero__webgl")) return;

  const THREE = await loadThree();
  if (!THREE) return;

  const canvas = document.createElement("canvas");
  canvas.className = "hero__webgl";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power"
    });
  } catch {
    canvas.remove();
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
  camera.position.set(0, 0, 4.4);

  const palette = () =>
    COLORS[document.documentElement.dataset.theme === "light" ? "light" : "dark"];

  const wireMat = new THREE.LineBasicMaterial({
    color: palette().wire,
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending
  });
  const geo = new THREE.IcosahedronGeometry(1.35, 1);
  const wireGeo = new THREE.WireframeGeometry(geo);
  const wire = new THREE.LineSegments(wireGeo, wireMat);
  wire.position.set(2.4, -1.7, -2.6);
  scene.add(wire);

  const innerGeo = new THREE.IcosahedronGeometry(0.55, 1);
  const innerWireGeo = new THREE.WireframeGeometry(innerGeo);
  const innerMat = new THREE.LineBasicMaterial({
    color: palette().points,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending
  });
  const inner = new THREE.LineSegments(innerWireGeo, innerMat);
  inner.position.copy(wire.position);
  scene.add(inner);

  const COUNT = 320;
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
  }
  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const pointsMat = new THREE.PointsMaterial({
    color: palette().particle,
    size: 0.035,
    transparent: true,
    opacity: 0.65,
    sizeAttenuation: true
  });
  const points = new THREE.Points(pointsGeo, pointsMat);
  scene.add(points);

  const applyTheme = () => {
    const isLight = document.documentElement.dataset.theme === "light";
    const p = palette();
    const blend = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    wireMat.color.setHex(p.wire);
    wireMat.blending = blend;
    wireMat.needsUpdate = true;
    innerMat.color.setHex(p.points);
    innerMat.blending = blend;
    innerMat.needsUpdate = true;
    pointsMat.color.setHex(p.particle);
  };
  applyTheme();
  document.addEventListener("site:themechange", applyTheme);

  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  const onPointer = (event) => {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
  };
  document.addEventListener("pointermove", onPointer, { passive: true });

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let visible = true;
  let rafId = 0;
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !rafId) rafId = requestAnimationFrame(tick);
    },
    { threshold: 0.02 }
  );
  io.observe(host);

  let lastTime = 0;
  const tick = (time) => {
    rafId = 0;
    if (!visible || document.hidden) {
      lastTime = 0;
      return;
    }

    const dt = lastTime ? Math.min((time - lastTime) * 0.001, 0.05) : 0.016;
    lastTime = time;
    const lerpFactor = 1 - Math.exp(-3.4 * dt);

    smoothX += (pointerX - smoothX) * lerpFactor;
    smoothY += (pointerY - smoothY) * lerpFactor;

    const t = time * 0.001;
    wire.rotation.x = t * 0.12 + smoothY * 0.35;
    wire.rotation.y = t * 0.16 + smoothX * 0.4;
    inner.rotation.x = -t * 0.3 + smoothY * 0.2;
    inner.rotation.y = t * 0.22 - smoothX * 0.25;
    points.rotation.x = smoothY * 0.04;
    points.rotation.y = t * 0.02 + smoothX * 0.05;

    camera.position.x = smoothX * 0.35;
    camera.position.y = -smoothY * 0.25;
    camera.lookAt(0, 0, -1.5);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);

  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("site:themechange", applyTheme);
    document.removeEventListener("pointermove", onPointer);
    renderer.dispose();
    geo.dispose();
    wireGeo.dispose();
    innerGeo.dispose();
    innerWireGeo.dispose();
    pointsGeo.dispose();
    wireMat.dispose();
    innerMat.dispose();
    pointsMat.dispose();
    canvas.remove();
  });
}

// ==================== motion.js ====================
// OS-level "reduce motion" is intentionally bypassed — the full cinematic
// experience is the point of this portfolio.

function loadScript(url) {
  return new Promise((resolve) => {
    const existing = [...document.scripts].find((script) => script.src === url);
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve(true);
        return;
      }
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = url;
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.addEventListener("load", () => {
      script.dataset.loaded = "true";
      resolve(true);
    }, { once: true });
    script.addEventListener("error", () => resolve(false), { once: true });
    document.head.append(script);
  });
}

async function loadGsap() {
  if (window.gsap && window.ScrollTrigger) return window.gsap;

  await loadScript("https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js");
  if (window.gsap) {
    await loadScript("https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js");
  }

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }
  return window.gsap ?? null;
}

const LENS_TEXT_SELECTOR = "p,h1,h2,h3,h4,h5,h6,span,a,button,label,li,strong,em";

function ensureLensFilter() {
  if (document.getElementById("lens-fringe-filter")) return;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  svg.innerHTML = `
    <defs>
      <filter id="lens-fringe-filter" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="lensRed"/>
        <feOffset id="lens-fringe-red" in="lensRed" dx="0.8" dy="0" result="lensRedShift"/>
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="lensCyan"/>
        <feOffset id="lens-fringe-cyan" in="lensCyan" dx="-0.8" dy="0" result="lensCyanShift"/>
        <feBlend in="lensRedShift" in2="lensCyanShift" mode="screen"/>
      </filter>
    </defs>`;
  document.body.append(svg);
}

function setupCursorTracker() {
  if (!desktopPointer() || reducedMotion()) return;
  if (document.querySelector("[data-cursor-tracker]")) return;
  ensureLensFilter();

  const tracker = document.createElement("div");
  tracker.className = "cursor-tracker";
  tracker.dataset.cursorTracker = "";
  tracker.setAttribute("aria-hidden", "true");
  tracker.innerHTML =
    '<div class="cursor-tracker__fringe" aria-hidden="true"></div>' +
    '<div class="cursor-tracker__glass" aria-hidden="true"></div>' +
    '<div class="cursor-tracker__prism" aria-hidden="true"></div>';
  document.body.append(tracker);

  const redOffset = document.getElementById("lens-fringe-red");
  const cyanOffset = document.getElementById("lens-fringe-cyan");

  const interactiveSelector = 'a, button, summary, input, textarea, [role="button"], [role="tab"]';

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let lensScale = 1;
  let lensScaleTarget = 1;
  let visible = false;
  let rafId = 0;
  let aberration = 0.8;
  let aberrationTarget = 0.8;
  let lastFringeDx = -1;

  const tick = () => {
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;
    lensScale += (lensScaleTarget - lensScale) * 0.14;
    tracker.style.setProperty("--lens-scale", lensScale.toFixed(3));
    tracker.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(var(--lens-scale, 1))`;

    aberration += (aberrationTarget - aberration) * 0.09;
    if (redOffset && cyanOffset && Math.abs(aberration - aberrationTarget) > 0.01) {
      const dx = aberration.toFixed(3);
      if (dx !== lastFringeDx) {
        lastFringeDx = dx;
        redOffset.setAttribute("dx", dx);
        cyanOffset.setAttribute("dx", (-aberration).toFixed(3));
      }
    }

    const settled =
      Math.abs(targetX - currentX) <= 0.2 &&
      Math.abs(targetY - currentY) <= 0.2 &&
      Math.abs(lensScaleTarget - lensScale) <= 0.004 &&
      Math.abs(aberrationTarget - aberration) <= 0.01;

    if (settled) {
      rafId = 0;
      return;
    }

    rafId = window.requestAnimationFrame(tick);
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || !desktopPointer()) {
      tracker.classList.remove("is-visible");
      visible = false;
      return;
    }

    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      currentX = targetX;
      currentY = targetY;
      visible = true;
      tracker.classList.add("is-visible");
    }

    const target = event.target;
    const interactive = Boolean(target?.closest?.(interactiveSelector));
    const overText = Boolean(
      target?.closest?.(LENS_TEXT_SELECTOR) && !target.closest("dialog[open]")
    );

    tracker.classList.toggle("is-interactive", interactive);
    tracker.classList.toggle("is-over-text", overText);
    lensScaleTarget = interactive ? 1.08 : 1;
    aberrationTarget = overText ? 2.2 : 0.8;

    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    visible = false;
    tracker.classList.remove("is-visible", "is-interactive", "is-over-text");
  });
}

function decryptElement(element) {
  if (reducedMotion()) return;

  if (typeof element._decryptCancel === "function") {
    element._decryptCancel();
  }

  const isSinhala = document.documentElement.lang === "si";
  const langTarget = element.querySelector(isSinhala ? ".lang-si" : ".lang-en");
  const target = langTarget ?? element;
  const original = target.textContent.trim();
  if (!original) return;
  element._decryptOriginal = original;
  element._decryptTarget = target;
  const characters = isSinhala
    ? "අ ආ ක ග ද න ප ස ය ර ල ව ශ හ"
    : "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345";

  const glyphs = [...characters].filter((character) => character !== " ");
  const units = typeof Intl !== "undefined" && Intl.Segmenter
    ? [...new Intl.Segmenter(document.documentElement.lang || "en", { granularity: "grapheme" }).segment(original)].map((s) => s.segment)
    : [...original];

  const started = performance.now();
  const duration = 560;
  let rafId = 0;

  const cleanup = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    target.textContent = original;
    element._decryptCancel = null;
  };
  element._decryptCancel = cleanup;

  const update = (now) => {
    const progress = Math.min((now - started) / duration, 1);
    const visibleCount = Math.floor(progress * units.length);
    let next = "";

    units.forEach((unit, index) => {
      if (unit === " " || index < visibleCount) {
        next += unit;
      } else {
        next += glyphs[Math.floor(Math.random() * glyphs.length)] ?? unit;
      }
    });

    target.textContent = next;
    if (progress < 1) {
      rafId = window.requestAnimationFrame(update);
    } else {
      cleanup();
    }
  };

  rafId = window.requestAnimationFrame(update);
}

let decryptTimerIds = [];

function setupDecrypts() {
  decryptTimerIds.forEach((id) => window.clearTimeout(id));
  decryptTimerIds = [];

  const elements = [...document.querySelectorAll("[data-decrypt]")];
  elements.forEach((element, index) => {
    if (typeof element._decryptCancel === "function") {
      element._decryptCancel();
    }
    const id = window.setTimeout(() => decryptElement(element), 180 + index * 90);
    decryptTimerIds.push(id);
  });
}

let fallbackObserver = null;

function setupFallbackReveals() {
  // Section headings, mindset panels, skill/project cards and the principle
  // list are materialized by the scroll star-assembly instead — they are
  // intentionally absent here so the two systems never fight over opacity.
  const targets = [
    ...document.querySelectorAll(".contact-copy"),
    ...document.querySelectorAll(".contact-form")
  ];

  targets.forEach((target, index) => {
    if (target.dataset.reveal) return;
    target.dataset.reveal = index % 3 === 0 ? "left" : "up";
  });

  if (reducedMotion()) {
    targets.forEach((target) => target.classList.add("is-revealed"));
    return;
  }

  if ("IntersectionObserver" in window) {
    fallbackObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        fallbackObserver?.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    targets.forEach((target) => fallbackObserver.observe(target));
  } else {
    targets.forEach((target) => target.classList.add("is-revealed"));
  }
}

function startAmbientHudFloat(gsap) {
  if (reducedMotion()) return;
  const leftHud = document.querySelector(".hero__hud--left");
  const rightHud = document.querySelector(".hero__hud--right");
  if (leftHud && !leftHud.dataset.floatBound) {
    leftHud.dataset.floatBound = "true";
    gsap.to(leftHud, {
      y: -8,
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
  }
  if (rightHud && !rightHud.dataset.floatBound) {
    rightHud.dataset.floatBound = "true";
    gsap.to(rightHud, {
      y: 8,
      duration: 3,
      delay: 0.75,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
  }
}

function playHeroEntrance(gsap) {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  if (window.scrollY >= 160) {
    startAmbientHudFloat(gsap);
    return;
  }

  gsap.timeline({
    defaults: { ease: "expo.out", clearProps: "transform,opacity" },
    onComplete: () => startAmbientHudFloat(gsap)
  })
    .fromTo(".hero__display", { opacity: 0, scale: 0.95, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 1.05 }, 0)
    .fromTo(".hero__copy", { opacity: 0, scale: 0.95, y: 18 }, { opacity: 1, scale: 1, y: 0, duration: 1.0 }, 0.04)
    .fromTo(".hero__portrait-wrap", { opacity: 0, scale: 0.95, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 1.1 }, 0.08)
    .fromTo(".hero__hud", { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.9, ease: "power3.out", stagger: 0.08 }, 0.14)
    .fromTo(".hero__topline", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.65 }, 0.12)
    .fromTo(".interface-telemetry", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6 }, 0.22);
}

function setupGsapReveals(gsap) {
  if (!gsap) return;

  if (fallbackObserver) {
    fallbackObserver.disconnect();
    fallbackObserver = null;
  }

  const runReveals = () => {
    startAmbientHudFloat(gsap);

    if (!window.ScrollTrigger) return;

    gsap.utils.toArray("[data-reveal]").forEach((target) => {
      // Skills and Projects cards are revealed via staggered grid ScrollTriggers.
      if (target.matches(".skill-card, .project-card")) {
        target.removeAttribute("data-reveal");
        target.classList.add("is-revealed");
        return;
      }

      const direction = target.dataset.reveal ?? "up";
      const from = direction === "left"
        ? { x: -24, scale: 0.95, opacity: 0 }
        : direction === "right"
          ? { x: 24, scale: 0.95, opacity: 0 }
          : { y: 24, scale: 0.95, opacity: 0 };

      gsap.fromTo(target, from, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.85,
        ease: "expo.out",
        scrollTrigger: {
          trigger: target,
          start: "top 88%",
          toggleActions: "play none none reverse", invalidateOnRefresh: true
        },
        onStart: () => target.classList.add("is-revealed"),
        onReverseComplete: () => target.classList.remove("is-revealed")
      });
    });

    setupUniversalReveals(gsap);
    window.ScrollTrigger.refresh();
  };

  // Failsafe: if warpcomplete never arrives (preloader error, bfcache,
  // blocked CDN), reveals still run after 8s. The timeout path also plays
  // the hero entrance since the preloader never materialized the hero.
  let revealsRan = false;
  const runRevealsOnce = (withHeroEntrance) => {
    if (revealsRan) return;
    revealsRan = true;
    if (withHeroEntrance) playHeroEntrance(gsap);
    runReveals();
  };
  window.setTimeout(() => runRevealsOnce(true), 8000);
  document.addEventListener("site:warpcomplete", () => runRevealsOnce(false), { once: true });
}

function setupUniversalReveals(gsap) {
  if (!gsap || !window.ScrollTrigger) return;

  // Section dividers: draw left-to-right on scroll.
  gsap.utils.toArray("main > section:not(.hero)").forEach((section) => {
    if (!section.querySelector(".section-divider")) {
      const divider = document.createElement("span");
      divider.className = "section-divider";
      divider.setAttribute("aria-hidden", "true");
      section.prepend(divider);
    }
    const divider = section.querySelector(".section-divider");
    gsap.fromTo(
      divider,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 0.95,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          toggleActions: "play none none reverse", invalidateOnRefresh: true
        }
      }
    );
  });

  // Skills/Projects cards are materialized by the scroll star-assembly —
  // their grid-level opacity reveals are intentionally omitted here.

  // Project visuals/images subtle scale-in.
  gsap.utils.toArray(".project-card__visual").forEach((visual) => {
    gsap.fromTo(
      visual,
      { scale: 0.95, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: visual,
          start: "top 88%",
          toggleActions: "play none none reverse", invalidateOnRefresh: true
        }
      }
    );
  });

  // Universal text blocks across all content sections.
  gsap.utils.toArray("main section:not(.hero) :is(h2, h3, p, li)").forEach((el) => {
    if (el.matches(".section-heading h2, .contact-copy h2")) return;
    gsap.fromTo(
      el,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          toggleActions: "play none none reverse", invalidateOnRefresh: true
        }
      }
    );
  });

  // Footer columns fade-in.
  const footer = document.querySelector(".site-footer");
  if (footer) {
    gsap.fromTo(
      ".footer-grid > *, .footer-bottom",
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: {
          trigger: footer,
          start: "top 92%",
          toggleActions: "play none none reverse", invalidateOnRefresh: true
        }
      }
    );
  }
}

function setupHeroParallax(gsap) {
  if (!gsap || !desktopPointer() || reducedMotion()) return;

  const portrait = document.querySelector(".hero__portrait-wrap");
  const display = document.querySelector(".hero__display");
  const stage = document.querySelector(".hero__stage");
  if (!portrait || !stage) return;

  if (window.ScrollTrigger) {
    gsap.to(portrait, {
      yPercent: -4,
      ease: "none",
      scrollTrigger: {
        trigger: stage,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.6
      }
    });
    if (display) {
      gsap.to(display, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top bottom",
          end: "bottom top",
          scrub: 1
        }
      });
    }
  }

  stage.addEventListener("pointermove", frameThrottle((event) => {
    if (!desktopPointer()) return;
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / bounds.width;
    const y = (event.clientY - bounds.top - bounds.height / 2) / bounds.height;
    gsap.to(portrait, { x: x * 10, y: y * 7, duration: 0.55, overwrite: "auto" });
    if (display) gsap.to(display, { x: x * -5, y: y * -3, duration: 0.7, overwrite: "auto" });
  }), { passive: true });

  stage.addEventListener("pointerleave", () => {
    gsap.to([portrait, display].filter(Boolean), { x: 0, y: 0, duration: 0.7, overwrite: "auto" });
  });
}

function frameThrottle(fn) {
  let frameId = 0;
  return (event) => {
    if (frameId) return;
    frameId = window.requestAnimationFrame(() => {
      frameId = 0;
      fn(event);
    });
  };
}

function setupPointerPolish(gsap) {
  if (!gsap || !desktopPointer() || reducedMotion()) return;

  document.querySelectorAll("[data-magnetic], .button").forEach((button) => {
    if (button.dataset.pointerBound === "true") return;
    button.dataset.pointerBound = "true";
    button.dataset.magnetic = "";
    button.addEventListener("pointermove", frameThrottle((event) => {
      const bounds = button.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      gsap.to(button, { x: x * 0.16, y: y * 0.16, duration: 0.28, ease: "power3.out", overwrite: "auto" });
    }), { passive: true });
    button.addEventListener("pointerleave", () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.75, ease: "elastic.out(1, 0.3)", overwrite: "auto" });
    });
  });

  document.querySelectorAll(".project-card, .skill-card, .mindset-panel").forEach((card) => {
    if (card.dataset.pointerBound === "true") return;
    card.dataset.pointerBound = "true";
    card.classList.add("is-pointer-active");
    card.addEventListener("pointermove", frameThrottle((event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      gsap.to(card, {
        rotationY: x * 3,
        rotationX: y * -3,
        y: -2,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
        transformPerspective: 900
      });
    }), { passive: true });
    card.addEventListener("pointerleave", () => {
      gsap.to(card, { rotationY: 0, rotationX: 0, y: 0, duration: 0.55, ease: "power4.out", overwrite: "auto" });
    });
  });
}

function setupScrollProgress() {
  if (document.querySelector("[data-scroll-progress]")) return;

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.dataset.scrollProgress = "";
  bar.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  bar.append(fill);
  document.body.append(bar);

  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    fill.style.transform = `scaleX(${progress})`;
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

const GLITCH_TARGET_SELECTOR = "h2, h3, .desktop-nav a, .mobile-nav a, .button";

function glitchTextOf(node, isSinhala) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE || node.hidden) return "";
  if (node.classList.contains("lang-en")) return isSinhala ? "" : node.textContent;
  if (node.classList.contains("lang-si")) return isSinhala ? node.textContent : "";
  let text = "";
  node.childNodes.forEach((child) => {
    text += glitchTextOf(child, isSinhala);
  });
  return text;
}

function syncGlitchText() {
  const isSinhala = document.documentElement.lang === "si";
  document.querySelectorAll(".glitch-target").forEach((el) => {
    el.dataset.text = el.classList.contains("hero__display")
      ? "PORTFOLIO"
      : glitchTextOf(el, isSinhala).replace(/\s+/g, " ").trim();
  });
}

function setupMaskedGlitch() {
  if (reducedMotion()) return;

  document.querySelectorAll(GLITCH_TARGET_SELECTOR).forEach((el) => {
    el.classList.add("glitch-target");
  });
  syncGlitchText();
  new MutationObserver(syncGlitchText).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  let active = null;

  const clearActive = () => {
    if (!active) return;
    active.classList.remove("is-glitching");
    active.style.removeProperty("--glitch-x");
    active.style.removeProperty("--glitch-y");
    active = null;
  };

  const onMove = frameThrottle((event) => {
    if (event.pointerType === "touch") return;
    const x = event.clientX;
    const y = event.clientY;

    const next = event.target?.closest?.(".glitch-target") ?? null;
    if (next !== active) {
      clearActive();
      active = next;
    }
    if (!active) return;

    const bounds = active.getBoundingClientRect();
    active.style.setProperty("--glitch-x", `${x - bounds.left}px`);
    active.style.setProperty("--glitch-y", `${y - bounds.top}px`);
    active.classList.add("is-glitching");
  });

  if (desktopPointer()) {
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", clearActive);
  } else {
    let tapTimer = 0;
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (event.pointerType !== "touch") return;
        const el = event.target?.closest?.(".glitch-target") ?? null;
        window.clearTimeout(tapTimer);
        if (!el) {
          clearActive();
          return;
        }
        const bounds = el.getBoundingClientRect();
        el.style.setProperty("--glitch-x", `${event.clientX - bounds.left}px`);
        el.style.setProperty("--glitch-y", `${event.clientY - bounds.top}px`);
        el.classList.add("is-glitching");
        tapTimer = window.setTimeout(() => el.classList.remove("is-glitching"), 380);
      },
      { passive: true }
    );
  }
}

function splitHeadingWords(heading) {
  const langSpans = heading.querySelectorAll(".lang-en, .lang-si");
  const targets = langSpans.length ? [...langSpans] : [heading];

  targets.forEach((span) => {
    const words = span.textContent.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    span.textContent = "";
    words.forEach((word, index) => {
      const mask = document.createElement("span");
      mask.className = "tw";
      const inner = document.createElement("span");
      inner.className = "tw-in";
      inner.textContent = word;
      mask.append(inner);
      span.append(mask);
      if (index < words.length - 1) span.append(document.createTextNode(" "));
    });
  });
}

function setupTextSplit(gsap) {
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  const headings = gsap.utils.toArray(".section-heading h2, .contact-copy h2");
  headings.forEach(splitHeadingWords);

  headings.forEach((el) => {
    const words = el.querySelectorAll(".tw-in");
    if (!words.length) return;
    gsap.fromTo(
      words,
      { yPercent: 115, scale: 0.95, filter: "blur(8px)", opacity: 0.001 },
      {
        yPercent: 0,
        scale: 1,
        filter: "blur(0px)",
        opacity: 1,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.05,
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          end: "top 55%",
          scrub: 0.7
        }
      }
    );
  });

  if (desktopPointer()) {
    const about = document.querySelector("#about");
    if (about) {
      ScrollTrigger.create({
        trigger: about,
        start: "top 70px",
        end: "+=55%",
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true
      });
    }
  }
}

function setupRipples() {
  if (reducedMotion()) return;

  document.addEventListener("click", (event) => {
    const button = event.target?.closest?.(".button");
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const diameter = Math.max(rect.width, rect.height) * 1.1;
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - rect.left - diameter / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - diameter / 2}px`;
    button.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
}

async function initMotion() {
  document.documentElement.classList.add("js-enhanced");
  setupFallbackReveals();
  setupDecrypts();
  setupScrollProgress();
  setupRipples();

  if (reducedMotion()) return;

  setupCursorTracker();
  setupMaskedGlitch();

  let gsapInstance = null;
  document.addEventListener("site:languagechange", () => {
    window.setTimeout(() => {
      setupDecrypts();
      if (gsapInstance) setupPointerPolish(gsapInstance);
    }, 100);
  });

  gsapInstance = await loadGsap();
  if (!gsapInstance) return;

  setupGsapReveals(gsapInstance);
  setupTextSplit(gsapInstance);
  setupHeroParallax(gsapInstance);
  setupPointerPolish(gsapInstance);
}

// ==================== preloader.js ====================
// Gemini-Style Star Assembly Preloader
// Set ENABLE_WARP_ANIMATION to false to bypass the preloader and show the site instantly.
const ENABLE_WARP_ANIMATION = true;

function waitForGsap(timeoutMs = 3500) {
  return new Promise((resolve) => {
    if (window.gsap) return resolve(window.gsap);
    const started = Date.now();
    const tick = () => {
      if (window.gsap) return resolve(window.gsap);
      if (Date.now() - started > timeoutMs) return resolve(null);
      window.setTimeout(tick, 60);
    };
    tick();
  });
}

function drawFourPointStar(ctx, x, y, radius, alpha, colorRgb) {
  if (alpha <= 0.01 || radius <= 0.1) return;
  ctx.save();
  ctx.translate(x, y);

  // Soft outer glow
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.4);
  glow.addColorStop(0, `rgba(${colorRgb}, ${alpha * 0.55})`);
  glow.addColorStop(1, `rgba(${colorRgb}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 4-point Gemini-style star flare
  const inner = radius * 0.24;
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15)})`;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(inner, -inner, radius, 0);
  ctx.quadraticCurveTo(inner, inner, 0, radius);
  ctx.quadraticCurveTo(-inner, inner, -radius, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function collectAssemblyGroups() {
  const groups = [
    [
      document.querySelector(".hero h1"),
      document.querySelector(".hero__description"),
      document.querySelector(".hero__actions"),
      document.querySelector(".hero__portrait-wrap"),
      document.querySelector(".hero__hud--left"),
      document.querySelector(".hero__hud--right")
    ],
    [...document.querySelectorAll("#about .mindset-panel")],
    [...document.querySelectorAll("#arsenal .skill-card")],
    [...document.querySelectorAll("#missions .project-card")],
    [
      document.querySelector("#contact .contact-form"),
      document.querySelector(".footer-glass") || document.querySelector("footer")
    ]
  ];
  return groups.map((group) => group.filter(Boolean)).filter((group) => group.length > 0);
}

function getSupportingElements() {
  return [
    document.querySelector(".site-header"),
    document.querySelector(".hero__topline"),
    document.querySelector(".hero__display"),
    document.querySelector(".hero__copy"),
    document.querySelector(".interface-telemetry"),
    ...document.querySelectorAll(".section-heading")
  ].filter(Boolean);
}

async function initPreloader() {
  const overlay = document.getElementById("warp-overlay");
  const canvas = document.getElementById("warp-canvas");
  if (!overlay || !canvas) return;

  const groups = collectAssemblyGroups();
  const targetElements = groups.flat();
  const supportingElements = getSupportingElements();
  const allElements = [...new Set([...targetElements, ...supportingElements])];

  const cleanupDom = () => {
    allElements.forEach((el) => {
      el.style.removeProperty("opacity");
      el.style.removeProperty("transform");
    });
    overlay.remove();
    window.__warpFadeStarted = true;
    document.dispatchEvent(new CustomEvent("site:warpcomplete"));
  };

  if (!ENABLE_WARP_ANIMATION || reducedMotion()) {
    cleanupDom();
    return;
  }

  // Hide UI immediately to prevent flash before GSAP loads
  allElements.forEach((el) => {
    el.style.opacity = "0";
  });

  // Build backdrop + shockwave elements inside #warp-overlay
  const backdrop = document.createElement("div");
  backdrop.className = "warp-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  overlay.prepend(backdrop);

  const shockwave = document.createElement("div");
  shockwave.className = "warp-shockwave";
  shockwave.setAttribute("aria-hidden", "true");
  overlay.append(shockwave);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    cleanupDom();
    return;
  }

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let cx = vw / 2;
  let cy = vh / 2;
  let rafId = 0;
  let done = false;
  let assemblyStarted = false;
  let masterReady = false;

  const resize = () => {
    // Once the GSAP assembly is running, a resize would misalign every
    // measured bounding box — bail out cleanly instead.
    if (assemblyStarted && !done) {
      if (masterReady) master.kill();
      stopAll();
      cleanupDom();
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = overlay.clientWidth || window.innerWidth;
    vh = overlay.clientHeight || window.innerHeight;
    cx = vw / 2;
    cy = vh / 2;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const isLight = () => document.documentElement.dataset.theme === "light";
  const accentRgb = () => (isLight() ? "119, 107, 137" : "230, 25, 46");
  const secondaryRgb = () => (isLight() ? "167, 139, 250" : "167, 139, 250");

  const compact = vw < 768 || window.matchMedia?.("(pointer: coarse)").matches;
  const coreCount = compact ? 14 : 26;
  const builderCount = compact ? 4 : 6;

  // Phase 1 Core Stars (Gemini-style sparkles, reduced on mobile)
  const coreStars = Array.from({ length: coreCount }, (_, i) => {
    const angle = (i / coreCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const popDist = 16 + Math.random() * 34;
    return {
      x: cx + (Math.random() - 0.5) * 6,
      y: cy + (Math.random() - 0.5) * 6,
      popX: cx + Math.cos(angle) * popDist,
      popY: cy + Math.sin(angle) * popDist,
      dropX: cx + Math.cos(angle) * (popDist * 0.55) + (Math.random() - 0.5) * 14,
      dropY: cy + Math.min(vh * 0.28, 220) + (Math.random() - 0.5) * 18,
      size: 2.5 + Math.random() * 4.5,
      alpha: 0.95,
      useSecondary: i % 3 === 0
    };
  });

  // Active builder stars & border outlines for Phase 3
  const builderStars = [];
  const activeBorders = [];

  const renderFrame = () => {
    if (done) return;
    ctx.clearRect(0, 0, vw, vh);

    const primary = accentRgb();
    const secondary = secondaryRgb();

    // Draw Phase 1 Core Stars
    for (let i = 0; i < coreStars.length; i += 1) {
      const s = coreStars[i];
      if (s.alpha > 0.01) {
        drawFourPointStar(ctx, s.x, s.y, s.size, s.alpha, s.useSecondary ? secondary : primary);
      }
    }

    // Draw Phase 3 Rounded Borders
    for (let i = 0; i < activeBorders.length; i += 1) {
      const b = activeBorders[i];
      if (b.alpha <= 0.01 || b.progress <= 0.01) continue;
      const perimeter = 2 * (b.w + b.h);
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.strokeStyle = isLight() ? "rgba(119, 107, 137, 0.85)" : "rgba(255, 42, 60, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = isLight() ? "rgba(167, 139, 250, 0.6)" : "rgba(230, 25, 46, 0.7)";
      ctx.shadowBlur = 10;
      ctx.setLineDash([perimeter * b.progress, perimeter]);
      traceRoundedRect(ctx, b.x, b.y, b.w, b.h, b.r);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Phase 3 Builder Stars
    for (let i = 0; i < builderStars.length; i += 1) {
      const s = builderStars[i];
      if (s.alpha > 0.01) {
        drawFourPointStar(ctx, s.x, s.y, s.size, s.alpha, s.useSecondary ? secondary : primary);
      }
    }

    rafId = window.requestAnimationFrame(renderFrame);
  };

  rafId = window.requestAnimationFrame(renderFrame);

  const stopAll = () => {
    if (done) return;
    done = true;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pagehide", stopAll);
  };

  // Hard failsafe in case GSAP CDN fails or rAF is throttled
  const failsafeId = window.setTimeout(() => {
    if (!done) {
      if (masterReady) master.kill();
      stopAll();
      cleanupDom();
    }
  }, 15000);

  const gsap = await waitForGsap();
  if (!gsap || done) {
    window.clearTimeout(failsafeId);
    stopAll();
    cleanupDom();
    return;
  }

  // Initial GSAP state for target elements
  gsap.set(targetElements, { opacity: 0, scale: 0.96 });
  gsap.set(supportingElements, { opacity: 0 });

  const dropCenterY = cy + Math.min(vh * 0.28, 220);
  gsap.set(shockwave, { top: `${dropCenterY}px`, left: `${cx}px` });

  const master = gsap.timeline({
    onComplete: () => {
      window.clearTimeout(failsafeId);
      stopAll();
      gsap.set(allElements, { clearProps: "opacity,transform" });
      overlay.remove();
      document.dispatchEvent(new CustomEvent("site:warpcomplete"));
    }
  });

  masterReady = true;
  assemblyStarted = true;

  // =========================================================================
  // PHASE 1: The Core (0.0s - 1.0s)
  // Stars cluster tightly at center, pop outward, then drop to center-bottom.
  // =========================================================================
  master.to(coreStars, {
    x: (i) => coreStars[i].popX,
    y: (i) => coreStars[i].popY,
    duration: 0.7,
    ease: "back.out(1.7)",
    stagger: { each: 0.006, from: "center" }
  }, 0);

  master.to(coreStars, {
    x: (i) => coreStars[i].dropX,
    y: (i) => coreStars[i].dropY,
    duration: 0.9,
    ease: "power2.in",
    stagger: { each: 0.008, from: "random" }
  }, 0.7);

  // =========================================================================
  // PHASE 2: The Shockwave (1.0s - 1.5s)
  // Glowing circular ring expands outward; dark backdrop fades to reveal stage.
  // =========================================================================
  master.to(coreStars, {
    alpha: 0,
    duration: 0.3,
    ease: "power2.out"
  }, 1.4);

  master.fromTo(
    shockwave,
    { scale: 0, opacity: 0.95 },
    { scale: 24, opacity: 0, duration: 0.8, ease: "expo.out" },
    1.4
  );

  master.to(backdrop, {
    opacity: 0,
    duration: 0.6,
    ease: "power2.inOut"
  }, 1.42);

  // =========================================================================
  // PHASE 3: The Star Assembly / UI Materialization (1.5s - 3.5s)
  // Cascade: Hero -> About -> Skills -> Projects -> Contact & Footer.
  // =========================================================================
  window.__warpFadeStarted = true;
  document.dispatchEvent(new CustomEvent("site:warpfade"));

  // Fade in supporting chrome (header, hero copy, section headings) smoothly
  master.to(
    [document.querySelector(".site-header"), document.querySelector(".hero__topline"), document.querySelector(".hero__copy"), document.querySelector(".hero__display"), document.querySelector(".interface-telemetry")].filter(Boolean),
    { opacity: 1, duration: 0.6, ease: "power2.out", stagger: 0.08 },
    2.1
  );
  master.to(
    document.querySelectorAll(".section-heading"),
    { opacity: 1, duration: 0.55, ease: "power2.out", stagger: 0.18 },
    2.4
  );

  let cursorTime = 2.2;

  groups.forEach((group, groupIndex) => {
    const groupStart = cursorTime;

    group.forEach((el, elIndex) => {
      const startAt = groupStart + elIndex * 0.15;
      const rect = el.getBoundingClientRect();
      const computedRadius = Number.parseFloat(window.getComputedStyle(el).borderRadius) || 10;

      // Elements fully below/above the fold can't be seen assembling —
      // skip their stars/border and just materialize opacity on schedule.
      const onscreen = rect.bottom > -40 && rect.top < vh + 40;
      if (!onscreen) {
        master.to(el, {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: "power2.out"
        }, startAt + 0.3);
        return;
      }

      // Clamp coordinates to viewport for smooth visual assembly even on shorter mobile screens
      const bx = Math.max(8, Math.min(vw - 24, rect.left));
      const bw = Math.max(40, Math.min(vw - bx - 8, rect.width || 160));
      const by = Math.max(8, Math.min(vh - 28, rect.top));
      const bh = Math.max(36, Math.min(vh - by - 8, rect.height || 80));

      const borderObj = { x: bx, y: by, w: bw, h: bh, r: computedRadius, progress: 0, alpha: 1 };
      activeBorders.push(borderObj);

      // Spawn builder stars per element at center (fewer on mobile)
      const cornerTargets = [
        { x: bx, y: by },
        { x: bx + bw, y: by },
        { x: bx + bw, y: by + bh },
        { x: bx, y: by + bh }
      ];
      const edgeTargets = [
        { x: bx + bw / 2, y: by },
        { x: bx + bw / 2, y: by + bh }
      ];
      const targets = compact ? cornerTargets : [...cornerTargets.slice(0, 2), ...edgeTargets, ...cornerTargets.slice(2)];

      const elStars = targets.map((pt, idx) => {
        const star = {
          x: cx,
          y: cy,
          tx: pt.x,
          ty: pt.y,
          size: 3 + (idx % 2) * 1.4,
          alpha: 0,
          useSecondary: (groupIndex + idx) % 2 === 1
        };
        builderStars.push(star);
        return star;
      });

      // Strict sequential assembly per element:
      //   fly (0→~2.5s) → border draw (~1.5→2.3s) → materialize (2.35→2.8s)
      //   → stars+border fade (2.75→3.15s). Nothing overlaps out of order.
      master.to(elStars, {
        x: (i) => elStars[i].tx,
        y: (i) => elStars[i].ty,
        alpha: 1,
        duration: 1.5,
        ease: "power2.out",
        stagger: 0.2
      }, startAt);

      master.to(borderObj, {
        progress: 1,
        duration: 0.8,
        ease: "power2.inOut"
      }, startAt + 1.5);

      master.to(el, {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        ease: "power2.out"
      }, startAt + 2.35);

      master.to([...elStars, borderObj], {
        alpha: 0,
        duration: 0.4,
        ease: "power2.out"
      }, startAt + 2.75);
    });

    // On-screen groups need room for the full ~3.2s per-element sequence;
    // off-screen groups only run a quick opacity materialization.
    const groupVisible = group.some((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > -40 && r.top < vh + 40;
    });
    cursorTime += groupVisible
      ? (group.length - 1) * 0.15 + 3.3
      : group.length * 0.15 + 0.5;
  });

  window.addEventListener("pagehide", () => {
    if (masterReady) master.kill();
    stopAll();
    cleanupDom();
  }, { once: true });
}

// =========================================================================
// SCROLL-TRIGGERED STAR ASSEMBLY
// Reuses the same four-point star + rounded-rect border drawing as the
// preloader, but fires per-element as they enter the viewport. The canvas
// overlay is pointer-events:none and the rAF loop only runs while particles
// or borders are actually animating — zero cost when idle.
// =========================================================================
const SCROLL_STAR_SELECTOR =
  ".section-heading, .mindset-panel, .skill-card, .project-card, .principle-list";

async function initScrollStarAssembly() {
  if (!ENABLE_WARP_ANIMATION || reducedMotion()) return;

  // GSAP + ScrollTrigger load async inside motion.js — wait briefly.
  const deadline = Date.now() + 6000;
  while (!(window.gsap && window.ScrollTrigger) && Date.now() < deadline) {
    await new Promise((resolve) => window.setTimeout(resolve, 80));
  }
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  const canvas = document.createElement("canvas");
  canvas.id = "star-scroll-layer";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const isLight = () => document.documentElement.dataset.theme === "light";
  const accentRgb = () => (isLight() ? "119, 107, 137" : "230, 25, 46");
  const secondaryRgb = () => (isLight() ? "167, 139, 250" : "167, 139, 250");
  const compact = () => vw < 768 || window.matchMedia?.("(pointer: coarse)").matches;

  let mouseX = vw / 2;
  let mouseY = vh / 2;
  window.addEventListener(
    "pointermove",
    (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    },
    { passive: true }
  );

  const stars = [];
  const borders = [];
  let rafId = 0;
  let running = false;

  const frame = () => {
    ctx.clearRect(0, 0, vw, vh);
    const primary = accentRgb();
    const secondary = secondaryRgb();

    // Borders track their element live via getBoundingClientRect so they stay
    // glued to the card even if the user keeps scrolling mid-animation.
    for (let i = borders.length - 1; i >= 0; i -= 1) {
      const b = borders[i];
      // Fully faded borders are done — remove them so the rAF loop can
      // actually terminate instead of spinning on a cleared canvas forever.
      if (b.alpha <= 0.01) {
        borders.splice(i, 1);
        continue;
      }
      if (b.progress <= 0.01) continue;
      const rect = b.el.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        borders.splice(i, 1);
        continue;
      }
      const perimeter = 2 * (rect.width + rect.height);
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.strokeStyle = isLight() ? "rgba(119, 107, 137, 0.85)" : "rgba(255, 42, 60, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = isLight() ? "rgba(167, 139, 250, 0.6)" : "rgba(230, 25, 46, 0.7)";
      ctx.shadowBlur = 10;
      ctx.setLineDash([perimeter * b.progress, perimeter]);
      traceRoundedRect(ctx, rect.left, rect.top, rect.width, rect.height, b.r);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = stars.length - 1; i >= 0; i -= 1) {
      const s = stars[i];
      if (s.alpha <= 0.01) {
        stars.splice(i, 1);
        continue;
      }
      drawFourPointStar(ctx, s.x, s.y, s.size, s.alpha, s.useSecondary ? secondary : primary);
    }

    if (stars.length || borders.length) {
      rafId = window.requestAnimationFrame(frame);
    } else {
      running = false;
    }
  };

  const ensureLoop = () => {
    if (!running) {
      running = true;
      rafId = window.requestAnimationFrame(frame);
    }
  };

  const play = (el) => {
    if (el.dataset.starBuilt) return;
    el.dataset.starBuilt = "1";

    const rect = el.getBoundingClientRect();
    if (rect.bottom < -60 || rect.top > vh + 60) {
      delete el.dataset.starBuilt;
      return;
    }

    const radius = Number.parseFloat(window.getComputedStyle(el).borderRadius) || 10;
    const cornerTargets = [
      { x: rect.left, y: rect.top },
      { x: rect.right, y: rect.top },
      { x: rect.right, y: rect.bottom },
      { x: rect.left, y: rect.bottom }
    ];
    const edgeTargets = compact()
      ? []
      : [
          { x: rect.left + rect.width / 2, y: rect.top },
          { x: rect.left + rect.width / 2, y: rect.bottom }
        ];
    const targets = [...cornerTargets, ...edgeTargets];

    const elStars = targets.map((pt, idx) => {
      const star = {
        x: mouseX,
        y: mouseY,
        tx: pt.x,
        ty: pt.y,
        size: 2.5 + (idx % 2) * 1.4,
        alpha: 0,
        useSecondary: idx % 2 === 1
      };
      stars.push(star);
      return star;
    });

    const border = { el, r: radius, progress: 0, alpha: 1 };
    borders.push(border);

    // Hide the element up-front — the border draws first, then the content
    // materializes on top of it (text is never drawn with particles).
    gsap.set(el, { opacity: 0, scale: 0.96 });

    // Strict sequential timeline: stars fly → border draws as they land →
    // element materializes → stars + border fade. Nothing out of order.
    const tl = gsap.timeline();
    tl.to(elStars, {
      x: (i) => elStars[i].tx,
      y: (i) => elStars[i].ty,
      alpha: 1,
      duration: 1.1,
      ease: "power2.out",
      stagger: 0.09
    })
      .to(border, {
        progress: 1,
        duration: 0.65,
        ease: "power2.inOut"
      }, "-=0.3")
      .to(el, {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        ease: "power2.out",
        onComplete: () => gsap.set(el, { clearProps: "transform" })
      }, "-=0.1")
      .to([...elStars, border], {
        alpha: 0,
        duration: 0.35,
        ease: "power2.out"
      }, "+=0.2");

    el._starAnim = { tl, border, stars: elStars };
    ensureLoop();
  };

  const reset = (el) => {
    // Kill any in-flight assembly, then de-materialize element + border.
    if (el._starAnim) {
      el._starAnim.tl.kill();
      gsap.to(el._starAnim.stars, { alpha: 0, duration: 0.3, ease: "power2.out" });
      el._starAnim = null;
    }
    gsap.to(el, {
      opacity: 0,
      scale: 0.96,
      duration: 0.4,
      ease: "power2.in",
      onComplete: () => gsap.set(el, { clearProps: "transform" })
    });
    const border = borders.find((b) => b.el === el);
    if (border) {
      gsap.to(border, {
        progress: 0,
        alpha: 0,
        duration: 0.45,
        ease: "power2.in",
        onComplete: () => {
          const index = borders.indexOf(border);
          if (index > -1) borders.splice(index, 1);
        }
      });
      ensureLoop();
    }
    delete el.dataset.starBuilt;
  };

  gsap.utils.toArray(SCROLL_STAR_SELECTOR).forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      toggleActions: "play none none reverse", invalidateOnRefresh: true,
      onEnter: () => play(el),
      onLeaveBack: () => reset(el)
    });
  });

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(rafId);
    canvas.remove();
  }, { once: true });
}

// ==================== main.js ====================

function bootstrap() {
  void initPreloader();
  void initScrollStarAssembly();
  initTheme();
  initBrandLogos();
  initI18n();
  initAccessibility();
  initNavigation();
  initHero();
  initHud();
  initProjects();
  initContact();
  initTelemetry();
  void initScene3D();
  void initMotion();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}

// ScrollTrigger positions were measured before web fonts/images settled —
// refresh once the load event AND font loading both complete so pinned
// sections and reveal start/end points are recalculated correctly.
const refreshScrollTriggers = () => {
  window.ScrollTrigger?.refresh();
};
window.addEventListener("load", refreshScrollTriggers);
if (document.fonts?.ready) {
  document.fonts.ready.then(refreshScrollTriggers).catch(() => {});
}
