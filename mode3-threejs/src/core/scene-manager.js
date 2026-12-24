import * as THREE from 'three';

// Mengelola slot scene terpisah agar background, lighting, properti, dan karakter
// tidak pernah terikat satu sama lain.
export function createSceneManager(scene, assetCache) {
  const slots = {
    lighting: new THREE.Group(),
    background: new THREE.Group(),
    props: new THREE.Group(),
    characters: new THREE.Group(),
    foreground: new THREE.Group(),
  };

  Object.entries(slots).forEach(([name, group]) => {
    group.name = `slot:${name}`;
    scene.add(group);
  });

  function clearSlot(name) {
    const group = slots[name];
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children.pop();
      assetCache.disposeObject3D(child);
    }
  }

  function applyLighting(preset, quality) {
    clearSlot('lighting');
    if (!preset) return;

    scene.background = new THREE.Color(preset.background ?? 0x071326);
    if (preset.fog) {
      scene.fog = new THREE.FogExp2(preset.fog.color, preset.fog.density);
    } else {
      scene.fog = null;
    }

    const hemi = new THREE.HemisphereLight(
      preset.hemi?.sky ?? 0xffffff,
      preset.hemi?.ground ?? 0x222233,
      preset.hemi?.intensity ?? 1.0,
    );
    slots.lighting.add(hemi);

    if (preset.key) {
      const key = new THREE.DirectionalLight(preset.key.color, preset.key.intensity);
      key.position.set(...preset.key.position);
      key.castShadow = Boolean(quality?.shadows);
      const mapSize = quality?.shadowMapSize ?? 512;
      key.shadow.mapSize.set(mapSize, mapSize);
      key.shadow.camera.left = -7;
      key.shadow.camera.right = 7;
      key.shadow.camera.top = 9;
      key.shadow.camera.bottom = -3;
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 36;
      key.shadow.bias = -0.0006;
      slots.lighting.add(key);
    }

    if (preset.rim) {
      const rim = new THREE.DirectionalLight(preset.rim.color, preset.rim.intensity);
      rim.position.set(...preset.rim.position);
      rim.castShadow = false;
      slots.lighting.add(rim);
    }
  }

  function dispose() {
    Object.keys(slots).forEach(clearSlot);
  }

  return {
    slots,
    clearSlot,
    applyLighting,
    dispose,
  };
}
