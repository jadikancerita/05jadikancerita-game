export function createHudOverlay(handlers) {
  const statusText = document.getElementById('status-text');
  const debugBox = document.getElementById('debug-box');
  const safeZone = document.getElementById('safe-zone');
  const subtitle = document.getElementById('subtitle');
  const progressFill = document.getElementById('progress-fill');
  const fadeCurtain = document.getElementById('fade-curtain');
  const controls = document.getElementById('hud-controls');

  const btnMode = document.getElementById('btn-mode');
  const btnBgCity = document.getElementById('btn-bg-city');
  const btnBgVillage = document.getElementById('btn-bg-village');
  const btnAnimIdle = document.getElementById('btn-anim-idle');
  const btnAnimRun = document.getElementById('btn-anim-run');
  const btnPause = document.getElementById('btn-pause');
  const btnQuality = document.getElementById('btn-quality');
  const btnDebug = document.getElementById('btn-debug');
  const btnHud = document.getElementById('btn-hud');

  let debugEnabled = false;
  let hudCollapsed = false;

  btnMode.addEventListener('click', () => handlers.onToggleAuto?.());
  btnBgCity.addEventListener('click', () => handlers.onSelectBg?.('city-night'));
  btnBgVillage.addEventListener('click', () => handlers.onSelectBg?.('village-day'));
  btnAnimIdle.addEventListener('click', () => handlers.onSelectAnim?.('idle'));
  btnAnimRun.addEventListener('click', () => handlers.onSelectAnim?.('run'));
  btnPause.addEventListener('click', () => handlers.onTogglePause?.());
  btnQuality.addEventListener('click', () => handlers.onToggleQuality?.());
  btnDebug.addEventListener('click', () => {
    debugEnabled = !debugEnabled;
    debugBox.classList.toggle('show', debugEnabled);
    safeZone.classList.toggle('show', debugEnabled);
    btnDebug.textContent = debugEnabled ? 'DBG: ON' : 'DBG: OFF';
    btnDebug.classList.toggle('active', debugEnabled);
    btnDebug.classList.toggle('warn', debugEnabled);
  });
  btnHud.addEventListener('click', () => {
    hudCollapsed = !hudCollapsed;
    controls.classList.toggle('collapsed', hudCollapsed);
    btnHud.textContent = hudCollapsed ? 'UI ▲' : 'UI ▼';
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      handlers.onTogglePause?.();
    } else if (e.code === 'KeyH') {
      btnHud.click();
    }
  });

  function setStatus(text) {
    statusText.textContent = text;
  }

  function setSubtitle(text) {
    if (text) {
      subtitle.textContent = text;
      subtitle.classList.add('show');
    } else {
      subtitle.textContent = '';
      subtitle.classList.remove('show');
    }
  }

  function setProgress(ratio) {
    const pct = Math.max(0, Math.min(1, ratio)) * 100;
    progressFill.style.width = `${pct.toFixed(1)}%`;
  }

  function setFadeOpacity(value) {
    fadeCurtain.style.opacity = String(Math.max(0, Math.min(1, value)));
  }

  function syncButtons({ autoMode, bgId, animId, paused, qualityLabel }) {
    btnMode.classList.toggle('active', autoMode);
    btnMode.textContent = autoMode ? 'AUTO EP' : 'MANUAL';
    btnBgCity.classList.toggle('active', bgId === 'city-night');
    btnBgVillage.classList.toggle('active', bgId === 'village-day');
    btnAnimIdle.classList.toggle('active', animId === 'idle');
    btnAnimRun.classList.toggle('active', animId === 'run');
    btnPause.textContent = paused ? '▶ PLAY' : 'II PAUSE';
    btnPause.classList.toggle('warn', paused);
    if (qualityLabel) btnQuality.textContent = qualityLabel;
  }

  function updateDebug(stats, bgId, animId, qualityId) {
    if (!debugEnabled) return;
    debugBox.textContent =
      `FPS: ${stats.fps} (${qualityId})\n` +
      `CALL: ${stats.calls} | TRI: ${stats.triangles}\n` +
      `GEO: ${stats.geometries} | TEX: ${stats.textures}\n` +
      `BG: ${bgId}\n` +
      `ANIM: ${animId}`;
  }

  return {
    setStatus,
    setSubtitle,
    setProgress,
    setFadeOpacity,
    syncButtons,
    updateDebug,
    isDebugEnabled: () => debugEnabled,
  };
}
