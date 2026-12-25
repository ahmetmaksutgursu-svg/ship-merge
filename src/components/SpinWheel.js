import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Asset } from 'expo-asset';
import Ico, { ICONS } from './Ico';
import { ITEMS, formatChance, itemText } from '../constants/items';
import { play } from '../utils/sound';

// Gemi dümeni şeklinde şans çarkı. Oyun yalnızca web'de yayınlandığı için doğrudan SVG kullanır.
const SPIN_MS = 5600;
const R = 138; // dilim yarıçapı
const TICK = 15; // kaç derecede bir tık sesi

export const pickWeighted = (rewards, rnd = Math.random()) => {
  const total = rewards.reduce((s, r) => s + r.weight, 0);
  let x = rnd * total;
  for (let i = 0; i < rewards.length; i++) {
    x -= rewards[i].weight;
    if (x < 0) return i;
  }
  return rewards.length - 1;
};

const polar = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
};
const slicePath = (r, a0, a1) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M0 0 L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
};

const CSS = `
@keyframes ck-bulb { 0%,100% { opacity: 1 } 50% { opacity: .25 } }
@keyframes ck-pop { 0% { transform: scale(.6); opacity: 0 } 60% { transform: scale(1.06); opacity: 1 } 100% { transform: scale(1) } }
@keyframes ck-fly { 0% { transform: translate(0,0) rotate(0); opacity: 1 } 100% { transform: translate(var(--x), var(--y)) rotate(540deg); opacity: 0 } }
@keyframes ck-win { 0%,100% { opacity: .15 } 50% { opacity: .6 } }
.ck-bulb { animation: ck-bulb 1.4s ease-in-out infinite }
.ck-hizli .ck-bulb { animation-duration: .35s }
.ck-win { animation: ck-win .7s ease-in-out infinite }
.ck-pop { animation: ck-pop .45s ease-out }
.ck-fly { animation: ck-fly 1.3s cubic-bezier(.15,.7,.4,1) forwards }
`;

const REWARD_ICON = { coin: 'altin', diamond: 'elmas', income: 'kese', speed: 'roket' };
const Icon = ({ reward, s }) => {
  return <image href={Asset.fromModule(reward.image || ICONS[REWARD_ICON[reward.type]]).uri} x={-s / 2} y={-s / 2} width={s} height={s} />;
};

const FILL = {
  sik: ['url(#ckA)', 'url(#ckB)'],
  nadir: ['url(#ckN)', 'url(#ckN)'],
  efsane: ['url(#ckE)', 'url(#ckE)'],
  hazine: ['url(#ckH)', 'url(#ckH)'],
};
const COLOR = { sik: '#7fe3ff', nadir: '#d9a6ff', efsane: '#ffd84d', hazine: '#ff8fe0' };
const TITLE = { sik: 'KAZANDIN', nadir: 'KAZANDIN', efsane: 'BÜYÜK ÖDÜL', hazine: 'HAZİNE BULDUN' };

// Her dilimin açısı şansıyla birebir orantılıdır
export const slices = (rewards) => {
  const total = rewards.reduce((s, r) => s + r.weight, 0);
  let a = 0;
  return rewards.map((r) => { const from = a; a += (r.weight / total) * 360; return { from, to: a, mid: (from + a) / 2, size: a - from }; });
};

const Grad = ({ id, a, b }) => (
  <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R}>
    <stop offset=".15" stopColor={a} /><stop offset="1" stopColor={b} />
  </radialGradient>
);

export default function SpinWheel({ rewards, diamonds, cost, owned, onStart, onFinish }) {
  const parts = slices(rewards);
  const treasure = parts.filter((_, i) => rewards[i].type === 'item'); // yan yana duran incecik dilimler
  const treasureMid = treasure.length ? (treasure[0].from + treasure[treasure.length - 1].to) / 2 : null;
  const wheelRef = useRef(null);
  const pointerRef = useRef(null);
  const rotRef = useRef(24); // açılışta yıldız ibrenin altında gizlenmesin
  const rafRef = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [win, setWin] = useState(null); // { index, reward, key }
  const [showOdds, setShowOdds] = useState(false);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const canSpin = !spinning && diamonds >= cost;

  const spin = () => {
    if (!canSpin) return;
    const index = pickWeighted(rewards);
    const reward = rewards[index];
    onStart(reward);
    setSpinning(true);
    setWin(null);

    const from = rotRef.current;
    const target = -(parts[index].from + parts[index].size * (0.1 + Math.random() * 0.8)); // dilimin içinde rastgele bir yerde dur
    const to = from + 360 * 6 + ((((target - from) % 360) + 360) % 360);
    const t0 = performance.now();
    let peg = Math.floor(from / TICK);
    let kick = 0;

    const frame = (now) => {
      const t = Math.min(1, (now - t0) / SPIN_MS);
      const rot = from + (to - from) * (1 - Math.pow(1 - t, 4));
      rotRef.current = rot;
      const p = Math.floor(rot / TICK);
      if (p !== peg) { peg = p; kick = -20; play('tick'); }
      kick *= 0.86;
      if (wheelRef.current) wheelRef.current.setAttribute('transform', `rotate(${rot})`);
      if (pointerRef.current) pointerRef.current.setAttribute('transform', `translate(0 -172) rotate(${kick})`);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rotRef.current = rot % 360;
        if (pointerRef.current) pointerRef.current.setAttribute('transform', 'translate(0 -172)');
        setWin({ index, reward, key: Date.now() });
        setSpinning(false);
        onFinish(reward);
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  };

  const total = rewards.reduce((s, r) => s + r.weight, 0);

  return (
    <View style={{ alignItems: 'center' }}>
      <style>{CSS}</style>
      <svg viewBox="-196 -206 392 402" className={spinning ? 'ck-hizli' : ''} style={{ width: '100%', maxWidth: 350, display: 'block', userSelect: 'none', fontFamily: 'system-ui, sans-serif' }}>
        <defs>
          <Grad id="ckA" a="#1d6fb0" b="#0c3a6b" /><Grad id="ckB" a="#17a3b8" b="#08596f" />
          <Grad id="ckN" a="#9a55e8" b="#4a1b8f" /><Grad id="ckE" a="#ffe27a" b="#d98a06" /><Grad id="ckH" a="#ffb3ec" b="#e0189f" />
          <linearGradient id="ckGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff0b0" /><stop offset=".35" stopColor="#e8b030" /><stop offset=".7" stopColor="#8f5a0a" /><stop offset="1" stopColor="#f2c650" />
          </linearGradient>
          <linearGradient id="ckWood" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5a2f10" /><stop offset=".4" stopColor="#c07a38" /><stop offset="1" stopColor="#4a240a" />
          </linearGradient>
          <radialGradient id="ckHub" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#3f74b8" /><stop offset="1" stopColor="#071a36" /></radialGradient>
          <radialGradient id="ckShade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R}><stop offset=".8" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" /></radialGradient>
        </defs>
        <ellipse cx="0" cy="12" rx="168" ry="168" fill="#000" opacity=".35" />

        <g ref={wheelRef} transform={`rotate(${rotRef.current})`}>
          {/* dümen kolları */}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={`k${i}`} transform={`rotate(${i * 45 + 22.5})`}>
              <path d="M-6 -150 L-5 -166 C-11 -174 -9 -188 0 -192 C9 -188 11 -174 5 -166 L6 -150 Z" fill="url(#ckWood)" stroke="#2b1405" strokeWidth="2" />
              <rect x="-8" y="-165" width="16" height="5" rx="2" fill="url(#ckGold)" stroke="#4a2f0a" strokeWidth="1" />
            </g>
          ))}
          <circle r="157" fill="url(#ckGold)" stroke="#4a2f0a" strokeWidth="2.5" />
          <circle r="142" fill="#2b1405" />
          {rewards.map((r, i) => {
            const { from, to, mid, size } = parts[i];
            const k = Math.min(1, size / 34); // dar dilimde yazı küçülür, çok darda yalnızca küçük simge kalır
            return (
              <g key={i} opacity={win && win.index !== i ? 0.45 : 1}>
                <path d={slicePath(R, from, to)} fill={FILL[r.rarity][i % 2]} stroke="#e8b84a" strokeWidth={size > 20 ? 1.6 : size > 3 ? 0.8 : 0} />
                {win && win.index === i && <path className="ck-win" d={slicePath(R, from, to)} fill="#fff" />}
                <g transform={`rotate(${mid})`}>
                  {r.short ? (
                    <>
                      <g transform="translate(0 -112)"><Icon reward={r} s={38} /></g>
                      <text y="-76" textAnchor="middle" fontSize={16 * k} fontWeight="900" fill="#fff" stroke="#04122b" strokeWidth="3" paintOrder="stroke">{r.short[0]}</text>
                      <text y="-64" textAnchor="middle" fontSize={9.5 * k} fontWeight="800" fill="#fff" stroke="#04122b" strokeWidth="2.4" paintOrder="stroke">{r.short[1]}</text>
                    </>
                  ) : size > 3 && <g transform="translate(0 -122)"><Icon reward={r} s={21} /></g>}
                </g>
              </g>
            );
          })}
          <circle r={R} fill="url(#ckShade)" pointerEvents="none" />
          {Array.from({ length: 24 }, (_, i) => {
            const [x, y] = polar(149.5, i * 15 + 7.5);
            return <circle key={`b${i}`} className="ck-bulb" style={{ animationDelay: `${(i % 3) * -0.45}s` }} cx={x} cy={y} r={i % 3 ? 3.2 : 4.4} fill={i % 3 ? '#fff6cf' : '#ff5548'} stroke="#6b430a" strokeWidth="1" />;
          })}
          {/* hazine dilimi çok ince olduğu için yeri çemberde yıldızla gösterilir */}
          {treasureMid !== null && (
            <g transform={`rotate(${treasureMid}) translate(0 -149.5)`}>
              <circle r="9.5" fill="#e0189f" stroke="#fff" strokeWidth="1.6" />
              <path d="M0 -6 L1.8 -2 L6 -1.6 L2.8 1.3 L3.7 5.6 L0 3.4 L-3.7 5.6 L-2.8 1.3 L-6 -1.6 L-1.8 -2 Z" fill="#fff" />
            </g>
          )}
        </g>

        {/* sabit göbek */}
        <circle r="37" fill="url(#ckGold)" stroke="#4a2f0a" strokeWidth="2" />
        <circle r="29" fill="url(#ckHub)" stroke="#4a2f0a" strokeWidth="1.5" />
        <g stroke="#ffd84d" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cy="-13" r="4" /><path d="M0 -9 V16 M-7 -3 H7 M-14 5 C-12 13 -6 16 0 16 C6 16 12 13 14 5" />
        </g>
        {/* ibre */}
        <g ref={pointerRef} transform="translate(0 -172)">
          <path d="M0 48 L-15 6 A16 16 0 1 1 15 6 Z" fill="#e2332d" stroke="#4d0807" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M-8 4 A10 10 0 0 1 -2 -10" stroke="#ffb3a8" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle r="6" fill="url(#ckGold)" stroke="#4d0807" strokeWidth="1.4" />
        </g>
        {win && (
          <g key={win.key}>
            {Array.from({ length: 28 }, (_, i) => {
              const [x, y] = polar(110 + (i % 4) * 28, i * (360 / 28));
              return <rect key={i} className="ck-fly" x="-3.5" y="-3.5" width="7" height="7" rx={i % 2 ? 3.5 : 1} fill={['#ffd84d', '#5ce1ff', '#ff6b8b', '#7dffb0'][i % 4]} style={{ '--x': `${x}px`, '--y': `${y}px` }} />;
            })}
          </g>
        )}
      </svg>

      <View style={{ height: 62, justifyContent: 'center', alignSelf: 'stretch' }}>
        {win ? (
          <div className="ck-pop" key={win.key}>
            <View style={{ alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.45)', paddingVertical: 7, borderRadius: 14, borderWidth: 1.5, borderColor: COLOR[win.reward.rarity] }}>
              <Text style={{ color: '#cfe0f5', fontSize: 11, fontWeight: 'bold' }}>{TITLE[win.reward.rarity]}</Text>
              <Text style={{ color: COLOR[win.reward.rarity], fontSize: win.reward.label.length > 24 ? 15 : 19, fontWeight: '900', textAlign: 'center' }}>{win.reward.label}</Text>
            </View>
          </div>
        ) : (
          <Text style={{ color: '#cfe0f5', textAlign: 'center', fontSize: 13 }}>{spinning ? 'Dümen dönüyor…' : 'Dilimler şansları kadar geniş. Yıldızın gösterdiği incecik dilim hazine.'}</Text>
        )}
      </View>

      <TouchableOpacity onPress={spin} disabled={!canSpin} style={{ alignSelf: 'stretch', marginTop: 8, paddingVertical: 13, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: canSpin ? '#FFC832' : '#3a4a63', borderBottomWidth: 4, borderBottomColor: canSpin ? '#B9780F' : '#263448' }}>
        <Text style={{ color: canSpin ? '#3b2300' : '#9fb0c8', fontWeight: '800', fontSize: 16 }}>
          {spinning ? 'Dönüyor…' : diamonds < cost ? `${cost} elmas gerekli` : `Çevir: ${cost}`}
        </Text>
        {canSpin && <Ico n="elmas" s={22} style={{ marginLeft: 6 }} />}
      </TouchableOpacity>

      <View style={{ alignSelf: 'stretch', marginTop: 14 }}>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>Hazineler</Text>
        <Text style={{ color: '#9fb6d6', fontSize: 12, marginTop: 2, marginBottom: 8 }}>Çok nadir çıkar, etkisi kalıcıdır.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {ITEMS.map((it) => {
            const has = owned.includes(it.key);
            return (
              <View key={it.key} style={{ width: 'calc(50% - 3px)', flexDirection: 'row', alignItems: 'center', gap: 7, padding: 7, borderRadius: 12, borderWidth: 1, borderColor: has ? COLOR.hazine : 'rgba(133,190,240,0.18)', backgroundColor: has ? 'rgba(224,24,159,0.18)' : 'rgba(255,255,255,0.05)' }}>
                <Ico n={it.key} s={34} style={{ opacity: has ? 1 : 0.45 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#fff', fontSize: 11.5, lineHeight: 14, fontWeight: '700' }}>{it.name}</Text>
                  <Text style={{ color: '#FFC832', fontSize: 11, lineHeight: 14, fontWeight: '700', marginTop: 1 }}>{itemText(it)}</Text>
                  <Text style={{ color: has ? COLOR.hazine : '#9fb6d6', fontSize: 11, lineHeight: 14, marginTop: 1 }}>{has ? 'Sende' : formatChance(it.chance)}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <TouchableOpacity onPress={() => setShowOdds((v) => !v)} style={{ paddingVertical: 9 }}>
        <Text style={{ color: '#7fe3ff', fontSize: 12, fontWeight: 'bold' }}>{showOdds ? 'Ödül şanslarını gizle' : 'Ödül şanslarını göster'}</Text>
      </TouchableOpacity>
      {showOdds && (
        <View style={{ alignSelf: 'stretch', marginBottom: 8 }}>
          {rewards.map((r, i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 }}>
              <Text style={{ color: COLOR[r.rarity], fontSize: 12, fontWeight: 'bold' }}>{r.label}</Text>
              <Text style={{ color: '#fff', fontSize: 12 }}>{formatChance((r.weight / total) * 100)}</Text>
            </View>
          ))}
        </View>
      )}

    </View>
  );
}
