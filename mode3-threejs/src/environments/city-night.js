import { createRng } from '../core/seed-rng.js';
import { drawWrapped } from './parallax-engine.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawSky(seed) {
  const rng = createRng(seed + 101);
  const w = 1024, h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Gradasi malam kota neon sesuai referensi 1797954735826.jpg
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#040a1a');
  grad.addColorStop(0.38, '#0c1b39');
  grad.addColorStop(0.68, '#1a244c');
  grad.addColorStop(0.84, '#241f52');
  grad.addColorStop(1.0, '#0a1426');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Grid vertikal neon tipis
  ctx.strokeStyle = 'rgba(104, 198, 232, 0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= w; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h * 0.78); ctx.stroke();
  }
  for (let y = 0; y <= h * 0.78; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Bintang piksel & halo kecil
  for (let i = 0; i < 95; i++) {
    const sx = rng.range(0, w);
    const sy = rng.range(18, h * 0.56);
    const size = rng.chance(0.18) ? 4 : 2;
    if (rng.chance(0.16)) {
      const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, 14);
      g.addColorStop(0, 'rgba(98, 240, 255, 0.65)');
      g.addColorStop(1, 'rgba(98, 240, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - 14, sy - 14, 28, 28);
      ctx.fillStyle = '#8ef8ff';
    } else {
      ctx.fillStyle = rng.chance(0.35) ? '#84c5e8' : '#4f739a';
    }
    ctx.fillRect(Math.round(sx), Math.round(sy), size, size);
  }

  // Garis konstelasi tipis
  ctx.strokeStyle = 'rgba(126, 200, 235, 0.18)';
  ctx.lineWidth = 1;
  for (let k = 0; k < 4; k++) {
    let cx = rng.range(90, w - 120);
    let cy = rng.range(60, h * 0.35);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 3; s++) {
      cx += rng.range(24, 58);
      cy += rng.range(-24, 26);
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  return c;
}

function drawSkyline(seed, opts) {
  const rng = createRng(seed);
  const w = 1024, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Glow horizon bawah kota (khusus layer far)
  if (opts.horizonGlow) {
    const hg = ctx.createLinearGradient(0, h * 0.55, 0, h);
    hg.addColorStop(0, 'rgba(108, 66, 178, 0)');
    hg.addColorStop(1, opts.horizonGlow);
    ctx.fillStyle = hg;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);
  }

  let x = 0;
  while (x < w) {
    const bw = Math.round(rng.range(opts.minW, opts.maxW));
    const bh = Math.round(rng.range(opts.minH, opts.maxH));
    const by = h - bh;
    const bodyCol = rng.chance(0.5) ? opts.bodyA : opts.bodyB;
    const sideCol = opts.side;
    const roofRim = opts.roofRim;
    const winPalette = opts.windows;
    const hasSpire = rng.chance(opts.spireProb);
    const spireH = Math.round(rng.range(24, 62));
    const spireOffset = rng.range(0.25, 0.72);
    const hasTopBlock = rng.chance(0.55);
    const topW = Math.round(bw * rng.range(0.35, 0.62));
    const topH = Math.round(rng.range(10, 28));
    const topOff = Math.round((bw - topW) * rng.range(0.2, 0.8));

    // Precompute window matrix supaya salinan wrap identik
    const cols = Math.max(2, Math.floor((bw - 18) / opts.winStepX));
    const rows = Math.max(2, Math.floor((bh - 34) / opts.winStepY));
    const wins = [];
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        if (rng.chance(opts.winOffProb)) continue;
        wins.push({
          cx: col * opts.winStepX + 9,
          cy: r * opts.winStepY + 18,
          w: opts.winW,
          h: opts.winH,
          col: rng.pick(winPalette),
        });
      }
    }

    drawWrapped(ctx, x, w, (ox) => {
      // Badan gedung utama
      ctx.fillStyle = bodyCol;
      ctx.fillRect(ox, by, bw, bh);

      // Sisi kedalaman voxel 2.5D di kanan
      const sideW = Math.max(6, Math.round(bw * 0.16));
      ctx.fillStyle = sideCol;
      ctx.fillRect(ox + bw - sideW, by, sideW, bh);

      // Bibir atap tipis
      ctx.fillStyle = roofRim;
      ctx.fillRect(ox - 1, by, bw + 2, 4);

      if (hasTopBlock) {
        ctx.fillStyle = bodyCol;
        ctx.fillRect(ox + topOff, by - topH, topW, topH);
        ctx.fillStyle = roofRim;
        ctx.fillRect(ox + topOff, by - topH, topW, 3);
      }

      if (hasSpire) {
        const sx = Math.round(ox + bw * spireOffset);
        ctx.fillStyle = opts.spireCol;
        ctx.fillRect(sx - 2, by - topH - spireH, 4, spireH + topH);
        // Lampu beacon merah atap
        ctx.fillStyle = '#ff3b5c';
        ctx.fillRect(sx - 3, by - topH - spireH - 4, 6, 6);
        const bg = ctx.createRadialGradient(sx, by - topH - spireH - 1, 1, sx, by - topH - spireH - 1, 16);
        bg.addColorStop(0, 'rgba(255, 59, 92, 0.72)');
        bg.addColorStop(1, 'rgba(255, 59, 92, 0)');
        ctx.fillStyle = bg;
        ctx.fillRect(sx - 16, by - topH - spireH - 17, 32, 32);
      }

      // Jendela
      for (const win of wins) {
        ctx.fillStyle = win.col;
        ctx.fillRect(ox + win.cx, by + win.cy, win.w, win.h);
      }
    });

    x += bw + Math.round(rng.range(opts.minGap, opts.maxGap));
  }

  return c;
}

function drawGround(seed) {
  const rng = createRng(seed + 404);
  const w = 512, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Lantai jalan/ubin gelap metalik
  ctx.fillStyle = '#17263a';
  ctx.fillRect(0, 0, w, h);

  // Strip neon belakang & depan
  ctx.fillStyle = '#1d3652';
  ctx.fillRect(0, 0, w, 58);
  ctx.fillStyle = '#53efff';
  ctx.fillRect(0, 26, w, 9);
  ctx.fillStyle = 'rgba(83, 239, 255, 0.22)';
  ctx.fillRect(0, 14, w, 34);

  // Grid ubin perspektif bersih
  ctx.strokeStyle = '#244b6d';
  ctx.lineWidth = 4;
  for (let x = 0; x <= w; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 64; y < h; y += 96) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Marka jalan putus-putus terang di jalur lari
  ctx.fillStyle = '#405f7d';
  for (let x = 16; x < w; x += 128) {
    ctx.fillRect(x, Math.round(h * 0.56), 66, 16);
  }

  // Aksen panel cyan kecil acak (tetap seamless)
  for (let i = 0; i < 10; i++) {
    const px = Math.floor(rng.range(0, 8)) * 64 + 12;
    const py = Math.floor(rng.range(1, 4)) * 96 + 18;
    ctx.fillStyle = rng.chance(0.35) ? '#55f2ff' : '#2f8ab0';
    ctx.fillRect(px, py, 22, 8);
  }

  // Bibir neon depan terang seperti 1797954735826.jpg
  ctx.fillStyle = 'rgba(83, 239, 255, 0.28)';
  ctx.fillRect(0, h - 46, w, 46);
  ctx.fillStyle = '#6cf6ff';
  ctx.fillRect(0, h - 18, w, 14);

  return c;
}

function drawGroundFront(seed) {
  const rng = createRng(seed + 505);
  const w = 512, h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#071120';
  ctx.fillRect(0, 0, w, h);

  // Blok tepi platform 2.5D atas
  ctx.fillStyle = '#334d68';
  ctx.fillRect(0, 0, w, 36);
  ctx.fillStyle = '#5ef2ff';
  ctx.fillRect(0, 0, w, 9);

  for (let x = 0; x < w; x += 64) {
    ctx.fillStyle = '#142336';
    ctx.fillRect(x, 0, 5, 42);
    ctx.fillStyle = '#1c3148';
    ctx.fillRect(x + 12, 36, 40, 22);
    if (rng.chance(0.6)) {
      ctx.fillStyle = '#4adfff';
      ctx.fillRect(x + 20, 14, 18, 6);
    }
  }

  // Siluet piksel bertingkat bagian bawah frame
  ctx.fillStyle = '#0b182a';
  for (let x = 0; x < w; x += 32) {
    const bh = rng.int(40, 118);
    ctx.fillRect(x, 58, 30, bh);
  }
  return c;
}

function drawForeground(seed) {
  const rng = createRng(seed + 606);
  const w = 1024, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  // Partikel data lembut melintas di sisi tepi tanpa menutupi wajah karakter
  for (let i = 0; i < 16; i++) {
    const px = rng.range(0, w);
    const py = rng.chance(0.5) ? rng.range(24, 130) : rng.range(h - 90, h - 18);
    const s = rng.range(6, 14);
    const col = rng.chance(0.28) ? 'rgba(255, 98, 185, 0.45)' : 'rgba(92, 240, 255, 0.48)';
    drawWrapped(ctx, px, w, (ox) => {
      ctx.fillStyle = col;
      ctx.fillRect(ox, py, s, s);
    });
  }
  return c;
}

export const cityNightEnvironment = {
  id: 'city-night',
  label: 'Kota Malam Neon',
  seed: 1729,
  lighting: {
    background: 0x071326,
    fog: { color: 0x101d39, density: 0.011 },
    hemi: { sky: 0x8dc9e7, ground: 0x111629, intensity: 1.15 },
    key: { color: 0xb2d9ff, intensity: 1.38, position: [-7, 13, 8] },
    rim: { color: 0x2fd8ff, intensity: 0.58, position: [7, 5, -5] },
  },
  layers: {
    sky: { z: -28, width: 58, height: 48, y: 9.0, repeatX: 1.0, speed: 0.02, driftRate: 0.08 },
    far: { z: -20, width: 52, height: 22, y: 9.6, repeatX: 2.0, speed: 0.12 },
    middle: { z: -12, width: 44, height: 17, y: 7.4, repeatX: 2.5, speed: 0.25 },
    near: { z: -5.5, width: 38, height: 12.2, y: 5.1, repeatX: 3.0, speed: 0.46 },
    ground: { z: 1.6, width: 38, depth: 11.2, y: 0.0, frontHeight: 3.4, repeatX: 4.0, speed: 1.0, roughness: 0.72, metalness: 0.24 },
    foreground: { z: 6.2, width: 26, height: 10.5, y: 3.9, repeatX: 2.0, speed: 1.32, driftRate: 0.35, opacity: 0.8 },
  },
  buildLayers(seed) {
    return {
      sky: drawSky(seed),
      far: drawSkyline(seed + 201, {
        minW: 56, maxW: 112, minH: 180, maxH: 370, minGap: 6, maxGap: 20,
        bodyA: '#1d2d4e', bodyB: '#23355c', side: '#15223d', roofRim: '#4a6ea1',
        spireCol: '#4ca7cc', spireProb: 0.48,
        winStepX: 18, winStepY: 22, winW: 8, winH: 6, winOffProb: 0.52,
        windows: ['#4acde8', '#2f7fa3', '#d969a8'],
        horizonGlow: 'rgba(92, 68, 168, 0.32)',
      }),
      middle: drawSkyline(seed + 301, {
        minW: 66, maxW: 130, minH: 135, maxH: 295, minGap: 8, maxGap: 26,
        bodyA: '#162845', bodyB: '#1c3254', side: '#0f1d33', roofRim: '#4ad5f0',
        spireCol: '#38b6d9', spireProb: 0.36,
        winStepX: 18, winStepY: 20, winW: 10, winH: 7, winOffProb: 0.38,
        windows: ['#6bf2ff', '#3196bc', '#ff64bc', '#6bf2ff'],
      }),
      near: drawSkyline(seed + 351, {
        minW: 68, maxW: 124, minH: 95, maxH: 205, minGap: 14, maxGap: 36,
        bodyA: '#0e1f36', bodyB: '#142945', side: '#091425', roofRim: '#5ef2ff',
        spireCol: '#5ef2ff', spireProb: 0.18,
        winStepX: 20, winStepY: 22, winW: 11, winH: 8, winOffProb: 0.28,
        windows: ['#68f5ff', '#ff70c0', '#3caad1'],
      }),
      ground: drawGround(seed),
      groundFront: drawGroundFront(seed),
      foreground: drawForeground(seed),
    };
  },
};
