// Google ile giren oyuncunun ilerlemesi yalnızca kendi tarayıcısında (localStorage) durur. Sunucuya giden tek şey sıralama bilgisidir (ranking.js).
// Kayıt anahtarı Google hesap numarasının SHA-256 özetidir; e-posta, ad ve hesap numarası saklanmaz.
const SAVE = 'shipmerge.kayit.';
const SESSION = 'shipmerge.oturum';

const read = (k) => { try { return window.localStorage.getItem(k); } catch (e) { return null; } };
const write = (k, v) => { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const remove = (k) => { try { window.localStorage.removeItem(k); } catch (e) { /* depolama kapalı */ } };

export const accountIdFromCredential = async (credential) => {
  const part = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const { sub } = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')));
  if (!sub) throw new Error('sub yok');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`ship-merge:${sub}`));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
};

const isValid = (s) => !!s && s.v === 1 && typeof s.name === 'string' && Number.isFinite(s.coins) && Number.isFinite(s.diamonds)
  && Array.isArray(s.grid) && s.grid.length === 10 && Array.isArray(s.trackShips);

export const loadSave = (id) => {
  try {
    const s = JSON.parse(read(SAVE + id));
    return isValid(s) ? s : null;
  } catch (e) { return null; }
};
export const writeSave = (id, data) => write(SAVE + id, JSON.stringify({ v: 1, ...data }));
export const deleteSave = (id) => remove(SAVE + id);

// Aynı hesap iki sekmede açılırsa eski sekme kaydı bozmasın: yalnızca en son açılan sekme kayıt yazar.
const TAB = 'shipmerge.sekme';
const tabId = Math.random().toString(36).slice(2);
export const claimTab = () => write(TAB, tabId);
export const ownsTab = () => { const t = read(TAB); return t === null || t === tabId; };
export const onTabLost = (f) => {
  const h = (e) => { if (e.key === TAB && e.newValue && e.newValue !== tabId) f(); };
  window.addEventListener('storage', h);
  return () => window.removeEventListener('storage', h);
};
// Tarayıcı yer açmak için kaydı silmesin (Firefox bunu soru penceresiyle sorduğu için atlanır)
export const keepStorage = () => {
  if (navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) navigator.storage.persist().catch(() => {});
};

export const startSession = (id) => write(SESSION, id);
export const endSession = () => {
  remove(SESSION);
  if (window.google && window.google.accounts) window.google.accounts.id.disableAutoSelect();
};
export const readSession = () => {
  const id = read(SESSION);
  const save = id ? loadSave(id) : null;
  return save ? { id, save } : { id: null, save: null };
};
