// Görev benzetimi: node tools/gorev.mjs [tohum] [liman]  Her görevin hangi oyun seviyesinde bittiğini ve elmas gelirini gösterir.
// Elmas yalnızca görevlerden, çarktan ve günlük ödülden gelir; yarısı çarka, yarısı güçlendirmelere harcanır.
import fs from 'fs';
const load = (s) => import(`data:text/javascript;base64,${Buffer.from(s).toString('base64')}`);
const read = (f) => fs.readFileSync(new URL(`../src/constants/${f}.js`, import.meta.url), 'utf8');
const E = await load(read('economy'));
const { QUESTS } = await load(read('quests').replace(/import \{[^}]*\} from '.\/economy';/, `const NUMBER_UNITS = ${JSON.stringify(E.NUMBER_UNITS)}; const MAX_LEVEL = ${E.MAX_LEVEL};`));
const { ITEMS, AGAIN_GEMS } = await load(read('items'));
const { rollSkin } = await load(read('skins'));
const { harborList, harborPerks, harborTotal } = await load(read('harbor'));
const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BIG = 50, HUGE = 100;

// port: elması yettikçe limanın en ucuz binasını yükseltir
export const run = (seed = 1, hours = 150, port = false) => {
  let liman = {}, etki = harborPerks(liman);
  const rnd = rng(seed), counts = {}, taken = {}, has = new Set(), skins = new Set(), doneAt = {}, rows = {};
  const p = { maxLevel: 1, merges: 0, bought: 0, earned: 50, chests: 0, fleet: 0, track: 0, playerLevel: 1, spins: 0, boosts: 0, deals: 0, played: 0, dailies: 1, spent: 0, exchange: 0, combo: 0, treasure: 0, income: 0, floor: 0, bigBuy: 0, bigMerge: 0, hugeMerge: 0, hugeBuy: 0, lapGems: 0, raids: 0, liman: 0, kalan: 0 };
  let ships = [1], coins = 50, gems = 3, xp = 0, speed = 0, inc = 0, questGems = 0, turn = 0, t = 0, laps = 0, chest = 0;
  const gainXp = (n) => { xp += n; while (xp >= Math.floor(200 * 1.5 ** (p.playerLevel - 1))) xp -= Math.floor(200 * 1.5 ** (p.playerLevel++ - 1)); };
  const add = (l) => {
    ships.push(l);
    for (;;) {
      ships.sort((a, b) => b - a);
      const i = ships.findIndex((x, k) => x === ships[k + 1] && x < E.MAX_LEVEL);
      if (i < 0) break;
      gainXp(ships[i] * 10); p.merges++; if (ships[i] >= BIG) p.bigMerge++; if (ships[i] >= HUGE) p.hugeMerge++;
      ships.splice(i, 2, ships[i] + 1);
    }
    for (let l = p.maxLevel + 1; l <= ships[0]; l++) gems += E.MILESTONES[l] || 0;
    p.maxLevel = Math.max(p.maxLevel, ships[0]); p.fleet = Math.max(p.fleet, ships.length); p.track = Math.max(p.track, Math.min(9, ships.length));
    if (ships.length >= 10) p.floor = Math.max(p.floor, ships[ships.length - 1]);
  };
  const gemKeep = () => (t % 1200 < 600 ? 1e9 : 0); // elmasının yarı zamanını limana biriktirir
  const uzun = () => 1 + etki.boost / 100;
  const shipCost = (l) => E.getShipCost(l, counts[l] || 0) * (1 - etki.market / 100);
  const earn = (n) => { coins += n; p.earned += n; };
  for (; t < hours * 3600 && p.maxLevel < E.MAX_LEVEL; t++) {
    const base = ships.reduce((s, l) => s + E.coinPerSecond(l), 0);
    p.income = Math.max(p.income, base);
    earn(base * (speed > 0 ? 2 : 1) * (inc > 0 ? 5 : 1)); speed--; inc--;
    p.played = t / 60;
    const per = E.lapGems(p.maxLevel, has.has('boynuz') ? 1 : 0); // elmas turu
    if (per && (laps += (speed > 0 ? 2 : 1) * 1000 / E.getLapMs(p.maxLevel, p.maxLevel)) >= E.GEM_LAPS) { laps -= E.GEM_LAPS; gems += per; p.lapGems += per; }
    if (t % 480 === 479) p.raids++; // korsanların yarısı batırılır
    if (t % 1200 === 900 && p.maxLevel >= E.BOSS_FROM) gems += rnd() < 0.6 ? E.BOSS_GEMS : -Math.min(gems, E.BOSS_TAKES); // Melih Tuğra on savaşın altısında yenilir
    if ((chest += 1) >= 30 * (1 - etki.chest / 100) && ships.length < 10) { chest = 0; add(Math.max(1, p.maxLevel - 5)); p.chests++; }
    if (t % 7200 === 3600) { for (const z of E.rollBox(rnd())) { if (z.type === 'coin') earn(E.fleetIncome(ships, p.maxLevel) * z.seconds); else if (z.type === 'diamond') gems += z.val; else if (z.type === 'ship') { if (ships.length < 10) add(Math.max(1, p.maxLevel - z.below)); } else { p.boosts++; if (z.type === 'speed') speed = Math.max(0, speed) + z.val / 1e3 * uzun(); else inc = Math.max(0, inc) + z.val / 1e3 * uzun(); } } } // günlük görev sandığı
    if (t % 7200 === 7199) { p.dailies++; gems += 8; } // günde ~2 saat oynayan
    if (t % 1500 === 1499 && gems >= 6) { gems -= 6; p.spent += 6; p.deals++; p.boosts++; inc = Math.max(0, inc) + 60 * uzun(); }
    if (t % 2400 === 2399) { gems += 5; p.exchange += 5; }
    if (t % 5 === 0) for (const q of QUESTS) {
      const i = taken[q.key] || 0, st = q.stages[i];
      if (st && p[q.key] >= st[0]) { taken[q.key] = i + 1; gems += st[1]; questGems += st[1]; gainXp(st[2]); if (i + 1 === q.stages.length) doneAt[q.key] = p.maxLevel; }
    }
    if (port && t % 60 === 0) { const b = harborList(liman).filter((x) => x.cost).sort((a, c) => a.cost - c.cost)[0]; if (b && gems >= b.cost + 5) { gems -= b.cost; p.spent += b.cost; liman = { ...liman, [b.key]: b.level + 1 }; etki = harborPerks(liman); p.liman = harborTotal(liman); } }
    p.kalan = gems;
    if (gems >= (port && p.liman < 25 ? 10 + gemKeep() : 10) && turn % 2 === 0) {
      turn++; gems -= E.SPIN_COST; p.spent += E.SPIN_COST; p.spins++;
      let r = rnd() * 100, z = null; for (const x of E.SPIN_PRIZES) { if ((r -= x.weight) < 0) { z = x; break; } }
      if (!z || z.type === 'treasure') { let x = rnd() * 100; const it = ITEMS.find((i) => (x -= i.chance) < 0) || ITEMS[0]; if (has.has(it.key)) gems += AGAIN_GEMS; else { has.add(it.key); p.treasure++; } } else if (z.type === 'sandik') { const s = rollSkin(rnd(), rnd()); if (skins.has(s.key)) gems += s.cost; else skins.add(s.key); } else if (z.type === 'coin') earn(E.spinCoins(z.base, p.maxLevel)); else if (z.type === 'marti') gems = Math.max(0, gems - z.val); else if (z.type === 'bos') { /* çizme */ } else if (z.type === 'diamond') gems += z.val; else if (z.type === 'ship') { if (ships.length < 10) add(Math.max(1, p.maxLevel - z.below)); } else { p.boosts++; if (z.type === 'speed') speed = Math.max(0, speed) + z.val / 1e3 * uzun(); else inc = Math.max(0, inc) + z.val / 1e3 * uzun(); }
      if (speed > 0 && inc > 0) p.combo += rnd() < 0.3 ? 1 : 0;
    } else if (gems >= 10 && speed <= 0 && inc <= 0) { turn++; gems -= 10; p.spent += 10; p.boosts += 2; p.combo++; speed = 60 * uzun(); inc = 30 * uzun(); }
    for (let k = 0; k < 5; k++) { // sandıklara bir yer bırakılır, geride takılan gemi temizlenir
      const low = ships[ships.length - 1]; if (ships.length >= 9 && low < p.maxLevel - 10) { const c = shipCost(low); if (c < coins / 20) { coins -= c; counts[low] = (counts[low] || 0) + 1; p.bought++; add(low); continue; } }
      let best = null;
      for (let l = Math.max(1, Math.min(p.maxLevel - 14, ships[ships.length - 1])); l <= Math.max(1, p.maxLevel - 3); l++) { if (ships.length >= (rnd() < 0.02 ? 10 : 9) && !ships.includes(l)) continue; const c = shipCost(l); if (!best || c / 2 ** l < best.c / 2 ** best.l) best = { l, c }; }
      if (!best || best.c > coins) break;
      coins -= best.c; counts[best.l] = (counts[best.l] || 0) + 1; p.bought++; if (best.l >= BIG) p.bigBuy++; if (best.l >= HUGE) p.hugeBuy++; gainXp(best.l * 5); add(best.l);
    }
    if (!rows[p.maxLevel]) rows[p.maxLevel] = { ...p, questGems, t };
  }
  return { rows, doneAt, taken, p, questGems, t };
};

const r = run(Number(process.argv[2]) || 1, 150, process.argv[3] === 'liman');
const LV = [10, 20, 30, 40, 48, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200].filter((l) => r.rows[l]);
const s = (n) => (n >= 1e6 ? n.toExponential(1) : String(Math.round(n)));
console.log('seviye'.padEnd(12), LV.map((l) => String(l).padStart(7)).join(''));
for (const k of [...Object.keys(r.p).filter((x) => x !== 'maxLevel'), 'questGems']) console.log(k.padEnd(12), LV.map((l) => s(r.rows[l][k]).padStart(7)).join(''));
console.log('\nGörev: aşama sayısı, alınan, bittiği seviye, toplam elmas');
for (const q of QUESTS) console.log(q.key.padEnd(12), String(q.stages.length).padStart(3), String(r.taken[q.key] || 0).padStart(3), String(r.doneAt[q.key] || '-').padStart(5), String(q.stages.reduce((a, x) => a + x[1], 0)).padStart(6));
console.log(`\nToplam ${(r.t / 3600).toFixed(1)} saat, görev elması ${r.questGems} (saatte ${(r.questGems / (r.t / 3600)).toFixed(0)})`);
