import { NUMBER_UNITS } from './economy';

// stages: [hedef, elmas, xp]. Hedefler 100. seviyeye kadar yayılır; tools/gorev.mjs her görevin nerede bittiğini gösterir.
// Kayıtta alınan aşamanın sırası durur: oyuncuların geçtiği aşamaların arasına yeni aşama eklenmez.
// from: görev bu gemi seviyesinden önce listede görünmez.
export const BIG_LEVEL = 50; // "50. seviye ve üstü" görevleri
const nf = (n) => {
  if (n < 1e6) return n.toLocaleString('tr-TR');
  const u = Math.min(NUMBER_UNITS.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9));
  return Number((n / 10 ** (u * 3)).toPrecision(3)) + NUMBER_UNITS[u];
};

export const QUESTS = [
  { key: 'maxLevel', icon: 'yildiz', title: (n) => `${n}. seviye gemiye ulaş`, stages: [[4, 3, 30], [9, 5, 80], [15, 8, 200], [20, 10, 400], [25, 12, 700], [30, 15, 1200], [35, 18, 2000], [40, 20, 3000], [45, 25, 4500], [50, 50, 8000], [53, 15, 9000], [56, 15, 10000], [60, 25, 12000], [63, 20, 13000], [66, 20, 14000], [70, 30, 16000], [73, 22, 18000], [76, 22, 20000], [80, 35, 23000], [83, 28, 26000], [86, 28, 29000], [90, 50, 33000], [92, 30, 36000], [94, 35, 39000], [96, 40, 42000], [98, 50, 46000], [100, 150, 60000]] },
  { key: 'merges', icon: 'zincir', title: (n) => `${nf(n)} gemi birleştir`, stages: [[10, 2, 30], [75, 4, 100], [250, 6, 300], [500, 10, 900], [800, 15, 2000], [1000, 10, 5000], [1200, 12, 8000], [1400, 12, 11000], [1650, 14, 15000], [1900, 16, 20000], [2200, 18, 26000], [2500, 22, 33000], [3000, 30, 42000]] },
  { key: 'bought', icon: 'kasa', title: (n) => `Marketten ${nf(n)} gemi al`, stages: [[10, 2, 30], [50, 4, 80], [150, 6, 250], [300, 10, 700], [450, 15, 1500], [600, 10, 6000], [750, 14, 14000], [900, 18, 24000], [1100, 22, 35000], [1300, 28, 45000]] },
  { key: 'earned', icon: 'altin', title: (n) => `Toplam ${nf(n)} altın kazan`, format: nf, stages: [[5e3, 2, 30], [2.5e5, 4, 100], [1e7, 6, 250], [1e9, 8, 600], [1e12, 12, 1500], [1e15, 15, 3000], [1e17, 20, 5000], [1e19, 10, 8000], [1e21, 10, 11000], [1e23, 12, 14000], [1e25, 14, 18000], [1e27, 16, 23000], [1e29, 18, 29000], [1e31, 20, 36000], [1e33, 25, 45000], [1e34, 35, 55000]] },
  { key: 'income', icon: 'kupa', title: (n) => `Filon saniyede ${nf(n)} altın kazansın`, format: nf, stages: [[1e3, 2, 50], [1e6, 3, 200], [1e9, 4, 700], [1e12, 5, 2000], [1e15, 6, 5000], [1e17, 7, 9000], [1e19, 8, 12000], [1e21, 9, 16000], [1e23, 10, 20000], [1e25, 12, 25000], [1e27, 14, 31000], [1e29, 16, 38000], [1e30, 25, 48000]] },
  { key: 'floor', icon: 'altincapa', title: (n) => `10 geminin hepsi en az ${n}. seviye olsun`, stages: [[10, 3, 100], [20, 5, 500], [30, 7, 1500], [40, 10, 4000], [50, 13, 9000], [60, 16, 14000], [70, 20, 20000], [80, 25, 28000], [85, 30, 36000], [90, 45, 48000]] },
  { key: 'bigMerge', icon: 'disli', from: 45, title: (n) => `50. seviye ve üstü gemilerle ${nf(n)} birleştirme yap`, stages: [[10, 5, 6000], [50, 6, 9000], [120, 8, 12000], [250, 10, 16000], [400, 12, 20000], [600, 14, 25000], [800, 17, 31000], [1000, 20, 38000], [1250, 28, 48000]] },
  { key: 'bigBuy', icon: 'kasa', from: 45, title: (n) => `Marketten 50. seviye ve üstü ${n} gemi al`, stages: [[5, 5, 6000], [15, 6, 9000], [30, 8, 12000], [50, 10, 16000], [75, 12, 20000], [100, 14, 25000], [130, 17, 31000], [170, 20, 38000], [220, 28, 48000]] },
  { key: 'chests', icon: 'sandik', title: (n) => `${nf(n)} hediye sandığı aç`, stages: [[5, 2, 20], [25, 4, 60], [75, 6, 200], [150, 10, 600], [300, 15, 1500], [450, 10, 6000], [600, 12, 10000], [800, 14, 15000], [1000, 16, 20000], [1250, 18, 26000], [1500, 22, 33000], [1800, 26, 40000], [2200, 32, 50000]] },
  { key: 'fleet', icon: 'amblem', title: (n) => `Aynı anda ${n} gemin olsun`, stages: [[3, 2, 25], [6, 4, 50], [10, 6, 100]] },
  { key: 'track', icon: 'bayrak', title: (n) => `Pistte aynı anda ${n} gemi yüzdür`, stages: [[3, 2, 30], [6, 4, 80], [9, 6, 200]] },
  { key: 'playerLevel', icon: 'madalya', title: (n) => `${n}. oyuncu seviyesine ulaş`, stages: [[3, 2, 0], [6, 4, 0], [10, 6, 0], [14, 10, 0], [17, 15, 0], [18, 12, 0], [19, 14, 0], [20, 20, 0], [21, 20, 0], [22, 25, 0], [23, 35, 0]] },
  { key: 'spins', icon: 'cark', title: (n) => `Kaptanın Çarkı'nı ${n} kez çevir`, stages: [[1, 1, 20], [5, 3, 80], [15, 6, 300], [30, 10, 700], [60, 15, 2000], [85, 12, 6000], [115, 14, 11000], [150, 16, 17000], [200, 20, 25000], [250, 25, 35000]] },
  { key: 'boosts', icon: 'simsek', title: (n) => `${n} güçlendirme kullan`, stages: [[2, 2, 30], [8, 4, 150], [20, 8, 500], [50, 12, 1500], [80, 14, 5000], [120, 16, 9000], [160, 18, 14000], [200, 20, 20000], [260, 22, 27000], [330, 25, 35000], [400, 30, 44000]] },
  { key: 'deals', icon: 'denizalti', title: (n) => `Denizaltıdan ${n} teklif al`, stages: [[1, 2, 30], [5, 4, 150], [12, 8, 1500], [20, 12, 6000], [30, 16, 14000], [45, 20, 24000], [60, 30, 36000]] },
  { key: 'played', icon: 'pusula', title: (n) => `Toplam ${nf(n)} dakika oyna`, stages: [[10, 2, 30], [60, 4, 150], [180, 8, 1500], [300, 10, 6000], [450, 12, 11000], [600, 15, 17000], [800, 20, 24000], [1000, 25, 32000], [1250, 30, 42000]] },
  { key: 'dailies', icon: 'gunluk', title: (n) => `Günlük ödülü ${n} kez al`, stages: [[1, 2, 30], [3, 4, 150], [5, 6, 500], [7, 8, 1500], [10, 10, 5000], [14, 14, 10000], [21, 20, 20000], [30, 30, 35000]] },
  { key: 'spent', icon: 'elmas', title: (n) => `Toplam ${nf(n)} elmas harca`, stages: [[25, 2, 50], [150, 5, 300], [300, 8, 1200], [500, 10, 4000], [750, 14, 9000], [1000, 16, 14000], [1500, 22, 22000], [2200, 30, 32000], [3000, 40, 45000]] },
  { key: 'exchange', icon: 'kese', title: (n) => `Altınınla ${n} elmas al`, stages: [[5, 2, 50], [25, 3, 300], [50, 5, 1500], [100, 8, 6000], [150, 10, 12000], [200, 12, 18000], [300, 16, 27000], [450, 22, 40000]] },
  { key: 'combo', icon: 'roket', title: (n) => `5x altın ve 2x hızı ${n} kez birlikte çalıştır`, stages: [[1, 3, 50], [5, 5, 300], [15, 8, 1200], [30, 10, 5000], [50, 12, 10000], [80, 15, 18000], [120, 18, 27000], [165, 22, 34000], [220, 28, 42000]] },
  { key: 'treasure', icon: 'inci', title: (n) => (n === 1 ? 'Çarktan bir hazine bul' : `Çarktan ${n} farklı hazine bul`), stages: [[1, 20, 2000], [2, 40, 6000], [3, 50, 14000], [4, 80, 30000]] },
];
