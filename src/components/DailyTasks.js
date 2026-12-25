import React, { useEffect, useState } from 'react';
import Ico from './Ico';
import { BOX_PRIZES } from '../constants/economy';
import { untilMidnight } from '../constants/daily';
import { formatChance } from '../constants/items';

const CSS = `
.gg { margin-bottom: 18px; padding: 14px 12px 12px; border-radius: 18px; background: linear-gradient(180deg, rgba(47,127,184,.34), rgba(18,58,104,.3)); box-shadow: inset 0 0 0 1px rgba(133,190,240,.3) }
.gg-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 0 2px 4px } .gg-top h3, .gg-alt { margin: 0; font-size: 16px; font-weight: 800; color: #fff }
.gg-top span { font-size: 12px; color: #b9cbe6; font-variant-numeric: tabular-nums } .gg-alt { margin: 0 2px 10px }
.gg-task { display: flex; align-items: center; gap: 10px; padding: 7px 2px }
.gg-is { flex: 1; min-width: 0 } .gg-task b { display: flex; justify-content: space-between; gap: 8px; font-size: 13.5px; font-weight: 700; color: #fff } .gg-task b span { flex: none; font-weight: 600; font-size: 12.5px; color: #b9cbe6; font-variant-numeric: tabular-nums } .gg-task b .gg-ok { color: #4be08e; font-weight: 800 }
.gg-bar { height: 7px; margin-top: 5px; overflow: hidden; border-radius: 4px; background: rgba(0,0,0,.42) } .gg-bar i { display: block; height: 100%; border-radius: 4px; background: #00e5ff } .gg-bar .gg-dolu { background: #00d150 }
.gg-box { display: flex; align-items: center; gap: 12px; margin-top: 8px; padding: 10px 12px; border-radius: 14px; background: rgba(4,14,34,.45) } .gg-box p { flex: 1; min-width: 0; margin: 0; font-size: 12.5px; color: #c3d4ec } .gg-box p b { display: block; font-size: 14px; color: #fff }
.gg-hazir { box-shadow: inset 0 0 0 1.5px #ffc832 } .gg-hazir > img, .gg-hazir > div:first-of-type { animation: gg-sal 1.5s ease-in-out infinite }
.pn .gg-box .pn-gold { flex: none; padding: 9px 18px }
.gg-win { margin-top: 8px; padding: 12px; border-radius: 14px; background: rgba(4,14,34,.6); box-shadow: inset 0 0 0 1.5px #ffd84d; text-align: center; animation: gg-pop .4s ease-out } .gg-win h4 { margin: 0 0 8px; font-size: 13px; font-weight: 700; color: #ffe08a }
.gg-win ul { display: flex; justify-content: center; gap: 10px; margin: 0; padding: 0; list-style: none } .gg-win li { flex: 1; max-width: 150px; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 13.5px; font-weight: 800; color: #fff } .gg-win li img { width: 46px; height: 46px; object-fit: contain }
.pn .gg-odds { display: block; margin: 6px auto 0 }
.gg-list { margin: 4px 4px 0; padding: 0; list-style: none } .gg-list li { display: flex; justify-content: space-between; padding: 2px 0; font-size: 12.5px; color: #dbe7f8; font-variant-numeric: tabular-nums }
@keyframes gg-sal { 0%, 60%, 100% { transform: rotate(0) } 66%, 78%, 90% { transform: rotate(-7deg) } 72%, 84% { transform: rotate(7deg) } }
@keyframes gg-pop { 0% { transform: scale(.85); opacity: 0 } 60% { transform: scale(1.03) } }
@media (prefers-reduced-motion: reduce) { .gg-hazir > *, .gg-win { animation: none !important } }
`;
const left = () => { const m = Math.ceil(untilMidnight() / 60e3); return m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60} dk` : `${m} dk`; };

// list: dailyList(...). onOpen sandığı açar ve çıkanları döndürür: [{ icon | image, label }]. describe(prize): ödülün yazısı
export default function DailyTasks({ list, boxes, format, describe, onOpen }) {
  const [win, setWin] = useState(null);
  const [showOdds, setShowOdds] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 10e3); return () => clearInterval(t); }, []);
  const done = list.filter((t) => t.done).length;
  return (
    <>
      <style>{CSS}</style>
      <section className="gg">
        <div className="gg-top"><h3>Günlük görevler</h3><span>{left()} sonra yenilenir</span></div>
        {list.map((t) => (
          <div key={t.key} className="gg-task">
            <Ico n={t.icon} s={34} />
            <div className="gg-is">
              <b>{t.title(format(t.goal))}{t.done ? <span className="gg-ok">✓</span> : <span>{format(t.value)} / {format(t.goal)}</span>}</b>
              <div className="gg-bar"><i className={t.done ? 'gg-dolu' : ''} style={{ width: `${(t.value / t.goal) * 100}%` }} /></div>
            </div>
          </div>
        ))}
        {win && (
          <div className="gg-win" key={win.key} role="status">
            <h4>Sandıktan çıkanlar</h4>
            <ul>{win.prizes.map((p, i) => <li key={i}>{p.image ? <img src={p.image} alt="" /> : <Ico n={p.icon} s={46} />}{p.label}</li>)}</ul>
          </div>
        )}
        {(boxes > 0 || !win) && (
          <div className={`gg-box${boxes ? ' gg-hazir' : ''}`}>
            <Ico n="sandik" s={46} style={{ opacity: boxes ? 1 : 0.55 }} />
            <p><b>{boxes > 1 ? `${boxes} günlük sandık` : 'Günlük sandık'}</b>{boxes ? 'Açılmayı bekliyor' : done === 3 ? 'Bugünkünü açtın, yarın yenisi gelir' : `Üç görev bitince gelir (${done}/3)`}</p>
            {boxes > 0 && <button className="pn-gold" onClick={() => { const prizes = onOpen(); if (prizes) setWin({ prizes, key: Date.now() }); }}>Aç</button>}
          </div>
        )}
        <button className="pn-link gg-odds" onClick={() => setShowOdds((v) => !v)}>{showOdds ? 'Şansları gizle' : 'Sandıktan ne çıkar?'}</button>
        {showOdds && (
          <ul className="gg-list">
            {BOX_PRIZES.map((p, i) => <li key={i}><span>{describe(p)}</span><b>{p.weight ? formatChance(p.weight) : 'Her zaman'}</b></li>)}
          </ul>
        )}
      </section>
      <h3 className="gg-alt">Kaptanlık görevleri</h3>
    </>
  );
}
