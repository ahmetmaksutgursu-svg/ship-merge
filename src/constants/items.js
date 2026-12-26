// Hazineler: ana çarkın "Hazine çarkı" dilimi (economy.js) ikinci bir çark açar, hazine oradan çıkar. Kalıcıdır; aynısı yine çıkarsa elmas verir.
// chance: hazine çarkındaki yüzde şans (toplam 100, güçlü olan nadir), bonus: yüzde altın artışı, effect: altın dışındaki etkisi.
// Altın bonuslarının toplamı (%43) sunucudaki puan sınırında da yazar; yeni hazineler bu yüzden başka işe yarar.
// Sıra çarktaki sıradır: ince dilimler genişlerin arasında durur.
export const ITEMS = [
  { key: 'pusula', name: 'Gümüş Pusula', chance: 17.5, bonus: 3 },
  { key: 'inci', name: 'Kraken İncisi', chance: 1.8, bonus: 10 },
  { key: 'harita', name: 'Define Haritası', chance: 14, effect: 'Oruçhan +2 elmas getirir' },
  { key: 'kumsaati', name: 'Tılsımlı Kum Saati', chance: 5, effect: 'Güçlendirme %15 uzun' },
  { key: 'kalkan', name: 'Kalyon Kalkanı', chance: 11, effect: 'Korsanlar gemini batıramaz' },
  { key: 'disli', name: 'Poseidon\'un Mızrağı', chance: 1, bonus: 25 },
  { key: 'barut', name: 'Barut Fıçısı', chance: 14.5, effect: 'Korsana vuruşun 2 kat, Melih Tuğra\'ya 1,5 kat' },
  { key: 'boynuz', name: 'Bereket Boynuzu', chance: 1.5, effect: 'Elmas turunda +1 elmas' },
  { key: 'altincapa', name: 'Altın Çapa', chance: 9, bonus: 5 },
  { key: 'fener', name: 'Hayalet Fener', chance: 1.2, effect: 'Sandık gemisi +1 seviye' },
  { key: 'durbun', name: 'Kaptanın Dürbünü', chance: 11.5, effect: 'Sandıklar %15 sık gelir' },
  { key: 'muhur', name: 'Tüccar Mührü', chance: 4, effect: 'Market %5 ucuz' },
  { key: 'dumen', name: 'Altın Dümen', chance: 8, effect: 'Sen yokken kazanç %25 fazla' },
];
export const AGAIN_GEMS = 100; // zaten sende olan hazine çıkınca
export const itemBonus = (owned) => ITEMS.reduce((s, it) => s + (owned.includes(it.key) ? it.bonus || 0 : 0), 0);
export const itemText = (it) => it.effect || `Altın +%${it.bonus}`;
export const chestSpeed = (owned) => (owned.includes('durbun') ? 0.85 : 1); // sandık aralığının katı
export const boostLength = (owned) => (owned.includes('kumsaati') ? 1.15 : 1);
export const marketRate = (owned) => (owned.includes('muhur') ? 0.95 : 1);
export const chestLevel = (owned) => (owned.includes('fener') ? 1 : 0);
export const hitPower = (owned) => (owned.includes('barut') ? 2 : 1);
export const bossPower = (owned) => (owned.includes('barut') ? 1.5 : 1); // Melih Tuğra'nın zırhı barutun bir kısmını keser
export const scoutExtra = (owned) => (owned.includes('harita') ? 2 : 0);
export const awayBoost = (owned) => (owned.includes('dumen') ? 1.25 : 1);
export const extraLapGems = (owned) => (owned.includes('boynuz') ? 1 : 0); // elmas turu (economy.js GEM_LAPS)
export const isShielded = (owned) => owned.includes('kalkan');
// 0.001 -> "%0,001"
export const formatChance = (x) => `%${x.toLocaleString('tr-TR', { maximumFractionDigits: 3 })}`;
