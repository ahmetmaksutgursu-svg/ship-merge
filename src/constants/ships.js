// Albüm: beşerli temalar ve gemi adları. gems: temanın beş gemisi de bulununca verilen elmas.
export const THEMES = [
  ['İlk Kulaçlar', 2, 'Kürekli Sandal', 'Motorlu Sandal', 'Sürat Teknesi', 'Kıyı Devriyesi', 'Hücumbot'],
  ['Donanma', 2, 'Karakol Gemisi', 'Firkateyn', 'Muhrip', 'Zırhlı', 'Uçak Gemisi'],
  ['Çelik Filo', 2, 'Hayalet Korvet', 'Trimaran', 'Füze Destroyeri', 'Muharebe Kruvazörü', 'İkiz Uçak Gemisi'],
  ['Derinler', 2, 'Araştırma Denizaltısı', 'Saldırı Denizaltısı', 'Füze Denizaltısı', 'Manta', 'Leviathan'],
  ['Plazma Çağı', 3, 'Hoverkraft', 'Raylı Top Muhribi', 'Üç Reaktörlü Kruvazör', 'Altıgen Kale', 'Plazma Titanı'],
  ['Neon', 3, 'Neon Önleyici', 'İkiz Bıçak', 'Dört Kanat', 'Halka Gemisi', 'Gece Kalesi'],
  ['Kızıl Filo', 3, 'Kızıl Yırtıcı', 'Akrep', 'Lav Kalesi', 'İblis Zırhlısı', 'Kızıl Hükümdar'],
  ['Altın Filo', 3, 'Kraliyet Teknesi', 'Serafim', 'Güneş Gemisi', 'Taçlı Sancak', 'Altın Katedral'],
  ['Boşluk', 5, 'Boşluk İğnesi', 'Hilal', 'Kraken', 'Tekillik', 'Boşluk Lordu'],
  ['Kristal', 5, 'Buz Kristali', 'Aurora', 'Prizma', 'Nebula Ankası', 'Kristal İmparator'],
  ['Buhar', 8, 'Çarklı Vapur', 'Zeplin', 'Saat Gemisi', 'Mekanik Balina', 'Buhar Kalesi'],
  ['Fırtına', 8, 'Yıldırım Mızrağı', 'Tesla', 'Fırtına Bulutu', 'Fırtına Kartalı', 'Çekiç Kalesi'],
  ['Viking', 8, 'Uzun Gemi', 'Buz Kurdu', 'Çift Ağızlı Balta', 'Savaş Mamutu', 'Buz Ejderi'],
  ['Orman', 8, 'Yaprak Gemi', 'Ada Kaplumbağası', 'Lotus', 'Peygamberdevesi', 'Dünya Ağacı'],
  ['Mısır', 8, 'Güneş Kayığı', 'Kutsal Böcek', 'Kobra', 'Anubis', 'Piramit Kalesi'],
  ['Samuray', 12, 'Samuray Cengi', 'Katana', 'Koi', 'Oni Miğferi', 'Şogun Kalesi'],
  ['Siber', 12, 'Neon Avcı', 'Hologram Vatozu', 'Mekanik Akrep', 'Kuantum Halkası', 'Siber Titan'],
  ['Uzay', 12, 'Kuyruklu Yıldız', 'Satürn', 'Yörünge İstasyonu', 'Nebula Denizanası', 'Güneş'],
  ['Tanrılar', 12, 'Üç Dişli Mızrak', 'Anka Kuşu', 'Hidra', 'Pegasus', 'Olimpos Tapınağı'],
  ['Efsaneler', 25, 'Yıldız Kılıcı', 'Sonsuzluk', 'Kozmik Ejder', 'Galaksi', 'Evrenin Tacı'],
].map(([name, gems, ...ships], i) => ({ id: i + 1, name, gems, ships, from: i * 5 + 1, to: i * 5 + 5 }));
// Ödülü alınmamış tamamlanmış temalar
export const readyThemes = (topLevel, taken) => THEMES.filter((t) => topLevel >= t.to && !taken.includes(t.id));
