import { useEffect, useMemo, useRef, useState } from 'react';
import { RANK_URL } from '../config';
import { call, tokenFor } from './api';

// Küresel sıralama. Oyuncu açıkça katılmadıkça sunucuya hiçbir bilgisi gitmez; katılınca kaptan adı ve puanı gider.
// Tarayıcıda katılan hesap için { t: oturum anahtarı, yeni: henüz ilk puanı gitmedi } durur; t yoksa Google ile yeniden doğrulanmalıdır.
const KEY = 'shipmerge.sira.';
const OPEN_EVERY = 15 * 1000;
const IDLE_EVERY = 60 * 1000;
const GUEST_EVERY = 5 * 60 * 1000; // sıralamada olmayan oyuncu, pencere kapalıyken
const TOP = 50;

const readRecord = (id) => { try { return JSON.parse(window.localStorage.getItem(KEY + id)); } catch (e) { return null; } };
const writeRecord = (id, r) => {
  try { if (r) window.localStorage.setItem(KEY + id, JSON.stringify(r)); else window.localStorage.removeItem(KEY + id); } catch (e) { /* depolama kapalı */ }
};
const readToken = (id) => { const r = id && readRecord(id); return r ? r.t : null; };

export const rankToken = readToken;

const listeners = new Set();

// Girişte sunucudan öğrenilir: hesap sıralamadaysa bu cihaz da puan gönderir, değilse göndermez
export const setRankToken = (id, token) => {
  writeRecord(id, token ? { t: token } : null);
  listeners.forEach((f) => f());
};

export const joinRanking = async (id, credential) => {
  if (!RANK_URL) return false;
  try {
    writeRecord(id, { t: await tokenFor(credential), yeni: true });
    listeners.forEach((f) => f());
    return true;
  } catch (e) { return false; }
};
export const leaveRanking = (id) => { if (readRecord(id)) writeRecord(id, { t: null }); }; // çıkış: satır sıralamada kalır

// Hesap silinince sunucudaki satır da silinir. false: silinemedi
export const deleteRanking = async (id) => {
  const r = readRecord(id);
  if (!r) return true;
  if (!r.t) return false;
  writeRecord(id, { t: null }); // silme sürerken yeni puan gönderilmesin
  try {
    await call('DELETE', '/ben', { token: r.t });
    writeRecord(id, null);
    listeners.forEach((f) => f());
    return true;
  } catch (e) {
    if (e.status !== 401) writeRecord(id, r);
    return false;
  }
};

// account: Google hesabının kayıt anahtarı; misafirde null
export function useRanking({ active, account, name, title, score, open }) {
  const [data, setData] = useState({ status: RANK_URL ? 'loading' : 'off', joined: false, top: [], rank: null, best: 0, lag: 0, message: '' });
  const [joins, setJoins] = useState(0);
  const latest = useRef(null);
  latest.current = { account, name, title, score };

  useEffect(() => {
    const f = () => setJoins((n) => n + 1);
    listeners.add(f);
    return () => listeners.delete(f);
  }, []);

  useEffect(() => {
    if (!RANK_URL || !active) return;
    let alive = true;
    const sync = async () => {
      if (document.hidden) return;
      const p = latest.current;
      const token = readToken(p.account);
      try {
        const r = token
          ? await call('POST', '/puan', { token, body: { name: p.name, unvan: p.title || null, score: p.score, yeni: !!(readRecord(p.account) || {}).yeni } })
          : await call('GET', '/sira');
        if (token && readToken(p.account) === token) writeRecord(p.account, { t: token });
        if (alive) setData({ status: 'ok', joined: !!token, top: r.top, rank: r.rank || null, best: r.best || 0, lag: token ? Math.max(0, p.score - r.best) : 0, message: '' });
      } catch (e) {
        if (e.status === 410 && token) { writeRecord(p.account, null); if (alive) sync(); return; } // başka cihazda sıralamadan çıkılmış
        if (e.status === 401 && token) { writeRecord(p.account, { t: null }); if (alive) sync(); return; }
        if (alive) setData((d) => ({ ...d, status: e.status === 409 || e.status === 422 ? 'name' : 'error', message: e.message }));
      }
    };
    sync();
    const timer = setInterval(sync, open ? OPEN_EVERY : readToken(account) ? IDLE_EVERY : GUEST_EVERY);
    return () => { alive = false; clearInterval(timer); };
  }, [active, account, name, title, open, joins]);

  // İki yenileme arasında oyuncunun kendi satırı anlık puanıyla yer değiştirir
  return useMemo(() => {
    const others = data.top.filter((r) => !r.me);
    const mine = Math.max(score - data.lag, data.best); // lag: sunucunun henüz doğrulamadığı puan
    const above = others.filter((r) => r.score > mine).length;
    const isComplete = data.top.length < TOP;
    const list = data.joined ? [...others.slice(0, above), { me: true, name, unvan: title, score: mine }, ...others.slice(above)] : others;
    const inList = isComplete || above < others.length;
    return {
      status: data.status,
      joined: data.joined,
      message: data.message,
      lag: data.lag,
      list: inList || !data.joined ? list.slice(0, TOP) : others,
      rank: data.status === 'off' || data.status === 'loading' ? null : inList ? above + 1 : data.rank,
      rival: above > 0 && inList ? { name: others[above - 1].name, gap: others[above - 1].score - mine } : null,
    };
  }, [data, score, name, title]);
}
