import { initContact } from "./contact.js";
import { initHero } from "./hero.js";
import { initHud } from "./hud.js";
import { initI18n } from "./i18n.js";
import { initNavigation } from "./navigation.js";
import { initProjects } from "./projects.js?v=1";
import { initTheme } from "./theme.js";
import { initMotion } from "./motion.js?v=10";
import { initTelemetry } from "./telemetry.js";
import { initAccessibility } from "./accessibility.js";
import { initBrandLogos } from "./brand-logo.js";
import { initScene3D } from "./scene3d.js?v=2";
import { initPreloader } from "./preloader.js?v=7";
import { initPerformance } from "./performance.js?v=2";

function bootstrap() {
  initPerformance();
  void initPreloader();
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
