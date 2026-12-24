import { createRng } from '../core/seed-rng.js';
import { drawWrapped } from './parallax-engine.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawSky(seed) {
  const rng = createRng(seed + 11);
  const w = 1024, h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Langit tropis pagi/siang cerah Indonesia
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#2d82d6');
  grad.addColorStop(0.42, '#69bff2');
  grad.addColorStop(0.75, '#bde7fb');
  grad.addColorStop(1.0, '#ebf7d6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Matahari voxel halus
  const sunX = 740, sunY = 175;
  const sg = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 160);
  sg.addColorStop(0, 'rgba(255, 252, 214, 0.96)');
  sg.addColorStop(0.28, 'rgba(255, 240, 165, 0.45)');
  sg.addColorStop(1, 'rgba(255, 240, 165, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#fff9d6';
  ctx.fillRect(sunX - 30, sunY - 30, 60, 60);

  // Awan voxel berlapis (seamless horizontal)
  for (let i = 0; i < 8; i++) {
    const cx = rng.range(0, w);
    const cy = rng.range(72, 290);
    const cw = rng.range(90, 175);
    const ch = rng.range(24, 38);
    drawWrapped(ctx, cx, w, (ox) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.fillRect(ox, cy, cw, ch);
      ctx.fillRect(ox + cw * 0.18, cy - ch * 0.65, cw * 0.56, ch * 0.72);
      ctx.fillStyle = 'rgba(218, 240, 252, 0.9)';
      ctx.fillRect(ox, cy + ch - 8, cw, 8);
    });
  }

  return c;
}

function drawMountains(seed) {
  const rng = createRng(seed + 22);
  const w = 1024, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Bukit/gunung jauh bergelombang murni periodik (dijamin 100% seamless!)
  const layers = [
    { col: '#5c9c9a', base: 235, amp1: 72, freq1: 2, amp2: 26, freq2: 5 },
    { col: '#4f9c7f', base: 300, amp1: 48, freq1: 3, amp2: 20, freq2: 6 },
    { col: '#69ad68', base: 372, amp1: 28, freq1: 4, amp2: 12, freq2: 8 },
  ];

  for (const ly of layers) {
    const phase = rng.range(0, Math.PI * 2);
    ctx.fillStyle = ly.col;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 16) {
      const a = (x / w) * Math.PI * 2;
      const y = ly.base
        + Math.sin(a * ly.freq1 + phase) * ly.amp1
        + Math.cos(a * ly.freq2 - phase * 0.5) * ly.amp2;
      ctx.lineTo(x, Math.round(y / 8) * 8); // sentuhan stepped voxel!
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  return c;
}

function drawMiddleVillage(seed) {
  const rng = createRng(seed + 33);
  const w = 1024, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Hamparan sawah/bukit dasar
  ctx.fillStyle = '#5fa84c';
  ctx.fillRect(0, h - 110, w, 110);
  ctx.fillStyle = '#75bf58';
  ctx.fillRect(0, h - 110, w, 16);

  // Pohon kelapa & pepohonan tropis
  for (let i = 0; i < 12; i++) {
    const tx = rng.range(0, w);
    const th = rng.range(120, 210);
    const isPalm = rng.chance(0.5);
    const sway = rng.range(-12, 12);
    drawWrapped(ctx, tx, w, (ox) => {
      if (isPalm) {
        ctx.fillStyle = '#704b32';
        for (let s = 0; s < 6; s++) {
          ctx.fillRect(ox + sway * (s / 6), h - 90 - (th * s) / 6, 12, th / 6 + 4);
        }
        const lx = ox + sway + 6;
        const ly = h - 90 - th;
        ctx.fillStyle = '#2d7d3e';
        ctx.fillRect(lx - 44, ly - 10, 88, 18);
        ctx.fillRect(lx - 26, ly - 24, 52, 16);
        ctx.fillStyle = '#3da34d';
        ctx.fillRect(lx - 52, ly + 4, 26, 14);
        ctx.fillRect(lx + 26, ly + 4, 26, 14);
      } else {
        ctx.fillStyle = '#63412b';
        ctx.fillRect(ox + 22, h - 140, 16, 60);
        ctx.fillStyle = '#2f7f40';
        ctx.fillRect(ox, h - 196, 60, 60);
        ctx.fillStyle = '#47ab50';
        ctx.fillRect(ox + 8, h - 216, 44, 26);
      }
    });
  }

  // Rumah kampung Indonesia beratap genteng terakota
  const houseWalls = ['#f4ecd8', '#e2efdd', '#f9e3b4', '#d8ecf2'];
  let hx = 36;
  while (hx < w - 40) {
    const hw = rng.int(110, 160);
    const hh = rng.int(92, 126);
    const wall = rng.pick(houseWalls);
    const roof = rng.chance(0.25) ? '#a64129' : '#c75a3a';
    drawWrapped(ctx, hx, w, (ox) => {
      // Dinding
      ctx.fillStyle = wall;
      ctx.fillRect(ox, h - hh - 40, hw, hh);
      // Sisi bayangan kanan
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(ox + hw - 18, h - hh - 40, 18, hh);
      // Atap limasan bertingkat voxel
      ctx.fillStyle = roof;
      ctx.fillRect(ox - 12, h - hh - 66, hw + 24, 28);
      ctx.fillRect(ox + 6, h - hh - 90, hw - 12, 26);
      ctx.fillRect(ox + 22, h - hh - 108, hw - 44, 20);
      // Pintu & jendela
      ctx.fillStyle = '#6e452d';
      ctx.fillRect(ox + hw * 0.42, h - 98, 26, 58);
      ctx.fillStyle = '#5c93b0';
      ctx.fillRect(ox + 18, h - 102, 22, 24);
      ctx.fillRect(ox + hw - 44, h - 102, 22, 24);
    });
    hx += hw + rng.int(85, 165);
  }

  return c;
}

function drawNearVillage(seed) {
  const rng = createRng(seed + 44);
  const w = 1024, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Pagar tembok putih & bambu rendah
  for (let x = 0; x < w; x += 256) {
    // Tembok desa
    ctx.fillStyle = '#d9d3c3';
    ctx.fillRect(x, h - 72, 138, 72);
    ctx.fillStyle = '#b95a3d';
    ctx.fillRect(x, h - 80, 138, 10);
    // Pagar bambu kayu
    ctx.fillStyle = '#8e623d';
    ctx.fillRect(x + 144, h - 56, 106, 8);
    ctx.fillRect(x + 144, h - 32, 106, 8);
    for (let px = x + 150; px < x + 250; px += 22) {
      ctx.fillRect(px, h - 70, 8, 70);
    }
  }

  // Semak hijau & tiang lampu kampung
  for (let i = 0; i < 10; i++) {
    const bx = rng.range(0, w);
    const bw = rng.range(48, 86);
    const bh = rng.range(36, 58);
    drawWrapped(ctx, bx, w, (ox) => {
      ctx.fillStyle = '#2d7a3c';
      ctx.fillRect(ox, h - bh, bw, bh);
      ctx.fillStyle = '#4ba84f';
      ctx.fillRect(ox + 6, h - bh - 12, bw - 12, 18);
    });
  }
  for (let lx = 140; lx < w; lx += 512) {
    drawWrapped(ctx, lx, w, (ox) => {
      ctx.fillStyle = '#5a564c';
      ctx.fillRect(ox - 4, h - 98, 8, 98);
      ctx.fillStyle = '#3f3d37';
      ctx.fillRect(ox - 12, h - 104, 24, 8);
      ctx.fillStyle = '#ffe594';
      ctx.fillRect(ox - 8, h - 96, 16, 10);
    });
  }

  return c;
}

function drawGround(seed) {
  const rng = createRng(seed + 55);
  const w = 512, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Tepian rumput hijau segar belakang
  ctx.fillStyle = '#5da844';
  ctx.fillRect(0, 0, w, 96);
  ctx.fillStyle = '#4a8e36';
  ctx.fillRect(0, 82, w, 14);

  // Jalan kampung paving/aspal hangat
  ctx.fillStyle = '#918d82';
  ctx.fillRect(0, 96, w, 316);
  // Blok paving subtle
  ctx.strokeStyle = 'rgba(65, 62, 54, 0.25)';
  ctx.lineWidth = 3;
  for (let y = 96; y < 412; y += 52) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    const off = ((y / 52) % 2) * 32;
    for (let x = off; x < w; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 52); ctx.stroke();
    }
  }

  // Kerikil halus
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = rng.chance(0.5) ? '#7a766c' : '#aaa597';
    ctx.fillRect(rng.range(0, w), rng.range(108, 398), 8, 6);
  }

  // Tanah cokelat & bibir rumput depan
  ctx.fillStyle = '#9c7852';
  ctx.fillRect(0, 412, w, 28);
  ctx.fillStyle = '#62b346';
  ctx.fillRect(0, 440, w, 72);
  ctx.fillStyle = '#499132';
  ctx.fillRect(0, 494, w, 18);

  return c;
}

function drawGroundFront(seed) {
  const rng = createRng(seed + 66);
  const w = 512, h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Potongan tanah voxel seperti game side-scroller
  ctx.fillStyle = '#6e4c2e';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#533821';
  ctx.fillRect(0, 96, w, h - 96);

  // Bibir rumput hijau tebal di atas
  ctx.fillStyle = '#5eb042';
  ctx.fillRect(0, 0, w, 34);
  for (let x = 0; x < w; x += 32) {
    ctx.fillStyle = '#499432';
    ctx.fillRect(x, 32, 20, rng.int(10, 26));
    if (rng.chance(0.55)) {
      ctx.fillStyle = '#8b6643';
      ctx.fillRect(x + 6, rng.int(58, 128), 18, 14);
    }
  }
  return c;
}

function drawForeground(seed) {
  const rng = createRng(seed + 77);
  const w = 1024, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  // Daun tropis jauh di atas (y < 90) & titik serbuk cahaya matahari
  for (let i = 0; i < 6; i++) {
    const px = rng.range(0, w);
    const pw = rng.range(70, 120);
    drawWrapped(ctx, px, w, (ox) => {
      ctx.fillStyle = 'rgba(38, 110, 48, 0.55)';
      ctx.fillRect(ox, 0, pw, 36);
      ctx.fillRect(ox + 16, 36, pw - 32, 24);
    });
  }
  for (let i = 0; i < 12; i++) {
    const px = rng.range(0, w);
    const py = rng.range(100, h - 40);
    drawWrapped(ctx, px, w, (ox) => {
      ctx.fillStyle = 'rgba(255, 246, 185, 0.52)';
      ctx.fillRect(ox, py, 6, 6);
    });
  }
  return c;
}

export const villageDayEnvironment = {
  id: 'village-day',
  label: 'Perkampungan Indonesia (Siang)',
  seed: 2026,
  lighting: {
    background: 0x76c2f2,
    fog: { color: 0xcbe9f7, density: 0.0085 },
    hemi: { sky: 0xe6f5ff, ground: 0x768a52, intensity: 1.38 },
    key: { color: 0xfff3d4, intensity: 1.65, position: [8, 15, 10] },
    rim: { color: 0x9bd7ff, intensity: 0.36, position: [-7, 6, -4] },
  },
  layers: {
    sky: { z: -28, width: 58, height: 48, y: 9.0, repeatX: 1.0, speed: 0.02, driftRate: 0.14 },
    far: { z: -20, width: 52, height: 22, y: 9.2, repeatX: 2.0, speed: 0.10 },
    middle: { z: -12, width: 44, height: 16.5, y: 6.9, repeatX: 2.2, speed: 0.24 },
    near: { z: -5.5, width: 38, height: 11.2, y: 4.5, repeatX: 2.6, speed: 0.45 },
    ground: { z: 1.6, width: 38, depth: 11.2, y: 0.0, frontHeight: 3.4, repeatX: 4.0, speed: 1.0, roughness: 0.94, metalness: 0.02 },
    foreground: { z: 6.2, width: 26, height: 10.5, y: 4.2, repeatX: 1.8, speed: 1.32, driftRate: 0.22, opacity: 0.72 },
  },
  buildLayers(seed) {
    return {
      sky: drawSky(seed),
      far: drawMountains(seed),
      middle: drawMiddleVillage(seed),
      near: drawNearVillage(seed),
      ground: drawGround(seed),
      groundFront: drawGroundFront(seed),
      foreground: drawForeground(seed),
    };
  },
};
