export function initNavigation() {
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
