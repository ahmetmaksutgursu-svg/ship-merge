// Çarkın hazineleri. Bir kez kazanılır ve kalıcıdır; ikincisi elmas verir.
// chance: çarktaki yüzde şans, again: tekrar çıkınca verilen elmas, bonus: yüzde altın artışı, effect: altın dışındaki etkisi.
// Altın bonuslarının toplamı (%43) sunucudaki puan sınırında da yazar; yeni hazineler bu yüzden başka işe yarar.
export const ITEMS = [
  { key: 'pusula', name: 'Gümüş Pusula', chance: 0.5, bonus: 3, again: 20 },
  { key: 'durbun', name: 'Kaptanın Dürbünü', chance: 0.3, effect: 'Sandıklar %15 sık gelir', again: 20 },
  { key: 'altincapa', name: 'Altın Çapa', chance: 0.1, bonus: 5, again: 60 },
  { key: 'kumsaati', name: 'Tılsımlı Kum Saati', chance: 0.08, effect: 'Güçlendirmeler %15 uzun', again: 60 },
  { key: 'muhur', name: 'Tüccar Mührü', chance: 0.05, effect: 'Market %5 ucuz', again: 80 },
  { key: 'inci', name: 'Kraken İncisi', chance: 0.02, bonus: 10, again: 200 },
  { key: 'fener', name: 'Hayalet Fener', chance: 0.005, effect: 'Sandık gemisi +1 seviye', again: 400 },
  { key: 'disli', name: 'Poseidon\'un Mızrağı', chance: 0.001, bonus: 25, again: 1000 },
];
export const itemBonus = (owned) => ITEMS.reduce((s, it) => s + (owned.includes(it.key) ? it.bonus || 0 : 0), 0);
export const itemText = (it) => it.effect || `Altın +%${it.bonus}`;
export const chestSpeed = (owned) => (owned.includes('durbun') ? 0.85 : 1); // sandık aralığının katı
export const boostLength = (owned) => (owned.includes('kumsaati') ? 1.15 : 1);
export const marketRate = (owned) => (owned.includes('muhur') ? 0.95 : 1);
export const chestLevel = (owned) => (owned.includes('fener') ? 1 : 0);
// 0.001 -> "%0,001"
export const formatChance = (x) => `%${x.toLocaleString('tr-TR', { maximumFractionDigits: 3 })}`;
