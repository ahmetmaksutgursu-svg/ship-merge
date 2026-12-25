import React from 'react';
import { createPortal } from 'react-dom';

const box = { position: 'fixed', inset: 0, zIndex: 100000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(2,8,22,.96)', color: '#d5e1f2', textAlign: 'center', fontFamily: 'system-ui, sans-serif', lineHeight: 1.45 };
const button = { marginTop: 20, padding: '13px 26px', border: 0, borderBottom: '4px solid #B9780F', borderRadius: 14, background: '#FFC832', color: '#3b2300', fontSize: 16, fontWeight: 900, cursor: 'pointer' };

export default function Banned({ onSignOut }) {
  return createPortal(
    <div style={box} role="alertdialog" aria-label="Hesabın yasaklandı">
      <div style={{ fontSize: 21, fontWeight: 900, color: '#ff9d8f' }}>Hesabın yasaklandı</div>
      <div style={{ marginTop: 10, maxWidth: 320 }}>Bu hesapla oynayamazsın ve sıralamada görünmezsin. İtiraz etmek ya da bilgilerinin silinmesini istemek için <a href="https://ahmetmaksutgursu.com" target="_blank" rel="noreferrer" style={{ color: '#7fe3ff' }}>ahmetmaksutgursu.com</a> üzerinden yaz.</div>
      <button style={button} onClick={onSignOut}>ÇIKIŞ YAP</button>
    </div>,
    document.body,
  );
}
