import * as THREE from 'three';

// Builder Master Character 3D procedural berbasis hierarchical rig.
// Seluruh rest pose bernilai rotasi (0, 0, 0) sehingga identitas & proporsi
// tetap konsisten di animasi apa pun dan tidak terikat background mana pun.
export function createCharacter(config, cache) {
  const { palette, proportions, shadow: shadowCfg } = config;
  const std = (color, r = 0.82, m = 0.04) => cache.getStandardMaterial(color, r, m);

  const mats = {
    peci: std(palette.peci, 0.67, 0.04),
    peciAlt: std(palette.peciAlt, 0.7, 0.04),
    skin: std(palette.skin, 0.78, 0.02),
    skinLight: std(palette.skinLight, 0.72, 0.02),
    hair: std(palette.hair, 0.92, 0.01),
    shirt: std(palette.shirt, 0.86, 0.05),
    shirtLight: std(palette.shirtLight, 0.76, 0.08),
    shirtPocket: std(palette.shirtPocket, 0.88, 0.04),
    collarDark: std(palette.collarDark, 0.85, 0.05),
    pants: std(palette.pants, 0.82, 0.02),
    sole: std(palette.sandalSole, 0.88, 0.02),
    strap: std(palette.sandalStrap, 0.86, 0.03),
    eyeWhite: std(palette.eyeWhite, 0.4, 0.02),
    eyeDark: std(palette.eyeDark, 0.42, 0.02),
  };

  const root = new THREE.Group();
  root.name = `char:${config.id}`;

  // Bayangan kontak kaki menjadi anak root agar selalu ikut bergerak bersama karakter
  const shadowGeo = new THREE.CircleGeometry(shadowCfg.radius, 24);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x050910,
    transparent: true,
    opacity: shadowCfg.baseOpacity,
    depthWrite: false,
  });
  shadowMat.userData.owned = true;
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.015, 0);
  contactShadow.scale.set(shadowCfg.baseScaleX, shadowCfg.baseScaleY, 1);
  root.add(contactShadow);

  // Hips adalah pusat gravitasi rig (memudahkan walk, run, sit, jump)
  const hips = new THREE.Group();
  hips.name = 'hips';
  hips.position.set(0, proportions.hipHeight, 0);
  root.add(hips);

  // Torso (anak hips)
  const torso = new THREE.Group();
  torso.name = 'torso';
  torso.position.set(0, proportions.torsoOffsetY, 0);
  hips.add(torso);

  cache.mergeColoredBoxes(torso, [
    { w: 0.91, h: 1.03, d: 0.58, mat: mats.shirt, y: -0.05 },
    { w: 0.42, h: 0.12, d: 0.60, mat: mats.shirtLight, y: 0.48, z: 0.015 },
    { w: 0.22, h: 0.18, d: 0.60, mat: mats.collarDark, y: 0.34, z: 0.012 },
    { w: 0.17, h: 0.13, d: 0.025, mat: mats.shirtPocket, x: -0.20, y: 0.04, z: 0.305 },
    { w: 0.17, h: 0.13, d: 0.025, mat: mats.shirtPocket, x: 0.20, y: 0.04, z: 0.305 },
    { w: 0.22, h: 0.20, d: 0.03, mat: mats.shirtLight, x: -0.32, y: 0.29, z: 0.30 },
    { w: 0.94, h: 0.12, d: 0.61, mat: mats.shirt, y: -0.57 },
  ], { roughness: 0.85, metalness: 0.05 });

  // Neck & Head
  const neck = new THREE.Group();
  neck.name = 'neck';
  neck.position.set(0, proportions.neckOffsetY, 0.015);
  torso.add(neck);

  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0, proportions.headOffsetY, 0);
  neck.add(head);

  // Kepala, rambut, dan peci digabung di bawah (1 draw call)

  // Node wajah bernama agar ekspresi tidak mengubah mesh kepala
  const faceGroup = new THREE.Group();
  faceGroup.name = 'face';
  head.add(faceGroup);

  const browL = cache.cube(faceGroup, 0.19, 0.075, 0.045, mats.hair, -0.22, 0.25, 0.425, false, false);
  const browR = cache.cube(faceGroup, 0.19, 0.075, 0.045, mats.hair, 0.22, 0.25, 0.425, false, false);
  const eyeL = cache.cube(faceGroup, 0.14, 0.19, 0.045, mats.eyeWhite, -0.22, 0.08, 0.435, false, false);
  const eyeR = cache.cube(faceGroup, 0.14, 0.19, 0.045, mats.eyeWhite, 0.22, 0.08, 0.435, false, false);
  const pupilL = cache.cube(faceGroup, 0.075, 0.12, 0.025, mats.eyeDark, -0.205, 0.075, 0.462, false, false);
  const pupilR = cache.cube(faceGroup, 0.075, 0.12, 0.025, mats.eyeDark, 0.235, 0.075, 0.462, false, false);
  const nose = cache.cube(faceGroup, 0.11, 0.14, 0.13, mats.skin, 0, -0.10, 0.45, false, false);
  const mouth = cache.cube(faceGroup, 0.17, 0.035, 0.035, mats.eyeDark, 0, -0.28, 0.431, false, false);

  cache.mergeColoredBoxes(head, [
    { w: 0.97, h: 0.91, d: 0.82, mat: mats.skinLight, y: 0.08 },
    { w: 0.99, h: 0.25, d: 0.84, mat: mats.hair, y: 0.45, z: -0.025 },
    { w: 0.13, h: 0.48, d: 0.75, mat: mats.hair, x: -0.48, y: 0.03, z: -0.015 },
    { w: 0.13, h: 0.48, d: 0.75, mat: mats.hair, x: 0.48, y: 0.03, z: -0.015 },
    { w: 0.16, h: 0.27, d: 0.12, mat: mats.hair, x: -0.41, y: -0.34, z: 0.34 },
    { w: 0.16, h: 0.27, d: 0.12, mat: mats.hair, x: 0.41, y: -0.34, z: 0.34 },
    { w: 0.97, h: 0.56, d: 0.11, mat: mats.hair, y: 0.12, z: -0.39 },
    { w: 1.12, h: 0.18, d: 0.94, mat: mats.peci, y: 0.58, z: -0.015 },
    { w: 1.01, h: 0.16, d: 0.87, mat: mats.peciAlt, y: 0.73, z: -0.02 },
    { w: 0.83, h: 0.11, d: 0.72, mat: mats.peci, y: 0.855, z: -0.03 },
    { w: 0.48, h: 0.06, d: 0.46, mat: mats.peciAlt, y: 0.94, z: -0.035 },
    { w: 0.68, h: 0.05, d: 0.08, mat: mats.peci, y: 0.59, z: 0.46 },
  ], { roughness: 0.80, metalness: 0.03 });

  function buildArm(side) {
    const tag = side < 0 ? 'L' : 'R';
    const shoulder = new THREE.Group();
    shoulder.name = `shoulder${tag}`;
    shoulder.position.set(side * proportions.shoulderX, proportions.shoulderY, 0);
    torso.add(shoulder);
    // Lengan kaus pendek
    cache.cube(shoulder, 0.34, 0.42, 0.40, mats.shirtLight, 0, -0.17, 0);

    const upperArm = new THREE.Group();
    upperArm.name = `upperArm${tag}`;
    upperArm.position.set(0, -0.34, 0);
    shoulder.add(upperArm);
    cache.cube(upperArm, 0.27, 0.48, 0.28, mats.skinLight, 0, -0.23, 0);

    const lowerArm = new THREE.Group();
    lowerArm.name = `lowerArm${tag}`;
    lowerArm.position.set(0, -0.45, 0);
    upperArm.add(lowerArm);
    cache.cube(lowerArm, 0.25, 0.43, 0.26, mats.skin, 0, -0.21, 0.015);

    const hand = new THREE.Group();
    hand.name = `hand${tag}`;
    hand.position.set(0, -0.43, 0.02);
    lowerArm.add(hand);
    cache.cube(hand, 0.28, 0.25, 0.27, mats.skinLight, 0, -0.08, 0.035);

    return { shoulder, upperArm, lowerArm, hand };
  }

  function buildLeg(side) {
    const tag = side < 0 ? 'L' : 'R';
    const hip = new THREE.Group();
    hip.name = `hip${tag}`;
    hip.position.set(side * proportions.hipSpreadX, 0, 0);
    hips.add(hip);

    const upperLeg = new THREE.Group();
    upperLeg.name = `upperLeg${tag}`;
    hip.add(upperLeg);
    cache.cube(upperLeg, 0.36, 0.58, 0.36, mats.pants, 0, -0.27, 0);

    const knee = new THREE.Group();
    knee.name = `knee${tag}`;
    knee.position.set(0, -0.53, 0);
    upperLeg.add(knee);

    const lowerLeg = new THREE.Group();
    lowerLeg.name = `lowerLeg${tag}`;
    knee.add(lowerLeg);
    cache.cube(lowerLeg, 0.31, 0.54, 0.32, mats.pants, 0, -0.25, 0);

    const foot = new THREE.Group();
    foot.name = `foot${tag}`;
    foot.position.set(0, -0.51, 0.015);
    lowerLeg.add(foot);
    cache.mergeColoredBoxes(foot, [
      { w: 0.39, h: 0.09, d: 0.58, mat: mats.sole, y: -0.035, z: 0.14 },
      { w: 0.31, h: 0.045, d: 0.48, mat: mats.strap, y: 0.035, z: 0.16 },
      { w: 0.075, h: 0.09, d: 0.22, mat: mats.skinLight, y: 0.085, z: 0.29 },
      { w: 0.045, h: 0.07, d: 0.25, mat: mats.strap, x: -0.12, y: 0.075, z: 0.18 },
      { w: 0.045, h: 0.07, d: 0.25, mat: mats.strap, x: 0.12, y: 0.075, z: 0.18 },
    ], { roughness: 0.86, metalness: 0.02 });

    return { hip, upperLeg, knee, lowerLeg, foot };
  }

  const armL = buildArm(-1);
  const armR = buildArm(1);
  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  const rig = {
    hips, torso, neck, head,
    armL, armR, legL, legR,
  };

  const face = {
    group: faceGroup,
    browL, browR, eyeL, eyeR, pupilL, pupilR, nose, mouth,
    rest: {
      browLY: 0.25, browRY: 0.25,
      mouthY: -0.28,
    },
  };

  function applyPose(pose) {
    if (!pose) return;
    hips.position.y = proportions.hipHeight + (pose.hipsY ?? 0);
    hips.rotation.set(pose.hipsRotX ?? 0, pose.hipsRotY ?? 0, pose.hipsRotZ ?? 0);
    torso.rotation.set(pose.torsoRotX ?? 0, pose.torsoRotY ?? 0, pose.torsoRotZ ?? 0);
    neck.rotation.set(pose.neckRotX ?? 0, pose.neckRotY ?? 0, pose.neckRotZ ?? 0);
    head.rotation.set(pose.headRotX ?? 0, pose.headRotY ?? 0, pose.headRotZ ?? 0);

    armL.shoulder.rotation.set(pose.armLShoulderX ?? 0, 0, pose.armLShoulderZ ?? 0);
    armR.shoulder.rotation.set(pose.armRShoulderX ?? 0, 0, pose.armRShoulderZ ?? 0);
    armL.lowerArm.rotation.x = pose.armLElbowX ?? 0;
    armR.lowerArm.rotation.x = pose.armRElbowX ?? 0;
    armL.hand.rotation.x = pose.armLHandX ?? 0;
    armR.hand.rotation.x = pose.armRHandX ?? 0;

    legL.hip.rotation.x = pose.legLHipX ?? 0;
    legR.hip.rotation.x = pose.legRHipX ?? 0;
    legL.knee.rotation.x = pose.legLKneeX ?? 0;
    legR.knee.rotation.x = pose.legRKneeX ?? 0;
    legL.foot.rotation.x = pose.legLFootX ?? 0;
    legR.foot.rotation.x = pose.legRFootX ?? 0;

    // Bayangan kaki mengikuti ketinggian hips
    const lift = Math.max(0, pose.hipsY ?? 0);
    contactShadow.scale.set(
      shadowCfg.baseScaleX + lift * 0.9,
      shadowCfg.baseScaleY + lift * 0.35,
      1,
    );
    shadowMat.opacity = Math.max(0.25, shadowCfg.baseOpacity - lift * 0.9);
  }

  function applyExpression(expr) {
    if (!expr) return;
    const blink = expr.eyeScaleY ?? 1;
    face.eyeL.scale.set(0.14, 0.19 * blink, 0.045);
    face.eyeR.scale.set(0.14, 0.19 * blink, 0.045);
    face.pupilL.scale.set(0.075, 0.12 * blink, 0.025);
    face.pupilR.scale.set(0.075, 0.12 * blink, 0.025);

    face.browL.position.y = face.rest.browLY + (expr.browOffsetY ?? 0);
    face.browR.position.y = face.rest.browRY + (expr.browOffsetY ?? 0);
    face.browL.rotation.z = expr.browTiltL ?? 0;
    face.browR.rotation.z = expr.browTiltR ?? 0;

    face.mouth.scale.set(0.17 * (expr.mouthScaleX ?? 1), 0.035 * (expr.mouthScaleY ?? 1), 0.035);
    face.mouth.position.y = face.rest.mouthY + (expr.mouthOffsetY ?? 0);
  }

  function dispose() {
    cache.disposeObject3D(root);
  }

  return {
    id: config.id,
    root,
    rig,
    face,
    applyPose,
    applyExpression,
    dispose,
  };
}
