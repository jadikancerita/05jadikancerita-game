// Master Animation Library — murni menghitung target pose (non-destruktif).
// POC menyediakan: idle & run. Animasi lanjutan (walk, jump, sit, turn, gesture)
// cukup didaftarkan via registerAnimation() tanpa menyentuh character-master.js.

export const POSE_KEYS = [
  'hipsY', 'hipsRotX', 'hipsRotY', 'hipsRotZ',
  'torsoRotX', 'torsoRotY', 'torsoRotZ',
  'neckRotX', 'neckRotY', 'neckRotZ',
  'headRotX', 'headRotY', 'headRotZ',
  'armLShoulderX', 'armLShoulderZ',
  'armRShoulderX', 'armRShoulderZ',
  'armLElbowX', 'armRElbowX',
  'armLHandX', 'armRHandX',
  'legLHipX', 'legRHipX',
  'legLKneeX', 'legRKneeX',
  'legLFootX', 'legRFootX',
];

export function createZeroPose() {
  const pose = {};
  for (const k of POSE_KEYS) pose[k] = 0;
  return pose;
}

const registry = new Map();

export function registerAnimation(id, def) {
  registry.set(id, def);
}

// 1. IDLE: napas lembut, tangan rileks, kaki menapak mantap
registerAnimation('idle', {
  id: 'idle',
  defaultSpeed: 1.0,
  worldScrollSpeed: 0.0,
  sample(t) {
    const breath = Math.sin(t * 2.1);
    const sway = Math.sin(t * 0.95);
    const pose = createZeroPose();
    pose.hipsY = breath * 0.015;
    pose.torsoRotX = breath * 0.02;
    pose.torsoRotZ = sway * 0.012;
    pose.headRotX = -breath * 0.022;
    pose.headRotY = Math.sin(t * 0.6) * 0.08;
    pose.headRotZ = -sway * 0.015;

    pose.armLShoulderZ = -0.09 - breath * 0.018;
    pose.armRShoulderZ = 0.09 + breath * 0.018;
    pose.armLShoulderX = Math.sin(t * 1.1) * 0.04;
    pose.armRShoulderX = -Math.sin(t * 1.1) * 0.04;
    pose.armLElbowX = -0.14;
    pose.armRElbowX = -0.14;
    pose.armLHandX = 0.08;
    pose.armRHandX = 0.08;
    return pose;
  },
});

// 2. RUN: diadaptasi dari siklus sinus city_parallax_runner.html
registerAnimation('run', {
  id: 'run',
  defaultSpeed: 9.1,
  worldScrollSpeed: 4.2,
  sample(t) {
    const lift = Math.max(0, Math.cos(t * 2));
    const pose = createZeroPose();
    pose.hipsY = lift * 0.12;
    pose.torsoRotX = 0.14 + Math.sin(t * 2) * 0.03;
    pose.torsoRotZ = Math.sin(t * 2) * 0.02;
    pose.headRotX = -0.10 - Math.sin(t * 2) * 0.02;
    pose.headRotZ = -Math.sin(t * 2) * 0.02;

    pose.legLHipX = Math.sin(t) * 0.82;
    pose.legRHipX = Math.sin(t + Math.PI) * 0.82;
    pose.legLKneeX = Math.max(0, -Math.sin(t + 0.45)) * 1.08;
    pose.legRKneeX = Math.max(0, -Math.sin(t + Math.PI + 0.45)) * 1.08;
    pose.legLFootX = -0.16 - Math.max(0, Math.sin(t)) * 0.23;
    pose.legRFootX = -0.16 - Math.max(0, Math.sin(t + Math.PI)) * 0.23;

    pose.armLShoulderX = -Math.sin(t + 0.18) * 0.76;
    pose.armRShoulderX = -Math.sin(t + Math.PI + 0.18) * 0.76;
    pose.armLShoulderZ = -0.05;
    pose.armRShoulderZ = 0.05;
    pose.armLElbowX = -0.18 - Math.max(0, Math.sin(t + 0.6)) * 0.68;
    pose.armRElbowX = -0.18 - Math.max(0, Math.sin(t + Math.PI + 0.6)) * 0.68;
    pose.armLHandX = 0.12 + Math.sin(t + 0.7) * 0.12;
    pose.armRHandX = 0.12 + Math.sin(t + Math.PI + 0.7) * 0.12;
    return pose;
  },
});

export function getAnimation(id) {
  return registry.get(id) || registry.get('idle');
}

export function listAnimations() {
  return Array.from(registry.keys());
}

export function createPoseBlender(initialAnimId = 'idle') {
  let currentId = initialAnimId;
  let animPhase = 0;
  let speedOverride = null;
  const currentPose = createZeroPose();
  let blendRate = 9.0;

  return {
    setAnimation(id, opts = {}) {
      if (!registry.has(id)) return;
      if (id !== currentId) {
        currentId = id;
        if (opts.resetPhase) animPhase = 0;
      }
      speedOverride = opts.speed ?? null;
      blendRate = opts.blendRate ?? 9.0;
    },
    getAnimationId: () => currentId,
    getScrollSpeed() {
      const def = getAnimation(currentId);
      const scale = speedOverride ? speedOverride / def.defaultSpeed : 1;
      return def.worldScrollSpeed * scale;
    },
    update(dt) {
      const def = getAnimation(currentId);
      const speed = speedOverride ?? def.defaultSpeed;
      animPhase += dt * speed;
      const target = def.sample(animPhase);
      const k = 1 - Math.exp(-blendRate * dt);
      for (const key of POSE_KEYS) {
        currentPose[key] += (target[key] - currentPose[key]) * k;
      }
      return currentPose;
    },
  };
}
