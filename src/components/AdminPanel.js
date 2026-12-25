import React, { useEffect, useRef, useState } from 'react';
import Ico from './Ico';
import { toast } from './Toast';
import { adminAction, listPlayers } from '../utils/admin';

// Yönetici paneli: oyuncu arama, elmas, ad, yasak. Her işlemin yetkisini sunucu denetler.
const CSS = `
.ad input { width: 100%; min-width: 0; height: 44px; padding: 0 14px; border: 1px solid rgba(133,190,240,.35); border-radius: 12px; outline: none; background: rgba(4,14,34,.55); color: #fff; font: 16px system-ui, sans-serif }
.ad input:focus { border-color: #7fe3ff } .ad input::placeholder { color: #8fa6c8 }
.ad-note { margin: 10px 2px; font-size: 12.5px; color: #a9bddb }
.ad-card { margin-top: 8px; border-radius: 14px; background: rgba(255,255,255,.05) } .ad-card.ad-on { box-shadow: inset 0 0 0 1px rgba(127,227,255,.45) }
.ad .ad-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 11px 14px; border-radius: 14px; background: none; text-align: left }
.ad-who { flex: 1; min-width: 0 } .ad-who b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; color: #fff } .ad-who span { font-size: 12.5px; color: #a9bddb }
.ad-tag { flex: none; padding: 3px 9px; border-radius: 8px; background: rgba(127,227,255,.16); color: #9be9ff; font-size: 12px; font-weight: 700 } .ad-tag.ad-red { background: rgba(255,90,80,.2); color: #ffb0a8 }
.ad-gem { display: flex; align-items: center; gap: 4px; font-weight: 700; color: #fff; font-variant-numeric: tabular-nums }
.ad-box { padding: 2px 14px 14px } .ad-box h4 { margin: 14px 0 7px; font-size: 13px; color: #c3d4ec }
.ad-line { display: flex; gap: 8px }
.ad .ad-btn { flex: none; min-height: 44px; padding: 0 14px; border-radius: 12px; background: #1e6fb0; color: #fff; font-size: 14px; font-weight: 700 }
.ad .ad-btn:hover { filter: brightness(1.12) } .ad .ad-btn:disabled { opacity: .45; cursor: default; filter: none }
.ad .ad-soft { background: rgba(255,255,255,.1) } .ad .ad-danger { background: #b3322b }
.ad-end { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px } .ad-end .ad-btn { flex: 1 1 150px }
`;

const ago = (ms) => {
  if (!ms) return '';
  const m = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  return m < 2 ? 'az önce' : m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.floor(m / 60)} sa önce` : `${Math.floor(m / 1440)} gün önce`;
};

// Geri dönüşü oyuncuyu etkileyen işlemler iki dokunuş ister
const Danger = ({ label, sure, disabled, onClick }) => {
  const [asked, setAsked] = useState(false);
  useEffect(() => { if (asked) { const t = setTimeout(() => setAsked(false), 4000); return () => clearTimeout(t); } }, [asked]);
  return <button className={`ad-btn ${asked ? 'ad-danger' : 'ad-soft'}`} disabled={disabled} onClick={() => { if (asked) onClick(); setAsked(!asked); }}>{asked ? sure : label}</button>;
};

const Player = ({ p, isOpen, isBusy, format, onToggle, onAct }) => {
  const [gems, setGems] = useState('');
  const [name, setName] = useState(p.ad);
  useEffect(() => { setName(p.ad); }, [p.ad]);
  const n = /^\d{1,6}$/.test(gems) ? Number(gems) : 0;
  const give = async (miktar, text) => { if (await onAct(p, { islem: 'elmas', miktar }, text)) setGems(''); };
  const info = [p.seviye && `Seviye ${p.seviye}`, p.puan !== null ? `${format(p.puan)} puan` : 'Sıralamada değil', ago(p.guncel)].filter(Boolean).join(' · ');
  return (
    <div className={`ad-card${isOpen ? ' ad-on' : ''}`}>
      <button className="ad-row" aria-expanded={isOpen} onClick={onToggle}>
        <div className="ad-who"><b>{p.ad}</b><span>{info}</span></div>
        {p.yasak ? <span className="ad-tag ad-red">Yasaklı</span> : p.ben && <span className="ad-tag">Sen</span>}
        {p.elmas !== null && <span className="ad-gem"><Ico n="elmas" s={18} />{format(Math.max(0, p.elmas + p.yolda))}</span>}
      </button>
      {isOpen && (
        <div className="ad-box">
          <h4>Elmas{p.yolda ? ` (${p.yolda > 0 ? '+' : ''}${p.yolda} yolda)` : ''}</h4>
          <div className="ad-line">
            <input inputMode="numeric" aria-label="Elmas miktarı" placeholder="Miktar" maxLength={6} value={gems} onChange={(e) => setGems(e.target.value.replace(/\D/g, ''))} />
            <button className="ad-btn" disabled={isBusy || !n} onClick={() => give(n, `${p.ad} için ${n} elmas gönderildi.`)}>Ekle</button>
            <button className="ad-btn ad-soft" disabled={isBusy || !n} onClick={() => give(-n, `${p.ad} hesabından ${n} elmas düşülecek.`)}>Çıkar</button>
          </div>
          <h4>Kaptan adı{p.kilitli ? ' (sen belirledin, oyuncu değiştiremez)' : ''}</h4>
          <div className="ad-line">
            <input aria-label="Yeni kaptan adı" maxLength={14} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="ad-btn" disabled={isBusy || !name.trim() || name.trim() === p.ad} onClick={() => onAct(p, { islem: 'ad', ad: name.trim().normalize('NFC') }, 'Kaptan adı değişti.')}>Değiştir</button>
          </div>
          {(p.kilitli || p.puan !== null || !p.ben) && (
            <div className="ad-end">
              {p.kilitli && <button className="ad-btn ad-soft" disabled={isBusy} onClick={() => onAct(p, { islem: 'ad_serbest' }, 'Oyuncu adını yeniden değiştirebilir.')}>Ad kilidini kaldır</button>}
              {p.puan !== null && <Danger label="Sıralamadan çıkar" sure="Emin misin? Puanı silinir" disabled={isBusy} onClick={() => onAct(p, { islem: 'siradan_cikar' }, `${p.ad} sıralamadan çıkarıldı.`)} />}
              {!p.ben && (p.yasak
                ? <button className="ad-btn" disabled={isBusy} onClick={() => onAct(p, { islem: 'yasak_kaldir' }, `${p.ad} artık oynayabilir.`)}>Yasağı kaldır</button>
                : <Danger label="Yasakla" sure="Emin misin? Yasakla" disabled={isBusy} onClick={() => onAct(p, { islem: 'yasakla' }, `${p.ad} yasaklandı.`)} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function AdminPanel({ account, format }) {
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null); // { oyuncular, toplam }
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const turn = useRef(0);

  const load = async (text) => {
    const n = ++turn.current;
    try {
      const d = await listPlayers(account, text.trim());
      if (n === turn.current) { setData(d); setError(''); }
    } catch (e) { if (n === turn.current) setError(e.status ? e.message : 'Sunucuya ulaşılamadı.'); }
  };
  useEffect(() => {
    const timer = setTimeout(() => load(search), data ? 300 : 0);
    return () => { clearTimeout(timer); turn.current++; };
  }, [search]);

  const act = async (p, body, text) => {
    setIsBusy(true);
    let ok = false;
    try {
      const { oyuncu } = await adminAction(account, { id: p.id, ...body });
      setData((d) => ({ ...d, oyuncular: d.oyuncular.flatMap((x) => (x.id !== p.id ? [x] : oyuncu ? [oyuncu] : [])) }));
      toast(text);
      ok = true;
    } catch (e) {
      toast(e.status ? e.message : 'Cevap gelmedi. İşlem yapılmış olabilir, listeye bak.');
      if (!e.status) load(search);
    }
    setIsBusy(false);
    return ok;
  };

  return (
    <div className="ad">
      <style>{CSS}</style>
      <input type="search" aria-label="Oyuncu ara" placeholder="Kaptan adı ara" maxLength={20} autoComplete="off" value={search} onChange={(e) => setSearch(e.target.value)} />
      <p className="ad-note" style={error ? { color: '#ffb4a8' } : undefined}>
        {error || (!data ? 'Oyuncular yükleniyor…' : !data.oyuncular.length ? 'Bu ada uyan oyuncu yok.' : `Sunucuda ${data.toplam} oyuncu var. Değişiklik açık oyuna genelde hemen, en geç 1 dakikada; kapalı oyuna girince ulaşır.`)}
      </p>
      {data && data.oyuncular.map((p) => <Player key={p.id} p={p} isOpen={openId === p.id} isBusy={isBusy} format={format} onToggle={() => setOpenId(openId === p.id ? null : p.id)} onAct={act} />)}
    </div>
  );
}
