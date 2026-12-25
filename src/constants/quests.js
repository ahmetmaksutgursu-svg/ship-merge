import { NUMBER_UNITS } from './economy';

// stages: [hedef, elmas, xp]. 50. seviyeye ~2,5-3,5, 100. seviyeye ~20-25 saatlik oyuna göre ayarlandı.
const nf = (n) => {
  if (n < 1e6) return n.toLocaleString('tr-TR');
  const u = Math.min(NUMBER_UNITS.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9));
  return Number((n / 10 ** (u * 3)).toPrecision(3)) + NUMBER_UNITS[u];
};

export const QUESTS = [
  { key: 'maxLevel', icon: 'yildiz', title: (n) => `${n}. seviye gemiye ulaş`, stages: [[4, 3, 30], [9, 5, 80], [15, 8, 200], [20, 10, 400], [25, 12, 700], [30, 15, 1200], [35, 18, 2000], [40, 20, 3000], [45, 25, 4500], [50, 50, 8000], [55, 25, 9000], [60, 30, 10000], [65, 30, 12000], [70, 35, 14000], [75, 40, 17000], [80, 45, 20000], [85, 50, 24000], [90, 60, 28000], [95, 75, 34000], [100, 150, 50000]] },
  { key: 'merges', icon: 'zincir', title: (n) => `${n} gemi birleştir`, stages: [[10, 2, 30], [75, 4, 100], [250, 6, 300], [500, 10, 900], [800, 15, 2000], [1200, 20, 5000], [2000, 25, 9000]] },
  { key: 'bought', icon: 'kasa', title: (n) => `Marketten ${n} gemi al`, stages: [[10, 2, 30], [50, 4, 80], [150, 6, 250], [300, 10, 700], [450, 15, 1500], [700, 20, 4000], [1000, 25, 8000]] },
  { key: 'earned', icon: 'altin', title: (n) => `Toplam ${nf(n)} altın kazan`, format: nf, stages: [[5e3, 2, 30], [2.5e5, 4, 100], [1e7, 6, 250], [1e9, 8, 600], [1e12, 12, 1500], [1e15, 15, 3000], [1e17, 20, 5000], [1e20, 20, 8000], [1e24, 25, 12000], [1e28, 30, 18000], [1e32, 40, 26000], [1e34, 60, 40000]] },
  { key: 'chests', icon: 'sandik', title: (n) => `${n} hediye sandığı aç`, stages: [[5, 2, 20], [25, 4, 60], [75, 6, 200], [150, 10, 600], [300, 15, 1500], [600, 20, 4000], [1000, 25, 8000]] },
  { key: 'fleet', icon: 'amblem', title: (n) => `Aynı anda ${n} gemin olsun`, stages: [[3, 2, 25], [6, 4, 50], [10, 6, 100]] },
  { key: 'track', icon: 'bayrak', title: (n) => `Pistte aynı anda ${n} gemi yüzdür`, stages: [[3, 2, 30], [6, 4, 80], [9, 6, 200]] },
  { key: 'playerLevel', icon: 'madalya', title: (n) => `${n}. oyuncu seviyesine ulaş`, stages: [[3, 2, 0], [6, 4, 0], [10, 6, 0], [14, 10, 0], [17, 15, 0], [20, 20, 0]] },
  { key: 'spins', icon: 'cark', title: (n) => `Kaptanın Çarkı'nı ${n} kez çevir`, stages: [[1, 1, 20], [5, 3, 80], [15, 6, 300], [30, 10, 700], [60, 15, 2000], [100, 20, 4000]] },
  { key: 'boosts', icon: 'simsek', title: (n) => `${n} güçlendirme kullan`, stages: [[2, 2, 30], [8, 4, 150], [20, 8, 500], [50, 12, 1500], [100, 18, 3500]] },
  { key: 'deals', icon: 'denizalti', title: (n) => `Denizaltıdan ${n} teklif al`, stages: [[1, 2, 30], [5, 4, 150], [12, 8, 500], [25, 12, 1500], [50, 18, 3500]] },
  { key: 'played', icon: 'pusula', title: (n) => `Toplam ${n} dakika oyna`, stages: [[10, 2, 30], [60, 4, 150], [180, 8, 600], [600, 15, 2500], [1200, 25, 6000]] },
  { key: 'dailies', icon: 'gunluk', title: (n) => `Günlük ödülü ${n} kez al`, stages: [[1, 2, 30], [3, 4, 150], [7, 8, 500], [15, 12, 1500], [30, 25, 4000]] },
  { key: 'spent', icon: 'elmas', title: (n) => `Toplam ${n} elmas harca`, stages: [[25, 2, 50], [150, 5, 300], [500, 10, 1200], [1500, 20, 3000], [4000, 35, 8000]] },
  { key: 'exchange', icon: 'kese', title: (n) => `Altınınla ${n} elmas al`, stages: [[5, 2, 50], [50, 5, 400], [200, 10, 1500], [600, 20, 4000]] },
  { key: 'combo', icon: 'roket', title: (n) => `5x altın ve 2x hızı ${n} kez birlikte çalıştır`, stages: [[1, 3, 50], [5, 5, 300], [20, 10, 1200], [50, 15, 3000]] },
  { key: 'treasure', icon: 'inci', title: (n) => (n === 1 ? 'Çarktan bir hazine bul' : `Çarktan ${n} farklı hazine bul`), stages: [[1, 20, 2000], [2, 40, 6000]] },
];
