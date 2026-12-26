// Denge benzetimi: node tools/denge.mjs [100 sonrası fiyat katı]  Altınla elmas ve denizaltı tekliflerinin ilerlemeye etkisini ölçer.
import fs from 'fs';
const src = fs.readFileSync(new URL('../src/constants/economy.js', import.meta.url), 'utf8').replace(/FAR_COST = [\d.]+/, (x) => (process.argv[2] ? `FAR_COST = ${process.argv[2]}` : x));
const E = await import(`data:text/javascript;base64,${Buffer.from(src).toString('base64')}`);
const { CHEST_ODDS, SKINS } = await import(`data:text/javascript;base64,${fs.readFileSync(new URL('../src/constants/skins.js', import.meta.url)).toString('base64')}`);
const chestGems = Object.entries(CHEST_ODDS).reduce((s, [t, w]) => s + w / 100 * SKINS.find((x) => x.tier === t).cost, 0) * E.SPIN_PRIZES.find((p) => p.type === 'sandik').weight / 100; // bütün temalar varken çark sandığının çeviriş başına elması
const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Elmas geliri: görevlerden saatte ~150, bütün oyuncularda aynı. mode.exchange: gücü yettikçe altınla elmas alıp güçlendirmeye harcar.
export const run = (mode, seed = 1, hours = 150) => {
  const rnd = rng(seed), at = {}, counts = {}, taken = {};
  let ships = [1], coins = 50, gems = 5, top = 1, speed = 0, inc = 0, bought = 0, heat = 0, last = null, shown = 0, laps = 0, lapGems = 0;
  const add = (l) => { ships.push(l); for (;;) { ships.sort((a, b) => b - a); const i = ships.findIndex((x, k) => x === ships[k + 1] && x < E.MAX_LEVEL); if (i < 0) break; ships.splice(i, 2, ships[i] + 1); } if (ships[0] > top) { top = ships[0]; at[top] = t; gems += E.MILESTONES[top] || 0; } };
  let t = 0;
  for (; t < hours * 3600 && top < E.MAX_LEVEL; t++) {
    const base = ships.reduce((s, l) => s + E.coinPerSecond(l), 0);
    coins += base * (speed > 0 ? 2 : 1) * (inc > 0 ? 5 : 1); speed--; inc--;
    if (t % 24 === 0) gems += 1;
    if (top >= E.GEM_LAP_FROM && (laps += (speed > 0 ? 2 : 1) * 1000 / E.getLapMs(top, top)) >= E.GEM_LAPS) { laps -= E.GEM_LAPS; gems += 1; lapGems += 1; } // elmas turu
    if (t % 30 === 29 && ships.length < 10) add(Math.max(1, top - 5));
    const income = E.fleetIncome(ships, top);
    if (mode.raid && top >= E.RAID_FROM && t % (E.RAID_EVERY / 1e3) === 200) { const p = E.rollRaid(rnd()); if (p.type === 'coin') coins += income * p.seconds; else if (p.type === 'diamond') gems += p.val; else if (ships.length < 10) add(Math.max(1, top - 3)); }
    if (mode.awayAt === top && !mode.from) { mode.from = t; coins += E.awayGold(ships, mode.ms); }
    if (mode.from && t - mode.from === 600) return { top };
    heat = mode.flat ? 0 : Math.max(0, heat - 1000 / E.GEM_COOL_MS);
    // smart: yalnızca elmas getirisinden ucuzken alır; değilse gücü yettiği her an alır
    if (mode.exchange) for (const [g, min] of [...E.GEM_PACKS].reverse()) { const p = E.goldForGems(min, income, heat); if (coins >= p && (!mode.smart || p / income / g < 40)) { coins -= p; gems += g; bought += g; heat += g; break; } }
    if (mode.offers && t % 180 === 120) {
      const s = { maxLevel: top, income, purchaseCounts: counts, gemHeat: heat, coins, diamonds: gems, freeSlots: 10 - ships.length }, o = E.pickOffer(s, last, rnd()); last = o.title; shown++;
      if (E.canTake(o, s)) { taken[o.title] = (taken[o.title] || 0) + 1; if (o.gold) { coins -= o.gold; gems += o.gems; bought += o.gems; heat += o.gems; } else gems -= o.cost; if (o.speed) speed = Math.max(0, speed) + o.speed / 1e3; if (o.income) inc = Math.max(0, inc) + o.income / 1e3; for (let i = 0; i < o.slots; i++) add(o.cell.level); }
    }
    if (inc <= 0 && speed <= 0 && mode.hoard ? gems >= 112 : gems >= (mode.offers ? 28 + 12 : 28)) { if (mode.hoard) { gems -= 112; speed = 600; inc = 600; } else { gems -= 28; speed = 120; inc = 120; } } // 2'şer dk; hoard: en ucuz, 10'ar dakikalık paketler
    for (let k = 0; k < 5; k++) { // en ucuz ilerleme: güç başına en az altın
      let best = null;
      for (let l = 1; l <= top; l++) { if (ships.length >= 10 && !ships.includes(l)) continue; // ızgara doluysa yalnızca birleşecek gemi alınır
        const c = E.getShipCost(l, counts[l] || 0); if (!best || c / 2 ** l < best.c / 2 ** best.l) best = { l, c }; }
      if (!best || best.c > coins) break;
      coins -= best.c; counts[best.l] = (counts[best.l] || 0) + 1; add(best.l);
    }
  }
  return { at, bought, taken, shown, top, end: t };
};
const min = (r, l) => (r.at[l] ? (r.at[l] / 60).toFixed(0).padStart(5) : '    -');
const rows = {
  'sade': { hoard: 1 }, 'altınla elmas, akıllıca': { hoard: 1, exchange: 1, smart: 1 }, 'altınla elmas, her fırsatta': { hoard: 1, exchange: 1 },
  'teklifleri alan': { offers: 1 }, 'teklif + akıllı elmas': { offers: 1, exchange: 1, smart: 1 },
  'bütün korsanları batıran': { hoard: 1, raid: 1 },
  '(deneme) fiyat hiç artmasaydı, akıllı': { hoard: 1, exchange: 1, smart: 1, flat: 1 },
};
const LV = [10, 20, 30, 40, 50, 60, 80, 100, 120, 140, 160, 180, 200];
console.log('Seviyeye ulaşma süresi (dk)'.padEnd(38), LV.map((l) => `Lv${l}`.padStart(5)).join(' '), ' alınan elmas (saatte)');
for (const [n, m] of Object.entries(rows)) { const r = run(m); console.log(n.padEnd(38), LV.map((l) => min(r, l)).join(' '), String(r.bought).padStart(8), `(${(r.bought / (r.end / 3600)).toFixed(0)})`, m.offers ? JSON.stringify(r.taken) : ''); }
console.log('\nLv  | 5 elmas fiyatı / o seviye gemi fiyatı | gemi teklifleri');
const fleetOf = (m) => [m, m - 1, m - 2, m - 3, m - 4, m - 5].filter((x) => x > 0);
for (const m of [3, 10, 20, 30, 40, 50, 60, 80, 100, 150, 200]) { const income = E.fleetIncome(fleetOf(m), m); const c = { [m - 2]: 5, [m - 3]: 5 }; console.log(String(m).padEnd(4), '|', (E.goldForGems(E.GEM_PACKS[0][1], income) / E.getShipCost(m, 0)).toFixed(1).padStart(8), 'gemi |', E.makeOffers({ maxLevel: m, income, purchaseCounts: c }).filter((o) => o.slots).map((o) => `${o.title} ${o.cost}`).join(', ') || '(yok)'); }

// Sen yokken kazanç: dönüşten sonraki 10 dakikada kaç seviye atlanır
console.log('\nLv  | uzak kalmadan | 1 saat | 3 saat | 10 saat (en çok) uzak kalınca, 10 dk sonunda');
for (const L of [5, 10, 20, 30, 40, 50, 60, 80, 95, 120, 150, 190]) console.log(String(L).padEnd(4), ...[0, 1, 3, 10].map((h) => `+${(run({ hoard: 1, awayAt: L, ms: h * 3600e3 }).top || E.MAX_LEVEL) - L}`.padStart(8)));

// Çarkın bir çevirişi, saniyelik kazanç cinsinden. Maliyet: 5 elmasın altınla alış fiyatı ve aynı elmasla 5x altın düğmesinin getirisi (120 sn).
console.log('\nLv  | 5 elmasın altın fiyatı (sn) | çarkın altın+güçlendirme getirisi (sn) | geri gelen elmas, yeni oyuncu-bütün hazineler (maliyet ' + E.SPIN_COST + ') | toplam getiri, elmas');
const gemBack = E.SPIN_PRIZES.reduce((s, p) => s + (p.type === 'diamond' ? p.val * p.weight / 100 : p.type === 'marti' ? -p.val * p.weight / 100 : 0), 0) + E.SPIN_PRIZES.find((p) => p.type === 'treasure').weight + chestGems; // en kötü durum: bütün hazineler ve temalar var, her hazine çarkı 100 elmas, sandıklar tema fiyatı kadar elmas
for (const m of [3, 5, 10, 20, 35, 50, 100]) { const income = E.fleetIncome(fleetOf(m), m); const v = E.SPIN_PRIZES.reduce((s, p) => s + p.weight / 100 * (p.type === 'coin' ? E.spinCoins(p.base, m) / income : p.type === 'income' ? p.val / 1e3 * 4 : p.type === 'speed' ? p.val / 1e3 : p.type === 'ship' ? E.getShipCost(Math.max(1, m - p.below), 0) / income : 0), 0); console.log(String(m).padEnd(4), '|', String(E.GEM_PACKS[0][1] * 60).padStart(6), '|', v.toFixed(0).padStart(6), '|', (gemBack - 2 - chestGems).toFixed(2), '-', gemBack.toFixed(2), '|', (gemBack - 2 - chestGems + v / 24).toFixed(1), '-', (gemBack + v / 24).toFixed(1)); }
