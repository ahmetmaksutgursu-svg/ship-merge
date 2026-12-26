import React from 'react';
import Ico from './Ico';
import { TITLES, TITLE_COLOR, isEarned, titleBy } from '../constants/titles';

const CSS = `
.un { display: grid; gap: 8px }
.pn .un-k { display: flex; align-items: center; gap: 11px; width: 100%; min-height: 62px; padding: 8px 12px 8px 9px; border-radius: 15px; background: rgba(255,255,255,.055); text-align: left }
.pn .un-k:disabled { cursor: default } .pn .un-k.secili { background: rgba(255,200,50,.13); box-shadow: inset 0 0 0 1.5px #ffd75e }
.un-r { flex: none; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 12px; background: rgba(4,14,34,.45) } .un-kapali .un-r > * { opacity: .38; filter: grayscale(1) }
.un-o { flex: 1; min-width: 0 } .un-o b { display: block; font-size: 15px; line-height: 1.2; font-weight: 800 } .un-kapali .un-o b { color: #a9bddb !important } .un-o small { display: block; margin-top: 2px; font-size: 12px; line-height: 1.3; color: #b4c7e4 }
.un-bar { height: 5px; margin-top: 6px; overflow: hidden; border-radius: 4px; background: rgba(0,0,0,.42) } .un-bar i { display: block; height: 100%; border-radius: 4px; background: #00e5ff }
.un-s { flex: none; min-width: 52px; text-align: right; font-size: 12.5px; font-weight: 700; color: #a9bddb; font-variant-numeric: tabular-nums } .secili .un-s { color: #ffd75e } .un-acik .un-s { color: #7fe3ff }
.pn .un-satir { display: flex; align-items: center; gap: 11px; width: 100%; min-height: 56px; margin-bottom: 14px; padding: 8px 14px 8px 10px; border-radius: 16px; background: linear-gradient(135deg, rgba(122,82,190,.42), rgba(40,58,122,.42)); box-shadow: inset 0 0 0 1px rgba(200,170,255,.32); text-align: left }
.un-satir span { flex: 1; min-width: 0 } .un-satir small { display: block; font-size: 12px; color: #c9bfe8 } .un-satir b { font-size: 15.5px; font-weight: 800 } .un-satir i { flex: none; font-style: normal; font-size: 12.5px; font-weight: 700; color: #d9ccf5 }
`;
const nf = (n) => Math.floor(n).toLocaleString('tr-TR');

// Görevler penceresinin başındaki satır
export function TitleRow({ title, progress, onOpen }) {
  const t = titleBy(title), count = TITLES.filter((x) => isEarned(x, progress)).length;
  return (
    <button className="un-satir" onClick={onOpen}>
      <style>{CSS}</style>
      <Ico n={t ? t.icon : 'madalya'} s={36} />
      <span><small>Unvanın</small><b style={{ color: t ? TITLE_COLOR[t.tier] : '#fff' }}>{t ? t.name : count ? 'Bir unvan seç' : 'Henüz unvanın yok'}</b></span>
      <i>{count}/{TITLES.length} ›</i>
    </button>
  );
}

// title: seçili unvanın anahtarı ya da null. onPick(null) unvanı kaldırır
export default function Titles({ title, progress, onPick }) {
  const list = TITLES.map((t, i) => ({ ...t, i, has: isEarned(t, progress), pct: Math.min(1, (progress[t.stat] || 0) / t.need) })).sort((a, b) => b.has - a.has || a.i - b.i);
  return (
    <div className="un">
      <style>{CSS}</style>
      {list.map((t) => {
        const isOn = t.has && t.key === title;
        return (
          <button key={t.key} className={`un-k ${isOn ? 'secili' : t.has ? 'un-acik' : 'un-kapali'}`} disabled={!t.has} aria-pressed={isOn} onClick={() => onPick(isOn ? null : t.key)}>
            <div className="un-r"><Ico n={t.icon} s={36} /></div>
            <div className="un-o">
              <b style={{ color: TITLE_COLOR[t.tier] }}>{t.name}</b>
              <small>{t.how}</small>
              {!t.has && <div className="un-bar"><i style={{ width: `${t.pct * 100}%` }} /></div>}
            </div>
            <span className="un-s">{isOn ? 'Seçili' : t.has ? 'Seç' : `${nf(Math.min(t.need, progress[t.stat] || 0))}/${nf(t.need)}`}</span>
          </button>
        );
      })}
    </div>
  );
}
