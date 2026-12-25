// Fiyat ve kazanç hesapları. React'e bağlı değildir; tools/denge.mjs aynı formüllerle dengeyi sınar.
export const NUMBER_UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qd'];
export const MAX_LEVEL = 100;
const MID = 50; // ilk filo burada biter; sonrasında tur süresi sabit kalır, fiyat daha yumuşak artar
const LATE_COST = 2.05;
// Her seviye bir öncekinin ~2 katı kazandırır, fiyatı ise 2.2 katıdır (50'den sonra LATE_COST): ilerleme yavaşça zorlaşır ama tıkanmaz.
export const coinRate = (l) => (Number(l) >= 1 ? 5 * Math.pow(2, Number(l) - 1) - 2 : 0);
export const getLapMs = (l) => 4500 - (2500 * (Math.min(MID, Number(l)) - 1)) / (MID - 1); // Lv.1: 4.5 sn, Lv.50 ve sonrası: 2 sn
export const coinPerSecond = (l) => coinRate(l) / (getLapMs(l) / 1000);
export const getShipCost = (level, pCount) => Math.floor(50 * Math.pow(2.2, Math.min(MID, Number(level)) - 1) * Math.pow(LATE_COST, Math.max(0, Number(level) - MID)) * Math.pow(1.15, pCount));

// Filonun güçlendirmesiz saniyelik kazancı. Gemiler pistte olmasa da sayılır ve en iyi gemiye göre bir taban vardır:
// gemileri pistten çekerek elmasın fiyatı düşürülemez.
export const fleetIncome = (levels, topLevel, bonus = 0) => Math.max(
  levels.reduce((s, l) => s + coinPerSecond(l), 0),
  coinPerSecond(topLevel) * 1.5,
) * (1 + bonus / 100);

// Altınla elmas: [elmas, kaç dakikalık kazanç]. Bütün güçlendirmeler en ucuz paketten birlikte açılınca 1 elmas ~48 saniyelik
// kazanç getirir; başlangıç fiyatı bunun altındadır (21-24 sn). Sınırsız altın-elmas-altın döngüsünü artan fiyat önler:
// alınan her elmas fiyatı 1/20 artırır, oynanan her 75 saniye bir elmaslık artışı geri alır. heat: henüz geri alınmamış elmas sayısı
export const GEM_PACKS = [[5, 2, 'Bir Tutam Elmas'], [15, 5.5, 'Elmas Kesesi'], [40, 14, 'Elmas Sandığı']];
export const GEM_COOL_MS = 75 * 1000;
export const gemFactor = (heat) => 1 + heat / 20;
export const goldForGems = (minutes, income, heat = 0) => Math.ceil(income * 60 * minutes * gemFactor(heat));

// --- Çark --- weight: yüzde şans (hazinelerle birlikte toplam 100). Altın ödülü filoyla büyür (base: Lv.5'teki miktar).
// Ortalama elmas getirisi SPIN_COST'un çok altında kalmalı, yoksa çark sınırsız elmas kaynağı olur; tools/denge.mjs bunu yazar.
export const SPIN_COST = 5;
export const spinCoins = (base, maxLevel) => Math.floor(base * Math.max(1 / 3, coinRate(maxLevel) / coinRate(5)));
export const SPIN_PRIZES = [
  { type: 'coin', base: 1500, weight: 27.879, rarity: 'sik' },
  { type: 'speed', val: 180e3, weight: 1.5, rarity: 'efsane' },
  { type: 'diamond', val: 3, weight: 18, rarity: 'sik' },
  { type: 'income', val: 45e3, weight: 7.5, rarity: 'nadir' },
  { type: 'coin', base: 3000, weight: 21, rarity: 'sik' },
  { type: 'diamond', val: 50, weight: 1.5, rarity: 'efsane' },
  { type: 'speed', val: 45e3, weight: 10, rarity: 'nadir' },
  { type: 'coin', base: 7500, weight: 12, rarity: 'sik' },
];

// --- Denizaltı teklifleri --- normal fiyatın %40-60 altında. Gemi ve sandıklar oyuncunun o anki market fiyatından hesaplanır.
const GEM_SECONDS = 24; // 30 sn'lik 5x altın düğmesinde 1 elmasın getirdiği kazanç (sn)
const DEAL = 0.4;
const MIN_SHIP_DEAL = 3; // değeri bundan az elmas eden gemi (ilk seviyeler) teklif edilmez, pahalıya gelirdi
const MAX_SHIP_DEAL = 10;

export const makeOffers = ({ maxLevel, income, purchaseCounts, gemHeat = 0 }) => {
  const list = [
    { icon: 'roket', title: 'Rüzgârın Gücü', desc: '3 dakika 2x hız', cost: 5, normal: 12, slots: 0, speed: 180e3 },
    { icon: 'kese', title: 'Korsan Hazinesi', desc: '1 dakika 5x altın', cost: 6, normal: 10, slots: 0, income: 60e3 },
    { icon: 'simsek', title: 'Fırtına Paketi', desc: '1 dakika 5x altın ve 2x hız birlikte', cost: 8, normal: 14, slots: 0, income: 60e3, speed: 60e3 },
    { icon: 'elmas', title: 'Elmas Takası', desc: '5 elmas', gold: goldForGems(GEM_PACKS[0][1] * 0.75, income, gemHeat), normal: goldForGems(GEM_PACKS[0][1], income, gemHeat), slots: 0, gems: 5 },
  ];
  const ships = (count, back, make) => {
    const level = maxLevel - back;
    if (level < 1) return;
    const gold = getShipCost(level, purchaseCounts[level] || 0) * count;
    const cost = Math.round((gold / income / GEM_SECONDS) * DEAL);
    if (cost >= MIN_SHIP_DEAL) list.push({ ...make(level), cost: Math.min(MAX_SHIP_DEAL, cost), market: gold, slots: count });
  };
  ships(2, 2, (level) => ({ ship: level, title: 'Hızlı Filo', desc: `2 adet Seviye ${level} gemi`, cell: { level } }));
  ships(3, 3, (level) => ({ icon: 'sandik', title: 'Gizemli Sandıklar', desc: `3 sandık, her birinde Seviye ${level} gemi`, cell: { isChest: true, level } }));
  return list;
};
export const canTake = (o, { coins, diamonds, freeSlots }) => (o.gold ? coins >= o.gold : diamonds >= o.cost) && freeSlots >= o.slots;
// Oyuncunun o an alabileceği tekliflerden biri; aynısı üst üste gelmez.
// s: { maxLevel, income, purchaseCounts, gemHeat, coins, diamonds, freeSlots }, last: önceki teklifin adı
export const pickOffer = (s, last, rnd = Math.random()) => {
  const all = makeOffers(s);
  const able = all.filter((o) => canTake(o, s));
  const pool = able.length ? able : all;
  const fresh = pool.filter((o) => o.title !== last);
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rnd * from.length)];
};
