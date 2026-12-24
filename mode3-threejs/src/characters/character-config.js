// Konfigurasi Master Character v1 (READ-ONLY / Object.freeze)
// Identitas dikunci mengikuti city_parallax_runner.html & referensi 1797954735826.jpg:
// peci putih, kaus abu-biru, celana putih, sandal gelap (tanpa aksen neon kota).
export const MASTER_CHARACTER_V1 = Object.freeze({
  id: 'master_v1_peci',
  label: 'Karakter Utama (Master v1)',
  palette: Object.freeze({
    peci: 0xf4f5ef,
    peciAlt: 0xe9f5f3,
    skin: 0xc98f6c,
    skinLight: 0xe0ad83,
    hair: 0x30231f,
    shirt: 0x536d7d,
    shirtLight: 0x66899a,
    shirtPocket: 0x455c6b,
    collarDark: 0x22303c,
    pants: 0xdce5e6,
    sandalSole: 0xb6b8af,
    sandalStrap: 0x4a3025,
    eyeWhite: 0xe8e6d7,
    eyeDark: 0x211b19,
  }),
  proportions: Object.freeze({
    // Tinggi hip ke dasar telapak sandal: 0.53 (upper) + 0.51 (lower) + 0.08 (sole) = 1.12
    hipHeight: 1.12,
    hipSpreadX: 0.23,
    torsoOffsetY: 0.53,
    neckOffsetY: 0.58,
    headOffsetY: 0.09,
    shoulderX: 0.51,
    shoulderY: 0.28,
  }),
  shadow: Object.freeze({
    radius: 0.9,
    baseScaleX: 1.25,
    baseScaleY: 0.48,
    baseOpacity: 0.62,
  }),
});
