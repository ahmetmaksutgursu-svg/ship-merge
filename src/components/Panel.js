import React, { useEffect, useRef } from 'react';
import { Modal } from 'react-native';
import Ico from './Ico';

// Oyundaki bütün pencerelerin ortak çerçevesi ve ortak görünümü
const CSS = `
.pn { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom)); background: rgba(2,8,22,.78); color: #e6eefb; font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif }
.pn * { box-sizing: border-box }
.pn-card { outline: none; display: flex; flex-direction: column; width: 100%; max-height: min(100%, 780px); overflow: hidden; border-radius: 24px; background: linear-gradient(180deg, #17335f 0, #0e2142 128px, #0a1833); box-shadow: 0 0 0 1px rgba(133,190,240,.32), 0 24px 60px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.14) }
.pn-head { display: flex; align-items: center; gap: 12px; padding: 16px 16px 14px; border-bottom: 1px solid rgba(133,190,240,.16) }
.pn-icon { display: grid; place-items: center; flex: none; width: 48px; height: 48px; border-radius: 14px; background: linear-gradient(#2a5590, #14305c); box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 2px 6px rgba(0,0,0,.35) }
.pn-title { flex: 1; min-width: 0 } .pn-title h2 { margin: 0; font-size: 19px; line-height: 1.2; font-weight: 800; color: #fff }
.pn-title p { margin: 2px 0 0; font-size: 12.5px; color: #a9bddb }
.pn button { font: inherit; color: inherit; border: 0; cursor: pointer; -webkit-tap-highlight-color: transparent }
.pn button:focus-visible, .pn a:focus-visible { outline: 2px solid #7fe3ff; outline-offset: 2px }
.pn .pn-x { flex: none; display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border-radius: 12px; background: rgba(255,255,255,.08); color: #cfe0f7 }
.pn .pn-x:hover { background: rgba(255,255,255,.16); color: #fff }
.pn-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 16px; scrollbar-width: thin; scrollbar-color: rgba(133,190,240,.35) transparent }
.pn-foot { padding: 12px 16px 14px; border-top: 1px solid rgba(133,190,240,.16); font-size: 12px; color: #a9bddb; text-align: center }
.pn-chip { flex: none; display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 12px 0 9px; border-radius: 12px; background: rgba(4,14,34,.55); font-size: 15px; font-weight: 800; color: #fff; font-variant-numeric: tabular-nums }
.pn .pn-gold { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 11px 20px; border-radius: 13px; background: linear-gradient(#ffd75e, #f7b521); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), 0 3px 0 #a96f08; color: #3b2300; font-size: 14.5px; font-weight: 800 }
.pn .pn-gold:hover { filter: brightness(1.06) } .pn .pn-gold:active { transform: translateY(2px); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), 0 1px 0 #a96f08 }
.pn .pn-link { padding: 6px 4px; background: none; font-size: 12px; color: #a9bddb; text-decoration: underline; text-underline-offset: 3px }
@media (max-width: 359px) { .pn-body { padding: 12px } .pn-head { padding: 12px } .pn-icon { width: 42px; height: 42px } .pn-title h2 { font-size: 17px } .pn-chip { padding: 0 9px 0 6px; font-size: 13.5px } }
`;

const Card = ({ icon, title, subtitle, chip, width, onClose, footer, children }) => {
  const down = useRef(false); // içeride başlayıp dışarıda biten sürükleme pencereyi kapatmasın
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close.current(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="pn" onPointerDown={(e) => { down.current = e.target === e.currentTarget; }} onClick={(e) => { if (down.current && e.target === e.currentTarget) onClose(); }}>
      <style>{CSS}</style>
      <section className="pn-card" tabIndex={-1} style={{ maxWidth: width }} aria-label={title}>
        <header className="pn-head">
          <div className="pn-icon"><Ico n={icon} s={36} /></div>
          <div className="pn-title"><h2>{title}</h2>{subtitle ? <p>{subtitle}</p> : null}</div>
          {chip ? <div className="pn-chip"><Ico n={chip[0]} s={22} />{chip[1]}</div> : null}
          <button className="pn-x" aria-label="Kapat" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.5l11 11M13.5 2.5l-11 11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
          </button>
        </header>
        <div className="pn-body">{children}</div>
        {footer ? <footer className="pn-foot">{footer}</footer> : null}
      </section>
    </div>
  );
};

// chip: [simge, yazı] başlığın sağındaki bakiye
export default function Panel({ visible, width = 460, ...rest }) {
  return <Modal visible={visible} transparent animationType="fade"><Card width={width} {...rest} /></Modal>;
}
