import { initContact } from "./contact.js";
import { initHero } from "./hero.js";
import { initHud } from "./hud.js";
import { initI18n } from "./i18n.js";
import { initNavigation } from "./navigation.js";
import { initProjects } from "./projects.js";
import { initTheme } from "./theme.js";
import { initMotion } from "./motion.js";
import { initTelemetry } from "./telemetry.js";
import { initAccessibility } from "./accessibility.js";
import { initBrandLogos } from "./brand-logo.js";

function bootstrap() {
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
  void initMotion();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
