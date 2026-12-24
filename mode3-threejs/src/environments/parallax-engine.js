import * as THREE from 'three';

// Engine Parallax 6 Lapis (sky, far, middle, near, ground, foreground)
// Menggunakan CanvasTexture seamless (RepeatWrapping) = sangat ringan untuk Android
// (hanya ~1 draw call per layer, bukan ratusan gedung 3D).

const DEFAULT_LAYER_LAYOUT = {
  sky: { z: -28, width: 58, height: 48, y: 9.0, repeatX: 1.0, speed: 0.02 },
  far: { z: -20, width: 52, height: 22, y: 10.2, repeatX: 2.0, speed: 0.11 },
  middle: { z: -12, width: 44, height: 18, y: 8.2, repeatX: 2.5, speed: 0.25 },
  near: { z: -5.5, width: 38, height: 13.5, y: 5.9, repeatX: 3.0, speed: 0.46 },
  ground: { z: 1.6, width: 38, depth: 11.2, y: 0.0, frontHeight: 3.4, repeatX: 4.0, speed: 1.0 },
  foreground: { z: 6.2, width: 26, height: 10.5, y: 3.8, repeatX: 2.0, speed: 1.32 },
};

export function drawWrapped(ctx, x, tileW, drawFn) {
  drawFn(x);
  drawFn(x - tileW);
  drawFn(x + tileW);
}

function makeCanvasTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  tex.userData.owned = true;
  return tex;
}

export function createParallaxEngine(sceneManager, assetCache) {
  const registry = new Map();
  let currentId = null;
  let currentEnv = null;
  let layerEntries = [];

  function registerEnvironment(envDef) {
    registry.set(envDef.id, envDef);
  }

  function unmount() {
    sceneManager.clearSlot('background');
    sceneManager.clearSlot('foreground');
    layerEntries = [];
    currentEnv = null;
    currentId = null;
  }

  function buildPlaneLayer(slotName, layerCfg, defaults, assetBuilder, receiveShadow = false) {
    const tex = assetBuilder();
    if (!tex) return null;
    const width = layerCfg.width ?? defaults.width;
    const height = layerCfg.height ?? defaults.height;
    const repeatX = layerCfg.repeatX ?? defaults.repeatX;
    tex.repeat.set(repeatX, layerCfg.repeatY ?? 1);

    const geo = new THREE.PlaneGeometry(width, height);
    geo.userData.owned = true;

    const useLit = Boolean(layerCfg.lit);
    const mat = useLit
      ? new THREE.MeshStandardMaterial({
          map: tex,
          transparent: layerCfg.transparent ?? true,
          opacity: layerCfg.opacity ?? 1,
          roughness: 0.92,
          metalness: 0.04,
          depthWrite: layerCfg.depthWrite ?? !layerCfg.transparent,
        })
      : new THREE.MeshBasicMaterial({
          map: tex,
          transparent: layerCfg.transparent ?? true,
          opacity: layerCfg.opacity ?? 1,
          depthWrite: layerCfg.depthWrite ?? !layerCfg.transparent,
          fog: layerCfg.fog ?? false,
        });
    mat.userData.owned = true;

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `layer:${layerCfg.name}`;
    mesh.position.set(layerCfg.x ?? 0, layerCfg.y ?? defaults.y, layerCfg.z ?? defaults.z);
    mesh.scale.set(layerCfg.scaleX ?? 1, layerCfg.scaleY ?? 1, 1);
    mesh.renderOrder = layerCfg.zOrder ?? 0;
    mesh.receiveShadow = receiveShadow;
    sceneManager.slots[slotName].add(mesh);

    return {
      name: layerCfg.name,
      tex,
      mesh,
      speed: layerCfg.speed ?? defaults.speed,
      tileWorldWidth: width / repeatX,
      baseY: mesh.position.y,
      driftRate: layerCfg.driftRate ?? 0,
    };
  }

  function mount(envId, quality) {
    const envDef = registry.get(envId);
    if (!envDef) {
      throw new Error(`Environment "${envId}" tidak ditemukan di registry.`);
    }
    if (currentId === envId) return currentEnv;

    unmount();
    sceneManager.applyLighting(envDef.lighting, quality);

    const generated = envDef.buildLayers(envDef.seed);
    const defs = envDef.layers || {};

    // 1. Sky
    if (generated.sky) {
      const entry = buildPlaneLayer(
        'background',
        { name: 'sky', transparent: false, depthWrite: true, fog: false, zOrder: -10, ...(defs.sky || {}) },
        DEFAULT_LAYER_LAYOUT.sky,
        () => generated.sky instanceof THREE.Texture ? generated.sky : makeCanvasTexture(generated.sky),
      );
      if (entry) layerEntries.push(entry);
    }

    // 2. Far
    if (generated.far) {
      const entry = buildPlaneLayer(
        'background',
        { name: 'far', transparent: true, fog: true, zOrder: -6, ...(defs.far || {}) },
        DEFAULT_LAYER_LAYOUT.far,
        () => generated.far instanceof THREE.Texture ? generated.far : makeCanvasTexture(generated.far),
      );
      if (entry) layerEntries.push(entry);
    }

    // 3. Middle
    if (generated.middle) {
      const entry = buildPlaneLayer(
        'background',
        { name: 'middle', transparent: true, fog: true, zOrder: -4, ...(defs.middle || {}) },
        DEFAULT_LAYER_LAYOUT.middle,
        () => generated.middle instanceof THREE.Texture ? generated.middle : makeCanvasTexture(generated.middle),
      );
      if (entry) layerEntries.push(entry);
    }

    // 4. Near
    if (generated.near) {
      const entry = buildPlaneLayer(
        'background',
        { name: 'near', transparent: true, fog: false, zOrder: -2, ...(defs.near || {}) },
        DEFAULT_LAYER_LAYOUT.near,
        () => generated.near instanceof THREE.Texture ? generated.near : makeCanvasTexture(generated.near),
      );
      if (entry) layerEntries.push(entry);
    }

    // 5. Ground (bidang horizontal y=0 + apron sisi depan 2.5D)
    const gCfg = { ...(defs.ground || {}) };
    const gDef = DEFAULT_LAYER_LAYOUT.ground;
    if (generated.ground) {
      const tex = generated.ground instanceof THREE.Texture ? generated.ground : makeCanvasTexture(generated.ground);
      const gw = gCfg.width ?? gDef.width;
      const gd = gCfg.depth ?? gDef.depth;
      const repeatX = gCfg.repeatX ?? gDef.repeatX;
      tex.repeat.set(repeatX, 1);
      const geo = new THREE.PlaneGeometry(gw, gd);
      geo.userData.owned = true;
      const mat = quality?.id === 'low'
        ? new THREE.MeshLambertMaterial({ map: tex })
        : new THREE.MeshStandardMaterial({
            map: tex,
            roughness: gCfg.roughness ?? 0.85,
            metalness: gCfg.metalness ?? 0.14,
          });
      mat.userData.owned = true;
      const floor = new THREE.Mesh(geo, mat);
      floor.name = 'layer:ground';
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, gCfg.y ?? gDef.y, gCfg.z ?? gDef.z);
      floor.receiveShadow = Boolean(quality?.shadows);
      sceneManager.slots.background.add(floor);
      layerEntries.push({
        name: 'ground',
        tex,
        mesh: floor,
        speed: gCfg.speed ?? gDef.speed,
        tileWorldWidth: gw / repeatX,
        driftRate: 0,
      });

      if (generated.groundFront) {
        const fTex = makeCanvasTexture(generated.groundFront);
        fTex.repeat.set(repeatX, 1);
        const fh = gCfg.frontHeight ?? gDef.frontHeight;
        const fGeo = new THREE.PlaneGeometry(gw, fh);
        fGeo.userData.owned = true;
        const fMat = new THREE.MeshBasicMaterial({ map: fTex, fog: false });
        fMat.userData.owned = true;
        const frontMesh = new THREE.Mesh(fGeo, fMat);
        frontMesh.name = 'layer:ground_front';
        frontMesh.position.set(0, (gCfg.y ?? gDef.y) - fh / 2, (gCfg.z ?? gDef.z) + gd / 2);
        sceneManager.slots.background.add(frontMesh);
        layerEntries.push({
          name: 'ground_front',
          tex: fTex,
          mesh: frontMesh,
          speed: gCfg.speed ?? gDef.speed,
          tileWorldWidth: gw / repeatX,
          driftRate: 0,
        });
      }
    }

    // 6. Foreground (hanya bila tersedia, diletakkan di slot foreground)
    if (generated.foreground) {
      const entry = buildPlaneLayer(
        'foreground',
        { name: 'foreground', transparent: true, fog: false, zOrder: 10, opacity: 0.78, ...(defs.foreground || {}) },
        DEFAULT_LAYER_LAYOUT.foreground,
        () => generated.foreground instanceof THREE.Texture ? generated.foreground : makeCanvasTexture(generated.foreground),
      );
      if (entry) layerEntries.push(entry);
    }

    // Optional light update when quality toggles
    currentId = envId;
    currentEnv = envDef;
    return envDef;
  }

  function update(scrollDeltaWorld, dt) {
    for (const entry of layerEntries) {
      const move = scrollDeltaWorld * entry.speed + (entry.driftRate * dt);
      if (move !== 0) {
        entry.tex.offset.x = (entry.tex.offset.x + move / entry.tileWorldWidth) % 1;
      }
    }
  }

  return {
    registerEnvironment,
    mount,
    unmount,
    update,
    getCurrentId: () => currentId,
    listEnvironments: () => Array.from(registry.keys()),
  };
}
