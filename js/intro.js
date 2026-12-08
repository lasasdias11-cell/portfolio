// Cinematic Intro: Terminal recon → Binary world map → morph into the site.
// Stage 3 waits for GSAP (loaded async by the motion module) with a CSS
// fallback so the intro can never trap the user on the overlay.

const INTRO_ENABLED = true;
const MAP_DURATION_MS = 2600;
const CLIMAX_TEXT = "ACCESS GRANTED // hacking successful_";

const TERMINAL_SCRIPT = [
  {
    cmd: "whois lasasdias11-cell.github.io",
    out: [
      "Domain Name: lasasdias11-cell.github.io",
      "Registrar: GitHub Pages",
      "Status: clientDeleteProhibited",
      "Name Server: ns1.github.com"
    ]
  },
  {
    cmd: "dig +short lasasdias11-cell.github.io A",
    out: ["185.199.108.153", "185.199.109.153", "185.199.110.153", "185.199.111.153"]
  },
  {
    cmd: "nmap -Pn -sV -T4 target.local",
    out: [
      "PORT     STATE  SERVICE     VERSION",
      "22/tcp   open   ssh         OpenSSH 9.6",
      "80/tcp   open   http        GitHub Pages",
      "443/tcp  open   https       GitHub Pages",
      "8080/tcp open   http-proxy  portfolio dev server"
    ]
  },
  {
    cmd: "curl -I https://lasasdias11-cell.github.io/portfolio/",
    out: [
      "HTTP/2 200",
      "content-type: text/html; charset=utf-8",
      "cache-control: max-age=600",
      "x-github-request-id: 8F2A:1C4D"
    ]
  },
  {
    cmd: "openssl s_client -connect lasasdias11-cell.github.io:443 -brief",
    out: ["CONNECTION ESTABLISHED", "Protocol version: TLSv1.3", "Cipher: TLS_AES_128_GCM_SHA256", "Verify return code: 0 (ok)"]
  },
  {
    cmd: "sha256sum manifest.webmanifest",
    out: ["9f2c4a1b7e03d8c5f6a91b2e4d7c8a0f1b3e5d7c9a2f4b6e8d0c1a3f5b7e9d2c  manifest.webmanifest", "[OK] checksum verified"]
  }
];

// Low-res equirectangular world map — 1 = land, 0 = ocean.
const MAP_ROWS = [
  "                                                                        ",
  "      1111111                                     11111111              ",
  "    1111111111111            11        111    1111111111111111          ",
  "   1111111111111111         111111  1111111111111111111111111111        ",
  "  111111111111  11111      111111111111111111111111111111111  11111111  ",
  " 1111111111      11111    11111111111111111111111111111111      1111111 ",
  "111111111         1111   111111111111111111111111111111111       111111 ",
  "11111111           111  1111111111111111111111111111111111        11111 ",
  "1111111                    1111111111111111111111111111111                  ",
  "111111                      111111111111111111111111111111                   ",
  " 1111                        1111111111111111111111111111                    ",
  "  11                          1111111111111111111111111                      ",
  "   1                            11111111111111111111                         ",
  "                                 111111111111111                             ",
  "                                   111111111                               ",
  "                                     1111                                  ",
  "                                                                          ",
  "                                                                          ",
  "                                111111                                    ",
  "                              1111111111                                  ",
  "                             111111111111                                 ",
  "                            11111111111111                                ",
  "                           1111111111111111                               "
];

const HERO_TARGETS = [
  ".hero h1",
  ".hero__description",
  ".hero__actions",
  ".hero__portrait-wrap",
  ".hero__hud--left",
  ".hero__hud--right",
  ".hero__topline",
  ".interface-telemetry"
];

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const reducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

function waitForGsap(timeoutMs = 4000) {
  return new Promise((resolve) => {
    if (window.gsap) return resolve(window.gsap);
    const started = Date.now();
    const tick = () => {
      if (window.gsap) return resolve(window.gsap);
      if (Date.now() - started > timeoutMs) return resolve(null);
      window.setTimeout(tick, 80);
    };
    tick();
  });
}

/* ------------------------------------------------------------------ */
/* Ambient effects — drifting orb + falling word streams               */
/* ------------------------------------------------------------------ */
let ambientStarted = false;

function initAmbient() {
  if (ambientStarted || reducedMotion()) return;
  ambientStarted = true;

  const orb = document.createElement("div");
  orb.className = "ambient-orb";
  orb.setAttribute("aria-hidden", "true");
  document.body.append(orb);

  const WORDS = ["PYTHON", "NMAP", "UI/UX", "REACT", "SECURITY", "LINUX", "TYPESCRIPT", "ETHICAL HACKING", "THREE.JS", "CSS", "API", "DATABASE"];
  const sections = ["#arsenal", "#missions"];
  sections.forEach((sel) => {
    const section = document.querySelector(sel);
    if (!section) return;
    const stream = document.createElement("div");
    stream.className = "word-stream";
    stream.setAttribute("aria-hidden", "true");
    for (let c = 0; c < 4; c += 1) {
      const col = document.createElement("div");
      col.className = "word-stream__col";
      const bag = [...WORDS].sort(() => Math.random() - 0.5).slice(0, 7);
      bag.forEach((w) => {
        const span = document.createElement("span");
        span.textContent = w;
        col.append(span);
      });
      stream.append(col);
    }
    section.append(stream);
  });

  const gsap = window.gsap;
  if (gsap) {
    gsap.to(orb, { x: -120, y: -80, duration: 22, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(orb, { x: 140, y: 60, duration: 17, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 3 });
  }
}

/* ------------------------------------------------------------------ */
/* Stage 1 — terminal typing                                           */
/* ------------------------------------------------------------------ */
function typeInto(term, text, cps = 45) {
  return new Promise((resolve) => {
    let i = 0;
    const step = () => {
      i += 1;
      term.textContent = text.slice(0, i);
      if (i < text.length) window.setTimeout(step, 1000 / cps);
      else resolve();
    };
    step();
  });
}

function addLine(term, cls, text) {
  const div = document.createElement("div");
  div.className = `intro-line intro-line--${cls}`;
  div.textContent = text;
  term.append(div);
}

async function runTerminal(term, skipRef) {
  const cursor = document.createElement("span");
  cursor.className = "intro-cursor";

  for (const { cmd, out } of TERMINAL_SCRIPT) {
    if (skipRef.done) return;
    const line = document.createElement("div");
    line.className = "intro-line intro-line--cmd";
    line.append("guest@portfolio:~$ ");
    const typed = document.createElement("span");
    line.append(typed, cursor);
    term.append(line);

    for (let i = 0; i < cmd.length; i += 1) {
      if (skipRef.done) return;
      typed.textContent = cmd.slice(0, i + 1);
      await wait(1000 / 55 + Math.random() * 24);
    }
    cursor.remove();
    await wait(160);

    for (const o of out) {
      if (skipRef.done) return;
      addLine(term, "out", o);
      await wait(90);
    }
    addLine(term, "ok", "[OK]");
    await wait(220);
    // auto-scroll terminal content
    term.scrollTop = term.scrollHeight;
  }

  if (skipRef.done) return;
  const climax = document.createElement("div");
  climax.className = "intro-line intro-line--climax";
  climax.append(CLMAX_TEXT);
  const cur = document.createElement("span");
  cur.className = "intro-cursor";
  cur.style.background = "#e6192e";
  climax.append(cur);
  term.append(climax);
  await wait(1400);
}

/* ------------------------------------------------------------------ */
/* Stage 2 — binary world map                                          */
/* ------------------------------------------------------------------ */
function runBinaryMap(canvas, skipRef) {
  return new Promise((resolve) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return resolve();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Uniform grid: pad ragged rows, then FIT the whole map inside the
    // viewport (min ratio) so no continent is ever cropped off-screen.
    const COLS = Math.max(...MAP_ROWS.map((r) => r.length));
    const ROWS = MAP_ROWS.length;
    const cell = Math.max(
      10,
      Math.floor(Math.min((vw - 24) / COLS, (vh - 24) / ROWS))
    );
    const gridW = COLS * cell;
    const gridH = ROWS * cell;
    const ox = (vw - gridW) / 2;
    const oy = (vh - gridH) / 2;

    // land cells list + state
    const cells = [];
    MAP_ROWS.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === "1") cells.push({ x, y, bit: Math.random() > 0.5 ? "1" : "0" });
      });
    });
    const pulses = [];
    const mono = '"JetBrains Mono", ui-monospace, monospace';

    const start = performance.now();
    let frame = 0;
    const draw = () => {
      if (skipRef.done || performance.now() - start > MAP_DURATION_MS) {
        return resolve();
      }
      frame += 1;
      ctx.clearRect(0, 0, vw, vh);
      ctx.font = `${Math.round(cell * 0.62)}px ${mono}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const isLight = document.documentElement.dataset.theme === "light";
      const base = isLight ? "rgba(60,50,90,0.75)" : "rgba(150,160,185,0.6)";
      const one = isLight ? "rgba(20,16,40,0.95)" : "rgba(235,242,255,1)";

      for (const c of cells) {
        const px = ox + c.x * cell + cell / 2;
        const py = oy + c.y * cell + cell / 2;
        ctx.fillStyle = c.bit === "1" ? one : base;
        ctx.fillText(c.bit, px, py);
      }

      // occasional flips + network pulses
      if (frame % 3 === 0) {
        for (let i = 0; i < 3; i += 1) {
          const c = cells[(Math.random() * cells.length) | 0];
          c.bit = c.bit === "1" ? "0" : "1";
        }
      }
      if (frame % 45 === 0 && pulses.length < 6) {
        const c = cells[(Math.random() * cells.length) | 0];
        pulses.push({ x: ox + c.x * cell + cell / 2, y: oy + c.y * cell + cell / 2, ttl: 26 });
      }
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.ttl -= 1;
        if (p.ttl <= 0) { pulses.splice(i, 1); continue; }
        const a = p.ttl / 26;
        ctx.fillStyle = i % 2 ? `rgba(0,229,255,${a * 0.9})` : `rgba(230,25,46,${a * 0.9})`;
        ctx.font = `${Math.round(cell * 0.8)}px ${mono}`;
        ctx.fillText("1", p.x, p.y);
      }

      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });
}

/* ------------------------------------------------------------------ */
/* Stage 3 — morph into the site                                       */
/* ------------------------------------------------------------------ */
function hideHeroInstant() {
  HERO_TARGETS.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "scale(0.96)";
    });
  });
}

function revealHero(overlay) {
  const heroEls = HERO_TARGETS.flatMap((sel) => [...document.querySelectorAll(sel)]);
  const finish = () => {
    heroEls.forEach((el) => {
      el.style.removeProperty("opacity");
      el.style.removeProperty("transform");
    });
    overlay.remove();
    window.__warpFadeStarted = true;
    document.dispatchEvent(new CustomEvent("site:warpcomplete"));
  };

  const gsap = window.gsap;
  if (!gsap) {
    // No GSAP (CDN blocked) — plain fade fallback, never trap the user.
    overlay.style.transition = "opacity 500ms ease";
    overlay.style.opacity = "0";
    window.setTimeout(finish, 520);
    return;
  }

  gsap.to(overlay, { scale: 0.55, opacity: 0, duration: 0.9, ease: "power2.in" });
  gsap.fromTo(heroEls,
    { opacity: 0, scale: 0.96 },
    {
      opacity: 1,
      scale: 1,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.06,
      onComplete: finish
    }
  );
}

/* ------------------------------------------------------------------ */
export async function initIntro() {
  if (!INTRO_ENABLED || reducedMotion()) {
    document.dispatchEvent(new CustomEvent("site:warpcomplete"));
    return;
  }

  initAmbient();
  hideHeroInstant();

  const overlay = document.createElement("div");
  overlay.id = "intro-overlay";
  overlay.setAttribute("aria-hidden", "true");

  const term = document.createElement("div");
  term.id = "intro-terminal";

  const mapCanvas = document.createElement("canvas");
  mapCanvas.id = "intro-map";

  const skip = document.createElement("button");
  skip.id = "intro-skip";
  skip.type = "button";
  skip.textContent = "SKIP INTRO [ESC]";

  overlay.append(term, mapCanvas, skip);
  document.body.append(overlay);

  const skipRef = { done: false };
  const skipAll = () => {
    if (skipRef.done) return;
    skipRef.done = true;
    term.style.display = "none";
    mapCanvas.style.display = "none";
    skip.style.display = "none";
    revealHero(overlay);
  };
  skip.addEventListener("click", skipAll);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") skipAll();
  }, { once: true });

  // Failsafe: never leave the user stuck on the intro.
  const failsafe = window.setTimeout(skipAll, 30000);

  try {
    await runTerminal(term, skipRef);
    if (skipRef.done) return;

    // Stage 2: binary map — hard-hide the terminal, canvas is on top.
    term.style.display = "none";
    mapCanvas.style.display = "block";
    mapCanvas.style.zIndex = "10";
    await runBinaryMap(mapCanvas, skipRef);
    if (skipRef.done) return;

    // Brief beat, then morph
    await wait(250);
    window.clearTimeout(failsafe);
    skipAll();
  } catch {
    window.clearTimeout(failsafe);
    skipAll();
  }
}
