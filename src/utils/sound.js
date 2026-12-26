// Oyunun sesleri. Efektler tarayıcıda anlık üretilir, müzik tools/muzik.py ile bestelendi: ikisi de telifsizdir.
import { Asset } from 'expo-asset';

const MUSIC = Asset.fromModule(require('../../assets/audio/muzik.mp3')).uri;
const MUSIC_START = 0.5; // dosyanın iki ucunda döngüden 1'er saniyelik pay var
const MUSIC_LOOP = 50.526326530612245;
const MUSIC_GAIN = 0.15; // her seviye için kazanç; müzik dosyası kısık olduğundan 10. seviyede bile (1,5) ses patlamaz
const PREF_KEY = 'shipmerge.ses';

let ctx = null;
let sfxOut = null;
let musicOut = null;
let musicState = 'yok'; // 'yok' | 'yukleniyor' | 'caliyor'
const lastPlayed = {};
let cfg = { soundEnabled: true, soundVolume: 7, musicEnabled: true, musicVolume: 4, vibrationEnabled: true };

const readPrefs = () => {
  try { return JSON.parse(window.localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; }
};
cfg = { ...cfg, ...readPrefs() };
export const getAudioPrefs = () => cfg;

const level = (on, v, max) => (on ? Math.pow(v / 10, 1.6) * max : 0);

const startMusic = async () => {
  if (!ctx || musicState !== 'yok' || !cfg.musicEnabled || cfg.musicVolume === 0) return;
  musicState = 'yukleniyor';
  try {
    const data = await (await fetch(MUSIC)).arrayBuffer();
    const src = ctx.createBufferSource();
    src.buffer = await ctx.decodeAudioData(data);
    src.loop = true;
    src.loopStart = MUSIC_START;
    src.loopEnd = MUSIC_START + MUSIC_LOOP;
    src.connect(musicOut);
    src.start(0, MUSIC_START);
    musicState = 'caliyor';
  } catch (e) {
    musicState = 'yok'; // bağlantı koptuysa ayar değişince ya da sonraki dokunuşta yeniden dener
  }
};

const applyLevels = () => {
  if (!ctx) return;
  sfxOut.gain.setTargetAtTime(level(cfg.soundEnabled, cfg.soundVolume, 0.55), ctx.currentTime, 0.02);
  musicOut.gain.setTargetAtTime(cfg.musicEnabled ? cfg.musicVolume * MUSIC_GAIN : 0, ctx.currentTime, 0.25);
  startMusic();
};

export const setAudio = (next) => {
  cfg = next;
  try { window.localStorage.setItem(PREF_KEY, JSON.stringify(next)); } catch (e) { /* gizli modda depolama kapalı olabilir */ }
  applyLevels();
};

const tone = (freq, at, dur, gain, { type = 'triangle', to, swell } = {}) => {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + (swell ? dur * 0.95 : 0.006)); // swell: giderek yükselir
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(sfxOut);
  o.start(t);
  o.stop(t + dur + 0.02);
};

const noise = (at, dur, gain, from, to = from, swell = false) => {
  const t = ctx.currentTime + at;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource();
  s.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.9;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(swell ? 0.001 : gain, t);
  if (swell) g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.95);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(sfxOut);
  s.start(t);
};

const notes = (list, step, dur, gain, opt) => list.forEach((f, i) => tone(f, i * step, dur, gain, opt));

const SOUNDS = {
  click: () => { tone(700, 0, 0.06, 0.28, { to: 420 }); noise(0, 0.02, 0.12, 2500); },
  buy: () => { tone(988, 0, 0.09, 0.25); tone(1319, 0.07, 0.28, 0.28); },
  merge: () => { notes([523, 659, 784], 0.05, 0.22, 0.28); tone(1568, 0.15, 0.4, 0.13, { type: 'sine' }); },
  splash: () => noise(0, 0.45, 0.35, 1400, 350),
  chest: () => { noise(0, 0.12, 0.25, 500, 900); notes([392, 523, 659, 784], 0.07, 0.25, 0.24); },
  reward: () => { notes([1319, 1568, 1319, 2093], 0.06, 0.2, 0.18); },
  levelup: () => { notes([523, 659, 784, 1047], 0.1, 0.35, 0.28); notes([262, 392], 0.3, 0.6, 0.18, { type: 'sine' }); },
  win: () => { notes([659, 784, 1047, 1319], 0.09, 0.35, 0.28); tone(2093, 0.36, 0.6, 0.1, { type: 'sine' }); },
  error: () => { tone(230, 0, 0.12, 0.3); tone(170, 0.11, 0.2, 0.3); },
  trol: () => { notes([311, 294, 277], 0.2, 0.2, 0.24); tone(262, 0.6, 0.6, 0.26, { to: 196 }); },
  tick: () => { tone(1500, 0, 0.025, 0.16, { to: 900 }); },
  unlock: () => { // çarpışma 0,9. saniyede (UnlockShow ile eşleşir)
    noise(0, 0.9, 0.3, 250, 3200, true);
    tone(180, 0, 0.9, 0.22, { type: 'sine', to: 900, swell: true });
    tone(130, 0.9, 0.55, 0.6, { type: 'sine', to: 42 });
    noise(0.9, 0.4, 0.4, 1800, 300);
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.98 + i * 0.09, 0.4, 0.26));
    [523, 784, 1047].forEach((f) => tone(f, 1.5, 2, 0.2));
    tone(2093, 1.5, 1.6, 0.1, { type: 'sine' });
  },
  korsan: () => { [196, 185, 147].forEach((f, i) => tone(f, i * 0.2, 0.34, 0.26)); noise(0, 0.5, 0.18, 900, 300); },
  top: () => { tone(150, 0, 0.16, 0.42, { type: 'sine', to: 55 }); noise(0, 0.1, 0.26, 1500, 400); },
  kalkan: () => { tone(1180, 0, 0.09, 0.16, { to: 760 }); tone(2360, 0, 0.05, 0.07); },
  sonar: () => { [0.22, 0.09, 0.04].forEach((g, i) => tone(880, i * 0.32, 0.5, g, { type: 'sine' })); },
};

// Titreşim (ms: titre, dur, titre...). iPhone tarayıcıları desteklemez.
const VIBRATION = { merge: 25, buy: 12, top: 15, chest: [15, 30, 15], reward: 20, win: [30, 40, 30], error: [40, 50, 40], unlock: [15, 885, 80, 60, 120] };
export const canVibrate = typeof navigator !== 'undefined' && !!navigator.vibrate && window.matchMedia('(pointer: coarse)').matches;

export const play = (name) => {
  if (canVibrate && cfg.vibrationEnabled && VIBRATION[name] && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(VIBRATION[name]);
  if (!ctx || ctx.state !== 'running' || !cfg.soundEnabled || cfg.soundVolume === 0) return;
  const now = performance.now();
  if (now - (lastPlayed[name] || -1e9) < 35) return; // aynı ses üst üste binmesin
  lastPlayed[name] = now;
  SOUNDS[name]();
};

// Tarayıcılar sesi ancak ilk dokunuştan sonra açmaya izin verir.
const unlock = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    sfxOut = ctx.createGain();
    musicOut = ctx.createGain();
    sfxOut.gain.value = 0;
    musicOut.gain.value = 0;
    sfxOut.connect(ctx.destination);
    musicOut.connect(ctx.destination);
    applyLevels();
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume();
  startMusic();
};

if (typeof document !== 'undefined') {
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((e) => document.addEventListener(e, unlock, true));
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[tabindex="0"], button, [role="switch"]');
    if (el && el.getAttribute('aria-disabled') !== 'true') play('click');
  }, true);
  // Sekme arka plana geçince müzik de susar
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
}
