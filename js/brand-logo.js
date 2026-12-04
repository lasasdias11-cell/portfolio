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

export function initBrandLogos() {
  slots = [...document.querySelectorAll("[data-brand-logo]")];
  if (!slots.length) return;

  void updateLogos();
  document.addEventListener("site:themechange", () => void updateLogos());
}
