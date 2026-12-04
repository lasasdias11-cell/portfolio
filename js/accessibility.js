export function initAccessibility() {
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
