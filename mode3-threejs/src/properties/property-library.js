import * as THREE from 'three';

// Property Library mandiri: setiap prop memiliki titik tumpu tepat di y = 0,
// menyimpan glowSprite & PointLight DI DALAM group miliknya sendiri (bukan di scene),
// serta mendukung scrollMode: 'anchored' | 'world'.

function createTerminal404(opts, cache, quality) {
  const group = new THREE.Group();
  group.name = 'prop:terminal_404';

  const bodyMat = cache.getStandardMaterial(0x142133, 0.78, 0.26);
  const frameMat = cache.getStandardMaterial(0x1d2d44, 0.45, 0.5);
  const screenBgMat = cache.getBasicMaterial(0x170e20);
  const redMat = cache.getStandardMaterial(0xff465f, 0.35, 0.12, { emissive: 0xdd173b, emissiveIntensity: 1.8 });

  cache.cube(group, 0.98, 2.10, 0.48, bodyMat, 0, 1.05, 0);
  cache.cube(group, 0.88, 1.94, 0.08, frameMat, 0, 1.05, 0.275);
  cache.cube(group, 0.78, 1.22, 0.035, screenBgMat, 0, 1.23, 0.33, false, false);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.owned = true;

  function drawScreen(text = '404', subtitle = 'SIGNAL LOST', color = '#ff344d') {
    ctx.fillStyle = '#130c1b';
    ctx.fillRect(0, 0, 256, 340);
    ctx.strokeStyle = '#39263d';
    ctx.lineWidth = 2;
    for (let y = 8; y < 340; y += 18) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.font = 'bold 90px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 205);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffb3be';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(subtitle, 128, 46);
    tex.needsUpdate = true;
  }
  drawScreen(opts.state?.label || '404', opts.state?.subtitle || 'SIGNAL LOST', opts.state?.color || '#ff344d');

  const faceGeo = new THREE.PlaneGeometry(0.70, 1.03);
  faceGeo.userData.owned = true;
  const faceMat = new THREE.MeshBasicMaterial({ map: tex });
  faceMat.userData.owned = true;
  const screenFace = new THREE.Mesh(faceGeo, faceMat);
  screenFace.position.set(0, 1.23, 0.354);
  group.add(screenFace);

  for (const sx of [-0.39, 0.39]) {
    cache.cube(group, 0.07, 0.07, 0.035, redMat, sx, 1.93, 0.34, false, false);
  }

  const halo = cache.makeGlowSprite('#ff3151', 2.4, quality?.propLights ? 0.28 : 0.22);
  halo.position.set(0, 1.22, 0.45);
  group.add(halo);

  return {
    type: 'terminal_404',
    group,
    update(_dt, t) {
      halo.material.opacity = 0.22 + Math.sin(t * 2.8) * 0.05;
    },
    setState(s = {}) {
      if (s.label || s.subtitle || s.color) {
        drawScreen(s.label || '404', s.subtitle || 'SIGNAL LOST', s.color || '#ff344d');
      }
    },
    dispose() {
      cache.disposeObject3D(group);
    },
  };
}

function createBugDrone(_opts, cache, quality) {
  const group = new THREE.Group();
  group.name = 'prop:bug_drone';

  const body = new THREE.Group();
  group.add(body);

  const redMat = cache.getStandardMaterial(0xff465f, 0.35, 0.12, { emissive: 0xdd173b, emissiveIntensity: 1.5 });
  const darkRed = cache.getStandardMaterial(0xb01b36, 0.55, 0.12);
  const footMat = cache.getStandardMaterial(0x8f172f, 0.72, 0.08);
  const pinkMat = cache.getStandardMaterial(0xff66bd, 0.36, 0.14, { emissive: 0xe52d91, emissiveIntensity: 1.4 });
  const eyeMat = cache.getBasicMaterial(0xffe1e9);

  cache.cube(body, 0.82, 0.48, 0.64, redMat, 0, 0.46, 0);
  cache.cube(body, 0.68, 0.18, 0.56, darkRed, 0, 0.73, -0.02);
  cache.cube(body, 0.19, 0.18, 0.08, eyeMat, -0.22, 0.54, 0.35, false, false);
  cache.cube(body, 0.19, 0.18, 0.08, eyeMat, 0.22, 0.54, 0.35, false, false);

  const legs = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.34, 0.34, -0.22 + i * 0.22);
      body.add(leg);
      cache.cube(leg, 0.14, 0.34, 0.14, redMat, side * 0.07, -0.13, 0);
      cache.cube(leg, 0.12, 0.12, 0.20, footMat, side * 0.12, -0.28, 0.02);
      legs.push({ leg, phase: i * 1.2 + (side > 0 ? Math.PI : 0) });
    }
    const ant = cache.cube(body, 0.035, 0.34, 0.035, redMat, side * 0.20, 0.96, -0.05, false, false);
    ant.rotation.z = side * -0.28;
    cache.cube(body, 0.14, 0.11, 0.14, pinkMat, side * 0.25, 1.13, -0.05, false, false);
  }

  const halo = cache.makeGlowSprite('#ff234f', 1.75, 0.28);
  halo.position.set(0, 0.54, 0.32);
  body.add(halo);

  if (quality?.propLights) {
    const light = new THREE.PointLight(0xff204f, 2.8, 2.6);
    light.position.set(0, 0.58, 0.55);
    body.add(light);
  }

  return {
    type: 'bug_drone',
    group,
    update(_dt, t) {
      body.position.y = Math.sin(t * 11.5) * 0.05;
      body.rotation.z = Math.sin(t * 11.5) * 0.04;
      for (const item of legs) {
        item.leg.rotation.z = Math.sin(t * 12 + item.phase) * 0.18;
      }
    },
    setState() {},
    dispose() {
      cache.disposeObject3D(group);
    },
  };
}

function createBulb(_opts, cache, quality) {
  const group = new THREE.Group();
  group.name = 'prop:bulb';

  const goldMat = cache.getStandardMaterial(0xffd05c, 0.35, 0.08, { emissive: 0xffa91e, emissiveIntensity: 1.55 });
  const baseMat = cache.getStandardMaterial(0xb77d34, 0.45, 0.22);

  const glassGeo = new THREE.OctahedronGeometry(0.42, 0);
  glassGeo.userData.owned = true;
  const glass = new THREE.Mesh(glassGeo, goldMat);
  glass.position.y = 0.78;
  group.add(glass);

  cache.cube(group, 0.25, 0.30, 0.25, baseMat, 0, 0.39, 0);
  cache.cube(group, 0.42, 0.09, 0.34, goldMat, 0, 0.18, 0);

  const halo = cache.makeGlowSprite('#ffc54c', 2.4, 0.35);
  halo.position.set(0, 0.85, 0.1);
  group.add(halo);

  if (quality?.propLights) {
    const light = new THREE.PointLight(0xffbd48, 3.8, 5, 1.7);
    light.position.set(0, 1.1, 0.25);
    group.add(light);
  }

  return {
    type: 'bulb',
    group,
    update(_dt, t) {
      glass.rotation.y = Math.sin(t * 1.4) * 0.18;
      halo.material.opacity = 0.3 + Math.sin(t * 3.1) * 0.07;
    },
    setState() {},
    dispose() {
      cache.disposeObject3D(group);
    },
  };
}

// Prop baru sesuai referensi gambar 1797954735826.jpg (cangkir kopi hangat berasap)
function createCoffeeCup(_opts, cache) {
  const group = new THREE.Group();
  group.name = 'prop:coffee_cup';

  const cupMat = cache.getStandardMaterial(0xffe09d, 0.55, 0.04, { emissive: 0xffa836, emissiveIntensity: 0.32 });
  const rimMat = cache.getStandardMaterial(0xfff1c9, 0.5, 0.04);
  const coffeeMat = cache.getStandardMaterial(0x4b2e1e, 0.4, 0.06);
  const steamMat = cache.getBasicMaterial(0xffe6b3, { transparent: true, opacity: 0.55, depthWrite: false });

  cache.cube(group, 0.62, 0.52, 0.52, cupMat, 0, 0.26, 0);
  cache.cube(group, 0.66, 0.07, 0.56, rimMat, 0, 0.54, 0);
  cache.cube(group, 0.50, 0.04, 0.40, coffeeMat, 0, 0.565, 0, false, false);
  // Gagang samping
  cache.cube(group, 0.18, 0.07, 0.10, cupMat, 0.39, 0.40, 0);
  cache.cube(group, 0.08, 0.26, 0.10, cupMat, 0.45, 0.30, 0);
  cache.cube(group, 0.18, 0.07, 0.10, cupMat, 0.39, 0.19, 0);

  const halo = cache.makeGlowSprite('#ffbe55', 1.5, 0.22);
  halo.position.set(0, 0.34, 0.1);
  group.add(halo);

  const steam = [];
  for (let i = 0; i < 3; i++) {
    const p = cache.cube(group, 0.08, 0.16, 0.06, steamMat, -0.14 + i * 0.14, 0.72 + i * 0.14, 0, false, false);
    steam.push({ mesh: p, phase: i * 2.1, baseX: -0.14 + i * 0.14 });
  }

  return {
    type: 'coffee_cup',
    group,
    update(_dt, t) {
      for (const s of steam) {
        const cycle = ((t * 0.8 + s.phase) % 1);
        s.mesh.position.y = 0.68 + cycle * 0.65;
        s.mesh.position.x = s.baseX + Math.sin(t * 2.4 + s.phase) * 0.05;
        s.mesh.scale.set(0.07 * (1 + cycle * 0.5), 0.14 * (1 - cycle * 0.25), 0.05);
      }
    },
    setState() {},
    dispose() {
      cache.disposeObject3D(group);
    },
  };
}

// Prop cerita desa Indonesia untuk demonstrasi penggunaan ulang & variasi BG B
function createWoodSign(opts, cache) {
  const group = new THREE.Group();
  group.name = 'prop:wood_sign';

  const woodMat = cache.getStandardMaterial(0x7d5333, 0.88, 0.02);
  const boardMat = cache.getStandardMaterial(0xc4925c, 0.85, 0.02);
  const grassMat = cache.getStandardMaterial(0x4e9e42, 0.9, 0.02);

  cache.cube(group, 0.18, 1.55, 0.18, woodMat, 0, 0.775, 0);
  cache.cube(group, 1.32, 0.44, 0.10, boardMat, 0.08, 1.28, 0.08);
  cache.cube(group, 0.42, 0.18, 0.34, grassMat, -0.06, 0.09, 0.05);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c4925c';
  ctx.fillRect(0, 0, 256, 84);
  ctx.strokeStyle = '#6f4628';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 76);
  ctx.fillStyle = '#2d1c10';
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(opts.state?.label || 'DESA ->', 128, 52);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.owned = true;

  const faceGeo = new THREE.PlaneGeometry(1.24, 0.39);
  faceGeo.userData.owned = true;
  const faceMat = new THREE.MeshBasicMaterial({ map: tex });
  faceMat.userData.owned = true;
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.set(0.08, 1.28, 0.135);
  group.add(face);

  return {
    type: 'wood_sign',
    group,
    update() {},
    setState() {},
    dispose() {
      cache.disposeObject3D(group);
    },
  };
}

const FACTORIES = {
  terminal_404: createTerminal404,
  bug_drone: createBugDrone,
  bulb: createBulb,
  coffee_cup: createCoffeeCup,
  wood_sign: createWoodSign,
};

export function createProp(type, opts, cache, quality) {
  const fn = FACTORIES[type];
  if (!fn) {
    throw new Error(`Tipe properti "${type}" belum terdaftar di property-library.`);
  }
  const instance = fn(opts || {}, cache, quality);
  instance.id = opts?.id || `${type}_${Math.random().toString(36).slice(2, 6)}`;
  instance.scrollMode = opts?.scrollMode || 'anchored';
  instance.wrapRange = opts?.wrapRange || null;

  const [px, py, pz] = opts?.position || [0, 0, 0];
  instance.group.position.set(px, py, pz);
  if (opts?.rotationY) instance.group.rotation.y = opts.rotationY;
  const scale = opts?.scale ?? 1;
  instance.group.scale.setScalar(scale);

  return instance;
}

export function listPropTypes() {
  return Object.keys(FACTORIES);
}
