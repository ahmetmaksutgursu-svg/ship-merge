import React, { useEffect, useState } from 'react';
import Ico from './Ico';

const CSS = `
.bo { padding: 14px; border-radius: 18px; background: rgba(255,255,255,.045); box-shadow: inset 0 0 0 1px rgba(133,190,240,.14) } .bo + .bo { margin-top: 14px }
.bo-top { display: flex; align-items: center; gap: 12px }
.bo-art { flex: none; display: grid; place-items: center; width: 60px; height: 60px; border-radius: 16px }
.bo-hiz .bo-art { background: radial-gradient(circle at 50% 35%, #ff9a5c, #a83a12) } .bo-altin .bo-art { background: radial-gradient(circle at 50% 35%, #a98bff, #4b2a9e) }
.bo h3 { margin: 0; font-size: 16.5px; font-weight: 800; color: #fff } .bo p { margin: 2px 0 0; font-size: 12.5px; color: #a9bddb }
.bo-on { display: inline-block; margin-left: 8px; padding: 2px 8px; border-radius: 99px; background: #12814a; color: #fff; font-size: 11.5px; font-weight: 700; vertical-align: 2px; font-variant-numeric: tabular-nums }
.bo-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 18px }
.pn .bo-opt { position: relative; display: flex; flex-direction: column; align-items: center; padding: 14px 6px 8px; border-radius: 14px; background: linear-gradient(#24487c, #16315b); box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 3px 0 #091730; transition: transform .12s, filter .12s }
.pn .bo-opt:hover { filter: brightness(1.13) } .pn .bo-opt:active { transform: translateY(2px) }
.bo-min { font-size: 21px; line-height: 1.1; font-weight: 800; color: #fff } .bo-min small { font-size: 12.5px; font-weight: 600; color: #c3d4ec }
.bo-price { display: flex; align-items: center; justify-content: center; gap: 5px; width: 100%; margin-top: 10px; padding: 6px 0; border-radius: 9px; background: linear-gradient(#ffd75e, #f7b521); color: #3b2300; font-size: 15px; font-weight: 800 }
.bo-az .bo-price { background: rgba(4,14,34,.55); color: #ffb4a8 }
.bo-tag { position: absolute; top: -10px; padding: 2px 8px; border-radius: 99px; background: #1fae66; color: #fff; font-size: 11px; font-weight: 700; white-space: nowrap }
`;
const KINDS = [
  { type: 'speed', cls: 'bo-hiz', icon: 'roket', title: '2x Hız', text: 'Gemiler pisti iki kat hızlı döner.', packs: [[2, 8], [5, 18, '%10 indirim'], [10, 32, '%20 indirim']] },
  { type: 'income', cls: 'bo-altin', icon: 'kese', title: '5x Altın', text: 'Her tur beş kat altın kazandırır.', packs: [[2, 20], [5, 45, '%10 indirim'], [10, 80, '%20 indirim']] },
];

// getLeft(type): kalan süre (ms). Süre yalnızca oyun akarken işler.
export default function BoostMenu({ diamonds, getLeft, onBuy }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 500); return () => clearInterval(t); }, []);
  return (
    <>
      <style>{CSS}</style>
      {KINDS.map((k) => {
        const left = Math.ceil(Math.max(0, getLeft(k.type)) / 1000);
        return (
          <section key={k.type} className={`bo ${k.cls}`}>
            <div className="bo-top">
              <div className="bo-art"><Ico n={k.icon} s={48} /></div>
              <div>
                <h3>{k.title}{left > 0 && <span className="bo-on">Açık {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}</h3>
                <p>{k.text}</p>
              </div>
            </div>
            <div className="bo-row">
              {k.packs.map(([min, cost, tag]) => (
                <button key={min} className={`bo-opt${diamonds < cost ? ' bo-az' : ''}`} aria-label={`${k.title} ${min} dakika, ${cost} elmas`} onClick={() => onBuy(k.type, min, cost)}>
                  {tag && <span className="bo-tag">{tag}</span>}
                  <span className="bo-min">{min} <small>dakika</small></span>
                  <span className="bo-price">{cost}<Ico n="elmas" s={18} /></span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
