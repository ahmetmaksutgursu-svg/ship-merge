import React, { useState } from 'react';
import Ico from './Ico';
import { GoogleButton } from './AuthScreen';
import { toast } from './Toast';
import { TITLE_COLOR, titleBy } from '../constants/titles';
import { PRIVACY } from '../constants/privacy';
import { heldCredential } from '../utils/api';
import { deleteRanking, joinRanking } from '../utils/ranking';

const CSS = `
.lb-me { padding: 16px; border-radius: 18px; background: linear-gradient(135deg, #1c5a86, #17396b 60%, #1a2f63); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 0 0 1px rgba(127,227,255,.25); text-align: center }
.lb-me p { margin: 4px 0 0; font-size: 13px; color: #c3d4ec } .lb-me b { color: #fff } .lb-me .pn-gold { margin-top: 12px }
.lb-stat { display: flex; align-items: center; gap: 14px; text-align: left } .lb-rank { flex: none; min-width: 74px; font-size: 38px; line-height: 1; font-weight: 800; color: #ffd75e; text-align: center; letter-spacing: -1px }
.lb-rank small { display: block; margin-bottom: 4px; font-size: 11.5px; font-weight: 600; letter-spacing: 0; color: #c3d4ec }
.lb-stat > div:last-child { flex: 1; min-width: 0; padding-left: 14px; border-left: 1px solid rgba(255,255,255,.16) } .lb-stat strong { display: block; font-size: 15.5px; color: #fff }
.lb-bar { height: 7px; margin-top: 9px; border-radius: 9px; background: rgba(4,14,34,.55); overflow: hidden } .lb-bar i { display: block; height: 100%; border-radius: 9px; background: linear-gradient(90deg, #ffb52e, #ffe07a) }
.lb-pod { display: flex; align-items: flex-end; justify-content: center; gap: 8px; margin: 22px 0 16px }
.lb-seat { flex: 1; min-width: 0; max-width: 140px; text-align: center } .lb-seat:nth-child(1) { order: 2 } .lb-seat:nth-child(2) { order: 1 } .lb-seat:nth-child(3) { order: 3 }
.lb-coin { display: grid; place-items: center; width: 48px; height: 48px; margin: 0 auto 7px; border-radius: 50%; border: 3px solid rgba(255,255,255,.45); font-size: 20px; font-weight: 800; color: #3b2300; box-shadow: 0 4px 10px rgba(0,0,0,.35) }
.lb-seat:nth-child(1) .lb-coin { width: 60px; height: 60px; font-size: 26px; background: linear-gradient(#ffe48a, #eda913) } .lb-seat:nth-child(2) .lb-coin { background: linear-gradient(#f2f6fb, #a9b7c9) } .lb-seat:nth-child(3) .lb-coin { background: linear-gradient(#f3b98b, #b86a34) }
.lb-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; font-weight: 700; color: #fff } .lb-score { display: flex; align-items: center; justify-content: center; gap: 4px; font-size: 13.5px; font-weight: 700; color: #ffd75e; font-variant-numeric: tabular-nums }
.lb-step { margin-top: 9px; border-radius: 12px 12px 0 0; background: linear-gradient(#2a5590, rgba(20,48,92,.25)); box-shadow: inset 0 1px 0 rgba(255,255,255,.2) } .lb-seat:nth-child(1) .lb-step { height: 58px } .lb-seat:nth-child(2) .lb-step { height: 38px } .lb-seat:nth-child(3) .lb-step { height: 24px }
.lb-bos .lb-coin { background: none !important; border: 2px dashed rgba(169,189,219,.5); color: #a9bddb; box-shadow: none } .lb-bos .lb-name { font-weight: 500; color: #a9bddb } .lb-ben .lb-name { color: #7fe3ff }
.lb-row { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border-radius: 12px } .lb-row:nth-child(odd) { background: rgba(255,255,255,.045) } .lb-row.lb-ben { background: rgba(0,200,240,.16); box-shadow: inset 0 0 0 1px rgba(127,227,255,.5) }
.lb-no { width: 28px; font-weight: 700; color: #a9bddb; font-variant-numeric: tabular-nums } .lb-row .lb-ad { flex: 1 } .lb-ad { min-width: 0 } .lb-unvan { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; line-height: 1.3; font-weight: 700 } .lb-seat .lb-unvan { white-space: normal }
.lb-foot { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 18px; margin-top: 14px; font-size: 12px; color: #a9bddb } .lb-foot p { width: 100%; margin: 0; text-align: center }
.lb-gizli h4 { margin: 0 0 3px; font-size: 14px; color: #ffd75e } .lb-gizli p { margin: 0 0 14px; font-size: 13px; line-height: 1.5; color: #d5e1f2 }
`;
const Name = ({ row }) => {
  const t = titleBy(row.unvan);
  return <div className="lb-ad"><div className="lb-name">{row.name}{row.me ? ' (Sen)' : ''}</div>{t && <div className="lb-unvan" style={{ color: TITLE_COLOR[t.tier] }}>{t.name}</div>}</div>;
};
const Score = ({ row, format }) => <div className="lb-score"><Ico n="altin" s={16} />{format(row.score)}</div>;

export default function Leaderboard({ ranking, account, format, onLogin, onRename, onTitles }) {
  const { status, joined, list, rank, rival, lag, message } = ranking;
  const [needsGoogle, setNeedsGoogle] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const isLoading = status === 'loading' || (status === 'error' && rank === null);
  const handleJoin = async (id, credential) => {
    if (id !== account) return toast('Bu oyunda açık olan Google hesabını seçmelisin.');
    if (!(await joinRanking(id, credential))) toast('Sıralamaya bağlanılamadı. Biraz sonra tekrar dene.');
  };

  const accept = () => {
    const credential = heldCredential(account);
    if (credential) handleJoin(account, credential); else setNeedsGoogle(true);
  };
  const leave = async () => {
    if (await deleteRanking(account)) toast('Sıralamadan çıktın, sunucudaki bilgilerin silindi.');
    else toast('Silinemedi. Bağlantını kontrol edip tekrar dene.');
    setConfirmLeave(false);
    setNeedsGoogle(false);
  };

  if (showPrivacy) {
    return (
      <div className="lb-gizli">
        <style>{CSS}</style>
        <button className="pn-link" style={{ marginBottom: 10 }} onClick={() => setShowPrivacy(false)}>Sıralamaya dön</button>
        {PRIVACY.map(([h, b]) => <div key={h}><h4>{h}</h4><p>{b}</p></div>)}
      </div>
    );
  }

  const mine = list.find((r) => r.me);
  const hasList = status !== 'off' && !isLoading;
  return (
    <>
      <style>{CSS}</style>
      <div className="lb-me">
        {status === 'off' ? <p>Sıralama sunucusu henüz bağlanmadı.</p>
          : status === 'name' ? (
            <>
              <p style={{ color: '#ffd98a' }}>{message}</p>
              <button className="pn-gold" onClick={onRename}>Adını değiştir</button>
            </>
          ) : isLoading ? <p>{status === 'error' ? 'Sıralamaya ulaşılamıyor, yeniden denenecek.' : 'Sıralama yükleniyor…'}</p>
            : joined ? (
              <div className="lb-stat">
                <div className="lb-rank"><small>Sıran</small>#{rank}</div>
                <div>
                  <strong>{rank === 1 ? 'Zirvedesin kaptan!' : rival ? `Önünde ${rival.name} var` : 'İlk 50 için kazanmaya devam et'}</strong>
                  {rival && <p>Geçmek için <b>{format(Math.max(1, rival.gap))}</b> altın daha kazan.</p>}
                  {rival && mine && <div className="lb-bar"><i style={{ width: `${Math.max(3, Math.min(100, (mine.score / (mine.score + rival.gap)) * 100))}%` }} /></div>}
                  {rank === 1 && <p>{list.length > 1 ? `Arkandaki ${list[1].name} ile aranda ${format(mine ? mine.score - list[1].score : 0)} altın var.` : 'Kazandıkça puanın artar.'}</p>}
                  {lag > 0 && <p style={{ color: '#ffd98a' }}>{format(lag)} puanın doğrulanıyor. Sen oynadıkça eklenir.</p>}
                </div>
              </div>
            ) : (
              <>
                <b style={{ fontSize: 16 }}>{rank ? `Bu puanla sıran #${rank} olurdu` : 'Henüz ilk 50 dışındasın'}</b>
                {account ? (
                  <>
                    <p>Katılırsan kaptan adın, puanın ve seçersen unvanın yurt dışındaki sunucuda saklanır ve herkese görünür. İstediğin an çıkıp silebilirsin.</p>
                    {needsGoogle ? <GoogleButton onSuccess={handleJoin} /> : <button className="pn-gold" onClick={accept}>Kabul et ve katıl</button>}
                  </>
                ) : <><p>Sıralamaya girmek için Google ile giriş yap.</p><button className="pn-gold" onClick={onLogin}>Giriş yap</button></>}
              </>
            )}
      </div>
      {hasList && (
        <div className="lb-pod">
          {[0, 1, 2].map((i) => {
            const row = list[i];
            return (
              <div key={i} className={`lb-seat${!row ? ' lb-bos' : row.me ? ' lb-ben' : ''}`}>
                <div className="lb-coin">{i + 1}</div>
                {row ? <><Name row={row} /><Score row={row} format={format} /></> : <div className="lb-name">Boş</div>}
                <div className="lb-step" />
              </div>
            );
          })}
        </div>
      )}
      {hasList && list.slice(3).map((row, i) => (
        <div key={row.me ? 'ben' : `${i}${row.name}`} className={`lb-row${row.me ? ' lb-ben' : ''}`}>
          <span className="lb-no">{i + 4}</span><Name row={row} /><Score row={row} format={format} />
        </div>
      ))}
      <div className="lb-foot">
        {hasList && <p style={status === 'error' ? { color: '#ffb4a8' } : undefined}>{status === 'error' ? 'Bağlantı koptu, eski liste gösteriliyor.' : 'Liste 15 saniyede bir yenilenir.'}</p>}
        {joined && <button className="pn-link" onClick={onTitles}>Unvanını seç</button>}
        <button className="pn-link" onClick={() => setShowPrivacy(true)}>Aydınlatma metni</button>
        {joined && (confirmLeave
          ? <button className="pn-link" style={{ color: '#ff9d8f', fontWeight: 700 }} onClick={leave}>Emin misin? Evet, çık ve sil</button>
          : <button className="pn-link" onClick={() => setConfirmLeave(true)}>Sıralamadan çık</button>)}
      </div>
    </>
  );
}
