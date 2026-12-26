import React, { useEffect, useRef } from 'react';
import { Image } from 'react-native';
import { createPortal } from 'react-dom';
import Ico from './Ico';
import { play } from '../utils/sound';

// Bir seviyeye ilk kez ulaşınca: iki eski gemi dönerek çarpışır, yenisi ortaya çıkar. Zamanlar 'unlock' sesiyle eşleşir (çarpışma 0,9. sn).
const SHOW_MS = 3700;

const CSS = `
@keyframes us-fade { from { opacity: 0 } }
@keyframes us-out { to { opacity: 0 } }
@keyframes us-spiral { 0% { transform: rotate(0) translateX(var(--r)) rotate(0) scale(.9); opacity: 0 } 18% { opacity: 1 } 100% { transform: rotate(400deg) translateX(0) rotate(-400deg) scale(.7); opacity: 1 } }
@keyframes us-gone { to { opacity: 0 } }
@keyframes us-flash { 0% { transform: scale(0); opacity: 1 } 100% { transform: scale(3.4); opacity: 0 } }
@keyframes us-ring { 0% { transform: scale(.2); opacity: 1 } 100% { transform: scale(2.7); opacity: 0 } }
@keyframes us-rays { 0% { transform: rotate(0) scale(.2); opacity: 0 } 15% { transform: rotate(12deg) scale(1); opacity: .8 } 100% { transform: rotate(80deg) scale(1); opacity: .8 } }
@keyframes us-pop { 0% { transform: scale(0) } 55% { transform: scale(1.22) } 78% { transform: scale(.95) } 100% { transform: scale(1) } }
@keyframes us-bob { 50% { transform: translateY(-7px) } }
@keyframes us-spark { 0% { transform: rotate(var(--a)) translateX(0) scale(1); opacity: 1 } 100% { transform: rotate(var(--a)) translateX(var(--d)) scale(.2); opacity: 0 } }
@keyframes us-text { from { transform: translateY(18px) scale(.8); opacity: 0 } }
.us { position: fixed; inset: 0; z-index: 100000; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; user-select: none;
  background: radial-gradient(circle, rgba(8,40,84,.88), rgba(2,8,22,.95)); font-family: system-ui, sans-serif; color: #fff; text-align: center;
  animation: us-fade .2s, us-out .3s ${SHOW_MS - 300}ms forwards }
.us-stage { position: relative; width: 260px; height: 260px }
.us-stage > * { position: absolute; inset: 0; margin: auto }
.us-old { width: 92px; height: 92px; animation: us-spiral .9s cubic-bezier(.5,0,.9,.6) both, us-gone .01s .9s forwards }
.us-flash { width: 130px; height: 130px; border-radius: 50%; background: radial-gradient(#fff, #ffe9a0 40%, transparent 70%); animation: us-flash .55s .88s ease-out both }
.us-ring { width: 130px; height: 130px; border-radius: 50%; border: 5px solid #ffd84d; box-sizing: border-box; opacity: 0; animation: us-ring .8s .9s ease-out forwards }
.us-rays { width: 330px; height: 330px; left: -35px; top: -35px; margin: 0; border-radius: 50%; background: repeating-conic-gradient(rgba(255,216,77,.55) 0 9deg, transparent 9deg 24deg);
  -webkit-mask: radial-gradient(#000 15%, transparent 68%); mask: radial-gradient(#000 15%, transparent 68%); animation: us-rays 2.9s .9s linear both }
.us-new { width: 180px; height: 180px; animation: us-pop .6s .92s ease-out both }
.us-new > div { animation: us-bob 1.6s 1.5s ease-in-out infinite }
.us-spark { width: 10px; height: 10px; border-radius: 50%; opacity: 0; animation: us-spark .95s .9s cubic-bezier(.1,.7,.4,1) forwards }
.us-odul { display: flex; align-items: center; gap: 7px; margin-top: 12px; padding: 7px 18px; border-radius: 99px; background: rgba(125,255,176,.14); box-shadow: inset 0 0 0 1.5px #4be08e; font-size: 20px; font-weight: 900; color: #9dffc6; animation-delay: 1.6s !important }
.us-t { animation: us-text .4s 1.2s cubic-bezier(.2,1.4,.5,1) both }
`;
const COLORS = ['#ffd84d', '#5ce1ff', '#ffffff', '#ff8a4d'];

export default function UnlockShow({ level, oldImage, newImage, income, gems, lapText, isLast, onDone }) {
  const done = useRef(onDone);
  done.current = onDone;
  const openedAt = useRef(Date.now());
  useEffect(() => {
    play('unlock');
    const timer = setTimeout(() => done.current(), SHOW_MS);
    return () => clearTimeout(timer);
  }, []);
  const skip = () => { if (Date.now() - openedAt.current > 350) done.current(); }; // gemiyi bırakan dokunuş animasyonu kapatmasın

  return createPortal(
    <div className="us" onClick={skip} role="status">
      <style>{CSS}</style>
      <div className="us-stage">
        <div className="us-rays" />
        {['-140px', '140px'].map((r) => <div key={r} className="us-old" style={{ '--r': r }}><Image source={oldImage} resizeMode="contain" style={{ width: 92, height: 92 }} /></div>)}
        <div className="us-ring" />
        <div className="us-ring" style={{ animationDelay: '1.05s', borderColor: '#5ce1ff' }} />
        {Array.from({ length: 26 }, (_, i) => <div key={i} className="us-spark" style={{ background: COLORS[i % 4], '--a': `${i * 13.85}deg`, '--d': `${120 + (i % 5) * 22}px` }} />)}
        <div className="us-new"><div><Image source={newImage} resizeMode="contain" style={{ width: 180, height: 180 }} /></div></div>
        <div className="us-flash" />
      </div>
      <div className="us-t" style={{ fontSize: 30, fontWeight: 900, color: '#ffd84d', letterSpacing: 1.5, marginTop: 12, textShadow: '0 3px 0 #5a3608' }}>{isLast ? 'SON GEMİ!' : 'YENİ GEMİ!'}</div>
      <div className="us-t" style={{ fontSize: 21, fontWeight: 900, marginTop: 4, animationDelay: '1.32s' }}>Seviye {level}</div>
      <div className="us-t" style={{ fontSize: 14, fontWeight: 700, color: '#9fe8ff', marginTop: 6, animationDelay: '1.44s' }}>Kazanç: {income} altın/sn</div>
      {gems > 0 && <div className="us-t us-odul">Ödül: {gems} <Ico n="elmas" s={26} /></div>}
      {lapText && <div className="us-t us-odul" style={{ fontSize: 16 }}><Ico n="elmas" s={24} />{lapText}</div>}
      <div className="us-t" style={{ fontSize: 12, color: '#8fa6c4', marginTop: 22, animationDelay: '1.7s' }}>Geçmek için dokun</div>
    </div>,
    document.body,
  );
}
