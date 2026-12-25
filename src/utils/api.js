import { RANK_URL } from '../config';

// Sunucuya istek (sıralama ve cihazlar arası kayıt). Hata olursa { status, surum } taşıyan bir Error fırlatır.
export const call = async (method, path, { token, body, keepalive } = {}) => {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 10000);
  try {
    const res = await fetch(RANK_URL + path, {
      method,
      keepalive, // sayfa kapanırken gönderilen kayıt yarıda kalmasın
      signal: stop.signal,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: body && JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'Sunucuya ulaşılamadı.'), { status: res.status, surum: data.surum });
    return data;
  } finally { clearTimeout(timer); }
};

export const tokenFor = async (credential) => (await call('POST', '/giris', { body: { credential } })).token;

// Google kimliği yalnızca bellekte tutulur, sayfa yenilenince gider.
const memory = { id: null, credential: null, until: 0 };
export const rememberCredential = (id, credential) => Object.assign(memory, { id, credential, until: Date.now() + 50 * 60 * 1000 });
export const heldCredential = (id) => (memory.id === id && Date.now() < memory.until ? memory.credential : null);
