import * as THREE from 'three';

const PRESETS = {
  wide: {
    position: [0, 5.2, 19.6],
    lookAt: [0, 1.30, 0.6],
    fov: 39,
    swayX: 0.08,
    swaySpeed: 0.18,
  },
  medium: {
    position: [-0.25, 4.2, 16.0],
    lookAt: [0, 1.10, 1.2],
    fov: 38,
    swayX: 0.05,
    swaySpeed: 0.22,
  },
  closeup: {
    position: [-0.35, 3.6, 12.6],
    lookAt: [0, 1.00, 1.8],
    fov: 37,
    swayX: 0.03,
    swaySpeed: 0.28,
  },
};

export function createCameraController(frameEl) {
  const aspect = Math.max(1, frameEl.clientWidth || 540) / Math.max(1, frameEl.clientHeight || 960);
  const camera = new THREE.PerspectiveCamera(39, aspect, 0.1, 100);

  const curPos = new THREE.Vector3(...PRESETS.wide.position);
  const curLook = new THREE.Vector3(...PRESETS.wide.lookAt);
  const tgtPos = curPos.clone();
  const tgtLook = curLook.clone();
  let curFov = PRESETS.wide.fov;
  let tgtFov = PRESETS.wide.fov;
  let swayX = PRESETS.wide.swayX;
  let swaySpeed = PRESETS.wide.swaySpeed;
  let blendRate = 2.6;

  camera.position.copy(curPos);
  camera.lookAt(curLook);

  function setPreset(cfg = {}, immediate = false) {
    const base = PRESETS[cfg.preset] || PRESETS.wide;
    const pos = cfg.position || base.position;
    const look = cfg.lookAt || base.lookAt;
    tgtPos.set(pos[0], pos[1], pos[2]);
    tgtLook.set(look[0], look[1], look[2]);
    tgtFov = cfg.fov ?? base.fov;
    swayX = cfg.swayX ?? base.swayX;
    swaySpeed = cfg.swaySpeed ?? base.swaySpeed;
    blendRate = cfg.transitionSpeed ?? 2.8;

    if (immediate) {
      curPos.copy(tgtPos);
      curLook.copy(tgtLook);
      curFov = tgtFov;
      camera.fov = curFov;
      camera.position.copy(curPos);
      camera.lookAt(curLook);
      camera.updateProjectionMatrix();
    }
  }

  function resize(w, h) {
    camera.aspect = Math.max(1, w) / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  function update(dt, elapsedSec, followTarget = null) {
    const k = 1 - Math.exp(-blendRate * dt);
    if (followTarget) {
      // Kamera follow tipis: menggeser lookAt X sedikit mengikuti posisi karakter
      tgtLook.x = THREE.MathUtils.clamp(followTarget.x * 0.18, -0.8, 0.8);
    }
    curPos.lerp(tgtPos, k);
    curLook.lerp(tgtLook, k);
    curFov = THREE.MathUtils.lerp(curFov, tgtFov, k);

    camera.position.set(
      curPos.x + Math.sin(elapsedSec * swaySpeed) * swayX,
      curPos.y,
      curPos.z,
    );
    camera.lookAt(curLook);
    if (Math.abs(camera.fov - curFov) > 0.01) {
      camera.fov = curFov;
      camera.updateProjectionMatrix();
    }
  }

  return {
    camera,
    setPreset,
    resize,
    update,
  };
}
