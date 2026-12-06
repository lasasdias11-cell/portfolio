const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const COLORS = {
  dark: { wire: 0xe6192e, points: 0xff2a3c, particle: 0x8a8a93 },
  light: { wire: 0x7c6cf0, points: 0xa78bfa, particle: 0xb9b3c7 }
};

function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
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

export async function initScene3D() {
  if (reducedMotion() || !desktopPointer() || document.documentElement.classList.contains("low-perf")) return;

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
    if (!visible || document.hidden || document.documentElement.classList.contains("low-perf")) {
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

  document.addEventListener("site:lowperfchange", (event) => {
    if (event.detail?.enabled || !visible || document.hidden || rafId) return;
    rafId = requestAnimationFrame(tick);
  });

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
