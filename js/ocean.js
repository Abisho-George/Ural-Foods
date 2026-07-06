/* ============================================================
   URAL FOODS — Living Ocean Background
   A full deep-sea world rendered on canvas behind the page.
   Scrolling the page = descending toward the sea floor.
   - Surface: god rays, caustic light, bright water
   - Mid: fish of many species, schools, jellyfish, a whale
   - Bottom: sand dunes, rocks, corals, kelp, starfish,
     glowing plankton and an anglerfish
   ============================================================ */
(() => {
  'use strict';

  const canvas = document.getElementById('ocean');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, DPR = 1;
  let docH = 0, maxScroll = 1;
  let targetScroll = 0, scroll = 0;
  let t = 0;
  let lastTime = performance.now();

  /* ---------- utilities ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerpC = (c1, c2, k) => [
    Math.round(lerp(c1[0], c2[0], k)),
    Math.round(lerp(c1[1], c2[1], k)),
    Math.round(lerp(c1[2], c2[2], k)),
  ];
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  /* ---------- depth palette ---------- */
  const SURFACE_TOP = [18, 110, 160];
  const SURFACE_BOT = [8, 66, 104];
  const ABYSS_TOP = [3, 18, 34];
  const ABYSS_BOT = [1, 7, 15];

  /* ---------- world population ---------- */
  const fishes = [];
  const jellies = [];
  const bubbles = [];
  const snow = [];
  const schools = [];
  const kelp = [];
  const corals = [];
  const rocks = [];
  const stars = [];
  const plankton = [];
  let whale, angler, crab;

  const FISH_PALETTES = [
    { body: [255, 158, 68], belly: [255, 220, 170], fin: [230, 100, 40] },   // clown-orange
    { body: [90, 190, 235], belly: [200, 240, 255], fin: [50, 130, 190] },   // blue tang
    { body: [255, 210, 90], belly: [255, 245, 200], fin: [220, 150, 40] },   // golden
    { body: [225, 120, 150], belly: [255, 210, 225], fin: [180, 70, 110] },  // rosy
    { body: [140, 220, 170], belly: [220, 255, 235], fin: [80, 170, 120] },  // sea green
    { body: [190, 160, 240], belly: [235, 225, 255], fin: [140, 100, 210] }, // violet
  ];

  const BED_H = 300; // seabed height in px

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    docH = Math.max(document.documentElement.scrollHeight, H + 1);
    maxScroll = Math.max(docH - H, 1);
    populate();
  }

  function populate() {
    fishes.length = jellies.length = bubbles.length = snow.length = 0;
    schools.length = kelp.length = corals.length = rocks.length = 0;
    stars.length = plankton.length = 0;

    const screens = Math.max(2, docH / H);

    // --- fish (parallax layers) ---
    const nFish = Math.min(30, Math.round(screens * 5));
    for (let i = 0; i < nFish; i++) {
      const layer = rand(0.35, 1);
      fishes.push({
        x: rand(-100, W + 100),
        wy: rand(0, maxScroll * layer + H),
        dir: Math.random() < 0.5 ? -1 : 1,
        speed: rand(18, 46),
        size: rand(0.5, 1.25),
        layer,
        pal: FISH_PALETTES[(Math.random() * FISH_PALETTES.length) | 0],
        phase: rand(0, Math.PI * 2),
        tail: rand(5, 8),
        bob: rand(0.4, 1),
        tall: Math.random() < 0.3, // angelfish-ish body
      });
    }

    // --- schools of tiny fish ---
    const nSchools = Math.max(2, Math.round(screens * 0.8));
    for (let s = 0; s < nSchools; s++) {
      const layer = rand(0.45, 0.9);
      const members = [];
      const count = (rand(9, 16)) | 0;
      for (let i = 0; i < count; i++) {
        members.push({ ox: rand(-70, 70), oy: rand(-40, 40), ph: rand(0, Math.PI * 2) });
      }
      schools.push({
        x: rand(0, W),
        wy: rand(H * 0.5, maxScroll * layer + H * 0.6),
        dir: Math.random() < 0.5 ? -1 : 1,
        speed: rand(28, 44),
        layer,
        members,
        hue: Math.random() < 0.5 ? [160, 215, 245] : [245, 205, 130],
        phase: rand(0, Math.PI * 2),
      });
    }

    // --- jellyfish (mid depths) ---
    const nJelly = Math.max(2, Math.round(screens * 0.9));
    for (let i = 0; i < nJelly; i++) {
      const layer = rand(0.6, 0.95);
      jellies.push({
        x: rand(40, W - 40),
        wy: rand(maxScroll * layer * 0.35, maxScroll * layer + H * 0.8),
        layer,
        size: rand(18, 42),
        phase: rand(0, Math.PI * 2),
        drift: rand(6, 14),
        hue: Math.random() < 0.5 ? [150, 200, 255] : [230, 170, 255],
      });
    }

    // --- whale (far background, mid depth) ---
    whale = {
      x: rand(0, W),
      wy: maxScroll * 0.3 * 0.45 + H * rand(0.5, 0.8),
      dir: Math.random() < 0.5 ? -1 : 1,
      speed: 9,
      layer: 0.3,
      size: Math.min(W * 0.35, 380),
    };

    // --- bubbles (screen space) ---
    for (let i = 0; i < 26; i++) {
      bubbles.push({
        x: rand(0, W), y: rand(0, H),
        r: rand(1.5, 5),
        v: rand(18, 48),
        wob: rand(0, Math.PI * 2),
      });
    }

    // --- marine snow (screen space, deep only) ---
    for (let i = 0; i < 60; i++) {
      snow.push({ x: rand(0, W), y: rand(0, H), r: rand(0.6, 1.8), v: rand(4, 12), ph: rand(0, Math.PI * 2) });
    }

    // --- seabed flora / decor (world space, parallax 1) ---
    const bedTop = docH - BED_H;
    const nKelp = Math.max(8, Math.round(W / 90));
    for (let i = 0; i < nKelp; i++) {
      const x = rand(0, W);
      kelp.push({
        x,
        base: bedTop + BED_H - rand(30, 90) - bedProfile(x),
        h: rand(90, 210),
        segs: 6,
        sway: rand(0.5, 1.1),
        phase: rand(0, Math.PI * 2),
        width: rand(4, 9),
        green: [rand(30, 60), rand(110, 160), rand(70, 100)],
      });
    }
    const nCoral = Math.max(5, Math.round(W / 180));
    for (let i = 0; i < nCoral; i++) {
      const x = rand(20, W - 20);
      corals.push({
        x,
        y: bedTop + BED_H - rand(40, 80) - bedProfile(x),
        size: rand(26, 60),
        kind: (Math.random() * 3) | 0, // 0 fan, 1 brain, 2 tube
        hue: [[255, 110, 130], [255, 160, 80], [200, 120, 255], [90, 220, 200]][(Math.random() * 4) | 0],
        phase: rand(0, Math.PI * 2),
      });
    }
    const nRock = Math.max(4, Math.round(W / 240));
    for (let i = 0; i < nRock; i++) {
      const x = rand(0, W);
      rocks.push({ x, y: bedTop + BED_H - rand(28, 55) - bedProfile(x), rx: rand(30, 80), ry: rand(16, 34) });
    }
    for (let i = 0; i < 4; i++) {
      const x = rand(40, W - 40);
      stars.push({ x, y: bedTop + BED_H - rand(18, 34) - bedProfile(x), size: rand(9, 15), rot: rand(0, Math.PI), hue: [255, rand(120, 170) | 0, 90] });
    }
    for (let i = 0; i < 40; i++) {
      plankton.push({ x: rand(0, W), y: bedTop + rand(0, BED_H), r: rand(0.8, 2), ph: rand(0, Math.PI * 2) });
    }

    angler = { x: W * rand(0.2, 0.8), y: bedTop + rand(60, 110), dir: 1, phase: rand(0, Math.PI * 2) };
    crab = { x: rand(W * 0.2, W * 0.8), y: bedTop + BED_H - 26, dir: 1, phase: 0 };
  }

  // gentle dune profile for placing things on sand
  function bedProfile(x) {
    return Math.sin(x * 0.008) * 14 + Math.sin(x * 0.021 + 2) * 8;
  }

  /* ============================================================
     DRAWING
     ============================================================ */

  function drawBackground(p) {
    const top = lerpC(SURFACE_TOP, ABYSS_TOP, p);
    const bot = lerpC(SURFACE_BOT, ABYSS_BOT, p);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgb(top));
    g.addColorStop(1, rgb(bot));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawGodRays(p) {
    const strength = clamp(1 - p / 0.38, 0, 1);
    if (strength <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const cx = W * (0.12 + i * 0.16) + Math.sin(t * 0.12 + i * 1.7) * 60;
      const sway = Math.sin(t * 0.2 + i) * 0.06;
      const wTop = 26 + i * 8;
      const wBot = wTop * 5;
      const grad = ctx.createLinearGradient(0, -80, 0, H * 0.95);
      grad.addColorStop(0, `rgba(200, 240, 255, ${0.16 * strength})`);
      grad.addColorStop(1, 'rgba(200, 240, 255, 0)');
      ctx.save();
      ctx.translate(cx, -60);
      ctx.rotate(0.22 + sway);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-wTop, 0);
      ctx.lineTo(wTop, 0);
      ctx.lineTo(wBot, H);
      ctx.lineTo(-wBot, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // caustic shimmer blobs near surface
    for (let i = 0; i < 5; i++) {
      const cx = (W * 0.2 * i + t * 14 + i * 137) % (W + 200) - 100;
      const cy = H * 0.12 + Math.sin(t * 0.5 + i * 2) * 30;
      const r = 90 + i * 24;
      const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      cg.addColorStop(0, `rgba(180, 235, 255, ${0.07 * strength})`);
      cg.addColorStop(1, 'rgba(180, 235, 255, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWhale(p) {
    const sy = whale.wy - scroll * whale.layer;
    if (sy < -300 || sy > H + 300) return;
    ctx.save();
    ctx.translate(whale.x, sy + Math.sin(t * 0.4) * 10);
    ctx.scale(whale.dir, 1);
    const s = whale.size / 100;
    ctx.scale(s, s);
    const a = clamp(0.16 + p * 0.1, 0.14, 0.3);
    ctx.fillStyle = `rgba(6, 26, 44, ${a + 0.25})`;
    // body
    ctx.beginPath();
    ctx.moveTo(-50, 0);
    ctx.bezierCurveTo(-42, -22, 10, -26, 34, -8);
    ctx.bezierCurveTo(44, -2, 46, 4, 34, 8);
    ctx.bezierCurveTo(8, 20, -40, 16, -50, 0);
    ctx.fill();
    // tail
    const flick = Math.sin(t * 1.2) * 6;
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.quadraticCurveTo(-66, -14 + flick, -74, -20 + flick);
    ctx.quadraticCurveTo(-62, -2, -74, 14 + flick);
    ctx.quadraticCurveTo(-60, 8, -48, 2);
    ctx.fill();
    // fin
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(-6, 22, -16, 24);
    ctx.quadraticCurveTo(-8, 12, -4, 6);
    ctx.fill();
    ctx.restore();
  }

  function drawFish(f, p) {
    const sy = f.wy - scroll * f.layer;
    if (sy < -80 || sy > H + 80) return;
    const bob = Math.sin(t * 0.9 + f.phase) * 6 * f.bob;
    const wob = Math.sin(t * f.tail + f.phase);
    const depthDim = clamp(1 - p * 0.45, 0.45, 1);
    const s = 16 * f.size * lerp(0.6, 1.15, f.layer);

    ctx.save();
    ctx.translate(f.x, sy + bob);
    ctx.scale(f.dir, 1);
    ctx.globalAlpha = lerp(0.55, 1, f.layer);

    const bodyH = f.tall ? s * 0.85 : s * 0.52;
    // tail
    ctx.fillStyle = rgb(f.pal.fin.map(c => c * depthDim | 0));
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, 0);
    ctx.lineTo(-s * 1.45, -bodyH * 0.7 + wob * 3);
    ctx.lineTo(-s * 1.45, bodyH * 0.7 + wob * 3);
    ctx.closePath();
    ctx.fill();
    // body
    const bg = ctx.createLinearGradient(0, -bodyH, 0, bodyH);
    bg.addColorStop(0, rgb(f.pal.body.map(c => c * depthDim | 0)));
    bg.addColorStop(1, rgb(f.pal.belly.map(c => c * depthDim | 0)));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(0, 0, s, bodyH, 0, 0, Math.PI * 2);
    ctx.fill();
    // dorsal fin
    ctx.fillStyle = rgb(f.pal.fin.map(c => c * depthDim | 0), 0.9);
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -bodyH * 0.85);
    ctx.quadraticCurveTo(0, -bodyH * 1.7, s * 0.35, -bodyH * 0.8);
    ctx.closePath();
    ctx.fill();
    // side fin (flapping)
    ctx.save();
    ctx.translate(s * 0.05, bodyH * 0.25);
    ctx.rotate(wob * 0.4 + 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.3, bodyH * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // eye
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(s * 0.55, -bodyH * 0.18, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#08222f';
    ctx.beginPath();
    ctx.arc(s * 0.58, -bodyH * 0.18, s * 0.065, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSchool(sc) {
    const sy = sc.wy - scroll * sc.layer;
    if (sy < -140 || sy > H + 140) return;
    const swirl = Math.sin(t * 0.7 + sc.phase) * 24;
    ctx.save();
    ctx.globalAlpha = lerp(0.5, 0.85, sc.layer);
    for (const m of sc.members) {
      const mx = sc.x + m.ox + Math.sin(t * 2 + m.ph) * 6;
      const my = sy + m.oy + swirl * 0.4 + Math.cos(t * 1.6 + m.ph) * 5;
      const sz = 5.5 * lerp(0.7, 1.1, sc.layer);
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(sc.dir, 1);
      ctx.fillStyle = rgb(sc.hue, 0.9);
      ctx.beginPath();
      ctx.ellipse(0, 0, sz, sz * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      const wob = Math.sin(t * 8 + m.ph) * 2;
      ctx.moveTo(-sz * 0.8, 0);
      ctx.lineTo(-sz * 1.5, -sz * 0.4 + wob);
      ctx.lineTo(-sz * 1.5, sz * 0.4 + wob);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawJelly(j, p) {
    const sy = j.wy - scroll * j.layer + Math.sin(t * 0.5 + j.phase) * 20;
    if (sy < -120 || sy > H + 160) return;
    const pulse = 1 + Math.sin(t * 1.6 + j.phase) * 0.12;
    const x = j.x + Math.sin(t * 0.3 + j.phase) * j.drift;
    const r = j.size * pulse;
    const glow = clamp(p * 1.4, 0.25, 1); // glows more in the deep
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // bell
    const g = ctx.createRadialGradient(x, sy, 0, x, sy, r * 1.4);
    g.addColorStop(0, rgb(j.hue, 0.34 * glow));
    g.addColorStop(0.6, rgb(j.hue, 0.14 * glow));
    g.addColorStop(1, rgb(j.hue, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, sy, r * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgb(j.hue, 0.35 * glow);
    ctx.beginPath();
    ctx.arc(x, sy, r, Math.PI, 0);
    ctx.quadraticCurveTo(x + r * 0.6, sy + r * 0.4, x, sy + r * 0.32);
    ctx.quadraticCurveTo(x - r * 0.6, sy + r * 0.4, x - r, sy);
    ctx.fill();
    // tentacles
    ctx.strokeStyle = rgb(j.hue, 0.3 * glow);
    ctx.lineWidth = 1.4;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * r * 0.28, sy + r * 0.3);
      const len = r * rand ? r * 1.9 : r * 1.9; // constant, keep deterministic look via i
      const sway = Math.sin(t * 1.3 + j.phase + i) * r * 0.35;
      ctx.quadraticCurveTo(x + i * r * 0.3 + sway, sy + r * 1.2, x + i * r * 0.22 + sway * 1.4, sy + r * 0.3 + r * 1.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBubbles() {
    ctx.save();
    for (const b of bubbles) {
      ctx.strokeStyle = 'rgba(210, 240, 255, 0.35)';
      ctx.fillStyle = 'rgba(210, 240, 255, 0.08)';
      ctx.lineWidth = 1;
      const bx = b.x + Math.sin(t * 1.4 + b.wob) * 8;
      ctx.beginPath();
      ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(bx - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSnow(p) {
    const a = clamp((p - 0.3) / 0.4, 0, 1) * 0.5;
    if (a <= 0) return;
    ctx.save();
    ctx.fillStyle = `rgba(200, 225, 240, ${a})`;
    for (const s of snow) {
      const sx = s.x + Math.sin(t * 0.4 + s.ph) * 12;
      ctx.beginPath();
      ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- seabed ---------- */
  function drawSeabed() {
    const bedTopScreen = (docH - BED_H) - scroll;
    if (bedTopScreen > H + 60) return; // not visible yet
    const y0 = bedTopScreen;

    // ambient bio-glow above the bed
    const glow = ctx.createLinearGradient(0, y0 - 160, 0, y0 + BED_H);
    glow.addColorStop(0, 'rgba(30, 120, 130, 0)');
    glow.addColorStop(0.6, 'rgba(30, 120, 130, 0.08)');
    glow.addColorStop(1, 'rgba(40, 140, 150, 0.14)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, y0 - 160, W, BED_H + 160);

    // plankton sparkles
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const pl of plankton) {
      const a = 0.25 + Math.sin(t * 1.8 + pl.ph) * 0.22;
      ctx.fillStyle = `rgba(120, 250, 220, ${Math.max(0, a)})`;
      ctx.beginPath();
      ctx.arc(pl.x, pl.y - scroll + 0, pl.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // kelp (behind dunes' crests, drawn first)
    for (const k of kelp) drawKelp(k);

    // rocks
    for (const r of rocks) {
      const ry = r.y - scroll;
      const rg = ctx.createLinearGradient(r.x, ry - r.ry, r.x, ry + r.ry);
      rg.addColorStop(0, 'rgba(52, 66, 84, 1)');
      rg.addColorStop(1, 'rgba(24, 32, 44, 1)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(r.x, ry, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(140, 220, 200, 0.08)';
      ctx.beginPath();
      ctx.ellipse(r.x - r.rx * 0.25, ry - r.ry * 0.35, r.rx * 0.4, r.ry * 0.3, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // corals
    for (const c of corals) drawCoral(c);

    // anglerfish with glowing lure
    drawAngler();

    // sand dunes (two layers)
    drawDunes(y0);

    // starfish on top of sand
    for (const s of stars) drawStarfish(s);

    // little crab scuttling
    drawCrab();
  }

  function drawDunes(y0) {
    // back dune
    ctx.fillStyle = 'rgba(58, 52, 40, 1)';
    ctx.beginPath();
    ctx.moveTo(0, y0 + BED_H);
    for (let x = 0; x <= W; x += 24) {
      ctx.lineTo(x, y0 + BED_H - 70 - bedProfile(x) * 1.4);
    }
    ctx.lineTo(W, y0 + BED_H + 200);
    ctx.lineTo(0, y0 + BED_H + 200);
    ctx.closePath();
    ctx.fill();
    // front dune with warm sandy gradient
    const sg = ctx.createLinearGradient(0, y0 + BED_H - 90, 0, y0 + BED_H);
    sg.addColorStop(0, 'rgba(96, 84, 58, 1)');
    sg.addColorStop(1, 'rgba(64, 55, 38, 1)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(0, y0 + BED_H);
    for (let x = 0; x <= W; x += 20) {
      ctx.lineTo(x, y0 + BED_H - 34 - bedProfile(x + 400));
    }
    ctx.lineTo(W, y0 + BED_H + 200);
    ctx.lineTo(0, y0 + BED_H + 200);
    ctx.closePath();
    ctx.fill();
    // pebbles
    ctx.fillStyle = 'rgba(130, 116, 86, 0.5)';
    for (let i = 0; i < 22; i++) {
      const px = (i * 97.3) % W;
      const py = y0 + BED_H - 14 - bedProfile(px + 400) * 0.5 - (i % 3) * 5;
      ctx.beginPath();
      ctx.ellipse(px, py, 4 + (i % 4), 2.4 + (i % 3), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawKelp(k) {
    const baseY = k.base - scroll;
    if (baseY < -k.h - 40 || baseY > H + 40) {
      if (baseY - k.h > H + 40) return;
    }
    ctx.save();
    ctx.strokeStyle = rgb(k.green, 0.9);
    ctx.lineWidth = k.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    let px = k.x, py = baseY;
    ctx.moveTo(px, py);
    const segH = k.h / k.segs;
    for (let i = 1; i <= k.segs; i++) {
      const sway = Math.sin(t * k.sway + k.phase + i * 0.7) * (i * 4.5);
      const nx = k.x + sway;
      const ny = baseY - segH * i;
      const cx = (px + nx) / 2 + Math.sin(t * k.sway + i) * 4;
      ctx.quadraticCurveTo(cx, (py + ny) / 2, nx, ny);
      // leaf blades
      if (i > 1 && i % 2 === 0) {
        ctx.save();
        ctx.fillStyle = rgb(k.green, 0.75);
        ctx.beginPath();
        ctx.ellipse(nx + 10 * Math.sin(t + i), ny, 14, 4, Math.sin(t * 0.8 + i) * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      px = nx; py = ny;
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCoral(c) {
    const cy = c.y - scroll;
    if (cy < -120 || cy > H + 120) return;
    ctx.save();
    ctx.translate(c.x, cy);
    const glowA = 0.5 + Math.sin(t * 1.1 + c.phase) * 0.18;
    if (c.kind === 0) {
      // fan coral — branching strokes
      ctx.strokeStyle = rgb(c.hue, 0.85);
      ctx.lineCap = 'round';
      const branch = (x, y, ang, len, w, d) => {
        if (d === 0 || len < 4) return;
        const sway = Math.sin(t * 0.9 + c.phase + d) * 0.04;
        const nx = x + Math.cos(ang + sway) * len;
        const ny = y - Math.sin(ang + sway) * len;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        branch(nx, ny, ang + 0.5, len * 0.68, w * 0.7, d - 1);
        branch(nx, ny, ang - 0.45, len * 0.68, w * 0.7, d - 1);
      };
      branch(0, 0, Math.PI / 2, c.size * 0.55, 4, 4);
    } else if (c.kind === 1) {
      // brain coral — mound with squiggles
      const bg = ctx.createRadialGradient(0, 0, 2, 0, 0, c.size);
      bg.addColorStop(0, rgb(c.hue, 0.95));
      bg.addColorStop(1, rgb(c.hue.map(h => h * 0.5 | 0), 0.9));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, c.size * 0.8, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgb(c.hue.map(h => h * 0.4 | 0), 0.7);
      ctx.lineWidth = 1.6;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, c.size * 0.8 * (i / 4), Math.PI * 1.05, -0.05 * Math.PI);
        ctx.stroke();
      }
    } else {
      // tube corals with glowing tips
      for (let i = -2; i <= 2; i++) {
        const h = c.size * (0.6 + Math.abs(i) * -0.08 + 0.4);
        const x = i * c.size * 0.22;
        ctx.fillStyle = rgb(c.hue, 0.8);
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x - 4, -h, 8, h, 4) : ctx.rect(x - 4, -h, 8, h);
        ctx.fill();
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const tg = ctx.createRadialGradient(x, -h, 0, x, -h, 12);
        tg.addColorStop(0, rgb(c.hue, 0.5 * glowA));
        tg.addColorStop(1, rgb(c.hue, 0));
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(x, -h, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawStarfish(s) {
    const sy = s.y - scroll;
    if (sy < -40 || sy > H + 40) return;
    ctx.save();
    ctx.translate(s.x, sy);
    ctx.rotate(s.rot);
    ctx.fillStyle = rgb(s.hue, 0.95);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s.size : s.size * 0.45;
      const a = (i / 10) * Math.PI * 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawAngler() {
    const ay = angler.y - scroll;
    if (ay < -80 || ay > H + 80) return;
    const bob = Math.sin(t * 0.8 + angler.phase) * 8;
    const x = angler.x + Math.sin(t * 0.25) * 40;
    ctx.save();
    ctx.translate(x, ay + bob);
    const d = Math.cos(t * 0.25) >= 0 ? 1 : -1;
    ctx.scale(d, 1);
    // lure glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(26, -20, 0, 26, -20, 34);
    const pulse = 0.6 + Math.sin(t * 3) * 0.25;
    lg.addColorStop(0, `rgba(180, 255, 235, ${0.8 * pulse})`);
    lg.addColorStop(1, 'rgba(180, 255, 235, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(26, -20, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // lure stalk
    ctx.strokeStyle = 'rgba(90, 120, 120, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, -12);
    ctx.quadraticCurveTo(18, -34, 26, -20);
    ctx.stroke();
    ctx.fillStyle = `rgba(210, 255, 245, ${pulse})`;
    ctx.beginPath();
    ctx.arc(26, -20, 4, 0, Math.PI * 2);
    ctx.fill();
    // body
    ctx.fillStyle = 'rgba(20, 34, 44, 1)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // tail
    const wob = Math.sin(t * 5) * 4;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-34, -9 + wob);
    ctx.lineTo(-34, 9 + wob);
    ctx.closePath();
    ctx.fill();
    // jagged mouth
    ctx.strokeStyle = 'rgba(160, 230, 220, 0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(22, 2);
    for (let i = 0; i < 4; i++) ctx.lineTo(22 - i * 6, 6 + (i % 2 === 0 ? 4 : 0));
    ctx.stroke();
    // eye
    ctx.fillStyle = 'rgba(200, 255, 240, 0.9)';
    ctx.beginPath();
    ctx.arc(12, -5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCrab() {
    const cy = crab.y - scroll;
    if (cy < -40 || cy > H + 40) return;
    crab.phase += 0.02;
    const x = crab.x + Math.sin(crab.phase) * 60;
    const legWob = Math.sin(t * 6) * 3;
    ctx.save();
    ctx.translate(x, cy);
    ctx.fillStyle = 'rgba(200, 84, 56, 1)';
    ctx.strokeStyle = 'rgba(200, 84, 56, 1)';
    ctx.lineWidth = 2.4;
    // legs
    for (let i = -1; i <= 1; i += 2) {
      for (let l = 0; l < 3; l++) {
        ctx.beginPath();
        ctx.moveTo(i * 8, 2);
        ctx.lineTo(i * (16 + l * 5), 8 + legWob * (l % 2 === 0 ? 1 : -1));
        ctx.stroke();
      }
    }
    // body
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // claws
    ctx.beginPath(); ctx.arc(-15, -6, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -6, 4.4, 0, Math.PI * 2); ctx.fill();
    // eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-4, -8, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -8, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(-4, -8, 1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -8, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ---------- vignette ---------- */
  function drawVignette(p) {
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, `rgba(0, 4, 10, ${0.25 + p * 0.3})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  /* ============================================================
     UPDATE + LOOP
     ============================================================ */
  function update(dt) {
    for (const f of fishes) {
      f.x += f.dir * f.speed * dt * lerp(0.5, 1.2, f.layer);
      if (f.dir > 0 && f.x > W + 120) { f.x = -110; f.wy = rand(0, maxScroll * f.layer + H); }
      if (f.dir < 0 && f.x < -120) { f.x = W + 110; f.wy = rand(0, maxScroll * f.layer + H); }
    }
    for (const sc of schools) {
      sc.x += sc.dir * sc.speed * dt;
      if (sc.dir > 0 && sc.x > W + 160) { sc.x = -150; }
      if (sc.dir < 0 && sc.x < -160) { sc.x = W + 150; }
    }
    whale.x += whale.dir * whale.speed * dt;
    if (whale.dir > 0 && whale.x > W + whale.size) whale.x = -whale.size;
    if (whale.dir < 0 && whale.x < -whale.size) whale.x = W + whale.size;

    for (const b of bubbles) {
      b.y -= b.v * dt;
      if (b.y < -12) { b.y = H + 12; b.x = rand(0, W); }
    }
    for (const s of snow) {
      s.y += s.v * dt;
      if (s.y > H + 6) { s.y = -6; s.x = rand(0, W); }
    }
  }

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!reducedMotion) t += dt;

    // smooth-follow scroll for a fluid, "drifting" descent
    targetScroll = window.scrollY || window.pageYOffset || 0;
    scroll += (targetScroll - scroll) * (reducedMotion ? 1 : 0.14);
    if (Math.abs(targetScroll - scroll) < 0.4) scroll = targetScroll;

    const p = clamp(scroll / maxScroll, 0, 1); // 0 surface → 1 sea floor

    update(reducedMotion ? 0 : dt);

    ctx.clearRect(0, 0, W, H);
    drawBackground(p);
    drawGodRays(p);
    drawWhale(p);
    for (const j of jellies) drawJelly(j, p);
    for (const sc of schools) drawSchool(sc);
    for (const f of fishes) drawFish(f, p);
    drawSnow(p);
    drawBubbles();
    drawSeabed();
    drawVignette(p);

    // depth gauge DOM update
    if (gaugeVal) {
      const meters = Math.round(p * 120);
      gaugeVal.textContent = meters + ' m';
      if (gaugeMarker) gaugeMarker.style.top = (p * 100) + '%';
    }

    requestAnimationFrame(frame);
  }

  const gaugeVal = document.querySelector('.depth-gauge .depth-value');
  const gaugeMarker = document.querySelector('.depth-gauge .marker');

  window.addEventListener('resize', resize);
  // re-measure once content/fonts settle
  window.addEventListener('load', resize);
  resize();
  requestAnimationFrame((n) => { lastTime = n; frame(n); });
})();
