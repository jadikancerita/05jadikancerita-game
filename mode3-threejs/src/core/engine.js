import * as THREE from 'three';

export const QUALITY_PRESETS = {
  balanced: {
    id: 'balanced',
    label: 'QLT: BAL',
    maxPixelRatio: 1.25,
    shadows: true,
    shadowMapSize: 512,
    propLights: true,
  },
  low: {
    id: 'low',
    label: 'QLT: LOW',
    maxPixelRatio: 1.0,
    shadows: false,
    shadowMapSize: 512,
    propLights: false,
  },
};

export function createEngine(container, frameEl, initialQuality = 'balanced') {
  let quality = QUALITY_PRESETS[initialQuality] || QUALITY_PRESETS.balanced;
  let paused = false;
  let autoPausedByVisibility = false;
  let contextLost = false;
  let rafId = null;
  let lastTime = performance.now();
  let onTick = () => {};
  let onResizeExtra = () => {};
  let activeCamera = null;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = quality.shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.maxPixelRatio));
  renderer.setSize(frameEl.clientWidth || 540, frameEl.clientHeight || 960, false);

  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071326);

  const fpsState = { frames: 0, acc: 0, value: 0 };

  function resize() {
    const w = Math.max(1, frameEl.clientWidth);
    const h = Math.max(1, frameEl.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.maxPixelRatio));
    renderer.setSize(w, h, false);
    onResizeExtra(w, h);
    if (paused && !contextLost && activeCamera) renderer.render(scene, activeCamera);
  }

  function applyQuality(presetId) {
    quality = QUALITY_PRESETS[presetId] || QUALITY_PRESETS.balanced;
    renderer.shadowMap.enabled = quality.shadows;
    renderer.shadowMap.needsUpdate = quality.shadows;
    resize();
    return quality;
  }

  function handleContextLost(e) {
    e.preventDefault();
    contextLost = true;
  }

  function handleContextRestored() {
    contextLost = false;
    lastTime = performance.now();
  }

  function handleVisibilityChange() {
    autoPausedByVisibility = document.hidden;
    if (!document.hidden) {
      lastTime = performance.now();
    }
  }

  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0), 0.04);

    if (!contextLost && !paused && !autoPausedByVisibility) {
      onTick(dt, now / 1000);
      if (activeCamera) {
        renderer.render(scene, activeCamera);
      }
      fpsState.frames += 1;
      fpsState.acc += rawDt;
      if (fpsState.acc >= 0.45) {
        fpsState.value = Math.round(fpsState.frames / fpsState.acc);
        fpsState.frames = 0;
        fpsState.acc = 0;
      }
    }
  }

  return {
    renderer,
    scene,
    getQuality: () => quality,
    setQuality: applyQuality,
    setCamera(cam) {
      activeCamera = cam;
    },
    setOnTick(fn) {
      onTick = fn;
    },
    setOnResize(fn) {
      onResizeExtra = fn;
    },
    setPaused(flag) {
      paused = Boolean(flag);
      if (!paused) lastTime = performance.now();
    },
    isPaused: () => paused,
    getStats() {
      return {
        fps: fpsState.value,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
      };
    },
    start() {
      if (rafId !== null) return;
      lastTime = performance.now();
      resize();
      rafId = requestAnimationFrame(loop);
    },
    renderOnce() {
      if (!contextLost && activeCamera) renderer.render(scene, activeCamera);
    },
    dispose() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.dispose();
    },
  };
}
