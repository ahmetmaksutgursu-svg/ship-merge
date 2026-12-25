import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Ico from './Ico';

// Kısa uyarı yazıları. Açık pencerelerin üstünde görünür, dokunmayı engellemez.
let show = null;
export const toast = (text, icon) => { if (show) show({ text, icon, key: Date.now() + Math.random() }); };

const CSS = `
@keyframes ts-in { from { transform: translate(-50%, -24px); opacity: 0 } to { transform: translate(-50%, 0); opacity: 1 } }
.ts { position: fixed; top: 112px; left: 50%; transform: translateX(-50%); z-index: 100001; pointer-events: none; animation: ts-in .22s ease-out;
  display: flex; align-items: center; gap: 9px; width: max-content; max-width: min(88vw, 380px); box-sizing: border-box; padding: 11px 17px; border-radius: 14px;
  background: linear-gradient(#1d4f94, #0c2650); border: 1.5px solid #6fb4e8; box-shadow: 0 6px 22px rgba(0,0,0,.5);
  color: #fff; font: 700 14px/1.35 system-ui, sans-serif }
`;

export default function ToastHost() {
  const [item, setItem] = useState(null);
  useEffect(() => { show = setItem; return () => { show = null; }; }, []);
  useEffect(() => {
    if (!item) return;
    const timer = setTimeout(() => setItem(null), 2600);
    return () => clearTimeout(timer);
  }, [item]);
  return createPortal(
    <div role="status">
      <style>{CSS}</style>
      {item && <div className="ts" key={item.key}>{item.icon && <Ico n={item.icon} s={26} />}<span>{item.text}</span></div>}
    </div>,
    document.body,
  );
}
