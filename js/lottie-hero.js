const LOTTIE_CDN = "https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js";

// Minimal valid Lottie: a rounded-rect "radar sweep" rotating inside a ring.
const SWEEP_DATA = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 180,
  w: 120,
  h: 120,
  nm: "hero-sweep",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "sweep",
      sr: 1,
      ks: {
        o: { a: 0, k: 90 },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 180, s: [360] }] },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          it: [
            { ty: "rc", d: 1, s: { a: 0, k: [96, 7] }, p: { a: 0, k: [0, -27] }, r: { a: 0, k: 3.5 } },
            {
              ty: "st",
              c: { a: 0, k: [0.902, 0.098, 0.18, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 4 },
              lc: 2,
              lj: 2
            },
            { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }
          ]
        },
        {
          ty: "gr",
          it: [
            { ty: "el", d: 1, s: { a: 0, k: [104, 104] }, p: { a: 0, k: [0, 0] } },
            {
              ty: "st",
              c: { a: 0, k: [0.902, 0.098, 0.18, 0.35] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 1.5 },
              lc: 2,
              lj: 2
            },
            { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }
          ]
        }
      ],
      ip: 0,
      op: 180,
      st: 0,
      bm: 0
    }
  ]
};

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = resolve;
    el.onerror = reject;
    document.head.append(el);
  });
}

export async function initLottieHero() {
  const mount = document.querySelector("[data-lottie-hero]");
  if (!mount || window.lottie) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia?.("(min-width: 768px)").matches) return;

  try {
    await loadScript(LOTTIE_CDN);
  } catch {
    return;
  }
  if (!window.lottie?.loadAnimation) return;

  const anim = window.lottie.loadAnimation({
    container: mount,
    renderer: "svg",
    loop: true,
    autoplay: true,
    animationData: SWEEP_DATA
  });

  const applyTheme = () => {
    const light = document.documentElement.dataset.theme === "light";
    anim.setColorFilter?.(light ? "#6D5BD0" : "#E6192E");
  };
  applyTheme();
  document.addEventListener("site:themechange", applyTheme);
  mount.dataset.lottieReady = "true";
}
