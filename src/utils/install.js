import { useEffect, useState } from 'react';

// Uygulama olarak kurma (ana ekran / masaüstü kısayolu). Chrome ve Edge kurma penceresini ancak bu olayla açtırır.
let offer = null;
let isInstalled = false;
const watchers = new Set();
const tell = () => watchers.forEach((f) => f());
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; tell(); });
window.addEventListener('appinstalled', () => { offer = null; isInstalled = true; tell(); });

const ua = navigator.userAgent;
export const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isApp = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; // kısayoldan açıldı

// Kurma penceresi açılamayan tarayıcılar için adımlar
export const installSteps = () => {
  if (/Instagram|FBAN|FBAV|Line\/|; wv\)/.test(ua)) return [`Bu sayfayı ${isIOS ? 'Safari' : 'Chrome'} ile aç.`, 'Oradan Ayarlar > Uygulama olarak kur yolunu izle.'];
  if (isIOS) return ['Paylaş simgesine dokun (yukarı oklu kare).', '"Ana Ekrana Ekle" seçeneğine dokun.', 'Sağ üstteki "Ekle" ile bitir. İlk açılışta Google girişi bir kez daha istenir.'];
  if (/Android/.test(ua)) return ['Tarayıcının menüsünü aç (⋮ ya da ≡).', '"Ana ekrana ekle" ya da "Uygulamayı yükle" seçeneğine dokun.'];
  if (/Firefox/.test(ua)) return ['Adres çubuğunun solundaki kilit simgesini tutup masaüstüne sürükle.', 'Kendi penceresinde açılan uygulama için siteyi Chrome ya da Edge ile aç.'];
  if (/Macintosh/.test(ua) && !/Chrome|Edg/.test(ua)) return ['Üst menüden Dosya\'yı aç.', '"Dock\'a Ekle" seçeneğine tıkla.'];
  return ['Tarayıcının sağ üstteki menüsünü aç (⋮ ya da …).', /Edg/.test(ua) ? 'Uygulamalar > "Bu siteyi uygulama olarak yükle" seçeneğine tıkla.' : 'Yayınla, kaydet ve paylaş > "Sayfayı uygulama olarak yükle" seçeneğine tıkla.'];
};

export function useInstall() {
  const [, redraw] = useState(0);
  useEffect(() => { const f = () => redraw((n) => n + 1); watchers.add(f); return () => watchers.delete(f); }, []);
  return {
    isInstalled: isApp || isInstalled,
    ask: offer && (async () => { const o = offer; offer = null; o.prompt(); await o.userChoice.catch(() => {}); tell(); }),
  };
}
