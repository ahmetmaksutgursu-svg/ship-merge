import { RANK_URL } from '../config';

// Aynı hesabın diğer cihazlarıyla canlı bağlantı (sunucuda kanal.js). Gelen iletiler: hazir | bekle | devret | durum (yönetici işlem yaptı)
export const STATUS_EVENT = 'shipmerge:durum';
const DEVICE = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
const PING_EVERY = 40 * 1000; // boşta kalan bağlantı kesilmesin, kopan da fark edilsin

// takes: oyunu bu cihaza al. onMessage(ileti), onLost(): bağlantı kurulamadı ya da koptu (kendimiz kapatınca çağrılmaz)
export const openChannel = (token, takes, onMessage, onLost) => {
  let ws, ping, pong, isDone = false;
  const stop = () => { isDone = true; clearInterval(ping); clearTimeout(pong); };
  const close = () => { stop(); if (ws) ws.close(); };
  const lost = () => { if (isDone) return; close(); onLost(); };
  try {
    const url = new URL(`${RANK_URL}/kanal?c=${DEVICE}&al=${takes ? 1 : 0}`, window.location.href);
    url.protocol = url.protocol.replace('http', 'ws');
    ws = new WebSocket(url, ['shipmerge', token]);
    ws.onclose = lost;
    ws.onmessage = (e) => { if (isDone) return; if (e.data === '!') clearTimeout(pong); else if (e.data === 'durum') window.dispatchEvent(new Event(STATUS_EVENT)); else onMessage(e.data); };
    ws.onopen = () => {
      ping = setInterval(() => { ws.send('?'); clearTimeout(pong); pong = setTimeout(lost, 8000); }, PING_EVERY);
    };
  } catch (e) { setTimeout(lost, 0); }
  return {
    close,
    mute: stop, // iletileri dinlemeyi bırakır, bağlantı açık kalır
    finish: () => { if (ws && ws.readyState === 1) ws.send('bitti'); close(); }, // devir bitti
  };
};
