// Automatic FPS detector + manual low-performance mode.
// Adds/removes `.low-perf` on <html>; persists choice in localStorage and
// broadcasts `site:lowperfchange` so heavy modules (WebGL, ScrollTrigger,
// cursor, preloader) can power down live.

const LOW_PERF_KEY = "low-perf-mode";
const FPS_THRESHOLD = 40;
const LOW_FPS_SECONDS = 3;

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

function startWatchdog() {
  let frames = 0;
  let windowStart = 0;
  let lowSeconds = 0;

  const sample = (now) => {
    if (!windowStart) windowStart = now;
    frames += 1;
    const elapsed = now - windowStart;
    if (elapsed >= 1000) {
      const fps = (frames * 1000) / elapsed;
      frames = 0;
      windowStart = now;
      lowSeconds = fps < FPS_THRESHOLD ? lowSeconds + 1 : 0;
      if (lowSeconds >= LOW_FPS_SECONDS) setLowPerf(true);
    }
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
}

export function initPerformance() {
  // 1. Restore persisted choice / hardware heuristic before heavy modules init.
  let stored = null;
  try {
    stored = window.localStorage.getItem(LOW_PERF_KEY);
  } catch {
    stored = null;
  }
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = navigator.deviceMemory ?? 8;
  if (stored === "true" || (stored !== "false" && (cores <= 4 || memory <= 4))) {
    setLowPerf(true);
  }

  bindToggle();

  // 2. FPS watchdog — starts only after the preloader finishes so the star
  //    assembly doesn't count against the average. Never auto-disables;
  //    only the manual toggle (or clearing storage) restores full mode.
  let watchdogStarted = false;
  const launch = () => {
    if (watchdogStarted) return;
    watchdogStarted = true;
    startWatchdog();
  };
  document.addEventListener("site:warpcomplete", launch, { once: true });
  window.setTimeout(launch, 9000);

  // Toggling low-perf off gives the WebGL scene a chance to boot late
  // (it early-returned during bootstrap). initScene3D self-guards.
  document.addEventListener("site:lowperfchange", (event) => {
    if (event.detail?.enabled) return;
    import("./scene3d.js?v=2")
      .then((mod) => mod.initScene3D())
      .catch(() => {});
  });
}
