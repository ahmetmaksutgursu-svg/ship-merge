import React, { useEffect, useState } from 'react';
import { Asset } from 'expo-asset';
import { ICONS } from './Ico';
import { toast } from './Toast';
import { THEMES } from '../constants/ships';

// Paylaşılacak resim oyuncunun kendi cihazında çizilir; hiçbir yere kendiliğinden gönderilmez.
const URL_TEXT = 'ahmetmaksutgursu.online';
const W = 1080, H = 1350;
const CSS = `
.sf { display: flex; flex-direction: column; align-items: center; gap: 14px }
.sf-resim { width: min(100%, calc((100vh - 330px) * .8)); min-width: 170px; aspect-ratio: 4 / 5; border-radius: 16px; background: rgba(4,14,34,.5); box-shadow: 0 0 0 1px rgba(133,190,240,.32), 0 10px 26px rgba(0,0,0,.4); display: grid; place-items: center; overflow: hidden; color: #a9bddb }
.sf-resim img { display: block; width: 100% }
.sf-dugme { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; width: 100% } .pn .sf-dugme button { flex: 1 1 130px }
.pn .sf-ikinci { padding: 11px 16px; border-radius: 13px; background: rgba(255,255,255,.1); color: #fff; font-size: 14.5px; font-weight: 700 }
`;
const load = (mod) => new Promise((ok, no) => { const i = new window.Image(); i.onload = () => ok(i); i.onerror = no; i.src = Asset.fromModule(mod).uri; });
const font = (w, s) => `${w} ${s}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

const draw = async ({ name, topLevel, fleet, income, images }) => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const [logo, coin, hero, ...ships] = await Promise.all([ICONS.amblem, ICONS.altin, images[topLevel], ...fleet.map((l) => images[l])].map(load));
  const fit = (im, x, y, w, h) => { const k = Math.min(w / im.naturalWidth, h / im.naturalHeight); g.drawImage(im, x - im.naturalWidth * k / 2, y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); };
  const text = (t, y, w, s, color, max = W - 120) => { g.font = font(w, s); while (g.measureText(t).width > max && s > 20) g.font = font(w, s -= 2); g.fillStyle = color; g.fillText(t, W / 2, y); };
  const box = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  const sea = g.createRadialGradient(W / 2, 520, 40, W / 2, 560, 900);
  sea.addColorStop(0, '#2f92c9'); sea.addColorStop(0.45, '#15548f'); sea.addColorStop(1, '#071a38');
  g.fillStyle = sea; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, 520); g.fillStyle = 'rgba(255,224,138,.10)';
  for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-112, -1180); g.lineTo(112, -1180); g.fill(); }
  g.restore();

  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = font(900, 58);
  const half = g.measureText('SHIP MERGE').width / 2;
  fit(logo, W / 2 - half - 14, 92, 96, 96);
  g.fillStyle = '#ffffff'; g.fillText('SHIP MERGE', W / 2 + 44, 112);
  text(`${name} filosuyla denizde`, 184, 600, 36, '#bfe0fb');

  g.save(); g.shadowColor = 'rgba(0,10,30,.55)'; g.shadowBlur = 44; g.shadowOffsetY = 26; fit(hero, W / 2, 510, 620, 560); g.restore();

  const theme = THEMES.find((t) => topLevel <= t.to);
  text(`${topLevel}. SEVİYE`, 896, 900, 104, '#ffd75e');
  text(theme.ships[topLevel - theme.from], 952, 700, 42, '#ffffff');

  const n = fleet.length;
  if (n) {
    const w = Math.min(96, 940 / n), x0 = W / 2 - (w * n) / 2;
    box(x0 - 26, 992, w * n + 52, 150, 30); g.fillStyle = 'rgba(4,14,34,.5)'; g.fill();
    ships.forEach((im, i) => { const x = x0 + w * (i + 0.5); fit(im, x, 1050, w - 10, 92); g.font = font(800, 24); g.fillStyle = '#ffe08a'; g.fillText(String(fleet[i]), x, 1128); });
  }
  const line = `Saniyede ${income} altın`;
  g.font = font(700, 38);
  const lw = g.measureText(line).width / 2;
  fit(coin, W / 2 - lw - 8, 1198, 46, 46); g.fillStyle = '#ffffff'; g.fillText(line, W / 2 + 26, 1211);
  box(W / 2 - 290, 1246, 580, 70, 35); g.fillStyle = '#ffd75e'; g.fill();
  text(URL_TEXT, 1294, 800, 38, '#3b2300');
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('resim'))), 'image/png'));
};

// fleet: gemi seviyeleri, büyükten küçüğe
export default function ShareFleet({ name, topLevel, fleet, income, images }) {
  const [pic, setPic] = useState(null); // { url, file } | 'hata'
  useEffect(() => {
    let url = null, isOpen = true;
    draw({ name, topLevel, fleet, income, images }).then((blob) => {
      if (!isOpen) return;
      url = URL.createObjectURL(blob);
      setPic({ url, file: new File([blob], `ship-merge-seviye-${topLevel}.png`, { type: 'image/png' }) });
    }).catch(() => { if (isOpen) setPic('hata'); });
    return () => { isOpen = false; if (url) URL.revokeObjectURL(url); };
  }, []);
  const isReady = !!pic && pic !== 'hata';
  const canShare = isReady && !!navigator.canShare && navigator.canShare({ files: [pic.file] });
  const message = `Ship Merge'de ${topLevel}. seviyeye ulaştım. Beni geçebilir misin? https://${URL_TEXT}`;
  const share = () => navigator.share({ files: [pic.file], text: message }).catch((e) => { if (e.name !== 'AbortError') toast('Paylaşılamadı. Resmi indirip gönderebilirsin.'); });
  const save = () => { const a = document.createElement('a'); a.href = pic.url; a.download = pic.file.name; a.click(); };
  const copy = () => navigator.clipboard.writeText(message).then(() => toast('Mesaj ve bağlantı kopyalandı.')).catch(() => toast('Kopyalanamadı.'));
  return (
    <div className="sf">
      <style>{CSS}</style>
      <div className="sf-resim">{isReady ? <img src={pic.url} alt={`${topLevel}. seviye filo resmi`} /> : pic === 'hata' ? 'Resim hazırlanamadı.' : 'Hazırlanıyor'}</div>
      {isReady && (
        <div className="sf-dugme">
          {canShare && <button className="pn-gold" onClick={share}>Paylaş</button>}
          <button className={canShare ? 'sf-ikinci' : 'pn-gold'} onClick={save}>Resmi indir</button>
          {!canShare && <button className="sf-ikinci" onClick={copy}>Bağlantıyı kopyala</button>}
        </div>
      )}
    </div>
  );
}
