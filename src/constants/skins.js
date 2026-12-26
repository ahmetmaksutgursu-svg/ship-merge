// Deniz temaları (tema mağazası). Avantajlar satın alınınca kalıcıdır ve birikir; hangi görünümün kullanıldığı fark etmez.
// Resimleri tools/temalar.py üretir. perks: bonus: altın +%, away: sen yokken kazanç +%, chest: sandıklar %... sık, loot: korsan altını +%,
// boost: güçlendirme süresi +%, market: market %... ucuz, laps: elmas turunun uzunluğu, spin: çarkın elmas fiyatı.
// Altın bonuslarının toplamı (%43) sunucudaki puan sınırında da yazar (egri.js); değişirse orası da değişmeli.
export const DEFAULT_SKIN = 'mercan';
export const SKINS = [
  { key: 'galaksi', name: 'Galaksi Okyanusu', tier: 'efsanevi', cost: 100, note: 'Halkalı gezegenin altında sessiz bir gece', perks: { bonus: 15, laps: 20, spin: 4 } },
  { key: 'volkan', name: 'Volkanın Kalbi', tier: 'efsanevi', cost: 100, note: 'Akkor lavın ve bazaltın arasında', perks: { bonus: 20, boost: 15, market: 3 } },
  { key: 'mehtap', name: 'Mehtap', tier: 'destansi', cost: 50, note: 'Işıldayan kıyılar, yakamozlu bir gece', perks: { chest: 10, loot: 50 } },
  { key: 'buzul', name: 'Buzul Denizi', tier: 'destansi', cost: 50, note: 'Karlı adalar, yüzen buz levhaları', perks: { boost: 10, market: 3 } },
  { key: 'gunbatimi', name: 'Günbatımı Körfezi', tier: 'destansi', cost: 50, note: 'Altın kumsallar, mor bir ufuk', perks: { bonus: 8, away: 15 } },
  { key: 'mercan', name: 'Mercan Adası', tier: null, cost: 0, note: 'Yola çıktığın deniz', perks: {} },
];
export const TIER_NAME = { efsanevi: 'Efsanevi', destansi: 'Destansı' };
export const skinOf = (key) => SKINS.find((s) => s.key === key) || SKINS[SKINS.length - 1];

const TEXT = {
  bonus: (n) => ['altin', `Altın kazancı +%${n}`],
  laps: (n) => ['elmas', `Elmas turu ${n} turda`],
  spin: (n) => ['cark', `Çark ${n} elmas`],
  boost: (n) => ['simsek', `Güçlendirme %${n} uzun`],
  market: (n) => ['kasa', `Market %${n} ucuz`],
  chest: (n) => ['sandik', `Sandıklar %${n} sık`],
  loot: (n) => ['korsan', `Korsan altını %${n} fazla`],
  away: (n) => ['kumsaati', `Sen yokken +%${n} altın`],
};
export const perkList = (skin) => Object.entries(skin.perks).map(([k, n]) => TEXT[k](n)); // [simge, yazı]

// Sahip olunan temaların birleşik etkisi: bonus yüzde olarak, laps ve spin en iyisi (yoksa null), diğerleri kat sayı
// port: limanın katkısı (harbor.js harborPerks), aynı adlı avantajlara eklenir
export const perksOf = (owned, port = {}) => {
  const list = SKINS.filter((s) => owned.includes(s.key)).map((s) => s.perks);
  const sum = (k) => list.reduce((t, p) => t + (p[k] || 0), port[k] || 0);
  const best = (k) => list.reduce((m, p) => (p[k] && (!m || p[k] < m) ? p[k] : m), null);
  return { bonus: sum('bonus'), away: 1 + sum('away') / 100, chest: 1 - sum('chest') / 100, loot: 1 + sum('loot') / 100, boost: 1 + sum('boost') / 100, market: 1 - sum('market') / 100, laps: best('laps'), spin: best('spin') };
};

// Temalar gelmeden önce yüksek seviyeye ulaşmış kaptanlara bir kez verilen elmas: Lv.50'de 20, Lv.80'de 80, Lv.100 ve sonrasında 160
export const veteranGems = (level) => (level < 50 ? 0 : 20 + 2 * Math.min(30, level - 50) + 4 * Math.max(0, Math.min(100, level) - 80));

// Ekran renkleri. path: pist çizgisi, arrow: yön okları, slot: boş ızgara yeri [zemin, kenar, artı], btn: yan düğme geçişi, edge: [kenar, alt kenar],
// top: üst çubuk, bottom: alt çubuk, card: alt çubuktaki karolar, base: resim inene kadarki zemin, line/wave: su çizgileri, fish: balıklar görünsün mü
const SEA = { line: 'rgba(150,230,255,.5)', wave: 'rgba(200,250,255,.45)', fish: true };
export const LOOKS = {
  mercan: { card: { colors: ['#0F2547', '#0A192F'], edge: '#00E5FF', back: 'rgba(10,25,55,.9)', line: 'rgba(0,229,255,.3)' }, path: 'rgba(0,255,200,.7)', glow: '#00FFC8', arrow: '#00E5FF', slot: ['rgba(0,229,255,.05)', 'rgba(0,229,255,.2)', 'rgba(0,229,255,.3)'], btn: ['#2C6CB0', '#143F78', '#0C2650'], edge: ['#6FB4E8', '#071A38'], top: ['rgba(10,25,47,.95)', 'rgba(10,25,47,.7)'], bottom: ['rgba(4,15,35,0)', 'rgba(4,15,35,.95)', '#040F23'], base: '#0b78c4', ...SEA },
  gunbatimi: { card: { colors: ['#5E2458', '#37123C'], edge: '#FFC08A', back: 'rgba(66,22,68,.92)', line: 'rgba(255,192,138,.4)' }, path: 'rgba(255,238,190,.9)', glow: '#FF9A4D', arrow: '#FFF0B8', slot: ['rgba(60,16,66,.20)', 'rgba(255,226,170,.42)', 'rgba(255,236,196,.6)'], btn: ['#C2527A', '#7E2F6B', '#481A4E'], edge: ['#FFC08A', '#2A0C33'], top: ['rgba(58,18,62,.95)', 'rgba(84,28,76,.72)'], bottom: ['rgba(44,12,50,0)', 'rgba(44,12,50,.94)', '#2A0B33'], base: '#a04a80', line: 'rgba(255,236,190,.6)', wave: 'rgba(255,226,180,.55)', fish: true },
  mehtap: { card: { colors: ['#142A66', '#0A1743'], edge: '#8FC4FF', back: 'rgba(12,26,74,.92)', line: 'rgba(143,196,255,.35)' }, path: 'rgba(140,240,255,.75)', glow: '#36D6F0', arrow: '#A8F4FF', slot: ['rgba(120,190,255,.07)', 'rgba(140,210,255,.28)', 'rgba(160,220,255,.4)'], btn: ['#2B4C9C', '#172C6C', '#0A1743'], edge: ['#7FB2FF', '#050C28'], top: ['rgba(7,14,44,.96)', 'rgba(9,20,60,.72)'], bottom: ['rgba(4,9,32,0)', 'rgba(4,9,32,.95)', '#040920'], base: '#0e2a66', line: 'rgba(120,235,255,.55)', wave: 'rgba(150,240,255,.5)', fish: true },
  buzul: { card: { colors: ['#1D6490', '#0E3E60'], edge: '#CFF2FF', back: 'rgba(12,58,92,.92)', line: 'rgba(207,242,255,.4)' }, path: 'rgba(255,176,64,.96)', glow: '#0B4A86', arrow: '#FFC45A', slot: ['rgba(8,56,104,.20)', 'rgba(235,250,255,.5)', 'rgba(240,252,255,.65)'], btn: ['#4FA6CF', '#24719F', '#124466'], edge: ['#D6F4FF', '#08293F'], top: ['rgba(10,48,80,.95)', 'rgba(16,72,112,.72)'], bottom: ['rgba(7,38,66,0)', 'rgba(7,38,66,.94)', '#062540'], base: '#2378b4', line: 'rgba(235,250,255,.6)', wave: 'rgba(240,252,255,.6)', fish: true },
  volkan: { card: { colors: ['#571A12', '#2A0E0B'], edge: '#FF9A4A', back: 'rgba(48,16,13,.93)', line: 'rgba(255,154,74,.4)' }, path: 'rgba(255,214,120,.88)', glow: '#FF7A1A', arrow: '#FFDC7A', slot: ['rgba(10,4,6,.42)', 'rgba(255,170,90,.42)', 'rgba(255,190,120,.6)'], btn: ['#A63A1C', '#661C12', '#32100C'], edge: ['#FF9A4A', '#190605'], top: ['rgba(32,10,10,.96)', 'rgba(52,16,14,.76)'], bottom: ['rgba(20,6,6,0)', 'rgba(20,6,6,.95)', '#140606'], base: '#2a1012', line: null, wave: null, fish: false },
  galaksi: { card: { colors: ['#2C2750', '#17142F'], edge: '#B9B2DC', back: 'rgba(24,21,46,.92)', line: 'rgba(170,162,214,.3)' }, path: 'rgba(196,200,236,.6)', glow: '#6E68A8', arrow: '#CDD0F0', slot: ['rgba(150,146,200,.07)', 'rgba(170,166,214,.26)', 'rgba(190,186,226,.4)'], btn: ['#4A4378', '#302A56', '#1B1735'], edge: ['#8F87BE', '#0D0B1E'], top: ['rgba(14,12,32,.96)', 'rgba(20,17,44,.74)'], bottom: ['rgba(9,8,22,0)', 'rgba(9,8,22,.95)', '#090816'], base: '#17142f', line: null, wave: null, fish: false },
};
