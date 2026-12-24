import { createEngine } from './core/engine.js';
import { createAssetCache } from './core/asset-cache.js';
import { createSceneManager } from './core/scene-manager.js';
import { createCameraController } from './core/camera-controller.js';
import { createHudOverlay } from './core/hud-overlay.js';
import { MASTER_CHARACTER_V1 } from './characters/character-config.js';
import { createCharacter } from './characters/character-master.js';
import { createPoseBlender } from './characters/animation-library.js';
import { createExpressionController } from './characters/expression-library.js';
import { createParallaxEngine } from './environments/parallax-engine.js';
import { cityNightEnvironment } from './environments/city-night.js';
import { villageDayEnvironment } from './environments/village-day.js';
import { createEpisodeRunner } from './episodes/episode-runner.js';
import { EPISODE_001 } from './episodes/episode-001.js';

const frameEl = document.getElementById('frame');
const stageEl = document.getElementById('stage');
const errorBox = document.getElementById('error-box');

try {
  // Default balanced; user bisa klik QLT: LOW di HUD untuk HP ringan
  const engine = createEngine(stageEl, frameEl, 'balanced');
  const assetCache = createAssetCache();
  const sceneManager = createSceneManager(engine.scene, assetCache);
  const cameraController = createCameraController(frameEl);
  engine.setCamera(cameraController.camera);
  engine.setOnResize((w, h) => cameraController.resize(w, h));

  // Daftarkan environment 2D parallax yang dapat dipertukarkan
  const parallaxEngine = createParallaxEngine(sceneManager, assetCache);
  parallaxEngine.registerEnvironment(cityNightEnvironment);
  parallaxEngine.registerEnvironment(villageDayEnvironment);

  // Buat SATU instance Master Character v1 (tidak pernah di-rebuild saat BG berganti)
  const character = createCharacter(MASTER_CHARACTER_V1, assetCache);
  sceneManager.slots.characters.add(character.root);

  const poseBlender = createPoseBlender('run');
  const exprController = createExpressionController('focused');

  let runner = null;
  const hud = createHudOverlay({
    onToggleAuto: () => runner?.setAutoMode(!runner.isAutoMode()),
    onSelectBg: (bgId) => runner?.forceBackground(bgId),
    onSelectAnim: (animId) => runner?.forceAnimation(animId),
    onTogglePause: () => {
      const next = !engine.isPaused();
      engine.setPaused(next);
      hud.syncButtons({
        autoMode: runner?.isAutoMode() ?? true,
        bgId: runner?.getActiveBgId() ?? 'city-night',
        animId: runner?.getActiveAnimId() ?? 'run',
        paused: next,
        qualityLabel: engine.getQuality().label,
      });
    },
    onToggleQuality: () => {
      const next = engine.getQuality().id === 'balanced' ? 'low' : 'balanced';
      const q = engine.setQuality(next);
      runner?.refreshQuality();
      hud.syncButtons({
        autoMode: runner?.isAutoMode() ?? true,
        bgId: runner?.getActiveBgId() ?? 'city-night',
        animId: runner?.getActiveAnimId() ?? 'run',
        paused: engine.isPaused(),
        qualityLabel: q.label,
      });
    },
  });

  runner = createEpisodeRunner({
    sceneManager,
    parallaxEngine,
    cameraController,
    character,
    poseBlender,
    exprController,
    assetCache,
    hud,
    getQuality: () => engine.getQuality(),
    getPaused: () => engine.isPaused(),
    onForceRender: () => engine.renderOnce(),
  });

  runner.load(EPISODE_001);
  hud.syncButtons({
    autoMode: true,
    bgId: runner.getActiveBgId(),
    animId: runner.getActiveAnimId(),
    paused: false,
    qualityLabel: engine.getQuality().label,
  });

  let debugTick = 0;
  engine.setOnTick((dt, t) => {
    runner.update(dt, t);
    debugTick += dt;
    if (debugTick >= 0.25) {
      debugTick = 0;
      hud.updateDebug(
        engine.getStats(),
        runner.getActiveBgId(),
        runner.getActiveAnimId(),
        engine.getQuality().id,
      );
    }
  });

  engine.renderOnce();
  engine.start();

  window.addEventListener('beforeunload', () => {
    runner.dispose();
    parallaxEngine.unmount();
    character.dispose();
    sceneManager.dispose();
    assetCache.disposeAll();
    engine.dispose();
  });
} catch (error) {
  console.error('[Jadikan Cerita Studio]', error);
  errorBox.classList.add('show');
  errorBox.innerHTML =
    'Adegan Three.js gagal dimuat.<br><small>' +
    String(error?.message || error) +
    '</small><br><br><small>Pastikan file dibuka melalui HTTP server / GitHub Pages (bukan file://).</small>';
}
