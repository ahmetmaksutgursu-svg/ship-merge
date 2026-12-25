import { useEffect, useRef } from 'react';

// Açık kalan sayfa yeni sürüme kendisi geçer. canReload: oyuncunun bir şeyi yarıda kalmayacaksa true
const DONE = 'shipmerge.surum';
const pick = (text) => (/AppEntry-[0-9a-f]+/.exec(text) || [])[0];

export function useAutoUpdate(canReload) {
  const can = useRef(canReload);
  can.current = canReload;
  useEffect(() => {
    const script = document.querySelector('script[src*="AppEntry-"]');
    const mine = script && pick(script.src);
    if (!mine) return;
    const look = async () => {
      if (document.hidden) return;
      try {
        const live = pick(await (await fetch('/', { cache: 'no-store' })).text());
        // aynı sürüm için ikinci kez yenilenmez: önbellek eski sayfayı verirse döngüye girmesin
        if (!live || live === mine || window.sessionStorage.getItem(DONE) === live || !can.current) return;
        window.sessionStorage.setItem(DONE, live);
        window.location.reload();
      } catch (e) { /* bağlantı yok */ }
    };
    const timer = setInterval(look, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', look);
    look();
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look); };
  }, []);
}
