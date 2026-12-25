import { isApp, isIOS } from './install';

// iPhone'da ana ekrandan açılan uygulamada Google'ın açılır penceresi cevap veremiyor (boş sayfa kalıyor).
// Orada giriş tam sayfa yapılır: Google belgeyi /api/google'a gönderir, sunucu onu bir dakikalık çerezle buraya geri verir.
export const usesRedirect = isApp && isIOS;

const NAME = '__Host-giris';
let held = null;
const m = document.cookie.split('; ').find((c) => c.startsWith(`${NAME}=`));
if (m) {
  held = m.slice(NAME.length + 1);
  document.cookie = `${NAME}=; Max-Age=0; Path=/; Secure`;
}
export const hasReturned = () => held !== null;
export const takeReturned = () => { const c = held; held = null; return c; };
