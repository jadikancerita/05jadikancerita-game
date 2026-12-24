// Data Episode POC — MURNI konfigurasi (0 kode THREE.*).
// Membuktikan: 1 Master Character + 2 animasi (idle, run) + 2 background berbeda
// (city-night & village-day) + properti independen tanpa kehilangan rig/identitas.

export const EPISODE_001 = {
  id: 'ep_001_poc',
  title: 'EP 001 POC',
  characterId: 'master_v1_peci',
  durationSec: 24,
  scenes: [
    {
      id: 's01_city_run',
      label: 'Kota Malam • Run',
      startSec: 0,
      endSec: 6,
      backgroundId: 'city-night',
      transition: 'cut',
      subtitle: 'Kota malam — karakter berlari menembus bug 404',
      characterState: {
        position: [-1.25, 0, 2.2],
        facingYaw: 0.82,
        animationId: 'run',
        expressionId: 'focused',
      },
      camera: { preset: 'wide' },
      props: [
        { id: 'bug_1', type: 'bug_drone', position: [0.35, 0, 1.95], scale: 0.92 },
        { id: 'term_1', type: 'terminal_404', position: [1.55, 0, 0.65], state: { label: '404', subtitle: 'SIGNAL LOST' } },
        { id: 'cup_1', type: 'coffee_cup', position: [1.15, 0, 2.55], scale: 0.78 },
        { id: 'bulb_1', type: 'bulb', position: [2.15, 0, 1.45], scale: 0.88 },
      ],
    },
    {
      id: 's02_city_idle',
      label: 'Kota Malam • Idle',
      startSec: 6,
      endSec: 12,
      backgroundId: 'city-night',
      transition: 'cut',
      subtitle: 'Karakter berhenti sejenak — rig & identitas tetap terkunci',
      characterState: {
        position: [-1.05, 0, 2.2],
        facingYaw: 0.45,
        animationId: 'idle',
        expressionId: 'happy',
      },
      camera: { preset: 'medium' },
      props: [
        { id: 'term_1', type: 'terminal_404', position: [1.45, 0, 0.55], state: { label: 'OK', subtitle: 'RIG LOCKED', color: '#5effb8' } },
        { id: 'cup_1', type: 'coffee_cup', position: [0.75, 0, 2.35], scale: 0.84 },
        { id: 'bulb_1', type: 'bulb', position: [1.95, 0, 1.65], scale: 0.86 },
      ],
    },
    {
      id: 's03_village_run',
      label: 'Perkampungan • Run',
      startSec: 12,
      endSec: 18,
      backgroundId: 'village-day',
      transition: 'fade',
      subtitle: 'Pindah ke perkampungan — karakter & properti kopi dipakai ulang',
      characterState: {
        position: [-1.15, 0, 2.2],
        facingYaw: 0.82,
        animationId: 'run',
        expressionId: 'focused',
      },
      camera: { preset: 'wide' },
      props: [
        { id: 'sign_1', type: 'wood_sign', position: [1.95, 0, 0.65], state: { label: 'BALAI ->' }, scrollMode: 'world', wrapRange: [-5.5, 5.5] },
        { id: 'cup_2', type: 'coffee_cup', position: [1.25, 0, 2.35], scale: 0.86 },
      ],
    },
    {
      id: 's04_village_idle',
      label: 'Perkampungan • Idle',
      startSec: 18,
      endSec: 24,
      backgroundId: 'village-day',
      transition: 'cut',
      subtitle: 'Selesai — satu master, dua dunia, tanpa rebuild karakter',
      characterState: {
        position: [-0.85, 0, 2.2],
        facingYaw: 0.42,
        animationId: 'idle',
        expressionId: 'happy',
      },
      camera: { preset: 'closeup' },
      props: [
        { id: 'sign_1', type: 'wood_sign', position: [1.05, 0, 0.55], state: { label: 'DESA ->' } },
        { id: 'cup_2', type: 'coffee_cup', position: [0.52, 0, 2.35], scale: 0.84 },
      ],
    },
  ],
};
