// Liman geliştirme: elmasla alınan kalıcı binalar. perk: skins.js perksOf'taki avantajla aynı ad, step: her kademenin yüzde katkısı,
// costs: kademelerin elmas fiyatı. Bütün binaların toplamı 2160 elmas; tools/gorev.mjs limanın ilerlemeye etkisini gösterir.
// Altın bonusu bilerek yok. Market ve sandık kazancı dolaylı hızlandırır: step ya da kademe artarsa sunucudaki MARGIN (egri.js) de gözden geçirilmeli.
export const HARBOR = [
  { key: 'tersane', name: 'Tersane', note: 'Gemiler daha ucuza yapılır', perk: 'market', step: 1, costs: [30, 55, 90, 140, 200], text: (n) => `Market %${n} ucuz` },
  { key: 'vinc', name: 'Yük Vinci', note: 'Sandıklar çabuk iner', perk: 'chest', step: 2, costs: [30, 55, 90, 140, 200], text: (n) => `Sandıklar %${n} sık` },
  { key: 'kule', name: 'Fırtına Kulesi', note: 'Rüzgârı ve şimşeği tutar', perk: 'boost', step: 3, costs: [25, 45, 75, 115, 170], text: (n) => `Güçlendirme %${n} uzun` },
  { key: 'ambar', name: 'Ambar', note: 'Kazancını saklar', perk: 'away', step: 5, costs: [20, 35, 60, 95, 140], text: (n) => `Sen yokken +%${n} altın` },
  { key: 'batarya', name: 'Top Bataryası', note: 'Korsandan bol ganimet', perk: 'loot', step: 6, costs: [20, 35, 60, 95, 140], text: (n) => `Korsan altını %${n} fazla` },
];
const levelOf = (port, b) => Math.max(0, Math.min(b.costs.length, Math.floor(Number(port[b.key])) || 0));
// port: { tersane: kademe, ... }
export const harborList = (port) => HARBOR.map((b) => { const level = levelOf(port, b); return { ...b, level, cost: b.costs[level] || null }; });
export const harborPerks = (port) => Object.fromEntries(HARBOR.map((b) => [b.perk, levelOf(port, b) * b.step]));
export const harborTotal = (port) => HARBOR.reduce((n, b) => n + levelOf(port, b), 0);
export const HARBOR_MAX = HARBOR.reduce((n, b) => n + b.costs.length, 0);
