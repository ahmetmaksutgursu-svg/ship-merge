import React, { useEffect, useRef, useState } from 'react';
import Ico from './Ico';
import { harborList } from '../constants/harbor';

const CSS = `
.lm { display: grid; gap: 10px }
.lm-k { display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px 10px; border-radius: 18px; background: linear-gradient(180deg, rgba(47,127,184,.30), rgba(18,58,104,.28)); box-shadow: inset 0 0 0 1px rgba(133,190,240,.26) }
.lm-k.lm-tam { background: linear-gradient(180deg, rgba(214,158,46,.26), rgba(96,66,16,.26)); box-shadow: inset 0 0 0 1px rgba(255,215,94,.5) }
.lm-r { flex: none; display: grid; place-items: center; width: 66px; height: 66px; border-radius: 15px; background: rgba(4,14,34,.42) }
.lm-o { flex: 1; min-width: 0 } .lm-o h3 { margin: 0; font-size: 15.5px; line-height: 1.2; font-weight: 800; color: #fff } .lm-o p { margin: 2px 0 0; font-size: 12px; line-height: 1.3; color: #b4c7e4 }
.lm-o .lm-e { margin-top: 5px; font-size: 12.5px; font-weight: 700; color: #7fe3ff } .lm-e i { font-style: normal; color: #ffd75e }
.lm-c { display: flex; gap: 4px; margin-top: 7px } .lm-c i { flex: 1; max-width: 26px; height: 6px; border-radius: 4px; background: rgba(4,14,34,.6); box-shadow: inset 0 0 0 1px rgba(133,190,240,.22) } .lm-c .dolu { background: linear-gradient(#ffe07a, #f5b01e); box-shadow: none }
.pn .lm-b { flex: none; display: flex; align-items: center; justify-content: center; gap: 5px; min-width: 82px; min-height: 44px; padding: 0 10px; border-radius: 13px; background: linear-gradient(#ffd75e, #f7b521); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), 0 3px 0 #a96f08; color: #3b2300; font-size: 15px; font-weight: 800; touch-action: manipulation }
.pn .lm-b.onay { color: #fff; background: linear-gradient(#22c566, #128a42); box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 #0a5a2a }
.pn .lm-b:disabled { background: rgba(4,14,34,.55); box-shadow: inset 0 0 0 1px rgba(133,190,240,.2); color: #a9bddb; cursor: default }
.lm-son { flex: none; min-width: 82px; text-align: center; font-size: 12.5px; font-weight: 800; color: #ffd75e }
@media (max-width: 359px) { .lm-k { gap: 9px; padding: 9px } .lm-r { width: 54px; height: 54px } .pn .lm-b, .lm-son { min-width: 72px; font-size: 14px } }
`;

// port: { bina: kademe }. onBuy(key) bir kademe yükseltir
export default function Harbor({ port, diamonds, onBuy }) {
  const [asking, setAsking] = useState(null); // yanlış dokunuş elmas harcamasın: düğme bir kez de onay ister
  const tapped = useRef(0); // peş peşe hızlı dokunuşlar ne kendiliğinden onaylasın ne de ikinci kademeyi alsın
  const wait = (ms) => { const now = performance.now(); if (now < tapped.current) return true; tapped.current = now + ms; return false; };
  useEffect(() => {
    if (!asking) return undefined;
    const timer = setTimeout(() => setAsking(null), 4000);
    return () => clearTimeout(timer);
  }, [asking]);
  return (
    <div className="lm">
      <style>{CSS}</style>
      {harborList(port).map((b) => (
        <article key={b.key} className={`lm-k${b.cost ? '' : ' lm-tam'}`} aria-label={`${b.name}, kademe ${b.level}`}>
          <div className="lm-r"><Ico n={b.key} s={56} /></div>
          <div className="lm-o">
            <h3>{b.name}</h3>
            <p>{b.note}</p>
            <p className="lm-e">{b.level ? b.text(b.level * b.step) : null}{b.cost ? <i style={{ whiteSpace: 'nowrap' }}>{b.level ? ` → %${(b.level + 1) * b.step}` : b.text(b.step)}</i> : null}</p>
            <div className="lm-c" aria-hidden="true">{b.costs.map((c, i) => <i key={c} className={i < b.level ? 'dolu' : ''} />)}</div>
          </div>
          {!b.cost ? <span className="lm-son">Son kademe</span>
            : asking === b.key ? <button className="lm-b onay" onClick={() => { if (wait(900)) return; setAsking(null); onBuy(b.key); }}>Onayla</button>
              : <button className="lm-b" disabled={diamonds < b.cost} aria-label={`${b.name} binasını ${b.cost} elmasa yükselt`} onClick={() => { if (!wait(350)) setAsking(b.key); }}>{b.cost}<Ico n="elmas" s={18} style={{ opacity: diamonds < b.cost ? 0.5 : 1 }} /></button>}
        </article>
      ))}
    </div>
  );
}
