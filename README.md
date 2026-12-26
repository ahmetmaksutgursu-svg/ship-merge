# Ship Merge

Aynı gemileri birleştirip 200 seviyelik bir filo kurduğun, tarayıcıda çalışan Türkçe oyun.

**Oyna:** https://ahmetmaksutgursu.online (telefon ve bilgisayar, indirmeden, ücretsiz)

![Ship Merge](public/og.jpg)

## Özellikler

- 200 farklı gemi: kayıktan "Okyanusların Hükümdarı"na kadar, beşerli temalar halinde ([bütün gemiler](tum_gemiler.png))
- Pistte yüzen gemilerle altın kazanma, sandıklar, güçlendirmeler ve denizaltı teklifleri
- Parmakla savrularak ya da düğmeyle çevrilen (tek tek ya da beşli) şans çarkı, kalıcı etkisi olan 13 hazinenin çıktığı ikinci çark, 200. seviyeye kadar süren 24 görev
- Her gece yenilenen üç günlük görev ve sandığı, günlük ödüller
- Beşerli temalara ayrılmış gemi albümü
- 80. seviyeden sonra en yüksek geminin her 25 turunda elmas
- 13 deniz teması: 4 efsanevi (Kayıp Atlantis, Kutup Işıkları, Galaksi Okyanusu, Volkanın Kalbi), 5 destansı (Mehtap, Buzul Denizi, Günbatımı Körfezi, Sakura Körfezi, Hayalet Koyu) ve 4 sıradan. Bütün ekranı değiştirir; efsanevi ve destansı olanlar kalıcı avantaj verir. Elmasla alınır ya da çark sandığından çıkar
- Elmasla yükseltilen 5 bina (Liman) ve oynadıkça açılan, sıralamada görünen 16 unvan
- Yeni oyuncuya adım adım giriş rehberi
- Elmas borç isteyen Keşifçi Oruçhan, haraç isteyen Kaptan Demirkanca ve filosu
- 20 dakikada bir gelen güçlü rakip Korsan Melih Tuğra: yenersen 20 elmas, yenilirsen bir gemin gider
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

React Native Web ve Expo (oyun), Cloudflare Workers ve D1 (sunucu), Python ile NumPy, OpenCV ve Pillow (11-29, 31-34, 36-39, 41-44, 46-49 ve 51-200 arası gemilerin çizimi).
