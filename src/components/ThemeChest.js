import React, { useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import Ico from './Ico';
import { PREVIEW } from './ThemeShop';
import { CHEST_ODDS, TIER_NAME, perkList } from '../constants/skins';
import { play } from '../utils/sound';

// Çark sandığı: çarkın "Çark sandığı" dilimi gelince aynı pencerede açılır. İçinden bir tema çıkar; tema zaten varsa değeri kadar elmas verir.
const SHAKE_MS = 950;
const COLOR = { efsanevi: '#ffd84d', destansi: '#c99bff', siradan: '#7fe3d2' };

const CSS = `
.sn { overflow: hidden; padding: 0 3px 5px; display: flex; flex-direction: column; align-items: center; text-align: center; font: 600 14px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #dbe7f8 }
.sn-sahne { position: relative; width: 100%; height: 236px; display: flex; align-items: center; justify-content: center }
.sn-isik { position: absolute; width: 230px; height: 230px; border-radius: 50%; background: radial-gradient(closest-side, var(--renk), transparent); opacity: .22 }
.sn-kutu { position: relative; padding: 0; border: 0; background: none; cursor: pointer; animation: sn-bekle 1.9s ease-in-out infinite; touch-action: manipulation; -webkit-tap-highlight-color: transparent }
@keyframes sn-bekle { 0%, 70%, 100% { transform: none } 76% { transform: rotate(-3.5deg) } 82% { transform: rotate(3deg) } 88% { transform: rotate(-2deg) } }
.sn-kutu.salla { cursor: default; animation: sn-salla ${SHAKE_MS}ms ease-in both }
@keyframes sn-salla { 12% { transform: rotate(-6deg) } 24% { transform: rotate(6deg) } 36% { transform: rotate(-8deg) scale(1.03) } 48% { transform: rotate(8deg) scale(1.05) } 60% { transform: rotate(-9deg) scale(1.08) } 72% { transform: rotate(9deg) scale(1.11) } 84% { transform: rotate(-6deg) scale(1.15) } 100% { transform: scale(1.22) } }
.sn-kart { position: relative; width: 100%; height: 190px; border-radius: 18px; overflow: hidden; background-size: cover; background-position: center; box-shadow: 0 0 0 2px var(--renk), 0 10px 26px rgba(0,0,0,.45); animation: sn-cik .55s cubic-bezier(.2,1.4,.4,1) both }
@keyframes sn-cik { from { transform: translateY(46px) scale(.35); opacity: 0 } }
.sn-kart::before { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(4,10,28,.05) 35%, rgba(6,14,34,.88)) }
.sn-kart span { position: absolute; left: 12px; top: 12px; padding: 4px 11px; border-radius: 8px; font-size: 12px; font-weight: 800; color: #14202e; background: var(--renk) }
.sn-kart div { position: absolute; left: 14px; right: 14px; bottom: 10px; text-align: left; text-shadow: 0 1px 4px rgba(0,0,0,.7) } .sn-kart b { display: block; font-size: 21px; line-height: 1.2; color: #fff }
.sn-pul { position: absolute; left: 50%; top: 50%; width: 8px; height: 8px; margin: -4px; border-radius: 3px; background: var(--renk); animation: sn-pul .9s cubic-bezier(.1,.7,.4,1) both; pointer-events: none }
@keyframes sn-pul { from { transform: none; opacity: 1 } to { transform: translate(var(--x), var(--y)) rotate(300deg); opacity: 0 } }
.sn-bilgi { min-height: 66px; display: flex; flex-direction: column; justify-content: center; gap: 5px; margin: 6px 0 10px }
.sn-bilgi p { margin: 0; display: flex; align-items: center; justify-content: center; gap: 7px } .sn-bilgi p.elmas { font-size: 19px; font-weight: 800; color: #9dffc6 }
.sn-dugme { display: flex; gap: 8px; width: 100% }
.pn .sn-dugme button { flex: 1; min-height: 48px; border-radius: 14px; font-size: 15.5px; font-weight: 800; color: #fff; background: #1d4f94; box-shadow: 0 4px 0 #0c2650 } .pn .sn-dugme button.ana { color: #3b2300; background: #ffc832; box-shadow: 0 4px 0 #b9780f }
.pn .sn-dugme button:active { transform: translateY(2px) } .pn .sn-dugme button:disabled { color: #9fb0c8; background: #3a4a63; box-shadow: 0 4px 0 #263448; transform: none; cursor: default }
.sn-oran { margin: 13px 0 0; font-size: 12px; font-weight: 500; color: #9fb6d6 }
@media (prefers-reduced-motion: reduce) { .sn-kutu, .sn-kart { animation: none } .sn-pul { display: none } }
`;

// left: açılmamış sandık sayısı, isQuick: çarktaki "Animasyonu atla" açık, onOpen: sonucu belirler ve işler -> { skin, isNew }
export default function ThemeChest({ left, active, isQuick, onOpen, onUse, onBack }) {
  const [isShaking, setIsShaking] = useState(false);
  const [found, setFound] = useState(null);
  const timer = useRef(0);
  const isBusy = useRef(false); // ekran yenilenmeden gelen ikinci dokunuş ikinci sandığı açmasın
  const readyAt = useRef(0); // çift dokunuş çıkan temayı görmeden geçmesin
  useEffect(() => () => clearTimeout(timer.current), []);

  const open = () => {
    if (isBusy.current || found) return;
    const result = onOpen();
    if (!result) return;
    isBusy.current = true;
    setIsShaking(true);
    timer.current = setTimeout(() => {
      readyAt.current = Date.now() + 450;
      isBusy.current = false;
      setIsShaking(false);
      setFound(result);
      play(result.skin.tier === 'siradan' ? 'reward' : 'win');
    }, isQuick ? 120 : SHAKE_MS);
  };
  const go = (act) => { if (Date.now() >= readyAt.current) act(); };

  const skin = found && found.skin;
  const perks = skin ? perkList(skin) : [];
  return (
    <div className="sn" style={{ '--renk': skin ? COLOR[skin.tier] : '#7fe3d2' }}>
      <style>{CSS}</style>
      <div className="sn-sahne">
        <div className="sn-isik" />
        {found ? (
          <>
            <div className="sn-kart" style={{ backgroundImage: `url("${Asset.fromModule(PREVIEW[skin.key]).uri}")` }}>
              <span>{TIER_NAME[skin.tier]}</span>
              <div><b>{skin.name}</b>{skin.note}</div>
            </div>
            {Array.from({ length: 18 }, (_, i) => <i key={i} className="sn-pul" style={{ '--x': `${Math.cos(i * 0.349) * (120 + (i % 3) * 26)}px`, '--y': `${Math.sin(i * 0.349) * (92 + (i % 3) * 18)}px` }} />)}
          </>
        ) : (
          <button className={`sn-kutu${isShaking ? ' salla' : ''}`} onClick={open} aria-label="Çark sandığını aç"><Ico n="carksandigi_kapali" s={172} /></button>
        )}
      </div>
      <div className="sn-bilgi" role="status">
        {!found ? <p>{isShaking ? 'Açılıyor…' : 'Çarktan bir sandık çıktı. İçinde bir deniz teması var.'}</p>
          : !found.isNew ? <><p>Bu tema sende vardı. Değeri kadar elmas kazandın:</p><p className="elmas">+{skin.cost}<Ico n="elmas" s={24} /></p></>
            : perks.length ? perks.map(([icon, text]) => <p key={text}><Ico n={icon} s={21} />{text}</p>)
              : <p>Yeni tema artık senin. Yalnızca görünümü değiştirir.</p>}
      </div>
      <div className="sn-dugme">
        {!found ? <button className="ana" disabled={isShaking} onClick={open}>{left > 1 ? `Sandığı aç (${left} tane var)` : 'Sandığı aç'}</button> : (
          <>
            {found.isNew && <button className="ana" disabled={active === skin.key} onClick={() => go(() => onUse(skin.key))}>{active === skin.key ? 'Kullanımda' : 'Temayı kullan'}</button>}
            <button className={found.isNew ? '' : 'ana'} onClick={() => go(() => (left ? setFound(null) : onBack()))}>{left ? `Sıradaki sandık (${left})` : 'Çarka dön'}</button>
          </>
        )}
      </div>
      <p className="sn-oran">{`Şanslar: ${Object.entries(CHEST_ODDS).map(([t, n]) => `${TIER_NAME[t].toLocaleLowerCase('tr-TR')} %${n}`).join(', ')}. Sende olan tema çıkarsa fiyatı kadar elmas alırsın.`}</p>
    </div>
  );
}
