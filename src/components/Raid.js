import React, { useEffect, useRef } from 'react';
import { Asset } from 'expo-asset';
import Ico, { ICONS } from './Ico';
import BoostLeft from './BoostLeft';

// Korsan gemileri: dokundukça canları azalır. Tek gemilik baskın ızgaranın üstündeki boşluğa girer (altı kısa ekranda alt çubuğun arkasında kalır);
// kaptanın filosu ızgara ile pist arasındaki iki koridora dizilir. Konumlar 340x540'lık oyun alanına göredir.
const CSS = `
.rd { position: absolute; width: 0; height: 0; z-index: 60 }
.rd-gir { position: absolute; animation: rd-gir 1.1s cubic-bezier(.2,.7,.3,1) both }
@keyframes rd-gir { from { transform: translateX(calc(var(--yon) * -260px)); opacity: 0 } }
.rd-salla { position: absolute; left: -38px; top: -40px; width: 76px; height: 76px; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; animation: rd-salla 2.6s ease-in-out infinite alternate }
@keyframes rd-salla { from { transform: translateX(calc(var(--sal) * -1)) rotate(-3deg) } to { transform: translateX(var(--sal)) rotate(3deg) } }
.rd-can { position: absolute; left: 13px; right: 13px; bottom: 0; height: 7px; border-radius: 4px; background: #2a0b0b; box-shadow: 0 0 0 1.5px rgba(255,255,255,.75); overflow: hidden }
.rd-can i { display: block; height: 100%; background: linear-gradient(#ff7a5c, #e0362e); transition: width .12s }
.rd-kay { position: absolute; transition: transform .9s cubic-bezier(.5,0,.3,1) }
.rd-kalkan { position: absolute; left: -7px; top: -9px; width: 90px; height: 90px; border-radius: 50%; pointer-events: none; opacity: 0; transform: scale(.7); transition: opacity .18s, transform .25s; background: radial-gradient(circle, rgba(255,214,90,.10) 45%, rgba(255,196,60,.55) 68%, rgba(255,240,180,.95) 71%, rgba(255,196,60,0) 74%) }
.rd-kalkan.var { opacity: 1; transform: none }
.rd-dev .rd-can { left: 2px; right: 2px; height: 9px } .rd-dev .rd-can.korunur i { background: linear-gradient(#ffe48a, #e2a21c) }
.rd-ad { position: absolute; left: -40px; right: -40px; top: 43px; display: flex; justify-content: center; pointer-events: none } .rd-ad span { display: flex; align-items: center; gap: 6px; padding: 2px 8px; border-radius: 8px; white-space: nowrap; background: rgba(44,6,12,.86); box-shadow: 0 0 0 1px rgba(255,190,90,.65); font: 800 11px/1.45 system-ui, sans-serif; color: #ffe6b8 }
.rd-batti { animation: rd-batti .9s ease-in forwards }
@keyframes rd-batti { 25% { transform: rotate(-12deg) } to { transform: translateY(46px) rotate(38deg) scale(.6); opacity: 0 } }
.rd-kacti { animation: rd-kacti 1.1s ease-in forwards }
@keyframes rd-kacti { to { transform: translateX(calc(var(--yon) * -260px)); opacity: 0 } }
.rd-ganimet { position: absolute; left: -90px; top: -34px; width: 180px; display: flex; align-items: center; justify-content: center; gap: 4px; pointer-events: none; font: 800 21px/1 system-ui, sans-serif; color: #ffe08a; text-shadow: 0 2px 4px #04122b, 0 0 2px #04122b; animation: rd-ganimet 1.1s ease-out forwards }
@keyframes rd-ganimet { from { transform: scale(.6) } 20% { transform: none; opacity: 1 } to { transform: translateY(-34px); opacity: 0 } }
.rd-batan { position: absolute; width: 60px; height: 60px; margin: -30px 0 0 -30px; z-index: 59; pointer-events: none } .rd-batan img { width: 100%; height: 100%; object-fit: contain; animation: rd-batti 1.3s ease-in forwards }
.rd-batan::before { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(#fff3c0, #ff7a2e 45%, transparent 70%); animation: rd-patla .5s ease-out both }
@keyframes rd-patla { from { transform: scale(.3) } to { transform: scale(1.7); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .rd-gir, .rd-salla { animation: none } }
`;
const SLOTS = [[84, 165], [256, 270], [84, 375], [256, 165], [84, 270], [256, 375]]; // filonun yerleri: sol ve sağ koridor

const BOSS_X = [0, -62, 62]; // Melih Tuğra kalkanı kalkıkken bu yerler arasında kayar

// Temanın kendi korsan gemisi yoksa klasik olanı
const art = (name, skin) => (ICONS[`${name}_${skin}`] ? `${name}_${skin}` : name);

const Ship = ({ ship, max, place, boss, skin, onHit }) => {
  const el = useRef(null);
  const hit = (e) => {
    if (ship.end || (e.pointerType === 'mouse' && e.button !== 0)) return;
    el.current.animate(boss && boss.isGuarded ? [{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }]
      : [{ filter: 'brightness(2.6)', transform: 'scale(.86) rotate(7deg)' }, { filter: 'none', transform: 'none' }], { duration: 170, easing: 'ease-out' });
    onHit();
  };
  return (
    <div className={boss ? 'rd rd-dev' : 'rd'} style={{ left: place.x, top: place.y, transform: `scale(${place.size})`, '--yon': place.dir, '--sal': `${place.sway}px` }}>
      <div className="rd-kay" style={boss && { transform: `translateX(${BOSS_X[boss.spot]}px)` }}>
      <div className="rd-gir" style={{ animationDelay: `${place.delay}ms` }}>
        <div className={ship.end ? `rd-${ship.end}` : ''}>
          <div className="rd-salla" role="button" aria-label={`${boss ? 'Korsan Melih Tuğra' : 'Korsan gemisi'}, canı ${Math.ceil(ship.hp)}. Vurmak için dokun`} onPointerDown={hit} style={ship.end ? { pointerEvents: 'none' } : undefined}>
            <div ref={el}><Ico n={art(boss ? 'melihgemi' : 'korsan', skin)} s={70} style={{ marginLeft: 3 }} /></div>
            {boss && <div className={`rd-kalkan${boss.isGuarded && !ship.end ? ' var' : ''}`} />}
            {!ship.end && <div className={`rd-can${boss && boss.isGuarded ? ' korunur' : ''}`}><i style={{ width: `${(ship.hp / max) * 100}%` }} /></div>}
          </div>
          {boss && !ship.end && <div className="rd-ad"><span>Melih Tuğra<BoostLeft get={boss.getLeft} style={{ color: '#ff9f8a', fontSize: 11, fontWeight: '800', fontVariant: ['tabular-nums'] }} /></span></div>}
        </div>
        {ship.loot && <div className="rd-ganimet"><Ico n={ship.loot.icon} s={24} />{ship.loot.text}</div>}
      </div>
      </div>
    </div>
  );
};

// scale: oyun alanının ekrandaki ölçeği; küçük ekranda korsan parmakla vurulabilecek boyda kalır
// raid.boss: { isGuarded, spot, getLeft } yalnızca Korsan Melih Tuğra'da
// raid: { isFleet, boss, max, ships: [{ hp, end: null | 'batti' | 'kacti', loot }] }
export default function Raid({ raid, skin, scale, onHit, onGone }) {
  const big = Math.min(1.5, 1 / scale);
  const gone = useRef(onGone);
  gone.current = onGone;
  const isOver = raid.ships.every((s) => s.end);
  useEffect(() => {
    if (!isOver) return;
    const timer = setTimeout(() => gone.current(), 1100);
    return () => clearTimeout(timer);
  }, [isOver]);
  return (
    <>
      <style>{CSS}</style>
      {raid.ships.map((ship, i) => (
        <Ship key={i} ship={ship} max={raid.max} boss={raid.boss} skin={skin} onHit={() => onHit(i)} place={raid.isFleet
          ? { x: SLOTS[i][0], y: SLOTS[i][1], size: Math.min(1.4, big) * 0.68, dir: SLOTS[i][0] < 170 ? 1 : -1, sway: 7, delay: i * 180 }
          : raid.boss ? { x: 170, y: 104 - 40 * big, size: big * 1.18, dir: 1, sway: 9, delay: 0 }
          : { x: 170, y: 104 - 40 * big, size: big, dir: 1, sway: 20, delay: 0 }} />
      ))}
    </>
  );
}

// Korsanların batırdığı oyuncu gemisi: ızgaradaki yerinde patlar ve suya gömülür
export function Sunk({ index, image, onDone }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => { const timer = setTimeout(() => done.current(), 1300); return () => clearTimeout(timer); }, []);
  return (
    <div className="rd-batan" style={{ left: 135 + (index % 2) * 70, top: 130 + Math.floor(index / 2) * 70 }}>
      <style>{CSS}</style>
      <img src={Asset.fromModule(image).uri} alt="" />
    </div>
  );
}
