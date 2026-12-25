// Günlük görevler: her gün oyuncunun kendi saatiyle 00.00'da yenilenir. Beş kolay görevden üçü seçilir (herkeste aynı); üçü bitince bir sandık gelir.
// Hepsi elmas harcamadan, 10-15 dakikalık oyunla biter.
export const TASKS = {
  merges: { icon: 'zincir', goal: 20, title: () => '20 gemi birleştir' },
  bought: { icon: 'kasa', goal: 10, title: () => 'Marketten 10 gemi al' },
  chests: { icon: 'sandik', goal: 8, title: () => '8 hediye sandığı aç' },
  played: { icon: 'pusula', goal: 10, unit: 60e3, title: () => '10 dakika oyna' }, // unit: sayacın birimi (ms)
  earned: { icon: 'altin', title: (n) => `${n} altın kazan` }, // hedef gün başındaki kazanca göre: newDaily
};
const KEYS = Object.keys(TASKS);
const TRIOS = KEYS.flatMap((a, i) => KEYS.slice(i + 1).flatMap((b, j) => KEYS.slice(i + j + 2).map((c) => [a, b, c])));

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 864e5);
export const tasksOf = (day) => TRIOS[(dayNumber(day) * 3) % TRIOS.length];
// Yarın 00.00'a kalan süre (ms)
export const untilMidnight = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;

const GOLD_SECONDS = 5 * 60;
const nice = (n) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.max(1, Math.round(n / p)) * p; };
// base: gün başındaki sayaçlar. boxes: açılmamış sandık; dünden kalan sandık kaybolmaz.
export const newDaily = (day, counters, income, boxes = 0) => ({ day, base: { ...counters }, gold: nice(Math.max(1, income * GOLD_SECONDS)), given: false, boxes });
// Saat ileri alınıp düzeltildiyse kayıttaki gün gelecekte kalır; o durumda da yenilenir
export const isStale = (daily, today) => !daily || today > daily.day || dayNumber(daily.day) - dayNumber(today) > 1;
export const dailyList = (daily, counters) => tasksOf(daily.day).map((key) => {
  const t = TASKS[key], unit = t.unit || 1, goal = key === 'earned' ? daily.gold : t.goal;
  const value = Math.min(goal, Math.max(0, Math.floor((counters[key] - daily.base[key]) / unit)));
  return { key, icon: t.icon, title: t.title, goal, value, done: value >= goal };
});
