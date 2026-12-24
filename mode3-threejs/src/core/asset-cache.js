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

  function getVertexStandardMaterial(roughness = 0.8, metalness = 0.04, extra = {}) {
    const key = `vstd:${roughness}:${metalness}:${extra.emissive ?? ''}:${extra.emissiveIntensity ?? 0}:${extra.transparent ?? false}:${extra.opacity ?? 1}`;
    if (!materials.has(key)) {
      const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness, metalness, ...extra });
      m.userData.shared = true;
      materials.set(key, m);
    }
    return materials.get(key);
  }

  function getVertexBasicMaterial(extra = {}) {
    const key = `vbasic:${extra.transparent ?? false}:${extra.opacity ?? 1}:${extra.depthWrite ?? true}`;
    if (!materials.has(key)) {
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, ...extra });
      m.userData.shared = true;
      materials.set(key, m);
    }
    return materials.get(key);
  }

  function mergeColoredBoxes(parent, parts, opts = {}) {
    const srcPos = unitBox.attributes.position, srcNorm = unitBox.attributes.normal;
    const srcUv = unitBox.attributes.uv, srcIdx = unitBox.index;
    const vCount = srcPos.count, iCount = srcIdx.count;
    const positions = new Float32Array(vCount * parts.length * 3);
    const normals = new Float32Array(vCount * parts.length * 3);
    const uvs = new Float32Array(vCount * parts.length * 2);
    const colors = new Float32Array(vCount * parts.length * 3);
    const indices = new Uint16Array(iCount * parts.length);
    const m4 = new THREE.Matrix4(), nm = new THREE.Matrix3();
    const q = new THREE.Quaternion(), eu = new THREE.Euler();
    const pv = new THREE.Vector3(), sv = new THREE.Vector3(), tv = new THREE.Vector3();
    parts.forEach((p, idx) => {
      const vo = idx * vCount, io = idx * iCount;
      pv.set(p.x ?? 0, p.y ?? 0, p.z ?? 0);
      eu.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
      q.setFromEuler(eu); sv.set(p.w, p.h, p.d);
      m4.compose(pv, q, sv); nm.getNormalMatrix(m4);
      const col = p.mat.color;
      for (let i = 0; i < vCount; i++) {
        tv.fromBufferAttribute(srcPos, i).applyMatrix4(m4);
        positions[(vo + i) * 3] = tv.x;
        positions[(vo + i) * 3 + 1] = tv.y;
        positions[(vo + i) * 3 + 2] = tv.z;
        tv.fromBufferAttribute(srcNorm, i).applyMatrix3(nm).normalize();
        normals[(vo + i) * 3] = tv.x;
        normals[(vo + i) * 3 + 1] = tv.y;
        normals[(vo + i) * 3 + 2] = tv.z;
        uvs[(vo + i) * 2] = srcUv.getX(i);
        uvs[(vo + i) * 2 + 1] = srcUv.getY(i);
        colors[(vo + i) * 3] = col.r;
        colors[(vo + i) * 3 + 1] = col.g;
        colors[(vo + i) * 3 + 2] = col.b;
      }
      for (let i = 0; i < iCount; i++) indices[io + i] = srcIdx.getX(i) + vo;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    geo.userData.owned = true;
    const mat = opts.basic
      ? getVertexBasicMaterial(opts.extra)
      : getVertexStandardMaterial(opts.roughness ?? 0.8, opts.metalness ?? 0.04, opts.extra);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = opts.cast ?? true;
    mesh.receiveShadow = opts.receive ?? true;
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
      if (node.isLight) {
        if (node.shadow?.map) { node.shadow.map.dispose(); node.shadow.map = null; }
        if (typeof node.dispose === 'function') node.dispose();
      }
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
    getVertexStandardMaterial,
    getVertexBasicMaterial,
    mergeColoredBoxes,
    loadImageTexture,
    disposeObject3D,
    disposeAll,
  };
}
