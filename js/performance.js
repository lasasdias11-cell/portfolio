// Manual low-performance mode toggle.
// Adds/removes `.low-perf` on <html>; persists choice in localStorage and
// broadcasts `site:lowperfchange` so heavy modules (WebGL, ScrollTrigger,
// cursor, preloader) can power down live.

// v2 key: ignores "true" flags the old auto-detector may have saved, so
// existing visitors get the full experience again until they opt out manually.
const LOW_PERF_KEY = "low-perf-mode-v2";

export function isLowPerf() {
  return document.documentElement.classList.contains("low-perf");
}

export function setLowPerf(enabled, { persist = true } = {}) {
  const root = document.documentElement;
  const was = root.classList.contains("low-perf");
  if (was === enabled) return enabled;
  root.classList.toggle("low-perf", enabled);
  if (persist) {
    try {
      window.localStorage.setItem(LOW_PERF_KEY, enabled ? "true" : "false");
    } catch {
      // Storage unavailable — mode still applies for this visit.
    }
  }
  document.dispatchEvent(
    new CustomEvent("site:lowperfchange", { detail: { enabled } })
  );
  return enabled;
}

function bindToggle() {
  const toggle = document.querySelector("[data-perf-toggle]");
  if (!toggle) return;
  toggle.checked = isLowPerf();
  toggle.addEventListener("change", () => setLowPerf(toggle.checked));
}

export function initPerformance() {
  // Manual-only low-performance mode: restore a saved preference, otherwise
  // default to the full experience. No auto-detection — desktops always get
  // the rich version unless the user opts out via the footer toggle.
  let stored = null;
  try {
    stored = window.localStorage.getItem(LOW_PERF_KEY);
  } catch {
    stored = null;
  }
  if (stored === "true") setLowPerf(true);

  bindToggle();

  // Toggling low-perf off gives the WebGL scene a chance to boot late
  // (it early-returned during bootstrap). initScene3D self-guards.
  document.addEventListener("site:lowperfchange", (event) => {
    if (event.detail?.enabled) return;
    import("./scene3d.js?v=2")
      .then((mod) => mod.initScene3D())
      .catch(() => {});
  });
}
