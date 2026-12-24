#!/usr/bin/env bash
set -euo pipefail
mkdir -p vendor/three
echo "Mengunduh Three.js r160.0 (module min) ke vendor/three/three.module.min.js ..."
curl -fsSL "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js" -o vendor/three/three.module.min.js
python3 - <<'PY'
with open("index.html", "r", encoding="utf-8") as f:
    src = f.read()
old = '"three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"'
new = '"three": "./vendor/three/three.module.min.js"'
assert old in src, "Baris importmap CDN tidak ditemukan di index.html"
with open("index.html", "w", encoding="utf-8") as f:
    f.write(src.replace(old, new, 1))
print("OK: index.html sekarang memakai Three.js lokal (bebas CDN).")
PY
echo "STATUS: BERHASIL"
