import React, { useEffect, useRef } from 'react';
import Ico from './Ico';

// Korsan baskını: gemi pistin iç boşluğuna, ızgaranın üstüne girer (altı kısa ekranda alt çubuğun arkasında kalır), dokundukça canı azalır. Hiçbir düğmeyi ya da ızgara gözünü kapatmaz.
// Konumlar 340x540'lık oyun alanına göredir.
const CSS = `
.rd { position: absolute; left: 170px; width: 0; height: 0; z-index: 60 }
.rd-gir { position: absolute; animation: rd-gir 1.1s cubic-bezier(.2,.7,.3,1) both }
@keyframes rd-gir { from { transform: translateX(-260px); opacity: 0 } }
.rd-salla { position: absolute; left: -38px; top: -40px; width: 76px; height: 76px; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; animation: rd-salla 2.6s ease-in-out infinite alternate }
@keyframes rd-salla { from { transform: translateX(-20px) rotate(-3deg) } to { transform: translateX(20px) rotate(3deg) } }
.rd-can { position: absolute; left: 13px; right: 13px; bottom: 0; height: 7px; border-radius: 4px; background: #2a0b0b; box-shadow: 0 0 0 1.5px rgba(255,255,255,.75); overflow: hidden }
.rd-can i { display: block; height: 100%; background: linear-gradient(#ff7a5c, #e0362e); transition: width .12s }
.rd-batti { animation: rd-batti .9s ease-in forwards }
@keyframes rd-batti { 25% { transform: rotate(-12deg) } to { transform: translateY(46px) rotate(38deg) scale(.6); opacity: 0 } }
.rd-kacti { animation: rd-kacti 1.1s ease-in forwards }
@keyframes rd-kacti { to { transform: translateX(260px); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .rd-gir, .rd-salla { animation: none } }
`;

// scale: oyun alanının ekrandaki ölçeği; küçük ekranda korsan parmakla vurulabilecek boyda kalır
// raid: { hp, max, end: null | 'batti' | 'kacti' }
export default function Raid({ raid, scale, onHit, onGone }) {
  const size = Math.min(1.5, 1 / scale);
  const ship = useRef(null);
  const gone = useRef(onGone);
  gone.current = onGone;
  useEffect(() => {
    if (!raid.end) return;
    const timer = setTimeout(() => gone.current(), 1100);
    return () => clearTimeout(timer);
  }, [raid.end]);
  const hit = (e) => {
    if (raid.end || (e.pointerType === 'mouse' && e.button !== 0)) return;
    ship.current.animate([{ filter: 'brightness(2.6)', transform: 'scale(.86) rotate(7deg)' }, { filter: 'none', transform: 'none' }], { duration: 170, easing: 'ease-out' });
    onHit();
  };
  return (
    <div className="rd" style={{ top: 104 - 40 * size, transform: `scale(${size})` }}>
      <style>{CSS}</style>
      <div className="rd-gir"><div className={raid.end ? `rd-${raid.end}` : ''}>
        <div className="rd-salla" role="button" aria-label={`Korsan gemisi, canı ${raid.hp}. Vurmak için dokun`} onPointerDown={hit} style={raid.end ? { pointerEvents: 'none' } : undefined}>
          <div ref={ship}><Ico n="korsan" s={70} style={{ marginLeft: 3 }} /></div>
          {!raid.end && <div className="rd-can"><i style={{ width: `${(raid.hp / raid.max) * 100}%` }} /></div>}
        </div>
      </div></div>
    </div>
  );
}
