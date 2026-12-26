import React, { useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import Ico from './Ico';
import { THEMES } from '../constants/ships';

const CSS = `
.pn .al-paylas { width: 100%; margin-bottom: 14px }
.al + .al { margin-top: 12px }
.al { padding: 12px 10px 10px; border-radius: 18px; background: rgba(255,255,255,.045); box-shadow: inset 0 0 0 1px rgba(133,190,240,.14) }
.al-hazir { box-shadow: inset 0 0 0 1.5px #ffc832 }
.al-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 34px; padding: 0 4px }
.al-top h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #fff } .al-top h3 small { margin-left: 7px; font-size: 12px; font-weight: 600; color: #a9bddb; font-variant-numeric: tabular-nums }
.al-odul { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 700; color: #a9bddb } .al-ok { color: #4be08e }
.pn .al-al { padding: 7px 14px; font-size: 13.5px }
.al-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; margin-top: 8px }
.pn .al-ship { position: relative; display: block; width: 100%; min-width: 0; height: 0; padding: 0 0 133%; border-radius: 12px; background: radial-gradient(circle at 50% 45%, #2f7fb8, #123a68); box-shadow: inset 0 1px 0 rgba(255,255,255,.14) }
.pn .al-ship:hover:enabled { filter: brightness(1.12) }
.pn .al-ship:disabled { background: rgba(120,165,215,.2); cursor: default }
.al-ship img { position: absolute; left: 2px; top: 13px; width: calc(100% - 4px); height: calc(100% - 16px); object-fit: contain } .al-ship:disabled img { filter: brightness(0); opacity: .5 }
.al-ship span { position: absolute; top: 3px; left: 6px; font-size: 10.5px; font-weight: 800; color: #ffe08a } .al-ship:disabled span { color: #a9bddb }
.al-big { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 20px; background: radial-gradient(circle at 50% 42%, #1f6fa8, #0a1833 72%); text-align: center; animation: al-in .18s ease-out }
.al-big img { height: min(46vh, 330px); max-width: 80%; object-fit: contain; filter: drop-shadow(0 14px 18px rgba(0,0,0,.45)) }
.al-big h3 { margin: 12px 0 0; font-size: 22px; font-weight: 800; color: #fff } .al-big p { display: flex; align-items: center; gap: 5px; margin: 0; font-size: 13.5px; color: #c3d4ec } .pn .al-big button { margin-top: 16px }
@keyframes al-in { from { opacity: 0; transform: scale(.96) } }
@media (prefers-reduced-motion: reduce) { .al-big { animation: none } }
`;

// Resim kutunun içinde serbest durur (absolute): Safari kutuyu resmin gerçek boyuna göre büyütüp albümü sağa taşırıyordu.
// images: seviye -> resim. Resimler yalnızca ekrana girince iner; bulunmayan geminin gölgesi görünür, adı gizli kalır.
export default function Album({ images, topLevel, taken, rate, onClaim, onShare }) {
  const [open, setOpen] = useState(null); // { level, name, theme }
  const next = useRef(null);
  useEffect(() => { if (next.current) next.current.scrollIntoView({ block: 'center' }); }, []);
  const src = (level) => Asset.fromModule(images[level]).uri;
  const firstReady = THEMES.find((t) => topLevel >= t.to && !taken.includes(t.id));
  const start = firstReady || THEMES.find((t) => topLevel < t.to); // alınacak ödül, yoksa oyuncunun bulunduğu tema
  return (
    <>
      <style>{CSS}</style>
      <button className="pn-gold al-paylas" onClick={onShare}>Filonu paylaş</button>
      {THEMES.map((t) => {
        const found = Math.max(0, Math.min(5, topLevel - t.from + 1));
        const isTaken = taken.includes(t.id);
        const isReady = found === 5 && !isTaken;
        return (
          <section key={t.id} className={`al${isReady ? ' al-hazir' : ''}`} ref={start && start.id === t.id ? next : undefined}>
            <div className="al-top">
              <h3>{found ? t.name : 'Keşfedilmedi'}<small>{found}/5</small></h3>
              {isReady ? <button className="pn-gold al-al" aria-label={`${t.name} ödülünü al: ${t.gems} elmas`} onClick={() => onClaim(t)}>Al {t.gems}<Ico n="elmas" s={17} /></button>
                : <span className={`al-odul${isTaken ? ' al-ok' : ''}`}>{isTaken ? '✓ Alındı' : <>{t.gems}<Ico n="elmas" s={16} /></>}</span>}
            </div>
            <div className="al-row">
              {t.ships.map((name, i) => {
                const level = t.from + i, has = level <= topLevel;
                return (
                  <button key={level} className="al-ship" disabled={!has} aria-label={has ? `Seviye ${level}: ${name}` : `Seviye ${level}, henüz bulunmadı`} onClick={() => setOpen({ level, name, theme: t.name })}>
                    <span>{level}</span><img src={src(level)} alt="" loading="lazy" decoding="async" draggable={false} />
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      {open && (
        <div className="al-big" role="dialog" aria-label={open.name} onClick={() => setOpen(null)}>
          <img src={src(open.level)} alt="" />
          <h3>{open.name}</h3>
          <p>{open.theme}, Seviye {open.level}</p>
          <p>Saniyede <Ico n="altin" s={15} /> {rate(open.level)}</p>
          <button className="pn-gold" autoFocus onClick={() => setOpen(null)}>Albüme dön</button>
        </div>
      )}
    </>
  );
}
