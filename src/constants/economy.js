// Fiyat ve kazanç hesapları. React'e bağlı değildir; tools/denge.mjs aynı formüllerle dengeyi sınar.
export const NUMBER_UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qd', 'Qt', 'Sd', 'St', 'Od', 'Nd', 'Vg', 'Uv', 'Dv', 'Tv', 'Qv'];
export const MAX_LEVEL = 200;
const MID = 50; // ilk filo burada biter; sonrasında fiyat daha yumuşak artar
const LATE_COST = 2.05;
const FAR = 100; // 100'den sonra fiyat kazançla aynı hızda artar: son 100 seviye uzundur ama tıkanmaz
const FAR_COST = 2;
// Her seviye bir öncekinin ~2 katı kazandırır, fiyatı ise 2.2 katıdır (50'den sonra LATE_COST, 100'den sonra FAR_COST): ilerleme yavaşça zorlaşır ama tıkanmaz.
export const coinRate = (l) => (Number(l) >= 1 ? 5 * Math.pow(2, Number(l) - 1) - 2 : 0);
const rateMs = (l) => 4500 - (2500 * (Math.min(MID, Number(l)) - 1)) / (MID - 1); // kazanç hesabının tur süresi. Lv.1: 4.5 sn, Lv.50 ve sonrası: 2 sn
export const coinPerSecond = (l) => coinRate(l) / (rateMs(l) / 1000);
// Pistteki tur süresi. Gemi büyüdükçe kısalır; ayrıca en yüksek geminin her seviye gerisindeki gemi %2,5 daha yavaş yüzer (en çok %36): büyük gemi küçüğü
// göz önünde geçer, fark abartılı olmaz. Hız kazancı değiştirmez: tur başına ödeme, saniyelik kazanç ile tur süresinin çarpımıdır.
export const getLapMs = (l, top) => (rateMs(l) - 600 * (Math.max(MID, Number(l)) - MID) / (MAX_LEVEL - MID)) * (1 + Math.min(0.36, 0.025 * Math.max(0, top - l)));
export const lapPay = (l, top) => coinPerSecond(l) * getLapMs(l, top) / 1000;
export const getShipCost = (level, pCount) => Math.floor(50 * Math.pow(2.2, Math.min(MID, Number(level)) - 1) * Math.pow(LATE_COST, Math.max(0, Math.min(FAR, Number(level)) - MID)) * Math.pow(FAR_COST, Math.max(0, Number(level) - FAR)) * Math.pow(1.15, pCount));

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

// --- Elmas turu --- pistteki en yüksek gemi (yalnızca biri) her GEM_LAPS turda elmas getirir: Lv.80'den sonra 1, Bereket Boynuzu hazinesi her seviyede 1 ekler
export const GEM_LAPS = 25;
export const GEM_LAP_FROM = 80;
export const lapGems = (maxLevel, extra = 0) => (maxLevel >= GEM_LAP_FROM ? 1 : 0) + extra;
// Bu seviyelere ilk kez ulaşınca bir kez verilen elmas
export const MILESTONES = { 50: 50, 100: 100, 150: 150, 200: 1000 };

// --- Çark --- weight: yüzde şans (toplam 100). treasure: hazine çarkını, sandik: içinden tema çıkan çark sandığını açar (items.js, skins.js). Altın ödülü filoyla büyür (base: Lv.5'teki miktar).
// Geri gelen elmas ile altın ve güçlendirmenin elmas karşılığı birlikte SPIN_COST'un altında kalmalı, yoksa üst üste çeviren kâr eder; tools/denge.mjs bunu yazar.
// trol: %13 şansla boş ya da martı gelir.
export const SPIN_COST = 5;
export const spinCoins = (base, maxLevel) => Math.floor(base * Math.max(1 / 3, coinRate(maxLevel) / coinRate(5)));
export const SPIN_PRIZES = [
  { type: 'coin', base: 1500, weight: 22, rarity: 'sik' },
  { type: 'marti', val: 2, weight: 4, rarity: 'trol' }, // martı elmas kapar
  { type: 'diamond', val: 3, weight: 12, rarity: 'sik' },
  { type: 'speed', val: 180e3, weight: 1, rarity: 'efsane' },
  { type: 'income', val: 45e3, weight: 5.5, rarity: 'nadir' },
  { type: 'coin', base: 3000, weight: 19, rarity: 'sik' },
  { type: 'diamond', val: 50, weight: 1.5, rarity: 'efsane' },
  { type: 'speed', val: 45e3, weight: 9, rarity: 'nadir' },
  { type: 'bos', weight: 9, rarity: 'trol' }, // eski çizme: hiçbir şey vermez
  { type: 'sandik', weight: 4, rarity: 'tema' },
  { type: 'coin', base: 7500, weight: 8, rarity: 'sik' },
  { type: 'ship', below: 2, weight: 3, rarity: 'nadir' }, // üst seviyelerde çarkın en değerli dilimi, artırma; en yüksek geminin 2 seviye altında bir gemi
  { type: 'treasure', weight: 2, rarity: 'hazine' },
];

const pick = (list, rnd) => { let x = rnd * list.reduce((s, p) => s + p.weight, 0); return list.find((p) => (x -= p.weight) < 0) || list[0]; };

// --- Günlük görev sandığı --- her zaman biraz altın ve listeden bir sürpriz. weight: yüzde şans; değerli olanlar bilerek düşük.
// seconds: kaç saniyelik kazanç, below: en yüksek geminin kaç seviye altı
export const BOX_PRIZES = [
  { type: 'coin', seconds: 120 },
  { type: 'speed', val: 120e3, weight: 28 },
  { type: 'income', val: 60e3, weight: 26 },
  { type: 'ship', below: 4, weight: 23 },
  { type: 'diamond', val: 5, weight: 14 },
  { type: 'coin', seconds: 480, weight: 6 },
  { type: 'diamond', val: 20, weight: 2 },
  { type: 'ship', below: 2, weight: 1 },
];
export const rollBox = (rnd = Math.random()) => {
  return [BOX_PRIZES[0], pick(BOX_PRIZES.filter((p) => p.weight), rnd)];
};

// --- Sen yokken kazanç --- filonun güçlendirmesiz kazancının küçük bir kısmı, sınırlı süre için. Sıralama puanına ve görevlere sayılmaz.
// Bir gece (10 saat) uzak kalmak 2 saatlik kazanç eder: yaklaşık 1-3 seviye (tools/denge.mjs yazar).
export const AWAY_RATE = 0.2;
export const AWAY_MAX_MS = 10 * 3600e3;
export const AWAY_MIN_MS = 5 * 60e3; // bundan kısa ayrılık sayılmaz
export const awayGold = (levels, ms, bonus = 0) => (ms < AWAY_MIN_MS ? 0 : Math.floor(levels.reduce((s, l) => s + coinPerSecond(l), 0) * (1 + bonus / 100) * AWAY_RATE * Math.min(ms, AWAY_MAX_MS) / 1e3));

// --- Korsan baskını --- bir kez olsun vurulursa kaçırmanın cezası yoktur. seconds: kaç saniyelik kazanç, weight: yüzde şans
export const RAID_EVERY = 4 * 60e3;
export const RAID_STAYS = 16e3;
export const RAID_HITS = 12; // batırmak için gereken dokunuş
export const RAID_FROM = 3; // en yüksek gemi bu seviyeye gelince baskınlar başlar
export const RAID_PRIZES = [
  { type: 'coin', seconds: 30, weight: 60 },
  { type: 'chest', weight: 35 },
  { type: 'diamond', val: 3, weight: 5 },
];
export const rollRaid = (rnd = Math.random()) => pick(RAID_PRIZES, rnd);

// --- Ziyaretçiler --- süreler oyun saatiyle işler; aynı anda tek olay olur, aralarında en az EVENT_GAP geçer
export const EVENT_GAP = 15e3;
export const VISIT_STAYS = 30e3; // cevap beklediği süre
// Kaşif: elması borç alır, SCOUT_OUT sonra döner. Yarı yarıya 17-18 ya da 2-3 getirir; ortalaması verdiğin 10 elmastır: elmas kaynağı olmaz, şans oyunudur.
export const SCOUT_EVERY = 5 * 60e3;
export const SCOUT_OUT = 2 * 60e3;
export const SCOUT_COST = 10;
export const SCOUT_FROM = 5;
export const rollScout = (rnd = Math.random()) => (rnd < 0.5 ? (rnd < 0.25 ? 17 : 18) : (rnd < 0.75 ? 2 : 3));
// Korsan kaptan: haraç verilmezse filosu saldırır. Süre bitince batmayan her gemi eldeki altının FLEET_STEAL kadarını çalar.
export const TAX_EVERY = 10 * 60e3;
export const TAX_COST = 5;
export const TAX_FROM = 10;
export const FLEET_SHIPS = [5, 6];
export const FLEET_HITS = 4;
export const FLEET_STAYS = 26e3;
export const FLEET_STEAL = 0.02;
export const FLEET_PRIZES = [ // batan her gemiden
  { type: 'coin', seconds: 15, weight: 72 },
  { type: 'chest', weight: 18 },
  { type: 'diamond', val: 1, weight: 10 },
];
// Korsan Melih Tuğra: tek başına gelen güçlü korsan. Can çubuğu süre dolmadan bitmezse kazanır: bir gemi batırır (pickVictim), BOSS_TAKES elmas alır,
// o kadar elmas yoksa altının BOSS_STEAL kadarını çalar. Her BOSS_CYCLE'ın sonunda kalkan kaldırıp yer değiştirir; vuruş yalnızca ilk BOSS_OPEN'da işler.
// 30 saniyenin 21'i vuruşa açıktır: saniyede ~4,5 dokunuşla yenilir.
export const BOSS_EVERY = 20 * 60e3;
export const BOSS_FROM = 15;
export const BOSS_WAIT = 10e3; // "Savaş" denmezse bu kadar sonra kendisi saldırır
export const BOSS_STAYS = 30e3;
export const BOSS_CYCLE = 5e3;
export const BOSS_OPEN = 3.5e3;
export const BOSS_HITS = 90;
export const BOSS_GEMS = 20;
export const BOSS_TAKES = 5;
export const BOSS_STEAL = 0.1;
export const bossTurn = (left) => { const t = Math.max(0, BOSS_STAYS - left); return { isGuarded: t % BOSS_CYCLE >= BOSS_OPEN, spot: Math.floor((t + BOSS_CYCLE - BOSS_OPEN) / BOSS_CYCLE) % 3 }; };
// Hiç vurulmadan süresi dolan baskın bir gemi batırır. En yüksek seviyedeki gemiler asla seçilmez; onlardan başka gemi yoksa hiçbiri batmaz.
// ships: ızgaradaki gemiler (sandıksız) -> batacak gemi ya da null
export const pickVictim = (ships, rnd = Math.random()) => {
  const top = Math.max(...ships.map((s) => Number(s.level)));
  const weak = ships.filter((s) => Number(s.level) < top);
  return weak.length ? weak[Math.floor(rnd * weak.length)] : null;
};
export const rollLoot = (rnd = Math.random()) => pick(FLEET_PRIZES, rnd);

// --- Denizaltı teklifleri --- normal fiyatın %40-60 altında. Gemi ve sandıklar oyuncunun o anki market fiyatından hesaplanır.
const GEM_SECONDS = 24; // 30 sn'lik 5x altın düğmesinde 1 elmasın getirdiği kazanç (sn)
const DEAL = 0.4;
const MIN_SHIP_DEAL = 3; // değeri bundan az elmas eden gemi (ilk seviyeler) teklif edilmez, pahalıya gelirdi
const MAX_SHIP_DEAL = 10;

// marketRate: Tüccar Mührü indirimi
export const makeOffers = ({ maxLevel, income, purchaseCounts, gemHeat = 0, marketRate = 1 }) => {
  const list = [
    { icon: 'roket', title: 'Rüzgârın Gücü', desc: '3 dakika 2x hız', cost: 5, normal: 12, slots: 0, speed: 180e3 },
    { icon: 'kese', title: 'Korsan Hazinesi', desc: '1 dakika 5x altın', cost: 6, normal: 10, slots: 0, income: 60e3 },
    { icon: 'simsek', title: 'Fırtına Paketi', desc: '1 dakika 5x altın ve 2x hız birlikte', cost: 8, normal: 14, slots: 0, income: 60e3, speed: 60e3 },
    { icon: 'elmas', title: 'Elmas Takası', desc: '5 elmas', gold: goldForGems(GEM_PACKS[0][1] * 0.75, income, gemHeat), normal: goldForGems(GEM_PACKS[0][1], income, gemHeat), slots: 0, gems: 5 },
  ];
  const ships = (count, back, make) => {
    const level = maxLevel - back;
    if (level < 1) return;
    const gold = Math.floor(getShipCost(level, purchaseCounts[level] || 0) * marketRate) * count;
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
