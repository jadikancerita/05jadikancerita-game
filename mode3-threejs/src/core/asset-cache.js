import * as THREE from 'three';

// Shared cache untuk mencegah duplikasi BoxGeometry, Material, dan CanvasTexture glow
// pada browser Android. Objek yang di-cache TIDAK dibuang oleh disposeObject3D().
export function createAssetCache() {
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  unitBox.userData.shared = true;

  const materials = new Map();
  const glowTextures = new Map();
  const imageTextures = new Map();
  const textureLoader = new THREE.TextureLoader();

  function getStandardMaterial(color, roughness = 0.82, metalness = 0.08, extra = {}) {
    const key = `std:${color}:${roughness}:${metalness}:${extra.emissive ?? ''}:${extra.emissiveIntensity ?? 0}:${extra.transparent ?? false}:${extra.opacity ?? 1}`;
    if (!materials.has(key)) {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
      m.userData.shared = true;
      materials.set(key, m);
    }
    return materials.get(key);
  }

  function getBasicMaterial(color, extra = {}) {
    const key = `basic:${color}:${extra.transparent ?? false}:${extra.opacity ?? 1}:${extra.depthWrite ?? true}`;
    if (!materials.has(key)) {
      const m = new THREE.MeshBasicMaterial({ color, ...extra });
      m.userData.shared = true;
      materials.set(key, m);
    }
    return materials.get(key);
  }

  function getGlowTexture(hexColor) {
    const key = String(hexColor).toLowerCase();
    if (!glowTextures.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      grad.addColorStop(0, hexColor);
      grad.addColorStop(0.24, hexColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.userData.shared = true;
      glowTextures.set(key, tex);
    }
    return glowTextures.get(key);
  }

  function makeGlowSprite(hexColor, size, opacity = 0.55) {
    const tex = getGlowTexture(hexColor);
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    // SpriteMaterial unik agar opacity tiap sprite bisa dianimasikan independen,
    // sementara tekstur tetap shared.
    mat.userData.owned = true;
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(size, size, 1);
    return sprite;
  }

  function cube(parent, w, h, d, material, x = 0, y = 0, z = 0, cast = true, receive = true) {
    const mesh = new THREE.Mesh(unitBox, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  function loadImageTexture(url) {
    if (!imageTextures.has(url)) {
      const tex = textureLoader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.userData.shared = true;
      imageTextures.set(url, tex);
    }
    return imageTextures.get(url);
  }

  function disposeObject3D(root) {
    if (!root) return;
    root.traverse((node) => {
      if (node.geometry && !node.geometry.userData?.shared) {
        node.geometry.dispose();
      }
      const mats = Array.isArray(node.material) ? node.material : (node.material ? [node.material] : []);
      for (const m of mats) {
        if (!m || m.userData?.shared) continue;
        if (m.map && !m.map.userData?.shared && m.map.userData?.owned !== false) {
          m.map.dispose();
        }
        m.dispose();
      }
    });
  }

  function disposeAll() {
    for (const m of materials.values()) m.dispose();
    for (const t of glowTextures.values()) t.dispose();
    for (const t of imageTextures.values()) t.dispose();
    materials.clear();
    glowTextures.clear();
    imageTextures.clear();
    unitBox.dispose();
  }

  return {
    unitBox,
    getStandardMaterial,
    getBasicMaterial,
    getGlowTexture,
    makeGlowSprite,
    cube,
    loadImageTexture,
    disposeObject3D,
    disposeAll,
  };
}
