# Ship Merge

Aynı gemileri birleştirip 100 seviyelik bir filo kurduğun, tarayıcıda çalışan Türkçe oyun.

**Oyna:** https://ahmetmaksutgursu.online (telefon ve bilgisayar, indirmeden, ücretsiz)

![Ship Merge](public/og.jpg)

## Özellikler

- 100 farklı gemi: kayıktan "Evrenin Tacı"na kadar, beşerli temalar halinde ([bütün gemiler](tum_gemiler.png))
- Pistte yüzen gemilerle altın kazanma, sandıklar, güçlendirmeler ve denizaltı teklifleri
- Şans çarkı, kalıcı etkisi olan 8 nadir hazine, 100. seviyeye kadar süren 21 görev
- Her gece yenilenen üç günlük görev ve sandığı, günlük ödüller
- Beşerli temalara ayrılmış gemi albümü
- Yeni oyuncuya adım adım giriş rehberi
- Dokundukça batan korsan gemileri, oyun kapalıyken küçük bir kazanç
- Filonu resim olarak paylaşma
- Google ile giriş, cihazlar arası kayıt ve küresel sıralama; istersen misafir olarak da oynanır
- Ana ekrana uygulama gibi eklenebilir

| Telefon | Bilgisayar |
|---|---|
| <img src="public/ekran-telefon.jpg" width="220" alt="Telefonda oyun"> | <img src="public/ekran-bilgisayar.jpg" width="520" alt="Bilgisayarda oyun"> |

## Kendi bilgisayarında çalıştırma

[Node.js](https://nodejs.org) kurulu olmalı.

```bash
npm install
npx expo start --web --port 8081
```

Sonra tarayıcıda http://localhost:8081 adresini aç. Sıralama ve cihazlar arası kayıt ayrı bir sunucuda çalışır; sunucu olmadan oyun misafir olarak oynanır.

## Klasörler

| Yer | İçinde ne var |
|---|---|
| `App.js` | Ana oyun ekranı |
| `src/components` | Pencereler, çark, deniz animasyonu |
| `src/constants/economy.js` | Fiyat, kazanç, teklif ve çark dengesi |
| `src/constants/quests.js` | Görevler |
| `src/utils` | Kayıt, ses, sıralama, cihazlar arası bağlantı |
| `tools` | Gemi, simge, logo ve müzik üreten betikler; denge benzetimi |

Ekonomiyi sınamak için:

```bash
node tools/denge.mjs
```

## Kullanılanlar

React Native Web ve Expo (oyun), Cloudflare Workers ve D1 (sunucu), Python ile NumPy, OpenCV ve Pillow (11-29, 31-34, 36-39, 41-44, 46-49 ve 51-100 arası gemilerin çizimi).
