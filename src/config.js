// Google ile giriş için OAuth istemci kimliği (gizli değildir, sayfada görünmesi normaldir).
// https://console.cloud.google.com/apis/credentials > OAuth client ID > Web application
// "Authorized JavaScript origins" kısmına oyunun adresi ve http://localhost:8081 eklenmelidir.
export const GOOGLE_CLIENT_ID = '395305925155-v6gsfv7s74h9k12q73c92rd7jujsslgr.apps.googleusercontent.com';

// Sıralama sunucusu oyunla aynı adreste, /api altında çalışır (kodu: C:\GemiOyunu_sunucu). Boşsa oyun sıralamasız çalışır.
export const RANK_URL = __DEV__ ? 'http://localhost:8787/api' : '/api';
