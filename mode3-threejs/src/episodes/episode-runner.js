import { createProp } from '../properties/property-library.js';

// Menjalankan episode berbasis data (tanpa kode THREE.* di file episode).
// Membandingkan state adegan baru vs lama sehingga instance Master Character
// TIDAK PERNAH dibuat ulang ketika background/properti/animasi berpindah.
export function createEpisodeRunner(deps) {
  const {
    sceneManager,
    parallaxEngine,
    cameraController,
    character,
    poseBlender,
    exprController,
    assetCache,
    hud,
    getQuality,
    getPaused,
    onForceRender,
  } = deps;

  let episode = null;
  let elapsed = 0;
  let currentSceneIdx = -1;
  let autoMode = true;
  let activeProps = [];
  let manualBg = null;
  let manualAnim = null;
  let fadeTimer = 0;
  let fadePendingBg = null;

  function clearProps() {
    activeProps = [];
    sceneManager.clearSlot('props');
  }

  function mountProps(propDefs = []) {
    clearProps();
    const quality = getQuality();
    for (const def of propDefs) {
      const prop = createProp(def.type, def, assetCache, quality);
      sceneManager.slots.props.add(prop.group);
      activeProps.push(prop);
    }
  }

  function applyScene(sc, immediate = false) {
    const targetBg = manualBg ?? sc.backgroundId;
    const prevBg = parallaxEngine.getCurrentId();

    const doSwitch = () => {
      parallaxEngine.mount(targetBg, getQuality());
      mountProps(sc.props || []);
      hud.setStatus(`${episode.title} • ${sc.label}`);
      hud.setSubtitle(sc.subtitle || '');
    };

    if (!immediate && prevBg && prevBg !== targetBg && sc.transition === 'fade') {
      fadeTimer = 0.24;
      fadePendingBg = doSwitch;
      hud.setFadeOpacity(1);
    } else {
      doSwitch();
      hud.setFadeOpacity(0);
    }

    const charCfg = sc.characterState || {};
    const [cx, cy, cz] = charCfg.position || [-1.2, 0, 2.2];
    character.root.position.set(cx, cy, cz);
    character.root.rotation.y = charCfg.facingYaw ?? 0.82;

    const animId = manualAnim ?? charCfg.animationId ?? 'idle';
    poseBlender.setAnimation(animId, { speed: charCfg.speed });
    exprController.setExpression(charCfg.expressionId ?? 'normal');

    cameraController.setPreset(sc.camera || { preset: 'wide' }, immediate);
  }

  function load(episodeDef) {
    episode = episodeDef;
    elapsed = 0;
    currentSceneIdx = 0;
    manualBg = null;
    manualAnim = null;
    applyScene(episode.scenes[0], true);
    hud.syncButtons({
      autoMode,
      bgId: parallaxEngine.getCurrentId(),
      animId: poseBlender.getAnimationId(),
    });
  }

  function getActiveScene() {
    if (!episode) return null;
    return episode.scenes[Math.max(0, currentSceneIdx)];
  }

  function setAutoMode(flag) {
    autoMode = Boolean(flag);
    if (autoMode) {
      manualBg = null;
      manualAnim = null;
      const sc = getActiveScene();
      if (sc) applyScene(sc, false);
    }
    hud.syncButtons({
      autoMode,
      bgId: manualBg ?? parallaxEngine.getCurrentId(),
      animId: manualAnim ?? poseBlender.getAnimationId(),
    });
  }

  function forceBackground(bgId) {
    autoMode = false;
    manualBg = bgId;
    const sc = getActiveScene();
    // Ambil prop yang cocok untuk background tersebut dari episode
    const matchingScene = episode?.scenes.find((s) => s.backgroundId === bgId) || sc;
    const doBg = () => {
      parallaxEngine.mount(bgId, getQuality());
      mountProps(matchingScene?.props || []);
      hud.setStatus(`MANUAL • ${bgId}`);
      hud.setSubtitle(matchingScene?.subtitle || '');
    };
    if (getPaused?.()) {
      fadeTimer = 0; fadePendingBg = null;
      doBg(); hud.setFadeOpacity(0); onForceRender?.();
    } else {
      fadeTimer = 0.2; fadePendingBg = doBg; hud.setFadeOpacity(1);
    }
    hud.syncButtons({
      autoMode,
      bgId: manualBg,
      animId: poseBlender.getAnimationId(),
    });
  }

  function forceAnimation(animId) {
    autoMode = false;
    manualAnim = animId;
    poseBlender.setAnimation(animId);
    if (getPaused?.()) onForceRender?.();
    hud.syncButtons({
      autoMode,
      bgId: parallaxEngine.getCurrentId(),
      animId: manualAnim,
    });
  }

  function refreshQuality() {
    const bgId = parallaxEngine.getCurrentId();
    if (!bgId) return;
    parallaxEngine.unmount();
    parallaxEngine.mount(bgId, getQuality());
    const active = getActiveScene();
    const sc = (active && active.backgroundId === bgId)
      ? active
      : (episode?.scenes.find((s) => s.backgroundId === bgId) || active);
    mountProps(sc?.props || []);
    if (getPaused?.()) onForceRender?.();
  }

  function update(dt, wallTimeSec) {
    if (!episode) return;

    if (fadeTimer > 0) {
      fadeTimer -= dt;
      if (fadeTimer <= 0.12 && fadePendingBg) {
        const fn = fadePendingBg;
        fadePendingBg = null;
        fn();
      }
      if (fadeTimer <= 0) {
        fadeTimer = 0;
        hud.setFadeOpacity(0);
      }
    }

    if (autoMode) {
      elapsed += dt;
      if (elapsed >= episode.durationSec) {
        elapsed = elapsed % episode.durationSec;
      }
      hud.setProgress(elapsed / episode.durationSec);

      const nextIdx = episode.scenes.findIndex((s) => elapsed >= s.startSec && elapsed < s.endSec);
      if (nextIdx !== -1 && nextIdx !== currentSceneIdx) {
        currentSceneIdx = nextIdx;
        applyScene(episode.scenes[nextIdx], false);
        hud.syncButtons({
          autoMode,
          bgId: parallaxEngine.getCurrentId(),
          animId: poseBlender.getAnimationId(),
        });
      }
    }

    const pose = poseBlender.update(dt);
    character.applyPose(pose);
    character.applyExpression(exprController.update(dt));

    const scrollSpeed = poseBlender.getScrollSpeed();
    const deltaWorld = scrollSpeed * dt;
    parallaxEngine.update(deltaWorld, dt);

    for (const p of activeProps) {
      if (p.scrollMode === 'world' && p.wrapRange) {
        p.group.position.x -= deltaWorld;
        if (p.group.position.x < p.wrapRange[0]) p.group.position.x += p.wrapRange[1] - p.wrapRange[0];
      }
      p.update(dt, wallTimeSec);
    }

    cameraController.update(dt, wallTimeSec, character.root.position);
  }

  return {
    load,
    update,
    setAutoMode,
    isAutoMode: () => autoMode,
    forceBackground,
    forceAnimation,
    refreshQuality,
    getActiveBgId: () => parallaxEngine.getCurrentId(),
    getActiveAnimId: () => poseBlender.getAnimationId(),
    dispose: clearProps,
  };
}
