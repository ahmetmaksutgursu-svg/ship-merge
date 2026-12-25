// Çarkın hazineleri. Bir kez kazanılır ve gemilerin altınını kalıcı artırır; ikincisi elmas verir.
// chance: çarktaki yüzde şans, bonus: yüzde altın artışı, again: tekrar çıkınca verilen elmas
export const ITEMS = [
  { key: 'pusula', name: 'Gümüş Pusula', chance: 0.5, bonus: 3, again: 20 },
  { key: 'altincapa', name: 'Altın Çapa', chance: 0.1, bonus: 5, again: 60 },
  { key: 'inci', name: 'Kraken İncisi', chance: 0.02, bonus: 10, again: 200 },
  { key: 'disli', name: 'Poseidon\'un Mızrağı', chance: 0.001, bonus: 25, again: 1000 },
];
export const itemBonus = (owned) => ITEMS.reduce((s, it) => s + (owned.includes(it.key) ? it.bonus : 0), 0);
// 0.001 -> "%0,001"
export const formatChance = (x) => `%${x.toLocaleString('tr-TR', { maximumFractionDigits: 3 })}`;
