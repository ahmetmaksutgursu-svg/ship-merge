import React, { useEffect, useRef, useState } from 'react';
import { Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GOOGLE_CLIENT_ID } from '../config';
import { PRIVACY } from '../constants/privacy';
import { rememberCredential } from '../utils/api';
import { cloudLogin } from '../utils/cloud';
import { toast } from './Toast';
import { accountIdFromCredential } from '../utils/save';
import { hasReturned, takeReturned, usesRedirect } from '../utils/googleReturn';
import { useInstall } from '../utils/install';
import InstallBox from './InstallBox';

const GUEST_KEY = 'shipmerge.misafirAdi';
const GUEST_WORDS = ['Denizci', 'Kaptan', 'Korsan', 'Amiral', 'Martı', 'Yunus', 'Dümenci', 'Pusula'];

// Misafir adı rastgele verilir ve bu tarayıcıda hep aynı kalır.
export const getGuestName = () => {
  try {
    const saved = window.localStorage.getItem(GUEST_KEY);
    if (saved) return saved;
  } catch (e) { /* gizli modda depolama kapalı olabilir */ }
  const name = GUEST_WORDS[Math.floor(Math.random() * GUEST_WORDS.length)] + (1000 + Math.floor(Math.random() * 9000));
  try { window.localStorage.setItem(GUEST_KEY, name); } catch (e) { /* önemli değil */ }
  return name;
};

const nameError = (n) => (/^[A-Za-zÀ-ÖØ-öø-ſ0-9_]{3,14}$/.test(n) ? '' : '3-14 karakter; harf, rakam ve _ kullan.');

const Btn = ({ label, sub, onPress, kind = 'main' }) => {
  const c = { main: ['#FFC832', '#B9780F', '#3b2300'], ghost: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.2)', '#fff'] }[kind];
  return (
    <TouchableOpacity onPress={onPress} style={{ alignSelf: 'stretch', backgroundColor: c[0], borderBottomWidth: 4, borderBottomColor: c[1], borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginTop: 12 }}>
      <Text style={{ color: c[2], fontWeight: '900', fontSize: 16 }}>{label}</Text>
      {sub ? <Text style={{ color: c[2], opacity: 0.75, fontSize: 11, marginTop: 1 }}>{sub}</Text> : null}
    </TouchableOpacity>
  );
};

const Field = ({ label, error, ...props }) => (
  <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
    <Text style={{ color: '#9fd8f0', fontSize: 12, fontWeight: 'bold', marginBottom: 4 }}>{label}</Text>
    <TextInput
      aria-label={label}
      autoCapitalize="none"
      autoCorrect={false}
      style={{ color: '#fff', fontSize: 16, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 12, borderWidth: 1.5, borderColor: error ? '#ff5a5a' : 'rgba(0,229,255,0.5)', paddingHorizontal: 12, paddingVertical: 10 }}
      {...props}
    />
    {error ? <Text style={{ color: '#ff7a7a', fontSize: 12, marginTop: 3 }}>{error}</Text> : null}
  </View>
);

// Google'ın kendi düğmesi. Dönen bilgiden yalnızca hesabın özeti (anonim kayıt anahtarı) üretilir; e-posta ve ad kullanılmaz.
export const GoogleButton = ({ onSuccess }) => {
  const box = useRef(null);
  const done = useRef(onSuccess);
  done.current = onSuccess;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let alive = true;
    const finish = async (credential) => {
      try {
        const id = await accountIdFromCredential(credential);
        if (alive) done.current(id, credential);
      } catch (e) { if (alive) setFailed(true); }
    };
    if (hasReturned()) finish(takeReturned());
    const show = () => {
      if (!alive || !box.current) return;
      window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, ...(usesRedirect ? { ux_mode: 'redirect', login_uri: `${window.location.origin}/api/google` } : { callback: (r) => finish(r.credential) }) });
      window.google.accounts.id.renderButton(box.current, { theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', locale: 'tr', width: 260 });
    };
    if (window.google && window.google.accounts) { show(); return () => { alive = false; }; }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = show;
    s.onerror = () => alive && setFailed(true);
    document.head.appendChild(s);
    return () => { alive = false; };
  }, []);

  if (!GOOGLE_CLIENT_ID || failed) {
    return (
      <View style={{ alignSelf: 'stretch', marginTop: 18 }}>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 24, paddingVertical: 12, alignItems: 'center' }}>
          <Text style={{ color: '#aebfd6', fontWeight: 'bold', fontSize: 15 }}>Google ile devam et</Text>
        </View>
        <Text style={{ color: '#ffd27a', fontSize: 12, textAlign: 'center', marginTop: 8 }}>
          {failed ? 'Google ile giriş yapılamadı. Bağlantını kontrol edip sayfayı yenile.' : 'Google girişi henüz açılmadı. Şimdilik misafir olarak oynayabilirsin.'}
        </Text>
      </View>
    );
  }
  return <View style={{ marginTop: 18, minHeight: 44, alignItems: 'center' }}><div ref={box} /></View>;
};

// player: null (ilk giriş) | { name, type: 'misafir' | 'google', id }
// onGoogle(id): hesabın kaydı varsa yükler ve true döner; yoksa oyuncu ad seçer.
export default function AuthScreen({ visible, startView = 'menu', player, background, ships, onDone, onGoogle, onClose }) {
  const [view, setView] = useState(startView);
  const [form, setForm] = useState({ name: '' });
  const [accountId, setAccountId] = useState(null);
  const [errors, setErrors] = useState({});
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setView(startView);
    setForm({ name: startView === 'nick' && player ? player.name : '' });
    setErrors({});
  }, [visible, startView]);

  const go = (v) => { setErrors({}); setForm({ name: '' }); setView(v); };
  const set = (k) => (t) => { setForm((f) => ({ ...f, [k]: t })); setErrors((e) => ({ ...e, [k]: '' })); };
  const handleGoogle = async (id, credential) => {
    if (isBusy) return;
    rememberCredential(id, credential);
    setIsBusy(true);
    const reached = await cloudLogin(id, credential);
    setIsBusy(false);
    if (!reached) toast('Sunucuya ulaşılamadı. Diğer cihazlardaki kaydın denetlenemedi.');
    if (onGoogle(id)) return;
    setAccountId(id);
    go('nick');
  };

  const isAccount = !!player && player.type === 'google';
  const { isInstalled } = useInstall();
  const submitNick = () => {
    const name = form.name.trim().normalize('NFC');
    const err = nameError(name);
    if (err) setErrors({ name: err });
    else onDone({ name, type: 'google', id: isAccount ? player.id : accountId });
  };

  const title = { menu: player ? 'HESAP' : 'HOŞ GELDİN KAPTAN', login: 'GİRİŞ YAP', privacy: 'GİZLİLİK', install: 'UYGULAMA OLARAK KUR', nick: 'KAPTAN ADINI SEÇ' }[view];

  return (
    <Modal visible={visible} transparent={false} animationType="fade">
      <View style={{ flex: 1, backgroundColor: '#04122b' }}>
        <Image source={background} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
        <LinearGradient colors={['rgba(4,18,43,0.35)', 'rgba(4,18,43,0.92)']} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
            <Image source={ships[0]} resizeMode="contain" style={{ width: 70, height: 110, transform: [{ rotate: '-14deg' }] }} />
            <Image source={ships[1]} resizeMode="contain" style={{ width: 100, height: 150, marginHorizontal: -4 }} />
            <Image source={ships[2]} resizeMode="contain" style={{ width: 70, height: 110, transform: [{ rotate: '14deg' }] }} />
          </View>
          <Text style={{ color: '#fff', fontSize: 38, fontWeight: '900', letterSpacing: 2, marginTop: 6, textShadowColor: '#04122b', textShadowRadius: 10, textShadowOffset: { width: 0, height: 3 } }}>
            SHIP <Text style={{ color: '#FFC832' }}>MERGE</Text>
          </Text>
          <Text style={{ color: '#e6eefb', fontSize: 15, textAlign: 'center', marginTop: 2 }}>Gemileri birleştir, 100 seviyelik filonu kur.</Text>

          <View style={{ width: '100%', maxWidth: 360, backgroundColor: 'rgba(8,24,52,0.92)', borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(0,229,255,0.5)', padding: 20, marginTop: 14, alignItems: 'center' }}>
            <Text style={{ color: '#00E5FF', fontSize: 18, fontWeight: '900' }}>{title}</Text>

            {view === 'menu' && (
              <>
                <Btn label="GİRİŞ YAP" sub="Kaldığın yerden devam et" onPress={() => go('login')} />
                {!player && <Btn label="MİSAFİR OLARAK OYNA" sub="Rastgele isim, ilerleme kaydedilmez" kind="ghost" onPress={() => onDone({ name: getGuestName(), type: 'misafir' })} />}
              </>
            )}

            {view === 'login' && (
              <>
                <Text style={{ color: '#b8c9e0', fontSize: 13, textAlign: 'center', marginTop: 8 }}>İlerlemen Google hesabına bağlı olarak kaydedilir.</Text>
                {player && <Text style={{ color: '#ffd27a', fontSize: 12, textAlign: 'center', marginTop: 8 }}>{usesRedirect ? 'Giriş yapınca şu anki misafir oyunun silinir.' : 'Bu hesabın kaydı varsa o yüklenir ve şu anki misafir oyunun silinir. Kaydı yoksa misafir oyunun hesaba geçer.'}</Text>}
                <GoogleButton onSuccess={handleGoogle} />
                {isBusy && <Text style={{ color: '#7fe3ff', fontSize: 13, marginTop: 8 }}>Kaydın aranıyor…</Text>}
              </>
            )}

            {view === 'nick' && (
              <>
                <Field label="Kaptan adı" value={form.name} onChangeText={set('name')} error={errors.name} maxLength={14} autoFocus autoComplete="off" onSubmitEditing={submitNick} />
                <Text style={{ color: '#b8c9e0', fontSize: 12, marginTop: 8, textAlign: 'center' }}>Gerçek adını yazma. Sıralamaya katılıp katılmayacağına sonra kendin karar verirsin.</Text>
                <Btn label={isAccount ? 'KAYDET' : 'OYUNA GİR'} onPress={submitNick} />
              </>
            )}

            {view === 'privacy' && (
              <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
                {PRIVACY.map(([h, b]) => (
                  <View key={h} style={{ marginBottom: 10 }}>
                    <Text style={{ color: '#FFC832', fontWeight: 'bold', fontSize: 13 }}>{h}</Text>
                    <Text style={{ color: '#d5e1f2', fontSize: 12.5, lineHeight: 18 }}>{b}</Text>
                  </View>
                ))}
              </View>
            )}

            {view === 'install' && <View style={{ alignSelf: 'stretch', marginTop: 10 }}><InstallBox /></View>}

            {['login', 'privacy', 'install'].includes(view) && (
              <TouchableOpacity onPress={() => go('menu')} style={{ paddingTop: 14 }}><Text style={{ color: '#7fe3ff', fontWeight: 'bold' }}>‹ Geri</Text></TouchableOpacity>
            )}
            {view === 'menu' && !isInstalled && (
              <TouchableOpacity onPress={() => go('install')} style={{ paddingTop: 16 }}><Text style={{ color: '#7fe3ff', fontSize: 14, fontWeight: 'bold' }}>Telefonuna ya da bilgisayarına kur</Text></TouchableOpacity>
            )}
            {view !== 'privacy' && (
              <TouchableOpacity onPress={() => go('privacy')} style={{ paddingTop: 14 }}><Text style={{ color: '#9fb6d6', fontSize: 12, textDecorationLine: 'underline' }}>Gizlilik</Text></TouchableOpacity>
            )}
            {player && (
              <TouchableOpacity onPress={onClose} style={{ paddingTop: 14 }}><Text style={{ color: '#ff8a8a', fontWeight: 'bold' }}>Vazgeç, oyuna dön</Text></TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
