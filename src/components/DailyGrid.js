import React from 'react';
import Ico from './Ico';

const CSS = `
.dg { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px }
.pn .dg-day { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: space-between; min-height: 92px; padding: 7px 2px 8px; border-radius: 13px; background: rgba(255,255,255,.05); box-shadow: inset 0 0 0 1px rgba(133,190,240,.14); color: #a9bddb; font-size: 11.5px; font-weight: 600; cursor: default }
.dg-day b { font-size: 12.5px; font-weight: 700; color: #fff; text-align: center; line-height: 1.15 }
.pn .dg-buyuk { background: linear-gradient(#4a3a86, #2a2258); box-shadow: inset 0 0 0 1px rgba(190,165,255,.4) }
.pn .dg-bugun { background: linear-gradient(#ffd75e, #f2ab1c); box-shadow: 0 0 0 3px rgba(255,215,94,.3), inset 0 1px 0 rgba(255,255,255,.6); color: #5a3a00; cursor: pointer } .dg-bugun b { color: #3b2300 } .pn .dg-bugun:hover { filter: brightness(1.06) }
.dg-alindi > * { opacity: .38 } .pn .dg-alindi::after { content: '✓'; position: absolute; inset: 0; display: grid; place-items: center; font-size: 28px; font-weight: 800; color: #4be08e }
@media (max-width: 359px) { .dg { gap: 6px } .dg-day b { font-size: 11px } }
`;
const ICON = { diamond: 'elmas', chest: 'sandik', speed_boost: 'roket' };
const time = (s) => (s % 60 ? `${s}\u00a0sn` : `${s / 60}\u00a0dk`);
const text = (r) => (r.type === 'diamond' ? `${r.amount} elmas` : r.type === 'chest' ? `${r.count} sandık` : `${r.type === 'speed_boost' ? '2x\u00a0hız' : '5x\u00a0altın'} ${time(r.duration)}`);

export default function DailyGrid({ rewards, day, isReady, hasClaimed, onClaim }) {
  return (
    <div className="dg">
      <style>{CSS}</style>
      {rewards.map((r, i) => {
        const n = i + 1;
        const isToday = n === day && isReady;
        const isDone = n < day || (day === 1 && hasClaimed && !isReady); // day: sıradaki ödül. 30. gün alınınca 1'e döner, yeni tur açılana kadar hepsi alınmış görünür
        return (
          <button key={n} disabled={!isToday} onClick={onClaim} aria-label={`${n}. gün: ${text(r)}${isDone ? ', alındı' : isToday ? ', almak için dokun' : ''}`}
            className={`dg-day${isToday ? ' dg-bugun' : isDone ? ' dg-alindi' : n % 7 === 0 || n === 30 ? ' dg-buyuk' : ''}`}>
            <span>{isToday ? 'Bugün' : `${n}. gün`}</span><Ico n={ICON[r.type] || 'kese'} s={32} /><b>{isToday ? 'Al' : text(r)}</b>
          </button>
        );
      })}
    </div>
  );
}
