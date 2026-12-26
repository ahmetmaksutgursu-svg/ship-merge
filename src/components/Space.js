import React, { memo } from 'react';
import { Asset } from 'expo-asset';

// Galaksi Okyanusu'nun hareketli gökyüzü: deniz resminin üstünde, gemilerin altında durur. Göz yormasın diye her şey yavaş ve soluktur;
// yalnızca transform/opacity oynar. Gezegen dönerken ay halkanın hizasında dolanır (önden geçen ve arkadan geçen iki kopya sırayla görünür).
const SURFACE = Asset.fromModule(require('../../assets/temalar/gezegen.webp')).uri;
const RING = Asset.fromModule(require('../../assets/temalar/halka.webp')).uri;
// Sola süzülen küçük yıldızlar: [sol %, üst %, boy, süre]. Tam ekran katman yerine tek tek noktalar: telefonda çok daha hafif
const DUST = Array.from({ length: 14 }, (_, k) => { const f = (m) => ((k + 1) * m) % 1; return [8 + f(0.618) * 92, 14 + f(0.7549) * 70, 1.6 + f(0.5698) * 1.4, 22 + f(0.43) * 20]; });

const CSS = `
.uz { position: absolute; inset: 0; overflow: hidden; pointer-events: none; contain: strict }
.uz div, .uz svg { position: absolute; display: block; box-sizing: border-box }
.uz-toz { border-radius: 50%; background: #dcdff6; opacity: 0; animation: uz-toz linear infinite }
@keyframes uz-toz { 15%, 80% { opacity: .75 } 100% { opacity: 0; transform: translate3d(-110px, 14px, 0) } }
.uz-bulut { width: 280px; height: 280px; margin: -140px 0 0 -140px; border-radius: 50%; animation: uz-bulut 26s ease-in-out infinite alternate }
@keyframes uz-bulut { from { transform: translate3d(-46px, 26px, 0) scale(.9); opacity: .45 } to { transform: translate3d(54px, -34px, 0) scale(1.15); opacity: 1 } }
.uz-gez { left: calc(50% + 48px); top: 168px; width: 0; height: 0; animation: uz-suzul 9s ease-in-out infinite alternate }
@keyframes uz-suzul { from { transform: translateY(-3px) } to { transform: translateY(4px) } }
.uz-egik { transform: rotate(20deg) }
.uz-kure { left: -39px; top: -39px; width: 78px; height: 78px; border-radius: 50%; overflow: hidden; isolation: isolate; box-shadow: 0 0 30px 4px rgba(150,130,196,.30) }
.uz-yuz { left: 0; top: 0; width: 624px; height: 78px; background: url("${SURFACE}") 0 0 / 312px 78px repeat-x; animation: uz-don 48s linear infinite }
@keyframes uz-don { to { transform: translate3d(-312px, 0, 0) } }
.uz-isik { inset: 0; border-radius: 50%; background: radial-gradient(circle 72px at 24% 34%, rgba(24,18,52,.14), rgba(24,18,52,.30) 38%, rgba(16,12,38,.72) 72%, rgba(10,8,26,.94) 100%) }
.uz-halka { left: -86px; top: -24px; width: 172px; height: 48px; background: url("${RING}") center / 100% 100% no-repeat; opacity: .66 }
.uz-arka { clip-path: inset(0 0 50% 0) } .uz-on { clip-path: inset(50% 0 0 0) }
.uz-ayx { left: 0; top: 0; animation: uz-ayx 16s cubic-bezier(.37,0,.63,1) infinite alternate } .uz-ayy { left: 0; top: 0; animation: uz-ayy 16s cubic-bezier(.37,0,.63,1) -8s infinite alternate }
@keyframes uz-ayx { from { transform: translateX(108px) } to { transform: translateX(-108px) } } @keyframes uz-ayy { from { transform: translateY(-31px) } to { transform: translateY(31px) } }
.uz-ay { left: -6.5px; top: -6.5px; width: 13px; height: 13px; border-radius: 50%; background: radial-gradient(circle at 32% 34%, #eef3f6, #9fb2c4 45%, #3c4a68 88%) }
.uz-ay.onde { animation: uz-onde 32s step-end infinite } .uz-ay.arkada { animation: uz-arkada 32s step-end infinite }
@keyframes uz-onde { 0% { opacity: 1 } 50%, 100% { opacity: 0 } } @keyframes uz-arkada { 0% { opacity: 0 } 50%, 100% { opacity: 1 } }
.uz-takim { overflow: visible; opacity: 0; animation: uz-takim 36s ease-in-out infinite }
@keyframes uz-takim { 0%, 4% { opacity: 0 } 16%, 36% { opacity: .62 } 48%, 100% { opacity: 0 } }
.uz-kuyruk { left: -170px; width: 150px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, rgba(190,205,240,0), rgba(236,240,255,.85)); opacity: 0; animation: uz-kuyruk 24s linear infinite }
@keyframes uz-kuyruk { 0%, 55% { opacity: 0; transform: rotate(16deg) translateX(0) } 58% { opacity: .75 } 66%, 100% { opacity: 0; transform: rotate(16deg) translateX(120vw) } }
@media (prefers-reduced-motion: reduce) { .uz * { animation: none !important } .uz-ay.arkada, .uz-kuyruk, .uz-takim { opacity: 0 } }
`;
// Takımyıldızlar: [noktalar, çizgiler]. Sırayla belirip kaybolurlar.
const SHIP = [[[8, 66], [24, 86], [70, 86], [90, 62], [46, 62], [46, 10], [80, 50]], [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 4]]];
const ANCHOR = [[[45, 8], [45, 84], [26, 28], [64, 28], [10, 58], [80, 58]], [[0, 1], [2, 3], [4, 1], [1, 5]]];
const Stars = ({ shape: [pts, lines], style }) => (
  <svg className="uz-takim" width="92" height="94" viewBox="0 0 92 94" style={style}>
    {lines.map(([a, b]) => <line key={`${a}${b}`} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke="#aeb6e0" strokeWidth="1" opacity=".55" />)}
    {pts.map(([x, y]) => <circle key={`${x}.${y}`} cx={x} cy={y} r="2.1" fill="#eef0ff" />)}
  </svg>
);
const Moon = ({ side }) => <div className="uz-ayx"><div className="uz-ayy"><div className={`uz-ay ${side}`} /></div></div>;
const cloud = (color) => `radial-gradient(closest-side, ${color}, transparent)`;

export default memo(() => (
  <>
  <style>{CSS}</style>
  <div className="uz" aria-hidden="true">
    <div className="uz-bulut" style={{ left: '30%', top: '40%', background: cloud('rgba(112,82,150,.34)') }} />
    <div className="uz-bulut" style={{ left: '70%', top: '66%', background: cloud('rgba(58,104,142,.32)'), animationDuration: '34s', animationDelay: '-14s' }} />
    {DUST.map(([left, top, size, time], k) => <div key={k} className="uz-toz" style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDuration: `${time}s`, animationDelay: `${-k * 3.1}s` }} />)}
    <Stars shape={SHIP} style={{ left: 'calc(50% - 116px)', top: 118 }} />
    <Stars shape={ANCHOR} style={{ left: 'calc(50% - 116px)', top: 118, animationDelay: '-18s' }} />
    <div className="uz-kuyruk" style={{ top: '20%' }} />
    <div className="uz-gez"><div className="uz-egik">
      <div className="uz-halka uz-arka" /><Moon side="arkada" />
      <div className="uz-kure"><div className="uz-yuz" /><div className="uz-isik" /></div>
      <div className="uz-halka uz-on" /><Moon side="onde" />
    </div></div>
  </div>
  </>
));
