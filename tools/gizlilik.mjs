import fs from 'fs';
// Metni oyundaki Gizlilik ekranından alır, iki metin aynı kalsın
const s = fs.readFileSync('C:/GemiOyunu/src/constants/privacy.js', 'utf8');
const list = eval(s.slice(s.indexOf('= [') + 2, s.lastIndexOf('];') + 1));
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
fs.writeFileSync('C:/GemiOyunu/public/gizlilik.html', `<!DOCTYPE html>
<html lang="tr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Ship Merge: Gizlilik</title>
    <meta name="description" content="Ship Merge oyununda hangi bilgilerin neden ve ne kadar tutulduğu." />
    <link rel="canonical" href="https://ahmetmaksutgursu.online/gizlilik" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" type="image/png" sizes="192x192" href="/favicon.png" />
    <style>
      body { margin: 0; background: #0a192f; color: #d5e1f2; font: 16px/1.6 system-ui, sans-serif; }
      main { max-width: 640px; margin: 0 auto; padding: 32px 20px 60px; }
      h1 { color: #fff; } h2 { color: #ffc832; font-size: 18px; margin: 26px 0 4px; } p { margin: 0; } a { color: #7fe3ff; }
    </style>
  </head>
  <body>
    <main>
      <h1>Ship Merge: Gizlilik ve Aydınlatma Metni</h1>
      <p>Son güncelleme: 25 Aralık 2026</p>
${list.map(([h, t]) => `      <h2>${esc(h)}</h2>\n      <p>${esc(t).replaceAll('ahmetmaksutgursu.com', '<a href="https://ahmetmaksutgursu.com">ahmetmaksutgursu.com</a>')}</p>`).join('\n')}
      <p style="margin-top: 32px"><a href="/">Oyuna dön</a></p>
    </main>
  </body>
</html>
`);
