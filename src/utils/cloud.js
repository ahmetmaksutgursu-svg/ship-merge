import { useEffect, useRef, useState } from 'react';
import { RANK_URL } from '../config';
import { call, heldCredential, tokenFor } from './api';
import { openChannel } from './channel';
import { rankToken, setRankToken } from './ranking';
import { claimTab, loadSave, ownsTab, writeSave } from './save';

// Cihazlar arası kayıt: oyuncu açarsa ilerlemesi sunucuda da durur. Kapalıyken sunucuya ilerleme gitmez.
// Tarayıcıdaki kayıt: { on, asked, t: oturum anahtarı, base: sunucudaki son bilinen sürüm, basePlayed: o andaki oyun süresi,
//   pending / pendingPlayed: gönderilip cevabı henüz gelmeyen sürüm, reasked: anahtarı olmayan eski girişe bir kez daha soruldu }
// Hesabın sunucuda kaydı varsa o hesapla girilen her cihaz ona bağlanır; tek hesap iki ayrı oyun olamaz.
// Aynı anda tek cihaz oynar: oyun bir cihazda açılınca diğeri son halini kaydedip durur ('taken'), yeni cihaz o kayıtla başlar.
const KEY = 'shipmerge.bulut.';
const SAVE_EVERY = 60 * 1000;
const UNLINKED_EVERY = 10 * 1000; // canlı bağlantı yokken diğer cihaz bu aralıkla fark edilir
const LOOK_EVERY = 60 * 1000; // kayıt bu cihazda kapalıyken: hesabın başka cihazda kaydı açıldı mı
const SMALL = 15 * 1000; // bundan kısa oyun için "hangi kayıt" diye sorulmaz
const UNSENT = 3 * 60 * 1000; // aniden kapanan cihazın gönderemediği son dakikalar: diğer kayıt her bakımdan ilerideyse sorulmadan o alınır
const SLEPT = 20 * 1000; // sayaç bu kadar atladıysa cihaz uykudaydı
const LOCAL_ONLY = ['soundEnabled', 'soundVolume', 'musicEnabled', 'musicVolume', 'vibrationEnabled']; // ses ayarı her cihazda ayrı kalır

export const readCloud = (id) => { try { return JSON.parse(window.localStorage.getItem(KEY + id)) || {}; } catch (e) { return {}; } };
const patch = (id, p) => { try { window.localStorage.setItem(KEY + id, JSON.stringify({ ...readCloud(id), ...p })); } catch (e) { /* depolama kapalı */ } };
const setBase = (id, base, basePlayed) => patch(id, { base, basePlayed, pending: null, pendingPlayed: null });
const turnOff = (id) => { try { window.localStorage.setItem(KEY + id, JSON.stringify({ on: false, asked: true, t: readCloud(id).t })) ; } catch (e) { /* depolama kapalı */ } };
export const forgetCloud = (id) => { try { window.localStorage.removeItem(KEY + id); } catch (e) { /* depolama kapalı */ } };

const played = (d) => (d && d.clock && d.clock.played) || 0;
// a kaydı b'nin her bakımdan ilerisinde mi
const isAhead = (a, b) => played(a) >= played(b) && (a.topLevel || 1) >= (b.topLevel || 1) && (a.totalEarnedCoins || 0) >= (b.totalEarnedCoins || 0);
const newVersion = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
const forServer = (d) => { const o = { v: 1, ...d }; LOCAL_ONLY.forEach((k) => delete o[k]); return o; };
export const adopt = (id, surum, veri) => {
  const mine = loadSave(id) || {};
  const sounds = Object.fromEntries(LOCAL_ONLY.filter((k) => mine[k] !== undefined).map((k) => [k, mine[k]]));
  writeSave(id, { ...veri, ...sounds });
  setBase(id, surum, played(veri));
};

let chain = Promise.resolve(); // istekler sırayla gider
const inOrder = (f) => { const p = chain.then(f, f); chain = p.catch(() => {}); return p; };

// Sonuç: 'ok' | 'moved' (başka cihaz yazmış) | 'off' (başka cihazda kapatılmış)
const push = async (id, data, keepalive) => {
  const r = readCloud(id);
  const surum = newVersion();
  patch(id, { pending: surum, pendingPlayed: played(data) });
  try {
    await call('PUT', '/kayit', { token: r.t, keepalive, body: { onceki: r.base || null, surum, veri: forServer(data) } });
  } catch (e) {
    if (e.status !== 409) throw e;
    if (!e.surum) { turnOff(id); return 'off'; }
    patch(id, { pending: r.pending || null, pendingPlayed: r.pendingPlayed || null });
    return 'moved';
  }
  setBase(id, surum, played(data));
  return 'ok';
};

// Sunucudaki kaydı bu cihazdakiyle karşılaştırır. claim: aynıysa da yazıp oyunu bu cihaza alır (diğer açık cihaz böylece durur)
const check = async (id, data, claim) => {
  const s = await call('GET', '/kayit', { token: readCloud(id).t });
  const r = readCloud(id);
  if (!s.surum && r.base) { turnOff(id); return { state: 'off' }; }
  if (s.surum && s.surum === r.pending) setBase(id, r.pending, r.pendingPlayed);
  else if (s.surum && s.surum !== r.base) {
    const unsent = r.base ? played(data) - r.basePlayed : Infinity;
    const isSafe = unsent <= SMALL || (unsent <= UNSENT && isAhead(s.veri, data));
    return { state: isSafe ? 'load' : 'conflict', surum: s.surum, veri: s.veri };
  }
  const now = readCloud(id);
  if (!claim && now.base && played(data) === now.basePlayed) return { state: 'ok' };
  const state = await push(id, data);
  return { state: state === 'moved' ? 'offline' : state };
};

// Google ile girince: hesabın sunucuda kaydı varsa bu cihaza alınır. false: sunucuya ulaşılamadı
export const cloudLogin = async (id, credential) => {
  if (!RANK_URL) return true;
  try {
    const t = await tokenFor(credential);
    const s = await call('GET', '/kayit', { token: t });
    setRankToken(id, s.sirada ? t : null);
    if (s.surum) {
      patch(id, { on: true, asked: true, t });
      if (!loadSave(id)) adopt(id, s.surum, s.veri); // cihazda da kayıt varsa oyun açılınca karşılaştırılır
    } else {
      if (readCloud(id).on) turnOff(id);
      patch(id, { t }); // kayıt sonra başka cihazda açılırsa bu cihaz da öğrensin
    }
    return true;
  } catch (e) { return false; }
};

// Kaydı açık olmayan hesabın sunucuya soru sorabileceği anahtar. Yoksa oyuncuya bir kez daha sorulur.
export const tokenOf = (id) => readCloud(id).t || rankToken(id);
const isAsked = (id) => { const r = id ? readCloud(id) : {}; return !id || r.on || !!(r.asked && (tokenOf(id) || r.reasked)); };

// id: Google hesabının kayıt anahtarı (misafirde null). getData: oyunun o anki kaydı. onLoad: sunucudaki kayıt cihaza yazıldı, oyunu yeniden kur.
export function useCloud({ id, active, getData, onLoad, onOff }) {
  const [state, setState] = useState(() => ({ status: id && readCloud(id).on ? 'checking' : 'off', other: null, asked: isAsked(id) }));
  const [round, setRound] = useState(0);
  const f = useRef({});
  f.current = { getData, onLoad, onOff };
  const set = (p) => setState((s) => ({ ...s, ...p }));
  const status = useRef();
  status.current = state.status;

  useEffect(() => {
    const r = id ? readCloud(id) : {};
    set({ status: id && r.on ? 'checking' : 'off', other: null, asked: isAsked(id) });
    if (!id || !active) return;
    let alive = true;
    if (!r.on) {
      const look = async () => {
        const t = tokenOf(id);
        if (!t || document.hidden || !ownsTab()) return;
        try {
          const s = await call('GET', '/kayit', { token: t });
          if (!alive || !s.surum || readCloud(id).on) return;
          patch(id, { on: true, asked: true, t, base: null, basePlayed: null, pending: null });
          setRound((n) => n + 1);
        } catch (e) { /* sonra yine bakılır */ }
      };
      look();
      const timer = setInterval(look, LOOK_EVERY);
      document.addEventListener('visibilitychange', look);
      return () => { alive = false; clearInterval(timer); document.removeEventListener('visibilitychange', look); };
    }
    let turn = 0;
    let isSynced = false; // bu oturumda (ya da uykudan sonra) sunucudaki kayıtla en az bir kez karşılaştırıldı
    const apply = (r2) => {
      isSynced = true;
      if (r2.state === 'load') { adopt(id, r2.surum, r2.veri); f.current.onLoad(id); }
      else if (r2.state === 'off') { set({ status: 'off' }); f.current.onOff(); }
      else set({ status: r2.state, other: r2.state === 'conflict' ? r2 : null });
    };
    const failed = (e) => set({ status: e && e.status === 401 ? 'login' : 'offline' });
    // Diğer cihaz oyunu almış: burada durur, ne olacağına oyuncu "burada devam et" deyince bakılır
    const stopHere = () => { turn++; status.current = 'taken'; unlink(); set({ status: 'taken', other: null }); };
    // quiet: oyun sürerken arkada bakılır
    const compare = async (claim, quiet) => {
      const n = ++turn;
      const data = f.current.getData();
      if (!data || !ownsTab()) { set({ status: 'offline' }); return; } // başka sekme uyarısı oyunu zaten durdurur
      if (!quiet) set({ status: 'checking' });
      const late = setTimeout(() => { if (alive && n === turn) { turn++; failed(); } }, 7000); // bağlantı kötüyse oyun beklemesin
      try {
        const res = await inOrder(() => check(id, data, claim));
        if (!alive || n !== turn) return;
        // Sunucuda yeni kayıt var. Oyunun sahibi bu cihazsa ya da açılıştan beri ilk kez bakılabildiyse o kayıt alınır; değilse diğer cihaz oynuyordur
        if (quiet && isSynced && !isLinked && (res.state === 'load' || res.state === 'conflict')) stopHere(); else apply(res);
      } catch (e) { if (alive && n === turn) failed(e); }
      clearTimeout(late);
    };
    const save = async (keepalive) => {
      if (['conflict', 'checking', 'login', 'taken'].includes(status.current) || !ownsTab()) return;
      if (status.current === 'offline' && !keepalive) { compare(false, true); return; }
      const data = f.current.getData();
      const n = turn;
      if (!data || played(data) === readCloud(id).basePlayed) return;
      try {
        const res = await inOrder(() => push(id, data, keepalive));
        if (!alive || n !== turn) return;
        if (res === 'moved') { if (!document.hidden) stopHere(); } else if (res === 'off') apply({ state: 'off' }); else { isSynced = true; set({ status: 'ok' }); }
      } catch (e) { if (alive && n === turn) failed(e); }
    };
    // --- Canlı bağlantı --- kurulamazsa oyun yine çalışır, diğer cihaz bir sonraki kayıtta fark edilir
    let link = null;
    let retry = null;
    let fails = 0;
    let hasTaken = false;
    let isLinked = false;
    const unlink = () => { clearTimeout(retry); if (link) link.close(); link = null; isLinked = false; };
    // Oyun başka cihazda açıldı: burada durur, son hali gönderilir, sonra diğer cihaza "başla" denir
    const handOver = async (l) => {
      const canSave = !['conflict', 'login', 'taken'].includes(status.current) && ownsTab();
      turn++;
      status.current = 'taken';
      set({ status: 'taken', other: null });
      const data = f.current.getData();
      const isNew = canSave && data && played(data) !== readCloud(id).basePlayed;
      const res = await inOrder(async () => isNew && push(id, data)).catch(() => {});
      l.finish();
      if (alive && res === 'off') apply({ state: 'off' });
    };
    // true: diğer cihazlar durdu, false: bağlantı yok
    const connect = (takes) => new Promise((go) => {
      unlink();
      const token = readCloud(id).t;
      if (!token) { go(false); return; }
      if (takes) hasTaken = false;
      let limit = setTimeout(() => go(false), 2500);
      const l = openChannel(token, takes, (m) => {
        fails = 0;
        isLinked = true;
        if (m === 'devret') { go(true); handOver(l); return; }
        hasTaken = true;
        clearTimeout(limit);
        if (m === 'bekle') limit = setTimeout(() => go(true), 4000); // diğer cihaz cevap vermiyorsa sonsuza dek beklenmez
        else go(true);
      }, () => {
        go(false);
        if (!alive || link !== l) return;
        isLinked = false;
        retry = setTimeout(rejoin, Math.min(60, 2 ** ++fails) * 1000);
      });
      link = l;
    });
    // Kopan bağlantı yenilendi: arada diğer cihazda oynanmış olabilir
    const rejoin = async () => {
      const isReady = await connect(!hasTaken);
      if (alive && isReady && !['checking', 'conflict', 'login', 'taken'].includes(status.current)) compare(false, true);
    };
    // Cihaz uykudan döndü, ekran eski hâliyle duruyor: oyun sürmeden sunucuya bakılır. Diğer cihaz oynuyorsa oyun ondan alınmaz
    const wake = async () => {
      if (document.hidden || ['conflict', 'login', 'taken'].includes(status.current)) return;
      const n = ++turn;
      isSynced = false;
      status.current = 'checking';
      set({ status: 'checking' });
      await connect(false);
      if (alive && n === turn) compare(false);
    };
    const begin = async (claim) => {
      const n = ++turn;
      if (!ownsTab()) { set({ status: 'offline' }); return; }
      set({ status: 'checking' });
      const isReady = await connect(true);
      if (alive && n === turn) compare(claim || !isReady);
    };
    let beat = Date.now();
    const pulse = setInterval(() => {
      const slept = Date.now() - beat > SLEPT;
      beat = Date.now();
      if (slept) wake();
    }, 1000);
    const onVisible = () => {
      beat = Date.now();
      if (!document.hidden) { if (!['conflict', 'taken'].includes(status.current)) { begin(!isStarted); isStarted = true; } return; }
      if (status.current === 'taken') return;
      const l = link;
      clearTimeout(retry);
      if (l) l.mute();
      Promise.race([save(true), new Promise((r2) => setTimeout(r2, 1500))]).then(() => l && l.close());
    };
    const onLeave = () => save(true);
    claimTab(); // sayfa yenilenince sekme sahipliği denetimden önce alınmalı
    let isStarted = !document.hidden; // arka planda açılan sayfa oyunu diğer cihazdan almaz
    if (isStarted) begin(true);
    let last = Date.now();
    const timer = setInterval(() => {
      if (document.hidden || (isLinked && status.current !== 'offline' && Date.now() - last < SAVE_EVERY)) return;
      last = Date.now();
      save();
    }, UNLINKED_EVERY);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pagehide', onLeave);
    return () => {
      alive = false;
      unlink();
      clearInterval(timer);
      clearInterval(pulse);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pagehide', onLeave);
    };
  }, [id, active, round]);

  return {
    ...state,
    held: id ? !!heldCredential(id) : false,
    dismiss: () => { patch(id, { asked: true, reasked: true }); set({ asked: true }); },
    resume: () => setRound((n) => n + 1), // diğer cihazdan oyunu geri al
    enable: async (credential) => {
      try {
        const t = await tokenFor(credential);
        patch(id, readCloud(id).on ? { t } : { on: true, asked: true, t, base: null, basePlayed: null, pending: null });
        setRound((n) => n + 1);
        return true;
      } catch (e) { return false; }
    },
    // Sunucudaki kopyayı siler. false: silinemedi
    disable: async () => {
      try { await inOrder(() => call('DELETE', '/kayit', { token: readCloud(id).t })); } catch (e) { return false; }
      turnOff(id);
      setRound((n) => n + 1);
      return true;
    },
    keepOther: () => { adopt(id, state.other.surum, state.other.veri); onLoad(id); },
    keepMine: () => { setBase(id, state.other.surum, -1); setRound((n) => n + 1); },
    // Çıkıştan önce son hali gönderir, sonra bu cihazın oturumunu kapatır
    signOut: async () => {
      const data = getData();
      if (data && readCloud(id).on && ['ok', 'offline'].includes(state.status)) {
        await Promise.race([inOrder(() => push(id, data)).catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
      }
      patch(id, { t: null });
    },
  };
}
