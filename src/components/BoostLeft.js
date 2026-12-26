import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';

// Çalışan güçlendirmenin kalan süresi. Altın sayacı dursa da (pist boşken) süre akar.
export const leftText = (ms) => { const s = Math.ceil(Math.max(0, ms) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export default function BoostLeft({ get, style }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 500); return () => clearInterval(t); }, []);
  return <Text style={style}>{leftText(get())}</Text>;
}
