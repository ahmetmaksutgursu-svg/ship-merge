import React, { memo, useEffect, useRef } from 'react';

// Deniz süsleri, pistteki gemiler ve sandıklar. Hareketlerin tamamı transform/opacity ile tarayıcının kendi
// animasyonlarında (CSS ve Web Animations) çalışır: JavaScript her karede iş yapmaz, telefonda takılmaz.
const CSS = `
.sea { position: absolute; inset: 0; z-index: 1; overflow: hidden; pointer-events: none; contain: strict }
.sea i { position: absolute; display: block }
.sea-line { height: 2px; border-radius: 1px; background: rgba(150,230,255,.5); opacity: 0; animation: sea-line ease-in-out infinite alternate }
@keyframes sea-line { to { opacity: .4; transform: translateX(30px) scaleX(1.3) } }
.sea-wave { left: 0; width: 160px; height: 2px; border-radius: 1px; background: rgba(200,250,255,.45); opacity: 0; animation: sea-wave linear infinite }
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
@media (prefers-reduced-motion: reduce) { .sea { display: none } }
`;
const LINES = [[120, 25, 80], [220, 40, 100], [340, 35, 70], [460, 50, 90], [560, 30, 110], [180, 55, 60], [400, 45, 85]];
const WAVES = [150, 280, 390, 500, 200, 450];
const FISH = [['🐟', 30, 12, 0, 'flip'], ['🐠', 120, 10, -4, 'back'], ['🐡', 220, 14, -7, 'flip']];

export const Sea = memo(() => (
  <div className="sea" aria-hidden="true">
    <style>{CSS}</style>
    {LINES.map(([top, left, width], i) => <i key={`s${top}`} className="sea-line" style={{ top, left: `${left}%`, width, animationDuration: `${2.4 + i * 0.6}s`, animationDelay: `${i * 0.3}s` }} />)}
    {WAVES.map((top, i) => <i key={`w${top}`} className="sea-wave" style={{ top, animationDuration: `${8 + i * 2.2}s`, animationDelay: `${i * 1.8}s` }} />)}
    <div className="sea-fish">
      {FISH.map(([e, top, s, delay, cls]) => <i key={e} className={cls} style={{ top, animationDuration: `${s}s`, animationDelay: `${delay}s` }}><b>{e}</b></i>)}
    </div>
  </div>
));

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
