"""Tema arka planları: assets/ocean_bg_v2.webp'den deniz temalarını üretir.
Kullanım: python temalar.py CIKTI_KLASORU [tema...]   (numpy, opencv-python, pillow)
Kara, bitki, kum, mercan ve su maskeleriyle ayrılır; her tema bunları kendi rengine ve dokusuna boyar."""
import os, sys
import cv2
import numpy as np
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rgb = np.asarray(Image.open(os.path.join(KOK, 'assets', 'ocean_bg_v2.webp')).convert('RGB'))
N = rgb.shape[0]
im = rgb.astype(np.float32) / 255
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
h, s, v = cv2.split(hsv)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N


def blur(a, k): return cv2.GaussianBlur(a.astype(np.float32), (0, 0), k)
def st(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def renk(x): return np.array([int(x[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def karis(a, b, t): return a + (b - a) * (t[..., None] if np.ndim(t) == 2 else t)


def gecis(x, duraklar):
    """x değerini renk duraklarına eşler: [(konum, 'rrggbb'), ...]"""
    p = [d[0] for d in duraklar]
    c = np.array([renk(d[1]) for d in duraklar])
    return np.stack([np.interp(x, p, c[:, i]) for i in range(3)], -1).astype(np.float32)


def ekran(a, b): return 1 - (1 - np.clip(a, 0, 1)) * (1 - np.clip(b, 0, 1))


def gurultu(tohum, olcek, kat=5, sx=1.0, sy=1.0):
    r = np.random.default_rng(tohum); t = np.zeros((N, N), np.float32); g = 1.0; top = 0
    for i in range(kat):
        nx, ny = max(2, int(olcek * sx * 2 ** i)), max(2, int(olcek * sy * 2 ** i))
        t += g * cv2.resize(r.random((ny + 3, nx + 3)).astype(np.float32), (N, N), interpolation=cv2.INTER_CUBIC)
        top += g; g *= .5
    t /= top
    return (t - t.min()) / (t.max() - t.min())


def hucre(tohum, adet, bukum=0.0, bolge=None):
    """Voronoi: en yakın iki noktaya uzaklık farkı (0 = çatlak) ve hücre numarası"""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(tohum)
    side = int(np.sqrt(adet)); g = (np.stack(np.meshgrid(range(-1, side + 1), range(-1, side + 1)), -1).reshape(-1, 2) + r.random(((side + 2) ** 2, 2)) * .95) / side
    qx = xx + bukum * (gurultu(tohum + 1, 6, 4) - .5); qy = yy + bukum * (gurultu(tohum + 2, 6, 4) - .5)
    d, i = cKDTree(g).query(np.stack([qx, qy], -1).reshape(-1, 2), k=2)
    return ((d[:, 1] - d[:, 0]) * side).reshape(N, N).astype(np.float32), i[:, 0].reshape(N, N), r


# --- Maskeler ---
kum = ((h > 8) & (h < 32) & (s < 130) & (v > 200)).astype(np.uint8)
yesil = ((h >= 28) & (h <= 68) & (s > 110)).astype(np.uint8)
kara = cv2.morphologyEx(kum | yesil, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
def buyukler(m, alan):
    n, l, ist, _ = cv2.connectedComponentsWithStats(m)
    return np.isin(l, [i for i in range(1, n) if ist[i, 4] >= alan]).astype(np.uint8)
kara = buyukler(kara, 9000)
kara = 1 - buyukler(1 - kara, 2500)
kara = cv2.morphologyEx(kara, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
uzak = cv2.distanceTransform(1 - kara, cv2.DIST_L2, 5)      # kıyıdan uzaklık (piksel)
ic = cv2.distanceTransform(kara, cv2.DIST_L2, 5)
K = blur(kara, 1.0)
KUM = blur((kara == 1) & (kum == 1) | (kara == 1) & (s < 95) & (v > 170), .8) * K
BITKI = blur((kara == 1) & (h >= 26) & (h <= 95) & (s >= 95), .8) * K
isik = im @ np.array([.3, .59, .11], np.float32)
# Plaj şemsiyeleri ve şezlonglar: kar, kül ve yıldız tozu temalarında zemine katılır
ufak = ((kara == 1) & (kum == 0) & (yesil == 0)).astype(np.uint8)
ufak = cv2.dilate(ufak - buyukler(ufak, 420), np.ones((7, 7), np.uint8)) * ((kara == 1) & (yesil == 0) & (blur(kum, 9) > .45))
temiz = cv2.inpaint(rgb, ufak.astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
isik_t = temiz @ np.array([.3, .59, .11], np.float32)
KUM_T = np.maximum(KUM, blur(ufak, .8) * K); BITKI_T = BITKI * (1 - blur(ufak, .8))
# Mercan, balık, tekne: suda, suyun genel renginden sapan yerler
su_v = cv2.medianBlur(rgb, 61).astype(np.float32) / 255
sapma = np.abs(im - su_v).sum(-1)
duz_su = (h >= 90) & (h <= 116) & (s > 175)                  # koyu su lekeleri ve parıltılar nesne değil
nesne = cv2.morphologyEx(((kara == 0) & (sapma > .42) & (uzak > 9) & ~duz_su & ((abs(xx - .5) > .11) | (uzak < 70))).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
NESNE = blur(nesne, 1.2) * (1 - K)
NESNE = np.clip(NESNE * 1.2, 0, 1)
orta = np.exp(-((xx - .5) / .2) ** 2)                       # pistin geçtiği açık su
derin = np.clip(blur(uzak, 7) / 215, 0, 1)
dalga = np.clip(isik - blur(isik, 9), -.3, .3) * (1 - K)     # resimdeki köpük ve kıvrımlar
kopuk = np.clip(dalga, 0, 1) * (1 - NESNE)
golge = blur(np.roll(np.roll(kara, 9, 0), 5, 1), 5) * (1 - K)  # adaların suya düşen gölgesi


def yildizlar(tohum, adet, enb, renkler, maske=None):
    r = np.random.default_rng(tohum); t = np.zeros((N, N, 3), np.float32)
    for _ in range(adet):
        x, y = r.random(2) * N; b = r.random() ** 3 * enb + .5; c = renk(renkler[r.integers(len(renkler))])
        if maske is not None and maske[int(y), int(x)] < .5: continue
        R = int(b * 5 + 3); x0, x1, y0, y1 = max(0, int(x) - R), min(N, int(x) + R), max(0, int(y) - R), min(N, int(y) + R)
        gx, gy = np.meshgrid(np.arange(x0, x1) - x, np.arange(y0, y1) - y)
        d2 = gx ** 2 + gy ** 2
        p = np.exp(-d2 / (.7 * b * b + .3)) + .22 * np.exp(-d2 / (6 * b * b))
        if b > 1.6: p += .55 * np.exp(-np.abs(gx) * 1.6) * np.exp(-np.abs(gy) / (b * 1.5)) + .55 * np.exp(-np.abs(gy) * 1.6) * np.exp(-np.abs(gx) / (b * 1.5))
        t[y0:y1, x0:x1] += p[..., None] * c * (.45 + .55 * r.random())
    return np.clip(t, 0, 1)


def parilti(tohum, sik=.80, gen=.13, x0=.5):
    """Suda ışık yolu: yatay ince çizgiler"""
    n = gurultu(tohum, 40, 3, .75, 4.2)
    return st(sik - .12, sik + .06, n) * np.exp(-((xx - x0) / gen) ** 2)


def isiklar(noktalar, r, c):
    t = np.zeros((N, N, 3), np.float32)
    for x, y in noktalar:
        d2 = (xx * N - x) ** 2 + (yy * N - y) ** 2
        t += (np.exp(-d2 / (r * r * .06)) * .9 + np.exp(-d2 / (r * r)) * .55)[..., None] * renk(c)
    return t

EVLER = [(78, 66), (238, 103), (68, 862), (846, 498), (803, 642), (786, 852), (960, 862), (206, 704), (300, 459), (264, 158), (748, 192), (851, 810)]


def birles(su, kara_r, nesne): return karis(karis(su, nesne, NESNE), kara_r, K)


def gunbatimi():
    ton = np.clip(derin + .10 * (gurultu(3, 4) - .5) + .10 * (yy - .5), 0, 1)
    su = gecis(ton, [(0, 'ffe0a3'), (.10, 'ffc382'), (.26, 'fb9470'), (.5, 'd9617a'), (.78, '9a4486'), (1, '6b3482')])
    su *= (1 - .35 * golge)[..., None]
    su = ekran(su, kopuk[..., None] * 1.7 * renk('ffe0b0'))
    su = ekran(su, parilti(11, .78, .10)[..., None] * renk('ffd08a') * .62)
    su = ekran(su, (np.exp(-((xx - .5) / .10) ** 2) * .20)[..., None] * renk('ff9e5e'))
    ny = np.clip(isik * 1.08, 0, 1)
    bitki = gecis(ny, [(0, '2a1230'), (.25, '5a2b3a'), (.5, '9a5a35'), (.75, 'e39c45'), (1, 'ffe08a')])
    bitki = karis(bitki, im * renk('ffc28a'), .42)
    kumr = gecis(ny, [(0, '5a2a3a'), (.6, 'd08a62'), (.85, 'ffc88c'), (1, 'ffe9c0')])
    diger = im * renk('ffc49a') * 1.02
    k = karis(karis(diger, kumr, KUM), bitki, BITKI)
    nes = karis(im * renk('ffae92'), gecis(isik, [(0, '4a1e52'), (.5, 'c85a7a'), (1, 'ffd2a0')]), .62)
    return birles(su, k, nes)


def mehtap():
    ton = np.clip(derin + .12 * (gurultu(5, 4) - .5), 0, 1)
    su = gecis(ton, [(0, '3fe0e6'), (.045, '1fa9cf'), (.14, '1668ab'), (.34, '123f86'), (.65, '0e2a66'), (1, '0a1c4c')])
    su *= (1 - .45 * golge)[..., None]
    plankton = blur(kopuk, .8) * 3.4
    su = ekran(su, plankton[..., None] * renk('6ff5ff'))
    su = ekran(su, (st(.60, .85, gurultu(21, 9)) * st(150, 20, uzak) * (1 - K) * .30)[..., None] * renk('28d9e8'))
    su = ekran(su, parilti(23, .77, .085)[..., None] * renk('dfeaff') * .60)
    su = ekran(su, (np.exp(-((xx - .5) / .11) ** 2) * .17)[..., None] * renk('8fb4ff'))
    su = ekran(su, yildizlar(4, 260, 1.0, ['9ff8ff', '7fe0ff'], (1 - K) * (uzak < 120)) * .8)
    bitki = gecis(isik, [(0, '030b20'), (.35, '0c2b46'), (.6, '17566a'), (.85, '3f9c98'), (1, '9be8d2')])
    kumr = gecis(isik, [(0, '16264f'), (.6, '4a659c'), (.85, '7f9dcb'), (1, 'b6cdee')])
    diger = im * renk('6b82c4') * .85
    k = karis(karis(diger, kumr, KUM), bitki, BITKI)
    k = ekran(k, isiklar(EVLER, 34, 'ffb14d') * .85)
    nes = karis(im * renk('5a7fd0'), im, .28)
    nes = ekran(nes, (st(.35, .8, isik) * .30)[..., None] * renk('35e0f0'))
    t = birles(su, k, nes)
    return ekran(t, isiklar(EVLER[7:], 42, 'ff9f3d') * .28)


def buzul():
    ton = np.clip(derin + .14 * (gurultu(7, 4) - .5), 0, 1)
    su = gecis(ton, [(0, 'dffaff'), (.06, 'a9ecf7'), (.18, '6fd0ea'), (.42, '3ca2d2'), (.75, '2378b4'), (1, '195f9b')])
    su *= (1 - .22 * golge)[..., None]
    su = ekran(su, kopuk[..., None] * 2.0)
    # Buz levhaları: kıyıya yakın yerde sık, açık suda yok
    f, no, r = hucre(41, 380, .065)
    var = r.random(no.max() + 1)[no]; yakin = st(135, 26, uzak + 26 * (gurultu(8, 7) - .5))
    lev = st(.12, .19, f) * (var < .88 * yakin) * (1 - K)
    lev = np.clip(lev, 0, 1); g2 = blur(np.roll(np.roll(lev, 5, 0), 3, 1), 2.5) * (1 - lev)
    su *= (1 - .38 * g2)[..., None]
    buz = gecis(np.clip(.55 + .45 * st(.12, .7, f) + .25 * (gurultu(9, 22) - .5) + .18 * (var - .4), 0, 1), [(0, '9fd8ee'), (.5, 'd3f1fb'), (1, 'ffffff')])
    kenar = (st(.12, .19, f) * (1 - st(.19, .30, f)))[..., None]
    buz = karis(buz, renk('8fd0ec'), kenar[..., 0] * .55)
    su = karis(su, buz, lev * .96)
    su = ekran(su, parilti(31, .82, .12)[..., None] * .40)
    # Karla kaplı çamlar: üstteki yapraklar beyaz, aralar soğuk yeşil
    kar = st(.33, .66, isik + .18 * (gurultu(12, 26, 4) - .5))
    bitki = karis(gecis(isik, [(0, '0c2f3d'), (.4, '1f5f6b'), (.7, '4f9a9c'), (1, 'b5e6e4')]), gecis(isik, [(0, 'b9d6ea'), (.6, 'e6f4fc'), (1, 'ffffff')]), kar)
    kumr = gecis(np.clip(isik_t + .10 * (gurultu(13, 18, 4) - .5), 0, 1), [(0, '6d93b8'), (.6, 'c0dbee'), (.85, 'ebf6fd'), (1, 'ffffff')])
    diger = karis(im * renk('c4dcf2'), renk('f4fbff'), st(.45, .85, isik) * .75)
    k = karis(karis(diger, kumr, KUM_T), bitki, BITKI_T)
    kiyi = st(7, 0, ic) * kara
    k = karis(k, renk('bfe6f7'), kiyi * .6)
    nes = karis(im * renk('b4dcf4'), gecis(isik, [(0, '2f7fa8'), (.6, 'a4def0'), (1, 'ffffff')]), .55)
    t = karis(karis(su, nes, NESNE * (1 - lev * .85)), k, K)
    return t


def volkan():
    n1, n2 = gurultu(51, 5), gurultu(52, 14, 4)
    f1, no, r = hucre(53, 170, .24); f2, _, _ = hucre(54, 1500, .05)
    plaka = r.random(no.max() + 1)[no]
    sicak = np.clip(.80 * st(110, 0, uzak) + .42 * st(.55, .9, n1), 0, 1) * (1 - .55 * orta)   # kıyıda ve damarlarda akkor
    kabuk = gecis(np.clip(.20 + .50 * n2 + .18 * plaka - .10 * orta, 0, 1), [(0, '120608'), (.4, '2a1012'), (.7, '431a16'), (1, '6a2a1c')])
    kabuk *= (.80 + .35 * st(0, .5, f1))[..., None]
    catlak = np.clip(st(.16 + .16 * sicak, .0, f1) + .50 * st(.13, 0, f2) * st(.25, .8, sicak), 0, 1)
    catlak *= (1 - .52 * orta) * (.55 + .60 * st(.25, .75, n1))
    ak = np.clip(catlak * .80 + .70 * sicak * (.55 + .45 * n2), 0, 1)
    lav = gecis(ak, [(0, '000000'), (.25, '7a1408'), (.5, 'e03a0a'), (.75, 'ff8a1a'), (.92, 'ffd04a'), (1, 'fff3b0')])
    su = ekran(kabuk * (1 - .8 * ak)[..., None], lav)
    su = ekran(su, blur(ak, 9)[..., None] * renk('ff4a10') * .38)
    su = karis(su, renk('fff0a0'), st(7, 1, uzak) * .75 * (1 - K))
    bitki = gecis(isik, [(0, '07060a'), (.35, '1d1a22'), (.6, '3b343c'), (.82, '6e5a58'), (1, 'b08d78')])
    kor = st(.70, .92, isik + .30 * (gurultu(57, 20, 4) - .5))
    bitki = ekran(bitki, kor[..., None] * renk('ff5a18') * .72)
    kumr = gecis(np.clip(isik_t + .16 * (gurultu(58, 24, 4) - .5), 0, 1), [(0, '100c10'), (.6, '2c2429'), (.85, '4a3d42'), (1, '6d5a5a')])
    fc, _, _ = hucre(59, 900, .05)
    kumr = ekran(kumr, (st(.10, 0, fc) * st(.45, .75, gurultu(60, 8)))[..., None] * renk('ff5210') * .85)
    diger = im * renk('6a4a48') * .9
    k = karis(karis(diger, kumr, KUM_T), bitki, BITKI_T)
    k = ekran(k, (st(26, 0, ic) * kara)[..., None] * renk('ff5a14') * .42)
    k = ekran(k, isiklar(EVLER[:7], 30, 'ff8a2a') * .5)
    nes = karis(gecis(isik, [(0, '1a0708'), (.4, '5a1810'), (.7, 'e0561a'), (1, 'ffd46a')]), im * renk('ff8a5a'), .25)
    return birles(su, k, nes)


def gezegen(su, px, py, rr, tonlar, halka=False):  # sol üstten ışık alan yumuşak küre; halkanın arka yarısı kürenin ardında kalır
    x, y = (xx - px) / rr, (yy - py) / rr; d = np.hypot(x, y)
    def halka_ciz(su, on):
        a = -.42; hx_, hy = x * np.cos(a) - y * np.sin(a), (x * np.sin(a) + y * np.cos(a)) / .27; q = np.hypot(hx_, hy)
        m = st(1.32, 1.38, q) * st(2.12, 2.04, q) * (1 - .75 * np.exp(-((q - 1.74) / .035) ** 2)) * (.62 + .38 * np.sin(q * 34) ** 2)
        m = m * (hy > 0 if on else hy <= 0)
        return karis(su, gecis(q, [(1.3, '7d6c98'), (1.7, 'c2aab0'), (2.1, '6a6490')]), blur(m, .6) * .62)
    su = ekran(su, (np.exp(-np.maximum(d - 1, 0) * 3.2) * (d > .9))[..., None] * renk(tonlar[1]) * .30)
    if halka: su = halka_ciz(su, False)
    nz = np.sqrt(np.clip(1 - d * d, 0, 1)); isikli = np.clip(-.52 * x - .50 * y + .69 * nz, 0, 1)
    serit = .10 * np.sin((y * .92 + x * .40) * 9 + 1.6 * (gurultu(81, 9) - .5)) * (1 if halka else .35)
    kure = gecis(np.clip(isikli * .88 + serit * isikli + .04, 0, 1), list(zip((0, .38, .72, 1), tonlar)))
    su = karis(su, kure * .86, st(1.02, .97, d))
    return halka_ciz(su, True) if halka else su


def galaksi(vitrin=False):  # vitrin: mağaza kartındaki küçük resim; oyunda gezegen ve ay ayrı katmandır (Space.js)
    # sakin, derin uzay: gemilerin geçtiği orta koyu ve sade, bulutsu yalnızca kenarlarda; doygunluk bilerek düşük
    n1, n2, n3 = gurultu(71, 2, 5), gurultu(72, 3, 5), gurultu(73, 7, 5)
    kenar = st(.12, .46, np.abs(xx - .5 + .05 * np.sin(yy * 5.2)))
    su = gecis(np.clip(.30 + .42 * n1 + .16 * kenar, 0, 1), [(0, '0a0819'), (.35, '110e2a'), (.6, '1a163f'), (.85, '272152'), (1, '342c68')])
    su = ekran(su, (st(.42, .95, n2) * (.18 + .62 * kenar))[..., None] * renk('2a5470') * .50)
    su = ekran(su, (st(.50, .98, n1 * .6 + n3 * .4) * (.10 + .60 * kenar))[..., None] * renk('75548c') * .62)
    # Samanyolu: çaprazdan geçen geniş ve silik kuşak, ortasında ince toz damarları
    u = (xx - .5) + (yy - .5) * .42 + .05 * (n1 - .5)
    kusak = np.exp(-(u / .115) ** 2) * (.45 + .55 * n3)
    toz = st(.50, .72, gurultu(79, 5, 6, 1.6, .9)) * np.exp(-(u / .06) ** 2)
    su = ekran(su, (kusak * (1 - .75 * toz))[..., None] * gecis(np.abs(u), [(0, 'c9b6c4'), (.06, '9484b4'), (.16, '4f5a94')]) * .27)
    su = ekran(su, yildizlar(80, 1500, .55, ['d8d6f0', 'e8dcd4'], kusak * 1.25) * .55)
    su = ekran(su, blur(kopuk, 1.4)[..., None] * .55 * renk('6f8fc0'))
    su = ekran(su, yildizlar(74, 620, .75, ['cdd9f2', 'aebfe4', 'e6dfd0'], 1 - K) * .62)
    su = ekran(su, yildizlar(75, 16, 1.7, ['dbe6fb', 'b8d4f0'], (1 - K) * (uzak > 25)) * .62)
    if vitrin: su = gezegen(su, .592, .222, .050, ['2b2350', '6a5a92', 'b79fb0', 'e6d2c4'], halka=True)
    if vitrin: su = gezegen(su, .405, .772, .0165, ['1c2440', '4f6484', '9db4c4', 'd6e2e6'])
    su *= (1 - .50 * golge)[..., None]
    su = ekran(su, (np.exp(-uzak / 13) * (1 - K))[..., None] * renk('6a86c4') * .40)
    bitki = gecis(isik, [(0, '070c1c'), (.35, '14233f'), (.6, '274463'), (.82, '4a7189'), (1, '8fb3bd')])
    bitki = karis(bitki, gecis(isik, [(0, '0c0a20'), (.4, '2a2650'), (.75, '5d5688'), (1, 'a9a2c8')]), st(.30, .52, gurultu(76, 4, 3)) * .85)
    kumr = gecis(np.clip(isik_t + .10 * (gurultu(77, 22, 4) - .5), 0, 1), [(0, '1c1a3c'), (.6, '433f6c'), (.85, '655f90'), (1, '8580ac')])
    diger = im * renk('7683ae') * .9
    k = karis(karis(diger, kumr, KUM_T), bitki, BITKI_T)
    k = ekran(k, (st(7, 0, ic) * kara)[..., None] * renk('9aa4dc') * .20)
    k = ekran(k, isiklar(EVLER, 24, 'ffcf8f') * .38)
    nes = karis(gecis(isik, [(0, '0c1228'), (.45, '2c3f6c'), (.75, '55809c'), (1, 'a8c4d0')]), im * renk('8c96c8'), .22)
    return birles(su, k, nes)


def serpinti(su, tohum, adet, renkler, boy, maske, sivri=.55):
    """Suya düşmüş yaprak/taç yaprağı: gölgeli küçük elipsler, maske olasılıktır"""
    r = np.random.default_rng(tohum); S = 4; kat = np.zeros((N, N, 4), np.float32)
    for _ in range(adet):
        x, y = r.random(2) * (N - 20) + 10
        if r.random() > maske[int(y), int(x)]: continue
        b = boy * (.6 + .8 * r.random()); R = int(b * 2 + 4); m = np.zeros((2 * R * S, 2 * R * S), np.uint8)
        cv2.ellipse(m, (R * S, R * S), (int(b * S), int(b * sivri * S)), r.random() * 360, 0, 360, 255, -1, cv2.LINE_AA)
        m = cv2.resize(m, (2 * R, 2 * R), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        x0, y0 = int(x) - R, int(y) - R
        if x0 < 0 or y0 < 0 or x0 + 2 * R + 2 > N or y0 + 2 * R + 3 > N: continue
        su[y0 + 2:y0 + 2 * R + 2, x0 + 1:x0 + 2 * R + 1] *= (1 - .30 * m)[..., None]
        c = renk(renkler[r.integers(len(renkler))]) * (.88 + .16 * r.random()); a = m[..., None] * .94
        su[y0:y0 + 2 * R, x0:x0 + 2 * R] = su[y0:y0 + 2 * R, x0:x0 + 2 * R] * (1 - a) + c * a
    return su


def cizgi(fn, kalin=1.2, bl=.7):  # dört kat büyük çizip küçülterek pürüzsüz çizgi maskesi
    S = 2; m = np.zeros((N * S, N * S), np.uint8); fn(m, S)
    return blur(cv2.resize(m, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, bl)


def atlantis():
    ton = np.clip(derin + .10 * (gurultu(101, 4) - .5), 0, 1)
    su = gecis(ton, [(0, '8ff0dc'), (.07, '3fcfc4'), (.2, '1a9aa6'), (.45, '12707f'), (.75, '0d5266'), (1, '0a4259')])
    su *= (1 - .38 * golge)[..., None]
    # Batık şehir: halka meydanlar, onları bağlayan cadde ve sütun dipleri; derinde, silik
    mey = [(512, 205, 1.0), (505, 560, 1.25), (520, 905, .95)]
    def yol(m, S):
        for x, y, k in mey:
            for r, w in ((34, 5), (62, 3), (92, 9), (118, 3)): cv2.circle(m, (x * S, y * S), int(r * k * S), 255, int(w * S * .8), cv2.LINE_AA)
            for i in range(12):
                a = i * np.pi / 6; cv2.line(m, (int((x + 40 * k * np.cos(a)) * S), int((y + 40 * k * np.sin(a)) * S)), (int((x + 86 * k * np.cos(a)) * S), int((y + 86 * k * np.sin(a)) * S)), 190, 2 * S, cv2.LINE_AA)
        for (x0, y0, k0), (x1, y1, k1) in zip([(512, -140, 1)] + mey, mey + [(512, 1160, 1)]):
            for d in (-13, 13): cv2.line(m, (int((x0 + d) * S), int((y0 + 118 * k0) * S)), (int((x1 + d) * S), int((y1 - 118 * k1) * S)), 255, 3 * S, cv2.LINE_AA)
    def sutun(m, S):
        for x, y, k in mey:
            for i in range(16):
                a = (i + .5) * np.pi / 8; cv2.circle(m, (int((x + 105 * k * np.cos(a)) * S), int((y + 105 * k * np.sin(a)) * S)), 5 * S, 255, -1, cv2.LINE_AA)
    asin = .45 + .75 * gurultu(104, 9); acik = (1 - K) * st(26, 70, uzak)
    y_ = cizgi(yol, bl=1.1) * asin * acik; s_ = cizgi(sutun, bl=.9) * acik
    su *= (1 - .30 * np.roll(np.clip(y_ + s_, 0, 1), 3, 0))[..., None]
    su = karis(su, renk('7fd0bd'), y_ * .30); su = karis(su, renk('d8f0d8'), s_ * .42)
    su = ekran(su, (blur(y_, 7) * .22)[..., None] * renk('ffd27a'))
    # Işık ağı: suyun yüzeyindeki kırılma
    f, _, _ = hucre(105, 620, .10); ag = st(.16, 0, f) * st(.35, .8, gurultu(106, 6))
    su = ekran(su, (blur(ag, 1.2) * (.10 + .22 * st(150, 10, uzak)) * (1 - K))[..., None] * renk('b8fff0'))
    su = ekran(su, kopuk[..., None] * 1.5 * renk('c8fff0'))
    su = ekran(su, parilti(107, .80, .11)[..., None] * renk('ffe9b0') * .34)
    bitki = gecis(isik, [(0, '06302f'), (.35, '0f5a50'), (.6, '239078'), (.82, '6cc79a'), (1, 'd6f2b8')])
    kumr = gecis(isik_t, [(0, '6d6a52'), (.6, 'c9bd98'), (.85, 'f3ead0'), (1, 'fffaf0')])   # mermer ve altın
    altin = st(3, 5, ic) * st(9.5, 7.5, ic) * kara
    diger = im * renk('ffeccc')
    k = karis(karis(diger, kumr, KUM), bitki, BITKI)
    k = karis(k, renk('e8b84e'), blur(altin, .7) * KUM * .85)
    k = ekran(k, isiklar(EVLER, 26, 'ffd87a') * .40)
    nes = karis(im * renk('9fe8d8'), gecis(isik, [(0, '0c4a50'), (.5, '4fb89c'), (1, 'ffe9a8')]), .48)
    return birles(su, k, nes)


def kutup():
    ton = np.clip(derin + .12 * (gurultu(111, 4) - .5), 0, 1)
    su = gecis(ton, [(0, '6fc4dc'), (.05, '3b86b4'), (.16, '1f5688'), (.42, '143a66'), (.75, '0e2a4e'), (1, '0b2142')])
    su *= (1 - .42 * golge)[..., None]
    # Kutup ışığının sudaki yansıması: kıvrılan iki perde, suyun enine kırdığı ışık
    kir = .72 + .28 * gurultu(112, 30, 3, .5, 5); n = gurultu(113, 3, 4)
    for x0, faz, gen, c1, c2, g in ((.465, .3, .060, '3fe0a0', '2a9bb0', .58), (.560, 2.2, .048, '7a78e0', '3fd0b0', .44)):
        mer = x0 + .042 * np.sin(yy * 6.4 + faz) + .016 * np.sin(yy * 15 + faz * 2) + .03 * (n - .5); u = xx - mer
        perde = np.where(u < 0, np.exp(-(u / (gen * .38)) ** 2), np.exp(-(u / (gen * 1.5)) ** 2)) * (.45 + .55 * st(.2, .8, gurultu(114 + int(faz), 4, 3, .6, 1.8)))
        su = ekran(su, (perde * kir * g * (1 - K))[..., None] * karis(renk(c1), renk(c2), np.clip(u / (gen * 2) + .2, 0, 1)))
    su = ekran(su, kopuk[..., None] * 1.7 * renk('a8e8f0'))
    f, no, r = hucre(41, 420, .065); var = r.random(no.max() + 1)[no]; yakin = st(78, 16, uzak + 22 * (gurultu(8, 7) - .5))
    lev = np.clip(st(.13, .20, f) * (var < .62 * yakin) * (1 - K), 0, 1); g2 = blur(np.roll(np.roll(lev, 5, 0), 3, 1), 2.5) * (1 - lev)
    su *= (1 - .42 * g2)[..., None]
    su = karis(su, gecis(np.clip(.4 + .5 * st(.12, .7, f) + .3 * (gurultu(9, 22) - .5), 0, 1), [(0, '5b8fb4'), (.5, '93bdd6'), (1, 'cfe6f0')]), lev * .95)
    kar = st(.36, .68, isik + .18 * (gurultu(12, 26, 4) - .5))
    bitki = karis(gecis(isik, [(0, '061426'), (.4, '12344e'), (.7, '2b6076'), (1, '7fb4bc')]), gecis(isik, [(0, '6d93b8'), (.6, 'a8c8de'), (1, 'e2f2f8')]), kar * .82)
    kumr = gecis(np.clip(isik_t + .10 * (gurultu(13, 18, 4) - .5), 0, 1), [(0, '33587e'), (.6, '7fa6c6'), (.85, 'abcadf'), (1, 'd4e8f2')])
    diger = im * renk('7f9fc8') * .9
    k = karis(karis(diger, kumr, KUM_T), bitki, BITKI_T)
    yesil_ = np.exp(-((xx - .5) / .30) ** 2) * (.5 + .5 * n)                      # ışık karın üstüne de vurur
    k = ekran(k, (yesil_ * (KUM_T + .6 * kar * BITKI_T) * .20)[..., None] * renk('48f0b0'))
    k = ekran(k, isiklar(EVLER, 32, 'ffb45a') * .75)
    nes = karis(im * renk('6f9cc8'), gecis(isik, [(0, '16344f'), (.6, '5f9db8'), (1, 'c4e4ee')]), .55)
    t = karis(karis(su, nes, NESNE * (1 - lev * .85)), k, K)
    return t


def sakura():
    ton = np.clip(derin + .10 * (gurultu(121, 4) - .5), 0, 1)
    su = gecis(ton, [(0, 'e6fbf4'), (.07, 'b9ece4'), (.2, '86d3d6'), (.45, '5cb2c4'), (.75, '4595b2'), (1, '3a82a4')])
    su *= (1 - .24 * golge)[..., None]
    su = ekran(su, kopuk[..., None] * 1.5)
    su = ekran(su, parilti(122, .80, .11)[..., None] * renk('fff0f4') * .44)
    su = ekran(su, (st(80, 0, uzak) * (1 - K) * (.10 + .22 * gurultu(123, 7)))[..., None] * renk('ffb8cc'))
    # çiçek açmış kiraz ağaçları; aralarda yeşil kalmış birkaç ağaç
    n = gurultu(124, 9, 4); ny = np.clip(isik * 1.05 + .06 * (gurultu(125, 40, 3) - .5), 0, 1)
    pembe = gecis(ny, [(0, '6e3a54'), (.25, 'a65f80'), (.48, 'dc93ae'), (.72, 'f5bfce'), (1, 'fff2f4')])
    yes = gecis(ny, [(0, '1d3f32'), (.4, '4a7f55'), (.7, '8fb878'), (1, 'dfeab8')])
    bitki = karis(pembe, yes, st(.62, .72, n) * .9)
    kumr = gecis(isik_t, [(0, '8d6a62'), (.6, 'dcbcaa'), (.85, 'f9e6d6'), (1, 'fff8f0')])
    diger = im * renk('ffe6e4')
    k = karis(karis(diger, kumr, KUM), bitki, BITKI)
    nes = karis(im * renk('ffd9e2'), gecis(isik, [(0, '3f7f92'), (.5, 'a4cdd0'), (1, 'ffe4ea')]), .45)
    t = birles(su, k, nes)
    acik = np.clip(st(150, 14, uzak + 60 * (gurultu(126, 6) - .5)) * .9 + .035, 0, 1) * (1 - K)
    t = serpinti(t, 127, 2600, ['ffd3de', 'ffc0d0', 'fbe3e8', 'f7a9c0'], 3.1, acik * (uzak > 5))
    return serpinti(t, 128, 700, ['ffd3de', 'ffc6d4', 'fdeaee'], 2.4, KUM * .7)


def hayalet():
    ton = np.clip(derin + .14 * (gurultu(131, 4) - .5), 0, 1)
    su = gecis(ton, [(0, '8fb8a0'), (.06, '5d9088'), (.18, '3b6a6e'), (.45, '284c56'), (.75, '1e3a46'), (1, '182f3b')])
    su *= (1 - .45 * golge)[..., None]
    su = ekran(su, kopuk[..., None] * 1.3 * renk('9fd8bc'))
    su = ekran(su, parilti(132, .80, .10)[..., None] * renk('bfe8d4') * .28)
    bitki = gecis(isik, [(0, '0b1116'), (.35, '1c2a2c'), (.6, '35484a'), (.82, '627470'), (1, 'a4b4a4')])
    bitki = karis(bitki, gecis(isik, [(0, '120e1a'), (.4, '2e2840'), (.75, '5a5072'), (1, '9c92ac')]), st(.42, .62, gurultu(133, 5, 3)) * .8)
    kumr = gecis(np.clip(isik_t + .12 * (gurultu(134, 22, 4) - .5), 0, 1), [(0, '232c30'), (.6, '56666a'), (.85, '7d8d8c'), (1, 'a3b1aa')])
    diger = im * renk('8a9c98') * .82
    k = karis(karis(diger, kumr, KUM_T), bitki, BITKI_T)
    nes = karis(gecis(isik, [(0, '10252a'), (.45, '2f5a58'), (.75, '64988a'), (1, 'b4dcc4')]), im * renk('88a8a0'), .25)
    t = birles(su, k, nes)
    # Sis: adaların ve kıyıların üstünde, orta geçit açık
    n = gurultu(135, 3, 5, .8, 1.7); sis = st(.40, .82, n) * (.30 + .70 * st(.10, .34, np.abs(xx - .5 + .04 * np.sin(yy * 9)))) * .46
    t = karis(t, renk('a9c4bc'), sis)
    return ekran(t, isiklar(EVLER, 46, '7dffb4') * .72 + isiklar([(330, 612), (690, 300), (388, 930), (636, 700), (372, 250)], 30, '7dffb4') * .42)


def sonbahar():
    ton = np.clip(derin + .10 * (gurultu(141, 4) - .5), 0, 1)
    su = gecis(ton, [(0, 'cfeae0'), (.06, '8cc8c4'), (.18, '4c9aa6'), (.45, '2c758c'), (.75, '205d78'), (1, '1b4f6a')])
    su *= (1 - .32 * golge)[..., None]
    su = ekran(su, kopuk[..., None] * 1.5); su = ekran(su, parilti(142, .80, .11)[..., None] * renk('ffe8c0') * .36)
    n = gurultu(143, 15, 3); ny = np.clip(isik * 1.06, 0, 1)
    tur = gecis(ny, [(0, '48220f'), (.35, '95501f'), (.65, 'd48a42'), (1, 'f7d79a')])
    kiz = gecis(ny, [(0, '3c1411'), (.35, '82332a'), (.65, 'bd5a42'), (1, 'f0b08a')])
    sar = gecis(ny, [(0, '443412'), (.35, '94782c'), (.65, 'd2b256'), (1, 'f7eab0')])
    bitki = karis(karis(tur, kiz, st(.50, .60, n)), sar, st(.44, .36, n))
    kumr = gecis(isik_t, [(0, '6a4a30'), (.6, 'c7a274'), (.85, 'ecd3a6'), (1, 'fbeed2')])
    k = karis(karis(im * renk('ffe2bc'), kumr, KUM), bitki, BITKI)
    nes = karis(im * renk('d8d0b8'), gecis(isik, [(0, '1f5264'), (.5, '6fa8a6'), (1, 'f4dfb0')]), .55)
    t = birles(su, k, nes)
    ac = np.clip(st(110, 10, uzak + 50 * (gurultu(144, 6) - .5)) * .55 + .012, 0, 1) * (1 - K) * (uzak > 5)
    t = serpinti(t, 145, 1500, ['e8822a', 'd9502e', 'f0c040', 'b8521c'], 3.6, ac, .5)
    return serpinti(t, 146, 500, ['e8822a', 'd9502e', 'f0c040'], 3.0, KUM * .6, .5)


def lavanta():
    ton = np.clip(derin + .10 * (gurultu(151, 4) - .5), 0, 1)
    su = gecis(ton, [(0, 'eaf6fb'), (.07, 'bfdcee'), (.2, '8dbade'), (.45, '6a9aca'), (.75, '5582b8'), (1, '4a74aa')])
    su *= (1 - .24 * golge)[..., None]
    su = ekran(su, kopuk[..., None] * 1.5); su = ekran(su, parilti(152, .80, .11)[..., None] * renk('fff2ff') * .40)
    ny = np.clip(isik * 1.05, 0, 1); n = gurultu(153, 6, 4)
    mor = gecis(ny, [(0, '372b58'), (.3, '655394'), (.58, '9a86c6'), (.8, 'c6b6e6'), (1, 'f2eafc')])
    yes = gecis(ny, [(0, '20402e'), (.4, '4d7f56'), (.7, '94b884'), (1, 'e2ecc4')])
    sira = .5 + .5 * np.sin((xx * .5 + yy + .03 * (gurultu(154, 5) - .5)) * 260)      # tarla sıraları
    bitki = karis(mor * (.90 + .16 * sira)[..., None], yes, st(.50, .62, n) * .92)
    kumr = gecis(isik_t, [(0, '7d6c72'), (.6, 'd2c2bc'), (.85, 'f4e9dc'), (1, 'fffaf2')])
    k = karis(karis(im * renk('f4e8ff'), kumr, KUM), bitki, BITKI)
    nes = karis(im * renk('e2d8ff'), gecis(isik, [(0, '4a5fa0'), (.5, 'a0b0e4'), (1, 'f2e6ff')]), .45)
    return birles(su, k, nes)


def vaha():
    ton = np.clip(derin + .10 * (gurultu(161, 4) - .5), 0, 1)
    su = gecis(ton, [(0, 'dff7cf'), (.07, '9fe4c0'), (.2, '56c4ae'), (.45, '2fa39c'), (.75, '22878a'), (1, '1c767e')])
    su *= (1 - .30 * golge)[..., None]
    su = ekran(su, kopuk[..., None] * 1.6); su = ekran(su, parilti(162, .79, .11)[..., None] * renk('fff2c0') * .42)
    kumul = .5 + .5 * np.sin((yy * 1.0 + xx * .35 + .10 * (gurultu(163, 4, 4) - .5)) * 210)
    n = gurultu(164, 7, 4)
    kumr = gecis(np.clip(isik_t + .05 * (kumul - .5), 0, 1), [(0, '7a4a1c'), (.6, 'd49a4c'), (.85, 'f4cb80'), (1, 'ffe9b4')])
    dun = gecis(np.clip(.62 + .16 * (kumul - .5) + .22 * (blur(isik, 5) - .4) + .30 * (n - .5), 0, 1), [(0, '9a5f24'), (.4, 'cf9142'), (.7, 'edbd6c'), (1, 'ffe2a4')])
    ny = np.clip(isik * 1.05, 0, 1)
    yes = gecis(ny, [(0, '23360f'), (.35, '55701f'), (.65, '93a83a'), (1, 'e6e48a')])
    bitki = karis(yes, dun, st(.50, .57, n) * st(.75, .35, isik * .6 + .1))              # yeşillik kümeler halinde, arası kumul
    k = karis(karis(im * renk('ffe2ac'), kumr, KUM), bitki, BITKI)
    nes = karis(im * renk('ffe8c0'), gecis(isik, [(0, '2a7a70'), (.5, '8fc49c'), (1, 'fff0b8')]), .5)
    return birles(su, k, nes)


def yagmur():
    ton = np.clip(derin + .16 * (gurultu(171, 4) - .5), 0, 1)
    su = gecis(ton, [(0, 'b4cdd6'), (.06, '86a9b8'), (.18, '5d8499'), (.45, '446a82'), (.75, '37586f'), (1, '2f4c62')])
    su *= (1 - .32 * golge)[..., None]
    su = ekran(su, kopuk[..., None] * 1.5 * renk('d4e6ee'))
    # yağmur halkaları
    r = np.random.default_rng(172)
    def halka(m, S):
        for _ in range(420):
            x, y = r.random(2) * N; b = 3 + 9 * r.random() ** 2; p = int(70 + 150 * r.random())
            for q in ((1, .55) if b > 7 else (1,)): cv2.ellipse(m, (int(x * S), int(y * S)), (int(b * q * S), int(b * q * .72 * S)), 0, 0, 360, p, S, cv2.LINE_AA)
    su = ekran(su, (cizgi(halka, bl=.6) * (1 - K) * (1 - NESNE) * .62)[..., None] * renk('d8eaf2'))
    bitki = gecis(isik, [(0, '0f2420'), (.35, '274a3c'), (.6, '4a7358'), (.82, '86a682'), (1, 'cbdab8')])
    kumr = gecis(isik_t, [(0, '4a4a46'), (.6, '96917f'), (.85, 'bdb7a2'), (1, 'dcd8c8')])
    k = karis(karis(im * renk('b4bcbc'), kumr, KUM), bitki, BITKI)
    k = ekran(k, isiklar(EVLER, 34, 'ffc070') * .62)
    nes = karis(im * renk('a8bcc4'), gecis(isik, [(0, '2a4656'), (.5, '7094a0'), (1, 'd4e4e4')]), .5)
    return birles(su, k, nes)


def uzay(cikti):  # Space.js'in gezegen yüzeyi (yatayda dikişsiz) ve halkası
    G, Y = 768, 192; r = np.random.default_rng(9); x = np.linspace(0, 2 * np.pi, G, False)[None, :]; y = np.linspace(0, 1, Y)[:, None]
    kay = sum(a * np.sin(k * x + p + y * q) for a, k, p, q in zip((.022, .014, .010, .007), (2, 3, 5, 9), r.random(4) * 6, (9, -14, 22, 30)))
    v = y + kay; b = sum(a * np.sin(v * f + p) for a, f, p in zip((.30, .20, .13, .08), (11, 23, 41, 77), r.random(4) * 6)) + .5
    leke = np.exp(-(((x - 2.2) / .30) ** 2 + ((y - .63) / .075) ** 2)); b = b * (1 - .8 * leke) + .95 * leke
    Image.fromarray((np.clip(gecis(np.clip(b, 0, 1) * np.ones((Y, G)), [(0, '6b5a90'), (.35, '94809f'), (.65, 'c4abb4'), (1, 'ecd9c8')]), 0, 1) * 255).astype(np.uint8)).save(os.path.join(cikti, 'gezegen.webp'), quality=86, method=6)
    W, H = 440, 124; X, Yy = np.meshgrid(np.linspace(-2.2, 2.2, W), np.linspace(-2.2, 2.2, H)); q = np.hypot(X, Yy)
    m = st(1.30, 1.36, q) * st(2.14, 2.06, q) * (1 - .85 * np.exp(-((q - 1.76) / .035) ** 2)) * (.55 + .45 * np.sin(q * 30) ** 2)
    c = gecis(q, [(1.3, '8a78a4'), (1.7, 'd6bfc2'), (2.1, '7a74a0')])
    Image.fromarray((np.dstack([c, np.clip(m * .82, 0, 1)]) * 255).astype(np.uint8), 'RGBA').save(os.path.join(cikti, 'halka.webp'), quality=88, method=6)


TEMALAR = {'gunbatimi': gunbatimi, 'mehtap': mehtap, 'buzul': buzul, 'volkan': volkan, 'galaksi': galaksi,
           'atlantis': atlantis, 'kutup': kutup, 'sakura': sakura, 'hayalet': hayalet, 'sonbahar': sonbahar, 'lavanta': lavanta, 'vaha': vaha, 'yagmur': yagmur}
if __name__ == '__main__':
    cikti = sys.argv[1]; os.makedirs(cikti, exist_ok=True)
    if 'uzay' in sys.argv: uzay(cikti); sys.exit()
    for ad in sys.argv[2:] or TEMALAR:
        t = (np.clip(TEMALAR[ad](), 0, 1) * 255 + .5).astype(np.uint8)
        yol = os.path.join(cikti, ad + '.webp')
        Image.fromarray(t).save(yol, quality=82, method=6)
        print(ad, os.path.getsize(yol) // 1024, 'KB')
