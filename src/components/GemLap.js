import React from 'react';
import Ico from './Ico';

// Elmas turu çentikleri: ızgara ile pistin üst yayı arasındaki boşlukta durur (340x540'lık oyun alanına göre). Her çentik en yüksek geminin bir turudur.
const CSS = `
.gt { position: absolute; left: 104px; top: 67px; width: 132px; height: 24px; z-index: 6; display: flex; align-items: center; gap: 5px; padding: 0 8px 0 4px; box-sizing: border-box; border: 0; border-radius: 12px;
  background: rgba(4,18,43,.62); box-shadow: inset 0 0 0 1px rgba(111,180,232,.4); cursor: pointer; font: 800 10px/1 system-ui, sans-serif; color: #bfe9ff; -webkit-tap-highlight-color: transparent }
.gt.yeni { animation: gt-yeni 1.4s ease-in-out infinite }
@keyframes gt-yeni { 50% { transform: scale(1.09); box-shadow: inset 0 0 0 1.5px #ffd75e, 0 0 16px 3px rgba(255,215,94,.6) } }
.gt-cent { flex: 1; display: grid; grid-template-columns: repeat(var(--tur), minmax(0, 1fr)); gap: 1px; height: 9px }
.gt-cent i { border-radius: 1px; background: rgba(150,200,240,.22) } .gt-cent i.var { background: linear-gradient(#9dfcff, #18c3e6) } .gt-cent i:nth-child(5n).var { background: linear-gradient(#fff3b8, #ffc832) }
.gt-bekle { flex: 1; text-align: center; color: #ffd98a; white-space: nowrap }
.gt-arti { position: absolute; left: 2px; top: -4px; display: flex; align-items: center; gap: 2px; font-size: 15px; color: #7dffb0; text-shadow: 0 1px 3px #04122b; pointer-events: none; animation: gt-arti 1.3s ease-out forwards }
@keyframes gt-arti { from { transform: translateY(6px) scale(.6); opacity: 0 } 25% { transform: none; opacity: 1 } to { transform: translateY(-24px); opacity: 0 } }
`;

// laps: biriken tur, total: elmas için gereken tur, won: { n, key } son kazanılan elmas, isAfloat: en yüksek gemi pistte mi, isNew: tanıtım kartı açık
export default function GemLap({ laps, total, won, level, isAfloat, isNew, onInfo }) {
  return (
    <button className={isNew ? 'gt yeni' : 'gt'} onClick={onInfo} aria-label={isAfloat ? `Elmas turu: ${laps} / ${total}` : `Seviye ${level} gemin pistte değil`}>
      <style>{CSS}</style>
      <Ico n="elmas" s={17} style={{ opacity: isAfloat ? 1 : 0.6 }} />
      {isAfloat
        ? <span className="gt-cent" style={{ '--tur': total }}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < laps ? 'var' : undefined} />)}</span>
        : <span className="gt-bekle">Lv. {level} pistte değil</span>}
      {won && <span className="gt-arti" key={won.key}>+{won.n}<Ico n="elmas" s={15} /></span>}
    </button>
  );
}
