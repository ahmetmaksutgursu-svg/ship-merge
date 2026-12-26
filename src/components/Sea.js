import React, { memo, useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import { LOOKS } from '../constants/skins';

// Deniz süsleri, pistteki gemiler ve sandıklar. Hareketlerin tamamı transform/opacity ile tarayıcının kendi
// animasyonlarında (CSS ve Web Animations) çalışır: JavaScript her karede iş yapmaz, telefonda takılmaz.
const CSS = `
.sea { position: absolute; inset: 0; z-index: 1; overflow: hidden; pointer-events: none; contain: strict }
.sea i { position: absolute; display: block }
.sea-line { height: 2px; border-radius: 1px; background: var(--cizgi); opacity: 0; animation: sea-line ease-in-out infinite alternate }
@keyframes sea-line { to { opacity: .4; transform: translateX(30px) scaleX(1.3) } }
.sea-wave { left: 0; width: 160px; height: 2px; border-radius: 1px; background: var(--dalga); opacity: 0; animation: sea-wave linear infinite }
@keyframes sea-wave { 0% { opacity: 0; transform: translateX(-160px) } 15% { opacity: .35 } 75%, 100% { opacity: 0; transform: translateX(100vw) } }
.sea-fish { position: absolute; left: 30%; width: 40%; top: 15%; height: 70%; overflow: hidden }
.sea-fish i { left: 0; width: 100%; font: 16px/20px system-ui, sans-serif; animation: sea-fish linear infinite }
.sea-fish b { display: inline-block; font-weight: 400; opacity: .55 }
.sea-fish .back { animation-direction: reverse } .sea-fish .flip b { transform: scaleX(-1) }
@keyframes sea-fish { from { transform: translateX(-30px) } 80%, to { transform: translateX(105%) } }
.chest { display: flex; width: 60px; height: 60px; align-items: center; justify-content: center; position: relative; z-index: 20; cursor: pointer; animation: chest-drop 1.4s both }
@keyframes chest-drop {
  0% { transform: translateY(-600px); animation-timing-function: ease-in } 38% { transform: none; animation-timing-function: ease-out }
  56% { transform: translateY(-110px); animation-timing-function: ease-in } 74% { transform: none; animation-timing-function: ease-out }
  84% { transform: translateY(-28px); animation-timing-function: ease-in } 94%, 100% { transform: none } }
.sea-parla { border-radius: 50%; opacity: 0; animation: sea-parla ease-in-out infinite }
@keyframes sea-parla { 0%, 100% { opacity: 0; transform: scale(.4) } 50% { opacity: var(--guc, .9); transform: none } }
.sea-kar { top: -12px; border-radius: 50%; background: radial-gradient(#fff 35%, rgba(255,255,255,0) 70%); animation: sea-kar linear infinite }
@keyframes sea-kar { from { transform: translate3d(0,0,0) } to { transform: translate3d(var(--kay), 104vh, 0) } }
.sea-kor { bottom: -12px; border-radius: 50%; background: radial-gradient(#fff2b0 10%, #ff8a1e 45%, rgba(255,70,0,0) 72%); opacity: 0; animation: sea-kor linear infinite }
@keyframes sea-kor { 0% { opacity: 0; transform: translate3d(0,0,0) } 12% { opacity: 1 } 70% { opacity: .8 } 100% { opacity: 0; transform: translate3d(var(--kay), -88vh, 0) scale(.4) } }
.sea-isi { left: 5%; width: 90%; height: 46%; background: radial-gradient(closest-side, rgba(255,106,20,.42), rgba(255,80,10,0)); animation: sea-isi 6s ease-in-out infinite alternate }
@keyframes sea-isi { from { opacity: .15; transform: scale(.92) } to { opacity: .85; transform: none } }
@keyframes sea-savrul { from { transform: translate3d(0,0,0) rotate(0) } 50% { transform: translate3d(calc(var(--kay) * -1), 52vh, 0) rotate(260deg) } to { transform: translate3d(var(--kay), 104vh, 0) rotate(560deg) } }
.sea-yaprak { top: -14px; border-radius: 80% 10% 80% 10%; animation: sea-savrul linear infinite }
.sea-kabar { bottom: -14px; border-radius: 50%; border: 1px solid rgba(214,255,248,.75); background: radial-gradient(circle at 32% 30%, rgba(255,255,255,.75), rgba(255,255,255,.06) 45%); box-sizing: border-box; opacity: 0; animation: sea-kabar linear infinite }
@keyframes sea-kabar { 0% { opacity: 0; transform: translate3d(0,0,0) scale(.6) } 14% { opacity: .75 } 78% { opacity: .6 } 100% { opacity: 0; transform: translate3d(var(--kay), -92vh, 0) } }
.sea-perde { height: 52%; animation: sea-perde ease-in-out infinite alternate }
@keyframes sea-perde { from { opacity: .2; transform: translate3d(-22px, 0, 0) scaleY(.86) } to { opacity: .8; transform: translate3d(24px, 0, 0) } }
.sea-sis { width: 90%; height: 26%; animation: sea-sis ease-in-out infinite alternate }
@keyframes sea-sis { from { opacity: .35; transform: translate3d(-34%, 0, 0) } to { opacity: .85; transform: translate3d(38%, 0, 0) } }
.sea-damla { top: -24px; width: 1.5px; height: 17px; border-radius: 1px; background: linear-gradient(rgba(224,240,248,0), rgba(224,240,248,.5)); animation: sea-damla linear infinite }
@keyframes sea-damla { to { transform: translate3d(-16px, 106vh, 0) } }
.sea-sakin { position: absolute; inset: 0; opacity: .5 } .sea-sakin i { animation-duration: 8s !important }
@media (prefers-reduced-motion: reduce) { .sea { display: none } }
`;
const LINES = [[120, 25, 80], [220, 40, 100], [340, 35, 70], [460, 50, 90], [560, 30, 110], [180, 55, 60], [400, 45, 85]];
const WAVES = [150, 280, 390, 500, 200, 450];
const FISH = [['🐟', 30, 12, 0, 'flip'], ['🐠', 120, 10, -4, 'back'], ['🐡', 220, 14, -7, 'flip']];

// Temaların ortam süsleri. Yerler sabittir (her açılışta aynı), hepsi yalnızca transform/opacity ile oynar.
const spread = (n, make) => Array.from({ length: n }, (_, i) => { const f = (k) => ((i + 1) * k) % 1; return make(i, f(0.618), f(0.7549), f(0.5698)); });
const shine = (color, size, blur) => (i, a, b, c) => <i key={i} className="sea-parla" style={{ left: `${4 + a * 92}%`, top: `${14 + b * 70}%`, width: size + c * size, height: size + c * size, background: `radial-gradient(${color} 25%, transparent ${blur}%)`, animationDuration: `${2.6 + c * 3.4}s`, animationDelay: `${-a * 6}s` }} />;
const leaves = (colors, size) => (i, a, b, c) => <i key={i} className="sea-yaprak" style={{ left: `${a * 104 - 2}%`, width: size + c * 4, height: size + c * 4, background: colors[i % colors.length], opacity: 0.8, '--kay': `${20 + b * 34}px`, animationDuration: `${12 + b * 9}s`, animationDelay: `${-c * 21}s` }} />;
const mist = (cls, color, left, top, time, delay, width) => <i key={`${cls}${left}${top}`} className={cls} style={{ left, top, width, background: `radial-gradient(closest-side, ${color}, transparent)`, animationDuration: `${time}s`, animationDelay: `${delay}s` }} />;
const EXTRA = {
  atlantis: () => [...spread(13, (i, a, b, c) => <i key={`k${i}`} className="sea-kabar" style={{ left: `${3 + a * 94}%`, width: 5 + c * 8, height: 5 + c * 8, '--kay': `${b * 50 - 25}px`, animationDuration: `${10 + b * 8}s`, animationDelay: `${-c * 18}s` }} />), ...spread(7, shine('#ffe6a8', 4, 72))],
  kutup: () => [mist('sea-perde', 'rgba(80,240,176,.30)', '26%', '4%', 9, 0, '34%'), mist('sea-perde', 'rgba(140,130,240,.28)', '46%', '34%', 12, -5, '32%'), mist('sea-perde', 'rgba(80,226,200,.24)', '30%', '52%', 10, -7, '34%'), ...spread(9, shine('#d8fff0', 3, 74))],
  sakura: () => spread(15, leaves(['#ffd3de', '#ffc0d0', '#fdeaee'], 7)),
  hayalet: () => [mist('sea-sis', 'rgba(178,208,196,.30)', '5%', '12%', 17, 0), mist('sea-sis', 'rgba(178,208,196,.26)', '5%', '44%', 22, -9), mist('sea-sis', 'rgba(178,208,196,.28)', '5%', '70%', 19, -14), <div key="f" className="sea-sakin" style={{ opacity: 0.8 }}>{spread(9, shine('#7dffb4', 6, 74))}</div>],
  sonbahar: () => spread(10, leaves(['#d98a3a', '#c25c3c', '#dcb850'], 7)),
  lavanta: () => spread(9, shine('#f4eaff', 4, 74)),
  vaha: () => spread(10, shine('#fff2c0', 4, 74)),
  yagmur: () => spread(20, (i, a, b, c) => <i key={i} className="sea-damla" style={{ left: `${a * 104}%`, animationDuration: `${1.1 + b * 0.6}s`, animationDelay: `${-c * 1.7}s` }} />),
  gunbatimi: () => spread(16, shine('#fff3c4', 5, 72)),
  mehtap: () => spread(18, shine('#8df8ff', 6, 72)),
  buzul: () => spread(20, (i, a, b, c) => <i key={i} className="sea-kar" style={{ left: `${a * 104 - 2}%`, width: 4 + c * 6, height: 4 + c * 6, '--kay': `${b * 60 - 30}px`, animationDuration: `${9 + b * 8}s`, animationDelay: `${-c * 17}s` }} />),
  volkan: () => [<i key="a" className="sea-isi" style={{ top: '6%' }} />, <i key="b" className="sea-isi" style={{ top: '50%', animationDelay: '-4s' }} />,
    ...spread(18, (i, a, b, c) => <i key={i} className="sea-kor" style={{ left: `${a * 100}%`, width: 4 + c * 5, height: 4 + c * 5, '--kay': `${b * 90 - 45}px`, animationDuration: `${6 + b * 6}s`, animationDelay: `${-c * 12}s` }} />)],
  // göz yormasın: az sayıda, yavaş ve soluk yıldız, seyrek tek kuyruklu yıldız
  galaksi: () => <div className="sea-sakin">{spread(8, shine('#dfe4fa', 3, 75))}</div>, // asıl hareket Space.js'te
};

export const Sea = memo(({ skin }) => {
  const look = LOOKS[skin];
  return (
    <div className="sea" aria-hidden="true" style={{ '--cizgi': look.line, '--dalga': look.wave }}>
      <style>{CSS}</style>
      {look.line && LINES.map(([top, left, width], i) => <i key={`s${top}`} className="sea-line" style={{ top, left: `${left}%`, width, animationDuration: `${2.4 + i * 0.6}s`, animationDelay: `${i * 0.3}s` }} />)}
      {look.wave && WAVES.map((top, i) => <i key={`w${top}`} className="sea-wave" style={{ top, animationDuration: `${8 + i * 2.2}s`, animationDelay: `${i * 1.8}s` }} />)}
      {look.fish && <div className="sea-fish">
        {FISH.map(([e, top, s, delay, cls]) => <i key={e} className={cls} style={{ top, animationDuration: `${s}s`, animationDelay: `${delay}s` }}><b>{e}</b></i>)}
      </div>}
      {EXTRA[skin] && EXTRA[skin]()}
    </div>
  );
});

// Arka plan resmi. Tema değişince yenisi inene kadar eskisi durur, sonra üstüne yumuşakça gelir.
const FILL = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none', userSelect: 'none' };
export const Backdrop = memo(({ image }) => {
  const uri = Asset.fromModule(image).uri;
  const [shown, setShown] = useState([uri]);
  const top = useRef(null);
  useEffect(() => {
    if (shown[shown.length - 1] === uri) return undefined;
    let isLive = true;
    const next = new window.Image();
    next.onload = () => { if (isLive) setShown((s) => [s[s.length - 1], uri]); };
    next.src = uri;
    return () => { isLive = false; };
  }, [uri]);
  useEffect(() => { if (shown.length > 1 && top.current.animate) top.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' }); }, [shown]);
  return shown.map((u, i) => <img key={u} ref={i === shown.length - 1 ? top : null} src={u} alt="" draggable={false} style={FILL} />);
});

// Pist: iki düz kenar ve iki yarım daire. Kareler bir kez hesaplanır, aradaki hareketi tarayıcı doldurur.
const LAP = (() => {
  const R = 130, H = 100, STEPS = 24;
  const at = (x, y, rot, offset) => ({ transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${rot.toFixed(1)}deg)`, offset });
  const P = 4 * H + 2 * Math.PI * R;
  const out = [at(-R, 0, 0, 0)];
  for (let i = 0; i <= STEPS; i++) { const k = i / STEPS; out.push(at(-R * Math.cos(Math.PI * k), -H - R * Math.sin(Math.PI * k), 180 * k, (H + Math.PI * R * k) / P)); }
  for (let i = 0; i <= STEPS; i++) { const k = i / STEPS; out.push(at(R * Math.cos(Math.PI * k), H + R * Math.sin(Math.PI * k), 180 + 180 * k, (3 * H + Math.PI * R * (1 + k)) / P)); }
  out.push(at(-R, 0, 360, 1));
  return out;
})();

// Geminin tur animasyonu. Tur bitince onLap çağrılır; duraklayınca gemi olduğu yerde bekler.
export const LapRunner = ({ lapMs, isFast, isPaused, onLap, style, children }) => {
  const box = useRef(null);
  const run = useRef(null);
  const lap = useRef(onLap);
  lap.current = onLap;

  useEffect(() => {
    const a = box.current.animate(LAP, { duration: lapMs, fill: 'forwards' });
    a.pause();
    a.onfinish = () => { a.currentTime = 0; a.play(); lap.current(); };
    run.current = a;
    return () => { a.onfinish = null; a.cancel(); };
  }, []);
  useEffect(() => {
    const a = run.current;
    const old = a.effect.getTiming().duration;
    if (old === lapMs) return;
    const done = (a.currentTime || 0) / old; // seviye atlayınca gemi olduğu yerden yeni hızıyla sürer
    a.effect.updateTiming({ duration: lapMs });
    a.currentTime = done * lapMs;
  }, [lapMs]);
  useEffect(() => {
    const a = run.current;
    a.playbackRate = isFast ? 2 : 1;
    if (isPaused) a.pause(); else a.play();
  }, [isFast, isPaused]);

  return <div ref={box} style={style}>{children}</div>;
};

export const Chest = ({ onOpen, children }) => {
  const box = useRef(null);
  const isOpening = useRef(false);
  const open = () => {
    if (isOpening.current) return;
    isOpening.current = true;
    box.current.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 230, fill: 'forwards' }).onfinish = onOpen;
  };
  return <div ref={box} className="chest" role="button" aria-label="Sandığı aç" onClick={open}>{children}</div>;
};

// Izgaradaki geminin sürüklenmesi. Konum doğrudan öğeye yazılır, React her parmak hareketinde çalışmaz.
// onDrop({ moveX, moveY }, geri): bırakılan yer uygun değilse geri() gemiyi yerine döndürür.
export const Draggable = ({ onDrop, children }) => {
  const box = useRef(null);
  const drag = useRef(null); // { id, x, y, scale }
  const drop = useRef(onDrop);
  drop.current = onDrop;

  const back = () => {
    const el = box.current;
    if (!el) return;
    const from = el.style.transform;
    el.style.transform = '';
    if (from) el.animate([{ transform: from }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,1.3,.5,1)' });
  };
  const start = (e) => {
    if (drag.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const el = box.current;
    el.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, scale: el.getBoundingClientRect().width / el.offsetWidth || 1 };
    el.parentElement.style.zIndex = 99; // sürüklenen gemi diğer gözlerin üstünde görünür
    el.style.transform = 'scale(1.2)';
  };
  const move = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    box.current.style.transform = `translate(${(e.clientX - d.x) / d.scale}px,${(e.clientY - d.y) / d.scale}px) scale(1.2)`;
  };
  const end = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    box.current.parentElement.style.zIndex = '';
    drop.current({ moveX: e.clientX, moveY: e.clientY }, back);
  };
  // Tarayıcı dokunuşu keserse (arama gelmesi, sekme değişmesi) gemi yerine döner
  const cancel = () => { if (drag.current) { drag.current = null; box.current.parentElement.style.zIndex = ''; back(); } };

  return (
    <div ref={box} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel}
      style={{ position: 'relative', zIndex: 10, display: 'flex', width: 45, height: 45, alignItems: 'center', justifyContent: 'center', touchAction: 'none', cursor: 'grab' }}>
      {children}
    </div>
  );
};
