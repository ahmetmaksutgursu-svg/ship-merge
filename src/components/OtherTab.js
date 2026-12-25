import React from 'react';
import { createPortal } from 'react-dom';

// Aynı hesap iki sekmede ya da iki cihazda oynanırsa ilerleme karışır; son açılan geçerlidir, eskisinde bu uyarı durur.
const box = { position: 'fixed', inset: 0, zIndex: 100001, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(2,8,22,.94)', color: '#fff', textAlign: 'center', fontFamily: 'system-ui, sans-serif' };
const button = { marginTop: 20, padding: '13px 26px', border: 0, borderBottom: '4px solid #B9780F', borderRadius: 14, background: '#FFC832', color: '#3b2300', fontSize: 16, fontWeight: 900, cursor: 'pointer' };

export default function OtherTab({ isDevice, onContinue = () => window.location.reload() }) {
  const title = isDevice ? 'Oyun diğer cihazında açık' : 'Oyun başka bir sekmede açık';
  return createPortal(
    <div style={box} role="alertdialog" aria-label={title}>
      <div style={{ fontSize: 21, fontWeight: 900, color: '#00E5FF' }}>{title}</div>
      <div style={{ marginTop: 10, maxWidth: 320, lineHeight: 1.45, color: '#d5e1f2' }}>{isDevice ? 'Aynı hesapla aynı anda tek cihazda oynanır. İlerlemen karışmasın diye oyun burada durdu.' : 'İlerlemen karışmasın diye bu sekme durduruldu.'}</div>
      <button style={button} onClick={onContinue}>BURADA DEVAM ET</button>
    </div>,
    document.body,
  );
}
