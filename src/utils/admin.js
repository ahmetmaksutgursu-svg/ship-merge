import { useEffect, useState } from 'react';
import { RANK_URL } from '../config';
import { call } from './api';
import { STATUS_EVENT } from './channel';
import { tokenOf } from './cloud';

// Hesabın sunucudaki durumu: { yasak, ad: yöneticinin verdiği ad, hediye: { no, elmas: verilen toplam }, yonetici }
// Yetkiyi sunucu denetler; buradaki "yonetici" yalnızca düğmenin görünmesi içindir.
const NONE = { yasak: false, ad: null, hediye: null, yonetici: false };
const EVERY = 60 * 1000; // canlı bağlantısı olmayan oyuncu için

export function useStatus(id) {
  const [status, setStatus] = useState(NONE);
  useEffect(() => {
    setStatus(NONE);
    if (!id || !RANK_URL) return;
    let alive = true;
    const look = async () => {
      const token = tokenOf(id);
      if (!token || document.hidden) return;
      try {
        const s = await call('GET', '/durum', { token });
        if (alive) setStatus(s);
      } catch (e) { /* sonra yine bakılır */ }
    };
    look();
    const timer = setInterval(look, EVERY);
    document.addEventListener('visibilitychange', look);
    window.addEventListener(STATUS_EVENT, look);
    return () => { alive = false; clearInterval(timer); document.removeEventListener('visibilitychange', look); window.removeEventListener(STATUS_EVENT, look); };
  }, [id]);
  return status;
}

export const listPlayers = (account, search) => call('GET', `/yonetim?ara=${encodeURIComponent(search)}`, { token: tokenOf(account) });
export const adminAction = async (account, body) => {
  const r = await call('POST', '/yonetim', { token: tokenOf(account), body });
  window.dispatchEvent(new Event(STATUS_EVENT)); // yönetici kendine işlem yaptıysa canlı bağlantı olmasa da hemen görsün
  return r;
};
