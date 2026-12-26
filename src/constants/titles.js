// Unvanlar: oynadıkça açılır, yalnızca görünüştür, oyuna etkisi yoktur. Seçilen unvan sıralamada adın altında görünür.
// stat: App.js questProgress'teki sayaç, need: gereken sayı. Anahtarlar sunucuda da denetlenir (index.js bu listeyi okur); yayındaki bir anahtarı değiştirme.
export const TITLES = [
  { key: 'mico', name: 'Çalışkan Miço', stat: 'merges', need: 100, tier: 'sik', icon: 'zincir', how: '100 gemi birleştir' },
  { key: 'sandikci', name: 'Sandık Kurdu', stat: 'chests', need: 300, tier: 'sik', icon: 'sandik', how: '300 hediye sandığı aç' },
  { key: 'tuccar', name: 'Pazarlıkçı', stat: 'deals', need: 20, tier: 'sik', icon: 'denizalti', how: 'Denizaltıdan 20 teklif al' },
  { key: 'avci', name: 'Korsan Avcısı', stat: 'raids', need: 50, tier: 'sik', icon: 'korsan', how: '50 korsan gemisi batır' },
  { key: 'marti', name: 'Martı Mağduru', stat: 'marti', need: 5, tier: 'nadir', icon: 'marti', how: 'Çarkta martıya 5 kez elmas kaptır' },
  { key: 'cark', name: 'Çark Bağımlısı', stat: 'spins', need: 200, tier: 'nadir', icon: 'cark', how: 'Çarkı 200 kez çevir' },
  { key: 'usta', name: 'Birleştirme Ustası', stat: 'merges', need: 2500, tier: 'nadir', icon: 'yildiz', how: '2.500 gemi birleştir' },
  { key: 'musrif', name: 'Müsrif Kaptan', stat: 'spent', need: 1500, tier: 'nadir', icon: 'elmas', how: '1.500 elmas harca' },
  { key: 'kurt', name: 'Deniz Kurdu', stat: 'played', need: 900, tier: 'nadir', icon: 'pusula', how: '15 saat oyna' },
  { key: 'yuzler', name: 'Yüzler Kulübü', stat: 'top', need: 100, tier: 'nadir', icon: 'kupa', how: '100. seviye gemiye ulaş' },
  { key: 'tugra', name: 'Tuğra\'nın Kâbusu', stat: 'boss', need: 10, tier: 'efsane', icon: 'melih', how: 'Korsan Melih Tuğra\'yı 10 kez yen' },
  { key: 'moda', name: 'Yedi Denizin Şıkı', stat: 'skins', need: 5, tier: 'efsane', icon: 'tema', how: 'Destansı ya da efsanevi 5 deniz teması topla' },
  { key: 'sadik', name: 'Sadık Kaptan', stat: 'dailies', need: 30, tier: 'efsane', icon: 'gunluk', how: 'Günlük ödülü 30 kez al' },
  { key: 'reis', name: 'Liman Reisi', stat: 'port', need: 25, tier: 'efsane', icon: 'liman', how: 'Limandaki bütün binaları son kademeye çıkar' },
  { key: 'hazine', name: 'Hazine Bekçisi', stat: 'treasure', need: 13, tier: 'efsane', icon: 'hazine', how: '13 hazinenin hepsini topla' },
  { key: 'hukumdar', name: 'Okyanus Hâkimi', stat: 'top', need: 200, tier: 'efsane', icon: 'amblem', how: '200. seviye gemiye ulaş' },
];
export const TITLE_COLOR = { sik: '#7fe3ff', nadir: '#d9a6ff', efsane: '#ffd84d' };
export const titleBy = (key) => TITLES.find((t) => t.key === key) || null;
export const isEarned = (t, progress) => (progress[t.stat] || 0) >= t.need;
