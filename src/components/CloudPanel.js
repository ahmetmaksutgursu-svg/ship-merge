import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { GoogleButton } from './AuthScreen';
import { toast } from './Toast';
import { heldCredential } from '../utils/api';

// Cihazlar arası kaydın pencereleri: ilk soru, denetleniyor, hangi kayıtla devam edilsin
const CSS = `
.cp { position: fixed; inset: 0; z-index: 90000; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(2,8,22,.82); color: #d5e1f2; font: 14px/1.45 system-ui, sans-serif; text-align: center }
.cp-late { animation: cp-in .2s .7s both } @keyframes cp-in { from { opacity: 0 } }
.cp-box { box-sizing: border-box; width: 100%; max-width: 380px; max-height: 100%; overflow: auto; padding: 22px 18px; border-radius: 24px; background: linear-gradient(#17335f, #0a1833); box-shadow: 0 0 0 1px rgba(133,190,240,.32), 0 24px 60px rgba(0,0,0,.55) }
.cp h2 { margin: 0 0 8px; font-size: 19px; font-weight: 800; color: #fff } .cp p { margin: 0 }
.cp button { display: block; width: 100%; box-sizing: border-box; border: 0; border-radius: 14px; font: inherit; cursor: pointer }
.cp .cp-main { margin-top: 16px; padding: 12px; border-bottom: 4px solid #B9780F; background: #FFC832; color: #3b2300; font-size: 16px; font-weight: 900 }
.cp .cp-link { margin-top: 10px; padding: 8px; background: none; color: #9fb6d6 }
.cp .cp-card { margin-top: 12px; padding: 12px 14px; border: 1.5px solid rgba(0,229,255,.5); background: rgba(255,255,255,.07); color: #fff; text-align: left }
.cp .cp-card:hover, .cp .cp-card:focus-visible { background: rgba(0,229,255,.18) } .cp-card b { display: block; color: #FFC832; font-size: 16px }
.cp-note { margin-top: 12px !important; font-size: 12px; color: #9fb6d6 }
`;
const Shell = ({ title, late, children }) => createPortal(
  <div className={late ? 'cp cp-late' : 'cp'} role="dialog" aria-label={title}>
    <style>{CSS}</style>
    <div className="cp-box"><h2>{title}</h2>{children}</div>
  </div>,
  document.body,
);

const Choice = ({ title, data, format, onClick, isBest }) => (
  <button className="cp-card" onClick={onClick} style={isBest ? { borderColor: '#FFC832' } : undefined}>
    <b>{title}{isBest && <span style={{ float: 'right', fontSize: 12, color: '#4be08e' }}>Daha ileride</span>}</b>En iyi gemi: Seviye {data.topLevel || 1}<br />Toplam kazanç: {format(data.totalEarnedCoins || 0)} altın<br />Elmas: {data.diamonds}
  </button>
);

export function CloudAsk({ account, cloud, onClose }) {
  const [needsGoogle, setNeedsGoogle] = useState(false);
  const isLogin = cloud.status === 'login';
  const [isBusy, setIsBusy] = useState(false);
  const enable = async (id, credential) => {
    if (id !== account) return toast('Bu oyunda açık olan Google hesabını seçmelisin.');
    setIsBusy(true);
    if (await cloud.enable(credential)) onClose();
    else { setIsBusy(false); toast('Açılamadı. Bağlantını kontrol edip tekrar dene.'); }
  };
  const accept = () => { const c = heldCredential(account); if (c) enable(account, c); else setNeedsGoogle(true); };
  return (
    <Shell title={isLogin ? 'Bu cihazı yeniden bağla' : 'Telefonda da bilgisayarda da oyna'}>
      <p>{isLogin ? 'Google ile doğrulayana kadar bu cihazdaki ilerlemen diğer cihazlarına geçmez.' : 'Açarsan oyundaki ilerlemen yurt dışındaki sunucuda saklanır. Aynı Google hesabıyla girdiğin her cihazda kaldığın yerden devam edersin.'}</p>
      {needsGoogle ? <GoogleButton onSuccess={enable} /> : <button className="cp-main" disabled={isBusy} onClick={accept}>{isBusy ? 'AÇILIYOR…' : 'KABUL ET VE AÇ'}</button>}
      <button className="cp-link" onClick={() => { if (!isLogin) cloud.dismiss(); onClose(); }}>Şimdi değil</button>
      <p className="cp-note">Ayarlardan istediğin an açıp kapatabilirsin. <a href="/gizlilik" target="_blank" rel="noreferrer" style={{ color: '#7fe3ff' }}>Aydınlatma metni</a></p>
    </Shell>
  );
}

export const CloudChecking = () => <Shell late title="Kaydın denetleniyor…"><p>Diğer cihazındaki ilerlemene bakılıyor.</p></Shell>;

export const CloudConflict = ({ cloud, mine, format }) => {
  const other = cloud.other.veri;
  const isOtherBest = (other.totalEarnedCoins || 0) > (mine.totalEarnedCoins || 0);
  const cards = [
    <Choice key="bu" title="Bu cihaz" data={mine} format={format} onClick={cloud.keepMine} isBest={!isOtherBest} />,
    <Choice key="diger" title="Diğer cihaz" data={other} format={format} onClick={cloud.keepOther} isBest={isOtherBest} />,
  ];
  return (
    <Shell title="Hangi kayıtla devam edelim?">
      <p>Bu hesapla başka bir cihazda da oynanmış. Birini seç, bundan sonra iki cihazda da o kayıtla oynarsın.</p>
      {isOtherBest ? cards.reverse() : cards}
      <p className="cp-note">Seçmediğin kayıt silinir, geri alınamaz.</p>
    </Shell>
  );
};
