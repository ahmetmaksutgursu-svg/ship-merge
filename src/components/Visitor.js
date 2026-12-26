import React from 'react';
import Ico from './Ico';

// Oyunu durdurmayan ziyaretçi kartı: Keşifçi Oruçhan, Kaptan Demirkanca ve Korsan Melih Tuğra. Üstte, yan düğmelerin arasında durur; cevap verilmezse kendiliğinden gider.
const CSS = `
.vs { position: absolute; top: 110px; left: 72px; right: 72px; z-index: 94; display: flex; justify-content: center; pointer-events: none; font: 600 13px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #fff }
.vs-kart { pointer-events: auto; width: 100%; max-width: 340px; box-sizing: border-box; padding: 9px 10px 11px; border-radius: 16px; background: linear-gradient(#1d4f94, #0c2650); box-shadow: 0 0 0 1.5px #ffd75e, 0 8px 22px rgba(0,0,0,.45); animation: vs-gel .4s cubic-bezier(.2,1.3,.5,1) }
.vs-korsan { background: linear-gradient(#7d2027, #2c0b12); box-shadow: 0 0 0 1.5px #ff8a70, 0 8px 22px rgba(0,0,0,.45) }
@keyframes vs-gel { from { transform: translateY(-16px) scale(.92); opacity: 0 } }
.vs-ust { display: flex; align-items: center; gap: 8px } .vs-ust p { flex: 1; min-width: 0; margin: 0 }
.vs-ust b { display: block; font-size: 14.5px; line-height: 1.2; font-weight: 800; color: #ffd75e }
.vs-alt { display: flex; gap: 8px; margin-top: 9px }
.vs button { flex: 1; min-width: 0; display: flex; align-items: center; justify-content: center; gap: 4px; min-height: 40px; padding: 0 8px; border: 0; border-radius: 12px; font: inherit; font-weight: 800; white-space: nowrap; color: #fff; background: rgba(255,255,255,.16); cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent }
.vs .vs-ver { background: linear-gradient(#ffd75e, #f7b521); color: #3b2300 } .vs .vs-ver:disabled { white-space: normal; line-height: 1.15; background: rgba(4,14,34,.5); color: #ffb4a8; cursor: default }
@media (max-width: 359px) { .vs { font-size: 12px } .vs-ust { align-items: flex-start; gap: 5px } .vs-ust > :first-child { width: 40px !important; height: 40px !important } .vs button { padding: 0 4px } }
@media (prefers-reduced-motion: reduce) { .vs-kart { animation: none } }
`;
const TALK = {
  kasif: (n) => `Merhaba kaptan! Define arıyorum. Bana ${n} elmas verir misin? 2 dakikaya geri getireceğim.`,
  bol: (n) => `Kaptan, defineyi buldum! Hakkını fazlasıyla getirdim: ${n} elmas senin!`,
  az: (n) => `Korsanlar saldırdı kaptan! Ancak bu kadarını kurtarabildim: ${n} elmas.`,
  kaptan: (n) => `${n} elmas haraç ver, yoksa filom saldırır!`,
  melih: (n) => `Yenersen ${n} elmas senin. Yenilirsen bir gemin ve 5 elmasın gider!`,
  tur: (n, laps) => `Pistteki en yüksek gemin artık her ${laps} turda ${n} elmas kazandırır.`,
};
const NAME = { kaptan: 'Kaptan Demirkanca', melih: 'Korsan Melih Tuğra' };

// visitor: { who: 'kasif' | 'bol' | 'az' | 'kaptan' | 'melih' | 'tur', gems, laps }
export default function Visitor({ visitor, canPay, onGive, onRefuse }) {
  const { who, gems, laps } = visitor;
  const isAsking = who === 'kasif' || who === 'kaptan';
  return (
    <div className="vs" role="status">
      <style>{CSS}</style>
      <div className={`vs-kart${NAME[who] ? ' vs-korsan' : ''}`} key={who}>
        <div className="vs-ust"><Ico n={who === 'tur' ? 'elmas' : NAME[who] ? who : 'kasif'} s={who === 'tur' ? 48 : 58} /><p><b>{who === 'tur' ? 'Elmas turu açıldı!' : NAME[who] || 'Keşifçi Oruçhan'}</b>{TALK[who](gems, laps)}</p></div>
        <div className="vs-alt">
          {isAsking ? (
            <>
              <button className="vs-ver" disabled={!canPay} aria-label={`${gems} elmas ver`} onClick={onGive}>{canPay ? <>Ver {gems}<Ico n="elmas" s={17} /></> : 'Elmasın yetmiyor'}</button>
              <button onClick={onRefuse}>Verme</button>
            </>
          ) : <button className="vs-ver" onClick={onRefuse}>{who === 'melih' ? 'Savaş!' : who === 'tur' ? 'Anladım' : 'Teşekkürler'}</button>}
        </div>
      </div>
    </div>
  );
}
