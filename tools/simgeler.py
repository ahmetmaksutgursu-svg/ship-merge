"""Arayüz simgeleri. Kullanım: python simgeler.py CIKTI_KLASORU [simge ...]"""
import os, sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motor import *

G, G2, GD, NV, NV2, CY = '#f6c445', '#d99a1f', '#5a3608', '#1d4f94', '#123463', '#35d6ff'
K = 400  # merkez y


def yildiz(x, y, r, k=.45, n=5, a0=-90):
    return [(x + (r if i % 2 == 0 else r * k) * math.cos(math.radians(a0 + i * 180 / n)),
             y + (r if i % 2 == 0 else r * k) * math.sin(math.radians(a0 + i * 180 / n))) for i in range(2 * n)]


def capa(s, x, y, z, col=G, e=GD, sh=7):
    q = dict(b=4 * z, sh=sh, o=2.4, edge=e, spec=.9)
    yay = ell(x, y + 18 * z, 52 * z, 44 * z, 30, 12, 168) + ell(x, y + 8 * z, 40 * z, 32 * z, 30, 168, 12)
    s.plate(yay, col, **q)
    for d in (-1, 1):
        s.plate([(x + d * 62 * z, y + 4 * z), (x + d * 34 * z, y + 26 * z), (x + d * 58 * z, y + 40 * z)], col, **q)
    s.plate(rect(x, y + 8 * z, 14 * z, 104 * z, 3 * z), col, **q)
    s.plate(rect(x, y - 26 * z, 58 * z, 13 * z, 5 * z), col, **q)
    s.plate(ell(x, y - 56 * z, 18 * z), col, hole=ell(x, y - 56 * z, 8.5 * z), **q)


def madeni(s, x, y, r, sh=9):
    s.plate(ell(x, y + r * .10, r), '#a8690d', b=6, sh=sh, o=3, edge=GD)
    s.plate(ell(x, y, r), G, b=r * .13, sh=0, o=3, edge=GD, spec=.9)
    s.plate(ell(x, y, r * .76), '#e2a528', b=r * .06, sh=0, o=1.8, edge='#8a5a10', spec=.6)


def amblem(s):
    p = spline([(0, K - 178), (70, K - 150), (148, K - 138)], 10)[:-1] + spline([(148, K - 138), (150, K - 20), (110, K + 92), (0, K + 178)], 14)
    p = p + mir(p)[::-1]
    s.plate(p, G, b=17, sh=9, o=4, edge=GD, spec=.9)
    s.plate(p, NV, inset=24, b=12, sh=0, o=3, edge=GD, spec=.5, tex=gecis('#0d2a58', K - 150, K + 150))
    s.plate([(0, K - 146), (22, K - 104), (0, K - 116), (-22, K - 104)], G, b=5, sh=4, o=2, edge=GD)
    capa(s, 0, K + 16, 1.32)
    s.glow(spline([(-112, K - 96), (-60, K - 108), (-30, K - 116)]), '#bfe6ff', 5, .55)


def ayar(s):
    s.plate(gear(0, K, 172, 9, 34), '#9fb4cc', b=16, sh=10, o=4.5, spec=.7, hole=ell(0, K, 58))
    s.plate(ell(0, K, 112), '#6f86a3', b=9, sh=0, o=3, hole=ell(0, K, 58))
    for a in range(0, 360, 60):
        s.dome(82 * math.cos(math.radians(a)), K + 82 * math.sin(math.radians(a)), 11, G, 2.2, 3)
    s.plate(ell(0, K, 60), NV2, b=8, sh=0, o=4)
    s.orb(0, K, 44, CY)


def gorev(s):
    s.plate([(-116, K - 140), (116, K - 140), (122, K + 140), (-122, K + 140)], '#f1dcae', b=8, sh=9, o=4, edge='#5a3a18', tex=gecis('#dcb878', K - 60, K + 190))
    for y in (-150, 150):
        s.plate(rect(0, K + y, 300, 44, 16), '#c98f4e', b=20, sh=8, o=4, edge='#4a2a0c')
        s.both(rect(150, K + y, 26, 58, 9), G, b=9, sh=4, o=3, edge=GD)
    for i, y in enumerate((-82, -12, 58)):
        s.plate(rect(24, K + y, 124, 17, 6), '#a9804a', b=4, sh=0, o=1.6, edge='#6a4a20')
        c = [(-98, K + y), (-86, K + y - 12), (-74, K + y + 2), (-50, K + y - 30), (-38, K + y - 19), (-73, K + y + 26)]
        s.plate(c, '#2fbf5b' if i < 2 else '#c9ad7c', b=5, sh=3, o=2.4, edge='#0c4a20' if i < 2 else '#7a5a2a', spec=.6)
    s.plate(gear(86, K + 104, 42, 12, 6), '#d6322b', b=10, sh=7, o=3, edge='#5a0a08', spec=.6)
    s.plate(yildiz(86, K + 104, 20), '#ff8a7a', b=4, sh=0, o=1.6, edge='#7a1410')


def gunluk(s):
    s.plate(rect(0, K + 12, 300, 292, 30), '#e8eff7', b=14, sh=10, o=4.5, edge='#1a2a44', tex=gecis('#b9c9de', K, K + 170))
    s.plate([(-150, K - 60), (-150, K - 104), (-120, K - 134), (120, K - 134), (150, K - 104), (150, K - 60)], '#e0403a', b=14, sh=4, o=4.5, edge='#4d0c0a', spec=.6)
    for x in (-78, 78):
        s.plate(rect(x, K - 132, 26, 74, 10), '#aebfd2', b=11, sh=6, o=3.6)
    for x in (-98, 98):
        for y in (-22, 44, 110):
            s.plate(rect(x, K + y, 44, 38, 8), '#8fa6c4', b=5, sh=0, o=2, edge='#4a6080')
    s.plate(yildiz(0, K + 48, 88, .5), G, b=20, sh=8, o=4, edge=GD, spec=1)


def kupa(s):
    for d in (-1, 1):
        s.plate(ell(d * 98, K - 78, 54, 58), G2, b=9, sh=6, o=4, edge=GD, spec=.8, hole=ell(d * 98, K - 78, 30, 34))
    s.plate(prof([(K + 20, 30), (K + 66, 16), (K + 96, 30)], False), G2, b=10, sh=6, o=4, edge=GD)
    s.plate(prof([(K - 158, 118), (K - 96, 112), (K - 20, 78), (K + 40, 26)]), G, b=40, sh=9, o=4.5, edge=GD, spec=1)
    s.plate(rect(0, K - 152, 256, 30, 12), '#ffdb78', b=12, sh=6, o=4, edge=GD, spec=1)
    s.plate(yildiz(0, K - 72, 48), '#fff0bd', b=11, sh=5, o=3, edge='#8a5a10', spec=1)
    s.plate([(-74, K + 96), (74, K + 96), (92, K + 128), (-92, K + 128)], G, b=10, sh=6, o=4, edge=GD)
    s.plate(rect(0, K + 146, 214, 46, 9), NV, b=11, sh=8, o=4.5)
    s.plate(rect(0, K + 146, 96, 20, 5), G, b=5, sh=2, o=2.4, edge=GD)


def madalya(s):
    for d in (-1, 1):
        s.plate([(d * 16, K - 20), (d * 60, K - 172), (d * 130, K - 172), (d * 74, K + 10)], '#d63a36', b=9, sh=6, o=4.5, edge='#4d0c0a')
        s.plate([(d * 38, K - 34), (d * 84, K - 172), (d * 106, K - 172), (d * 56, K - 22)], '#f2f6fb', b=5, sh=0, o=1.6, edge='#8a2320')
    s.plate(gear(0, K + 58, 122, 18, 10), G2, b=12, sh=10, o=4.5, edge=GD, spec=.8)
    s.plate(ell(0, K + 58, 98), G, b=14, sh=4, o=3.4, edge=GD, spec=1)
    s.plate(ell(0, K + 58, 76), '#e2a528', b=6, sh=0, o=2, edge='#8a5a10')
    s.plate(yildiz(0, K + 60, 62), '#fff0bd', b=13, sh=5, o=3, edge='#8a5a10', spec=1)


def cark(s):
    for i in range(8):
        a = i * 45 + 22.5
        s.plate(rot([(-9, K - 128), (-9, K - 146), (-15, K - 162), (0, K - 190), (15, K - 162), (9, K - 146), (9, K - 128)], a, 0, K), '#b8743a', b=9, sh=6, o=3.8, edge='#3a1c08')
    s.plate(ell(0, K, 142), G, b=13, sh=10, o=4.5, edge=GD, spec=.9)
    cs = ['#2f86d8', '#19a7b0', '#8f4fe0', '#19a7b0', '#f0a828', '#2f86d8', '#e0483f', '#19a7b0']
    for i, c in enumerate(cs):
        a = [math.radians(i * 45 - 22.5 + j * 45 / 8 - 90) for j in range(9)]
        s.plate([(0, K)] + [(114 * math.cos(q), K + 114 * math.sin(q)) for q in a], c, b=6, sh=0, o=2.6, edge='#0b1a33')
    s.plate(ell(0, K, 44), G, b=11, sh=8, o=4, edge=GD, spec=1)
    s.dome(0, K, 25, NV, 3, 0)
    s.plate([(-30, K - 184), (30, K - 184), (0, K - 104)], '#ff4a3f', b=9, sh=8, o=4, edge='#4d0c0a', spec=.9)


def simsek(s):
    p = [(34, K - 180), (-104, K + 24), (-22, K + 24), (-50, K + 180), (108, K - 46), (22, K - 46), (74, K - 180)]
    s.plate(p, '#ffc52e', b=20, sh=10, o=5, edge='#5a2f04', spec=1, tex=gecis('#ff8a1e', K - 120, K + 190))
    s.glow([(38, K - 152), (-56, K - 6)], '#fff6c8', 7, .7)


def altin(s):
    madeni(s, 0, K - 6, 168)
    capa(s, 0, K, 1.2, '#ffe59a', '#8a5a10', 4)
    s.glow(ell(0, K - 6, 146, a0=205, a1=250, n=20), '#ffffff', 9, .75)


def elmas(s):
    y0, y1, y2 = K - 118, K - 36, K + 160
    T = [(-96, y0), (96, y0), (172, y1), (0, y2), (-172, y1)]
    s.plate(T, '#2aa8f0', b=6, sh=10, o=5, edge='#06345c')
    f = [([(-96, y0), (-172, y1), (-66, y1)], '#a9ecff'), ([(-96, y0), (-66, y1), (0, y0)], '#e2faff'), ([(0, y0), (-66, y1), (66, y1)], '#8fe0ff'),
         ([(0, y0), (96, y0), (66, y1)], '#5cc6fb'), ([(96, y0), (172, y1), (66, y1)], '#2b95e6'),
         ([(-172, y1), (-66, y1), (0, y2)], '#4fc0f8'), ([(-66, y1), (66, y1), (0, y2)], '#2aa3ee'), ([(66, y1), (172, y1), (0, y2)], '#1268b8')]
    for p, c in f:
        s.plate(p, c, b=5, o=1.6, sh=0, edge='#cdf4ff', spec=.7, alpha=.97)
    s.plate(T, '#ffffff', b=4, o=5, sh=0, alpha=.0)
    s.line(T, '#06345c', 6, 1, True, 0)
    s.glow([(-84, y0 + 16), (-34, y0 + 16)], '#ffffff', 7, .9)


def roket(s):
    r = lambda p: rot(p, 40, 0, K)
    s.flame(0, K + 96, 86, 96, '#ff7a1a')
    s.em = cv2.warpAffine(s.em, cv2.getRotationMatrix2D((W * S / 2, K * S), -40, 1), (W * S, H * S))
    for d in (-1, 1):
        s.plate(r([(d * 44, K + 10), (d * 104, K + 78), (d * 98, K + 130), (d * 40, K + 92)]), '#e0403a', b=11, sh=7, o=4.5, edge='#4d0c0a', spec=.7)
    s.plate(r(rect(0, K + 104, 66, 28, 6)), '#5d7087', b=8, sh=5, o=4)
    b = spline([(0, K - 178), (46, K - 112), (62, K - 20), (46, K + 96)])
    s.plate(r(b + mir(b)[::-1]), '#eef4fa', b=46, sh=8, o=4.5, spec=.8)
    n = spline([(0, K - 178), (34, K - 134), (50, K - 92)])
    s.plate(r(n + mir(n)[::-1]), '#e0403a', b=30, sh=0, o=3.4, edge='#4d0c0a', spec=.9)
    c = rot([(0, K - 30)], 40, 0, K)[0]
    s.plate(ell(*c, 30), G, b=7, sh=3, o=3.4, edge=GD)
    s.dome(*c, 19, '#2b9fe0', 2, 0)
    s.plate(r(rect(0, K + 56, 13, 70, 5)), '#e0403a', b=5, sh=3, o=2.6, edge='#4d0c0a')


def kese(s):  # altın yığını
    for x, y in ((-86, 92), (86, 92), (0, 104), (-46, 40), (46, 40), (0, -14)):
        s.plate(ell(x, K + y + 26, 78, 46), '#a8690d', b=8, sh=8, o=4, edge=GD)
        s.plate(ell(x, K + y, 78, 46), G, b=10, sh=0, o=4, edge=GD, spec=1)
        s.plate(ell(x, K + y, 54, 30), '#e2a528', b=5, sh=0, o=2, edge='#8a5a10')
    s.plate([(0, K - 180), (74, K - 104), (32, K - 104), (32, K - 48), (-32, K - 48), (-32, K - 104), (-74, K - 104)], '#35c964', b=13, sh=8, o=4.5, edge='#0a4a20', spec=.8)


def sandik(s):
    s.plate(rect(0, K + 62, 300, 160, 14), '#a8622c', b=12, sh=10, o=5, edge='#3a1c08', tex=tahta(34, .3))
    l = [(-156, K - 14)] + spline([(-150, K - 60), (-110, K - 118), (0, K - 134), (110, K - 118), (150, K - 60)]) + [(156, K - 14)]
    s.plate(l, '#c27a3a', b=34, sh=9, o=5, edge='#3a1c08', tex=tahta(34, .3), spec=.4)
    for x in (-104, 104):
        s.plate(rect(x, K + 6, 34, 268, 6), G, b=9, sh=5, o=3.6, edge=GD, spec=.9)
        for y in (-86, 40, 112):
            s.dome(x, K + y, 7, '#fff0bd', 1.6, 2)
    s.plate(rect(0, K - 10, 316, 28, 6), G, b=9, sh=6, o=4, edge=GD, spec=.9)
    s.plate(rect(0, K + 14, 74, 86, 16), '#ffdb78', b=13, sh=8, o=4, edge=GD, spec=1)
    s.plate(ell(0, K + 4, 13), '#3a1c08', b=3, sh=0, o=0); s.plate([(-7, K + 8), (7, K + 8), (11, K + 38), (-11, K + 38)], '#3a1c08', b=2, sh=0, o=0)


def denizalti(s):
    s.plate(rect(10, K - 104, 12, 76, 3), '#6f86a3', b=5, sh=4, o=3.6); s.plate(rect(30, K - 138, 52, 16, 5), '#6f86a3', b=6, sh=3, o=3.6)
    s.plate([(-46, K - 40), (-32, K - 92), (52, K - 92), (70, K - 40)], '#f2b632', b=14, sh=6, o=4.5, edge=GD, spec=.7)
    s.plate([(-124, K + 4), (-178, K - 52), (-190, K + 78), (-124, K + 48)], '#d98f1c', b=10, sh=6, o=4.5, edge=GD)
    p = spline([(-160, K + 26), (-90, K - 44), (40, K - 58), (140, K - 20), (172, K + 30), (130, K + 84), (30, K + 112), (-90, K + 94)], closed=True)
    s.plate(p, '#ffc93f', b=60, sh=9, o=5, edge=GD, spec=.8)
    s.line([(-96, K + 66), (140, K + 66)], '#8a5a10', 4, .7)
    for x, r in ((92, 36), (4, 27), (-68, 22)):
        s.plate(ell(x, K + 14, r), '#5d7087', b=6, sh=4, o=3.4); s.plate(ell(x, K + 14, r * .68), '#2fc4f2', b=r * .6, sh=0, o=2, spec=1.2)
    for x, y, r in ((150, -96, 15), (118, -140, 10), (168, -146, 8)):
        s.glow(ell(x, K + y, r), '#c8f3ff', 3.4, .9, True)


def zincir(s):
    for a, x, y in ((-42, -50, 44), (-42, 50, -44)):
        p = lambda w, h: rot(spline(rect(x, K + y, w, h, h * .42), 6, True), a, x, K + y)
        s.plate(p(190, 108), CY if x < 0 else G, b=16, sh=9, o=5, edge='#06405c' if x < 0 else GD, spec=.9, hole=p(108, 38))


def kasa(s):  # market
    s.plate(rect(0, K + 60, 276, 180, 8), '#b8743a', b=9, sh=10, o=5, edge='#3a1c08', tex=tahta(30, .3))
    s.plate(rect(0, K + 74, 116, 96, 8), NV2, b=8, sh=0, o=4)
    s.orb(0, K + 74, 46, CY, k=.8)
    for i in range(5):
        x = -150 + i * 60
        p = [(x * .82, K - 140), ((x + 60) * .82, K - 140), (x + 60, K - 30)] + ell(x + 30, K - 30, 30, 30, 12, 0, 180) + [(x, K - 30)]
        s.plate(p, '#e0403a' if i % 2 == 0 else '#f4f8fc', b=9, sh=7, o=4, edge='#3a0c0a' if i % 2 == 0 else '#4a5a70')
    s.plate(rect(0, K - 146, 272, 28, 8), G, b=9, sh=6, o=4, edge=GD)


def bayrak(s):
    s.plate(rect(-120, K + 6, 24, 336, 8), '#c98f4e', b=10, sh=8, o=4.5, edge='#3a1c08'); s.dome(-120, K - 168, 20, G, 4, 4)
    def dama(X, Y, c, d):
        m = (np.floor(X / 50) + np.floor((Y + 14 * np.sin(X / 42)) / 46)) % 2 == 0
        return np.where(m[..., None], hx('#1b2638'), hx('#f4f8fc'))
    u = [(x, K - 142 - 15 * math.sin(x / 42)) for x in range(-106, 171, 12)]
    s.plate(u + [(x, y + 186) for x, y in reversed(u)], '#ffffff', b=7, sh=9, o=5, tex=dama)


def yildizs(s):
    s.plate(yildiz(0, K + 12, 186, .5), G, b=44, sh=10, o=5.5, edge=GD, spec=1.1, tex=gecis('#f09a1e', K - 40, K + 190))


def hesap(s):
    s.plate(rect(0, K, 254, 340, 34), '#2f6cb4', b=17, sh=10, o=5, edge='#081a34', spec=.5)
    s.plate(rect(0, K - 98, 196, 78, 12), '#bff3d2', b=7, sh=0, o=4, edge='#081a34')
    for i, x in enumerate((-66, 0, 66)):
        for j, y in enumerate((-18, 46, 110)):
            s.plate(rect(x, K + y, 50, 46, 11), '#ff9a2e' if i == 2 else '#eef4fa', b=9, sh=5, o=3.4, edge='#081a34', spec=.6)
    for q in ([(30, K - 98), (74, K - 98)], [(52, K - 120), (52, K - 76)]):
        s.line(q, '#0f5a34', 11, 1, lit=0)



# --- Çarkın nadir eşyaları ---
def pusula(s):
    s.plate(ell(0, K - 158, 30), '#c3d0de', b=7, sh=6, o=3.4, hole=ell(0, K - 158, 15))
    s.plate(rect(0, K - 128, 40, 26, 7), '#a9b8c9', b=6, sh=4, o=3)
    s.plate(ell(0, K + 18, 150), '#c9d6e4', b=22, sh=10, o=5, spec=1.1)
    s.plate(ell(0, K + 18, 116), NV2, b=8, sh=0, o=4)
    for a in range(0, 360, 45):
        c, q = math.cos(math.radians(a)), math.sin(math.radians(a))
        s.dome(94 * c, K + 18 + 94 * q, 9 if a % 90 == 0 else 5, '#eaf4ff', 1.6, 2)
    for sgn, col in ((1, '#ef4a3c'), (-1, '#f4f8fc')):
        uc = (sgn * 58, K + 18 - sgn * 58)
        s.plate([uc, (19, K + 37), (-19, K - 1)], col, b=7, sh=5, o=2.8, edge='#0a1526', spec=.6)
    s.dome(0, K + 18, 15, G, 2.6, 4)


def altincapa(s):
    capa(s, 0, K + 6, 2.35, sh=10)


def inci(s):
    alt = spline([(-168, K + 26), (-120, K + 118), (0, K + 156), (120, K + 118), (168, K + 26)], 12)
    ust = [(0, K + 60)] + spline([(-172, K - 4), (-150, K - 104), (-78, K - 158), (0, K - 172), (78, K - 158), (150, K - 104), (172, K - 4)], 10)
    s.plate(ust, '#b06be0', b=16, sh=10, o=5, edge='#3a1458', spec=.7, tex=gecis('#6b2fa3', K - 150, K + 60))
    for x in (-108, -56, 0, 56, 108):
        s.line([(x * .28, K + 24), (x * 1.12, K - 138 + abs(x) * .42)], '#4d1f78', 7, .8, lit=0)
    s.plate(alt, '#c98bf0', b=18, sh=10, o=5, edge='#3a1458', spec=.7, tex=gecis('#7d3bb8', K + 30, K + 160))
    s.dome(0, K + 14, 66, '#fdf4ff', 14, 8)
    s.glow(ell(-22, K - 10, 15), '#ffffff', 9, .9)


def disli(s):
    q = dict(b=9, sh=9, o=4, edge=GD, spec=1.0)
    s.plate(rect(0, K + 62, 26, 246, 9), G, **q)
    yan = [(-104, K - 128), (-126, K - 84), (-110, K - 88), (-102, K - 26), (-62, K + 16), (0, K + 26), (0, K - 12), (-46, K - 18), (-74, K - 48), (-82, K - 90), (-68, K - 86)]
    s.plate(yan, G, **q)
    s.plate([(-x, y) for x, y in yan][::-1], G, **q)
    s.plate([(0, K - 186), (34, K - 118), (15, K - 124), (15, K + 20), (-15, K + 20), (-15, K - 124), (-34, K - 118)], G, **q)
    s.plate(rect(0, K + 26, 76, 30, 10), '#1fb6d8', b=9, sh=5, o=3.4, edge='#06364a', spec=.9)
    s.dome(0, K + 188, 21, '#1fb6d8', 5, 5)


def durbun(s):
    r = lambda p: rot(p, 42, 0, K)
    for y0, y1, w0, w1, c, e in ((40, 176, 34, 40, '#c98f4e', '#3a1c08'), (-66, 48, 46, 54, '#8a4f22', '#3a1c08'), (-168, -60, 60, 74, '#c98f4e', '#3a1c08')):
        s.plate(r([(-w1, K + y0), (w1, K + y0), (w0, K + y1), (-w0, K + y1)]), c, b=26, sh=9, o=4.5, edge=e, spec=.7)
    for y, w in ((176, 88), (44, 116), (-62, 138), (-164, 170)):
        s.plate(r(rect(0, K + y, w, 28, 9)), G, b=10, sh=6, o=4, edge=GD, spec=1)
    s.plate(r(ell(0, K - 180, 70, 17)), '#2fc4f2', b=9, sh=0, o=3.4, edge='#06364a', spec=1.2)
    s.glow(r([(-34, K - 183), (6, K - 186)]), '#ffffff', 6, .9)


def kumsaati(s):
    cam = spline([(100, K - 128), (92, K - 76), (18, K), (92, K + 76), (100, K + 128)], 12)
    s.plate(cam + mir(cam)[::-1], '#bfeaff', b=22, sh=8, o=4.5, edge='#1a4a6a', spec=1.1)
    s.plate([(-66, K - 62), (66, K - 62), (10, K - 4), (-10, K - 4)], '#f2b632', b=8, sh=0, o=2, edge='#8a5a10', spec=.6)
    s.plate(rect(0, K + 40, 7, 100, 2), '#f2b632', b=2, sh=0, o=0)
    s.plate(spline([(-84, K + 122), (-50, K + 86), (0, K + 58), (50, K + 86), (84, K + 122)], 10), '#f2b632', b=12, sh=0, o=2, edge='#8a5a10', spec=.6)
    for d in (-1, 1):
        s.plate(rect(d * 122, K, 24, 270, 8), '#a8622c', b=9, sh=7, o=4, edge='#3a1c08')
        s.plate(rect(0, K + d * 150, 300, 46, 14), G, b=14, sh=9, o=5, edge=GD, spec=1)
        s.dome(0, K + d * 150, 15, '#a14fe0', 3, 2)
    s.glow([(-70, K - 108), (-62, K - 76)], '#ffffff', 7, .85)


def muhur(s):
    for d in (-1, 1):
        s.plate([(d * 8, K + 50), (d * 86, K + 34), (d * 112, K + 182), (d * 70, K + 158), (d * 36, K + 188)], G, b=9, sh=7, o=4.5, edge=GD)
    s.plate(gear(0, K - 22, 152, 13, 13), '#c92a2a', b=20, sh=11, o=5, edge='#4d0807', spec=.8)
    s.plate(ell(0, K - 22, 112), '#e2483f', b=9, sh=0, o=3.4, edge='#6e100e', spec=.6)
    q = dict(b=8, sh=5, o=3.2, edge='#6e100e', spec=.9)
    s.plate(rot(rect(0, K - 22, 22, 158, 9), 35, 0, K - 22), '#fff0bd', **q)
    for d in (-1, 1):
        s.plate(ell(d * 46, K - 22 + d * 40, 30), '#fff0bd', hole=ell(d * 46, K - 22 + d * 40, 12), **q)


def fener(s):
    s.plate(ell(0, K - 152, 42), G, b=8, sh=6, o=4, edge=GD, spec=.9, hole=ell(0, K - 152, 25))
    s.plate([(-34, K - 122), (34, K - 122), (104, K - 66), (-104, K - 66)], G, b=14, sh=8, o=4.5, edge=GD, spec=1)
    s.plate(rect(0, K + 32, 186, 200, 20), '#0f4a48', b=10, sh=7, o=4.5, edge='#04201f', tex=gecis('#1f9c84', K - 60, K + 140))
    s.orb(0, K + 34, 74, '#5dffc0', k=1.1)
    a = spline([(0, K - 34), (30, K + 12), (34, K + 52), (0, K + 84)], 10)
    s.plate(a + mir(a)[::-1], '#d8fff0', b=18, sh=0, o=0, spec=.8)
    for x in (-84, 0, 84):
        if x: s.plate(rect(x, K + 32, 20, 206, 6), G, b=8, sh=5, o=3.6, edge=GD, spec=.9)
    s.plate(rect(0, K - 62, 224, 26, 9), '#ffdb78', b=9, sh=6, o=4, edge=GD, spec=1)
    s.plate([(-104, K + 128), (104, K + 128), (128, K + 172), (-128, K + 172)], G, b=13, sh=9, o=4.5, edge=GD, spec=1)


def barut(s):
    K = 432
    govde = spline([(-92, K - 140), (-128, K - 60), (-132, K + 10), (-124, K + 84), (-92, K + 154)], 12)
    s.plate(govde + mir(govde)[::-1], '#a8622c', b=24, sh=10, o=5, edge='#3a1c08', spec=.6, tex=gecis('#6b3512', K - 40, K + 190))
    for x in (-62, -21, 21, 62):
        s.line(spline([(x * .86, K - 134), (x * 1.16, K + 10), (x * .86, K + 154)], 12), '#4a240a', 5, .8, lit=0)
    for y, w in ((-104, 116), (-36, 134), (56, 134), (124, 114)):
        s.plate(rect(0, K + y, w * 2, 26, 8), '#8b9bb0', b=9, sh=5, o=3.6, edge='#1c2838', spec=.9)
    s.plate(ell(0, K - 142, 92, 25), '#c98f4e', b=8, sh=4, o=4, edge='#3a1c08')
    s.line(spline([(0, K - 142), (16, K - 176), (52, K - 182), (84, K - 172)], 10), '#e9d9b0', 11, 1, lit=.4)
    s.plate(yildiz(104, K - 172, 44, .45, 7), '#ff9a2e', b=6, sh=0, o=2.4, edge='#8f2c06', spec=.6)
    s.glow(ell(104, K - 172, 13), '#fff6c0', 9, 1)
    s.plate(ell(0, K + 10, 58), '#1a2436', b=9, sh=4, o=4, edge='#070d18')
    kurukafa(s, 0, K + 8, .72)


def harita(s):
    p = [(-160, K - 112), (-56, K - 144), (54, K - 112), (160, K - 140), (164, K + 112), (56, K + 142), (-54, K + 110), (-164, K + 142)]
    s.plate(p, '#f1dcae', b=9, sh=10, o=5, edge='#5a3a18', tex=gecis('#dcb878', K - 60, K + 190))
    for x, y0, y1 in ((-55, -140, 108), (55, -110, 138)):
        s.line([(x, K + y0 + 8), (x, K + y1 - 8)], '#b48a4c', 6, .8, lit=0)
    s.plate(spline([(-142, K - 66), (-104, K - 92), (-70, K - 66), (-84, K - 22), (-128, K - 18), (-142, K - 66)], 8), '#3fae62', b=6, sh=2, o=2.6, edge='#14502a')
    s.plate(spline([(82, K - 84), (126, K - 100), (146, K - 58), (112, K - 34), (78, K - 48), (82, K - 84)], 8), '#3fae62', b=6, sh=2, o=2.6, edge='#14502a')
    for x, y in ((-104, 30), (-82, 58), (-48, 72), (-12, 62), (18, 38), (48, 18)):
        s.plate(ell(x, K + y, 9.5), '#a5342a', b=3, sh=0, o=1.6, edge='#5a120c')
    for a in (45, -45):
        s.plate(rot(rect(98, K + 44, 20, 92, 5), a, 98, K + 44), '#e2332d', b=6, sh=4, o=3.4, edge='#5a0c0a', spec=.8)


def kalkan(s):
    p = spline([(0, K - 172), (66, K - 142), (150, K - 136)], 10)[:-1] + spline([(150, K - 136), (152, K - 10), (106, K + 100), (0, K + 178)], 14)
    p = p + mir(p)[::-1]
    s.plate(p, '#8fa3bd', b=16, sh=10, o=5, edge='#1a2638', spec=.9)
    s.plate(p, '#b3313a', inset=28, b=12, sh=0, o=3.4, edge='#4d0c12', spec=.5, tex=gecis('#6e1420', K - 120, K + 160))
    capa(s, 0, K - 10, 1.55)
    for x, y in ((-124, -112), (124, -112), (-122, -10), (122, -10), (-70, 96), (70, 96)):
        s.dome(x, K + y, 10, '#e8f0fa', 2.4, 3)


def dumen(s):
    for a in range(0, 360, 45):
        r = lambda p: rot(p, a, 0, K)
        s.plate(r(rect(0, K - 96, 17, 130, 5)), '#c98f4e', b=7, sh=4, o=3.4, edge='#3a1c08')
        s.plate(r(spline([(-10, K - 134), (-16, K - 160), (-13, K - 184), (0, K - 194), (13, K - 184), (16, K - 160), (10, K - 134)], 8)), G, b=8, sh=6, o=4, edge=GD, spec=1)
    s.plate(ell(0, K, 134), G, b=15, sh=9, o=5, edge=GD, spec=1, hole=ell(0, K, 96))
    s.plate(ell(0, K, 119), '#a8622c', b=5, sh=0, o=2.6, edge='#5a3608', hole=ell(0, K, 110))
    for a in range(0, 360, 45):
        s.dome(115 * math.cos(math.radians(a + 22.5)), K + 115 * math.sin(math.radians(a + 22.5)), 8, '#fff0bd', 2, 2)
    s.plate(ell(0, K, 52), G, b=11, sh=7, o=4.4, edge=GD, spec=1)
    s.dome(0, K, 29, '#e2332d', 6, 4)


def album(s):
    s.plate(rect(14, K + 12, 282, 326, 16), '#e9dcbc', b=8, sh=10, o=5, edge='#4a3412')
    for y in (150, 160):
        s.line([(-110, K + y), (146, K + y)], '#a08a5a', 3, .8, lit=0)
    s.plate(rect(-4, K - 8, 284, 322, 20), '#1f5fae', b=15, sh=7, o=5, edge='#081a34', spec=.6, tex=gecis('#123a78', K - 100, K + 160))
    s.plate(rect(-124, K - 8, 44, 322, 12), '#123463', b=9, sh=0, o=3.6, edge='#081a34')
    s.plate(rect(20, K - 8, 196, 268, 14), G, b=7, sh=3, o=3, edge=GD, spec=.9, hole=rect(20, K - 8, 174, 246, 10))
    # küçük yelkenli
    s.plate([(-52, K + 44), (92, K + 44), (66, K + 88), (-28, K + 88)], '#e0403a', b=10, sh=5, o=3.4, edge='#4d0c0a', spec=.6)
    s.plate(rect(18, K - 20, 11, 128, 3), G, b=4, sh=3, o=2.4, edge=GD)
    s.plate([(30, K - 88), (30, K + 28), (86, K + 28)], '#f4f8fc', b=8, sh=4, o=3, edge='#4a5a70')
    s.plate([(6, K - 66), (6, K + 28), (-44, K + 28)], '#f4f8fc', b=8, sh=4, o=3, edge='#4a5a70')


def kurukafa(s, x, y, z):
    kemik = dict(b=3 * z, sh=3, o=2.4, edge='#0a0d14')
    for a in (28, -28):
        s.plate(rot(rect(x, y + 20 * z, 96 * z, 11 * z, 5 * z), a, x, y + 20 * z), '#dfe7ef', **kemik)
    s.plate(rect(x, y + 26 * z, 34 * z, 24 * z, 6 * z), '#eef3f8', **kemik)
    s.plate(ell(x, y, 34 * z, 31 * z), '#f7fafc', b=9 * z, sh=0, o=2.4, edge='#0a0d14')
    for d in (-1, 1):
        s.plate(ell(x + d * 13 * z, y + 4 * z, 9.5 * z, 10.5 * z), '#10151f', b=2, sh=0, o=1)
    s.plate([(x, y + 14 * z), (x + 5 * z, y + 22 * z), (x - 5 * z, y + 22 * z)], '#10151f', b=1, sh=0, o=1)


# Korsan gemisinin temaya göre renkleri. yelken/on: arka ve ön yelken, kenar: yelken kenarı, govde, tahtaE: gövde ve kenarı, direk, flama, serit: altın şerit, top: top ağzı
KORSAN = dict(
    mercan=dict(yelken='#2b303c', on='#353b49', kenar='#07090e', govde='#a35c2a', tahtaE='#2a1206', direk='#8a5428', flama='#e0362e', serit=G, top='#1c0d05'),
    gunbatimi=dict(yelken='#6b2458', on='#8a2f6c', kenar='#260a24', govde='#c9773a', tahtaE='#3a1420', direk='#a8622c', flama='#ffb44a', serit='#ffd98a', top='#3a1420'),
    mehtap=dict(yelken='#2f8fa8', on='#46b4c4', kenar='#062634', govde='#2c4676', tahtaE='#060d24', direk='#4a6a9c', flama='#8df8ff', serit='#8df8ff', top='#7ff4ff'),
    buzul=dict(yelken='#b9ddf0', on='#dcf1fb', kenar='#2c5f80', govde='#5f9cc0', tahtaE='#123a56', direk='#8fb8d0', flama='#2f86c4', serit='#ffffff', top='#0f3550'),
    volkan=dict(yelken='#3c2222', on='#4e2a28', kenar='#d9520f', govde='#3a2c2e', tahtaE='#0e0506', direk='#5a3a30', flama='#ff6a1a', serit='#ff8a2a', top='#ffb02a'),
    galaksi=dict(yelken='#4a4280', on='#655aa0', kenar='#14102c', govde='#39345e', tahtaE='#0d0a1e', direk='#8c86b4', flama='#c9a0b4', serit='#c3bfe0', top='#a9c4d8'),
    atlantis=dict(yelken='#17606a', on='#1f7f86', kenar='#04242a', govde='#5f8f86', tahtaE='#0a2c2e', direk='#c9a04a', flama='#ffd27a', serit='#ffe2a0', top='#0c3a40'),
    kutup=dict(yelken='#27517c', on='#35709a', kenar='#071c34', govde='#46688c', tahtaE='#0a1c30', direk='#7fa6c4', flama='#5ff0b4', serit='#9ff5d4', top='#66e8b8'),
    sakura=dict(yelken='#c65f86', on='#e07f9f', kenar='#4c1830', govde='#a05a44', tahtaE='#3a1614', direk='#c08a68', flama='#fff0f3', serit='#ffe0e8', top='#4c1c22'),
    hayalet=dict(yelken='#8aa79c', on='#a9c2b4', kenar='#1c302e', govde='#465652', tahtaE='#10191a', direk='#6d7f78', flama='#7dffb4', serit='#7dffb4', top='#8dffc0'),
    sonbahar=dict(yelken='#8a3a24', on='#ab5230', kenar='#33100a', govde='#8a5a2c', tahtaE='#2a1408', direk='#9a6a38', flama='#e8b84a', serit='#ffd98a', top='#2c150a'),
    lavanta=dict(yelken='#6c5a9e', on='#8a78bc', kenar='#231a40', govde='#9a7458', tahtaE='#2e1c1c', direk='#b08c70', flama='#f0e4ff', serit='#e2d4fa', top='#33233a'),
    vaha=dict(yelken='#c79a52', on='#e4bd74', kenar='#4a2f10', govde='#a8682e', tahtaE='#381c08', direk='#8a5a2a', flama='#2fa39c', serit='#fff0c0', top='#3a2008'),
    yagmur=dict(yelken='#4c6476', on='#637e90', kenar='#16232e', govde='#6e5a48', tahtaE='#1e1610', direk='#7d6a56', flama='#ffc070', serit='#c4d6de', top='#1e2228'))
# Melih Tuğra'nın kalyonu her temada kızıl yelkenlidir; gövde temaya uyar
MELIH = {k: dict(v, yelken='#8f1420', on='#b01c28', kenar='#2c0408', flama='#1a1c24', govde={'mercan': '#3b3540', 'gunbatimi': '#5a2a4a', 'mehtap': '#1f3560', 'buzul': '#3f7598', 'volkan': '#2a2022', 'galaksi': '#2f2950', 'atlantis': '#1f4a4e', 'kutup': '#1c3a5a', 'sakura': '#5e2c3c', 'hayalet': '#26302f', 'sonbahar': '#4a2616', 'lavanta': '#3c3058', 'vaha': '#5a3a1c', 'yagmur': '#2c3a46'}[k], direk='#c9952e', serit=G, top=v['top'] if k in ('mehtap', 'galaksi') else '#ff7a1e', tahtaE='#0d0a10') for k, v in KORSAN.items()}


def korsan(s, tema='mercan', usta=False):
    r = (MELIH if usta else KORSAN)[tema]; tahtaE = r['tahtaE']
    for x, ust, alt in ((-88, -150, 70), (30, -178, 70), (122, -112, 60)):  # direkler
        s.plate(rect(x, K + (ust + alt) / 2, 13, alt - ust, 4), r['direk'], b=5, sh=5, o=3.4, edge=tahtaE)
    s.plate([(30, K - 182), (92, K - 168), (72, K - 154), (94, K - 138), (30, K - 142)], r['flama'], b=5, sh=5, o=3.4, edge='#4a0a08')
    def yelken(x, w, y0, y1, k):  # rüzgârla sağa şişmiş yelken
        ust = [(x - w * .84, K + y0), (x + w * .84, K + y0)]
        sag = spline([ust[1], (x + w + k, K + (y0 + y1) / 2), (x + w, K + y1)], 8)[1:]
        alt = spline([(x + w, K + y1), (x, K + y1 - 18), (x - w, K + y1)], 8)[1:]
        return ust + sag + alt + spline([(x - w, K + y1), (x - w + k, K + (y0 + y1) / 2), ust[0]], 8)[1:-1]
    s.plate(yelken(-88, 56, -124, 10, 12), r['yelken'], b=16, sh=8, o=4.4, edge=r['kenar'], spec=.6)
    s.plate(yelken(122, 42, -84, 14, 10), r['yelken'], b=14, sh=8, o=4.4, edge=r['kenar'], spec=.6)
    s.plate(yelken(30, 82, -134, 22, 14), r['on'], b=20, sh=9, o=4.6, edge=r['kenar'], spec=.7)
    kurukafa(s, 32, K - 66, 1.06)
    govde = [(-186, K + 6), (-150, K + 6), (-138, K + 36), (120, K + 36), (136, K + 14), (196, K - 2)] + spline([(196, K - 2), (172, K + 74), (128, K + 128), (0, K + 142), (-120, K + 130), (-168, K + 76), (-186, K + 6)], 12)[1:-1]
    s.plate(govde, r['govde'], b=26, sh=10, o=5, edge=tahtaE, spec=.5, tex=tahta(22, .3))
    s.line([(-168, K + 66), (0, K + 74), (170, K + 58)], r['serit'], 8, 1, lit=.3)
    for x in (-104, -44, 16, 76):
        s.plate(rect(x, K + 98, 34, 27, 5), r['top'], b=4, sh=0, o=3, edge=r['serit'])
        s.dome(x, K + 98, 9, '#6b7a8d', 2, 0)
    if tema in ('kutup', 'hayalet', 'atlantis'):  # ışıyan gövde ve fenerler
        c = {'kutup': '#5ff0b4', 'hayalet': '#7dffb4', 'atlantis': '#ffd27a'}[tema]
        s.glow([(-180, K + 30), (0, K + 40), (186, K + 24)], c, 5, .5)
        for x in (-150, 164): s.orb(x, K + 6, 15, c)
    elif tema == 'sakura':  # yelkenlere konmuş çiçekler
        for x, y, z in ((-116, -88, 9), (-66, -22, 8), (-26, -112, 10), (92, -96, 9), (96, -4, 8), (-24, 2, 7), (140, -50, 8)): s.plate(yildiz(x, K + y, z, .55, 5), '#fff4f6', b=2, sh=0, o=1.6, edge='#a84a6c')
    if tema == 'mehtap':  # hayalet gemi: yelkenler ve gövde hafifçe ışır
        s.glow([(-180, K + 30), (0, K + 40), (186, K + 24)], '#6ff5ff', 5, .55); s.glow([(30, K - 176), (30, K - 140)], '#6ff5ff', 7, .5)
        for x in (-150, 164): s.orb(x, K + 6, 15, '#8df8ff')
    elif tema == 'buzul':  # küpeşteden sarkan buzlar, yelken üstünde kar
        for i, x in enumerate(range(-160, 170, 22)):
            h = (34, 20, 44, 26, 38)[i % 5]; s.plate([(x - 10, K + 34), (x + 10, K + 34), (x, K + 34 + h)], '#e9f8ff', b=5, sh=3, o=2, edge='#5a9cc0', spec=1)
        for x, y, w in ((-88, -124, 50), (30, -136, 74), (136, -84, 25)): s.plate(rect(x, K + y, w * 2, 15, 7), '#ffffff', b=6, sh=3, o=2, edge='#7fb4d0')
    elif tema == 'volkan':  # gövdede akkor çatlaklar
        for q in ([(-150, 58), (-122, 84), (-134, 112), (-100, 130)], [(-10, 52), (10, 78), (-6, 118), (16, 138)], [(120, 48), (112, 80), (138, 96), (118, 122)]):
            s.glow([(x, K + y) for x, y in q], '#ff5210', 5, .55); s.line([(x, K + y) for x, y in q], '#ff9a30', 5, 1, lit=0)
    elif tema == 'galaksi':  # yıldızlı yelken
        for x, y, z in ((-112, -92, 6), (-66, -40, 5), (-104, -14, 4), (-20, -108, 5), (92, -112, 6), (88, -14, 5), (-24, -6, 4), (140, -54, 5), (112, -10, 4)): s.plate(yildiz(x, K + y, z * 1.7, .35, 4), '#ffffff', b=1, sh=0, o=0); s.glow(ell(x, K + y, 2), '#bfe6ff', 3, .7, True)
    elif tema == 'gunbatimi':  # fenerler
        for x in (-150, 164): s.orb(x, K + 4, 14, '#ffc46a')
    if not usta:
        return
    s.line([(-176, K + 26), (-140, K + 50), (0, K + 54), (130, K + 48), (184, K + 26)], G, 9, 1, lit=.4)
    for x in (-134, -74, -14, 46, 106):  # zırh perçinleri
        s.dome(x, K + 124 - abs(x) * .06, 6, '#c9d2de', 2, 0)
    s.plate([(170, K + 10), (191, K - 26), (192, K + 32), (160, K + 58)], G, b=8, sh=5, o=4, edge=GD, spec=1)  # mahmuz
    s.plate([(4, K - 112), (6, K - 136), (20, K - 122), (32, K - 142), (44, K - 122), (58, K - 136), (60, K - 112)], G, b=5, sh=4, o=2.8, edge=GD, spec=1)  # taç


def melihgemi(s, tema='mercan'):  # Korsan Melih Tuğra: kızıl yelkenli, altın kaplamalı, zırhlı kalyon
    korsan(s, tema, True)


def yuz(s, ten, y=K - 6):  # kulaklar ve baş
    for d in (-1, 1):
        s.plate(ell(d * 92, y + 8, 21, 27), ten, b=9, sh=5, o=4, edge='#4a220e')
    s.plate(spline([(-92, y - 60), (-94, y + 20), (-66, y + 88), (0, y + 116), (66, y + 88), (94, y + 20), (92, y - 60), (0, y - 100)], closed=True), ten, b=30, sh=8, o=4.6, edge='#4a220e', spec=.35)


def goz(s, x, y, r=17):
    s.plate(ell(x, y, r, r * 1.12), '#ffffff', b=5, sh=0, o=3, edge='#2a140a')
    s.plate(ell(x + 2, y + 2, r * .52), '#2a1a12', b=3, sh=0, o=1)
    s.glow(ell(x - 2, y - 4, r * .16), '#ffffff', 2, .9, True)


def kasif(s):
    s.plate(spline([(-150, K + 186), (-128, K + 122), (-60, K + 96), (60, K + 96), (128, K + 122), (150, K + 186)], 10), '#c79a55', b=18, sh=8, o=4.6, edge='#3f2808')
    s.plate([(-58, K + 100), (0, K + 156), (58, K + 100), (36, K + 86), (-36, K + 86)], '#d8433a', b=9, sh=5, o=4, edge='#4a0a08')
    yuz(s, '#f2bd8c', K + 4)
    for d in (-1, 1):
        goz(s, d * 38, K + 6)
        s.plate(rot(rect(d * 38, K - 22, 42, 10, 4), d * 8, d * 38, K - 22), '#6b3d17', b=4, sh=0, o=2, edge='#3a1c08')
    s.plate(ell(0, K + 38, 17, 15), '#eaa470', b=11, sh=4, o=3, edge='#7a3d18')
    for d in (-1, 1):  # bıyık
        s.plate(spline([(0, K + 56), (d * 30, K + 50), (d * 66, K + 66), (d * 84, K + 50), (d * 70, K + 84), (d * 30, K + 84)], closed=True), '#7d4a1f', b=10, sh=4, o=3.4, edge='#3a1c08')
    # mantar şapka ve gözlük
    s.plate(spline([(-158, K - 42), (-120, K - 66), (0, K - 78), (120, K - 66), (158, K - 42), (110, K - 34), (0, K - 46), (-110, K - 34)], closed=True), '#d9b06a', b=11, sh=9, o=4.6, edge='#4a3210')
    s.plate(spline([(-104, K - 58), (-98, K - 124), (-52, K - 172), (0, K - 182), (52, K - 172), (98, K - 124), (104, K - 58)], 10) + [(0, K - 72)], '#ecc986', b=34, sh=4, o=4.6, edge='#4a3210', spec=.5)
    s.plate(spline([(-106, K - 60), (-104, K - 86), (0, K - 102), (104, K - 86), (106, K - 60)], 8) + spline([(106, K - 60), (0, K - 76), (-106, K - 60)], 8)[1:-1], '#8a5426', b=7, sh=0, o=3.4, edge='#3a1c08')
    s.plate(ell(0, K - 90, 23), '#c9d6e4', b=6, sh=4, o=3.4, edge='#2a3646'); s.orb(0, K - 90, 16, CY)


def kaptan(s):
    s.plate(spline([(-158, K + 186), (-134, K + 120), (-60, K + 92), (60, K + 92), (134, K + 120), (158, K + 186)], 10), '#8f1f26', b=18, sh=8, o=4.6, edge='#330507')
    for d in (-1, 1):
        s.plate([(d * 20, K + 186), (d * 34, K + 104), (d * 62, K + 104), (d * 50, K + 186)], G, b=7, sh=4, o=3.4, edge=GD)
    yuz(s, '#e3a475', K + 6)
    s.plate(spline([(-94, K + 16), (-100, K + 70), (-62, K + 140), (0, K + 176), (62, K + 140), (100, K + 70), (94, K + 16), (60, K + 56), (0, K + 50), (-60, K + 56)], closed=True), '#2b2f3a', b=22, sh=6, o=4.6, edge='#07090e', spec=.4)  # sakal
    s.plate(spline([(-30, K + 84), (0, K + 92), (30, K + 84), (18, K + 104), (-18, K + 104)], closed=True), '#7a1f22', b=5, sh=0, o=3, edge='#07090e')
    s.plate(rect(8, K + 92, 14, 11, 2), G, b=3, sh=0, o=2, edge=GD)
    goz(s, -38, K + 10)
    s.plate(rot(rect(-38, K - 16, 48, 13, 4), 16, -38, K - 16), '#1c1f28', b=4, sh=0, o=2, edge='#07090e')
    s.line([(-96, K - 42), (38, K + 6), (98, K + 26)], '#0c0f16', 9, 1, lit=0)
    s.plate(spline([(12, K - 10), (40, K - 16), (66, K - 4), (62, K + 28), (38, K + 42), (14, K + 24)], closed=True), '#1a1d26', b=9, sh=4, o=3.4, edge='#05060a', spec=.7)
    s.plate(ell(-2, K + 40, 18, 16), '#cf8656', b=11, sh=4, o=3, edge='#5a2a10')
    s.plate(ell(-96, K + 46, 13), G, b=4, sh=3, o=3, edge=GD, hole=ell(-96, K + 46, 6))
    ust = spline([(-176, K - 26), (-150, K - 92), (-96, K - 118), (-50, K - 168), (0, K - 184), (50, K - 168), (96, K - 118), (150, K - 92), (176, K - 26)], 10)
    s.plate(ust + spline([(176, K - 26), (96, K - 52), (0, K - 62), (-96, K - 52), (-176, K - 26)], 10)[1:-1], '#252a36', b=24, sh=9, o=5, edge='#05060a', spec=.6)
    s.line(spline([(-166, K - 34), (-92, K - 62), (0, K - 72), (92, K - 62), (166, K - 34)], 10), G, 9, 1, lit=.4)
    kurukafa(s, 0, K - 128, .8)



def melih(s):  # Korsan Melih Tuğra: kızıl bandana, altın küpe, burma bıyık, yanakta yara
    s.plate(spline([(-162, K + 186), (-138, K + 118), (-60, K + 90), (60, K + 90), (138, K + 118), (162, K + 186)], 10), '#23262f', b=18, sh=8, o=4.6, edge='#07090e')
    s.plate([(-64, K + 98), (0, K + 170), (64, K + 98), (40, K + 84), (-40, K + 84)], '#e9dcbc', b=8, sh=4, o=3.6, edge='#4a3412')
    for d in (-1, 1):
        s.plate(spline([(d * 88, K + 112), (d * 126, K + 104), (d * 156, K + 128), (d * 158, K + 152), (d * 118, K + 140)], closed=True), G, b=10, sh=5, o=3.6, edge=GD, spec=1)
    yuz(s, '#d99a68', K + 6)
    s.plate(spline([(-60, K + 92), (-34, K + 82), (0, K + 90), (34, K + 82), (60, K + 92), (34, K + 134), (0, K + 160), (-34, K + 134)], closed=True), '#17181d', b=13, sh=5, o=4, edge='#05060a', spec=.4)
    s.plate(spline([(-26, K + 84), (0, K + 90), (28, K + 80), (16, K + 104), (-14, K + 104)], closed=True), '#fff6e6', b=4, sh=0, o=3, edge='#3a0f10')
    s.plate(rect(7, K + 94, 11, 13, 2), G, b=3, sh=0, o=1.6, edge=GD)
    for d in (-1, 1):
        goz(s, d * 38, K + 12)
        s.plate(rot(rect(d * 38, K - 14, 54, 15, 5), d * -17, d * 38, K - 14), '#121318', b=4, sh=0, o=2, edge='#05060a')
        s.plate(spline([(0, K + 62), (d * 30, K + 54), (d * 64, K + 70), (d * 96, K + 46), (d * 104, K + 26), (d * 112, K + 50), (d * 84, K + 90), (d * 34, K + 86)], closed=True), '#17181d', b=10, sh=5, o=3.4, edge='#05060a', spec=.5)
    s.plate(ell(0, K + 42, 19, 17), '#c47f50', b=11, sh=4, o=3, edge='#5a2a10')
    s.line([(66, K - 6), (84, K + 34)], '#8f3a2c', 7, 1, lit=0)
    for y in (4, 18):
        s.line([(64, K + y + 4), (86, K + y - 4)], '#8f3a2c', 4, 1, lit=0)
    s.plate(ell(-98, K + 52, 17), G, b=5, sh=4, o=3, edge=GD, hole=ell(-98, K + 52, 8), spec=1)
    s.plate(spline([(98, K - 50), (150, K - 62), (184, K - 30), (156, K - 34), (170, K + 8), (132, K - 16), (100, K - 28)], closed=True), '#9c1722', b=9, sh=6, o=4, edge='#2c0408')
    ust = spline([(-104, K - 22), (-108, K - 88), (-66, K - 152), (0, K - 172), (66, K - 152), (108, K - 88), (104, K - 22)], 12)
    s.plate(ust + spline([(104, K - 22), (50, K - 48), (0, K - 54), (-50, K - 48), (-104, K - 22)], 10)[1:-1], '#c4202d', b=30, sh=8, o=5, edge='#2c0408', spec=.6)
    s.line(spline([(-104, K - 36), (-50, K - 63), (0, K - 70), (50, K - 63), (104, K - 36)], 10), G, 10, 1, lit=.4)
    kurukafa(s, 0, K - 118, .74)


def boynuz(s):  # bereket boynuzu: ağzından elmas dökülür
    p = [(-150, K - 120), (-176, K - 40), (-130, K + 56), (-40, K + 84), (56, K + 26)]
    sp = spline(p, 14)
    w = [12 + 122 * (i / (len(sp) - 1)) ** 1.25 for i in range(len(sp))]
    ust, alt = [], []
    for i, (x, y) in enumerate(sp):
        (x0, y0), (x1, y1) = sp[max(0, i - 1)], sp[min(len(sp) - 1, i + 1)]
        L = math.hypot(x1 - x0, y1 - y0) or 1
        nx, ny = -(y1 - y0) / L * w[i] / 2, (x1 - x0) / L * w[i] / 2
        ust.append((x + nx, y + ny)); alt.append((x - nx, y - ny))
    s.plate(ust + alt[::-1], '#c9822f', b=24, sh=10, o=5, edge='#3d1f06', spec=.8)
    for i in range(6, len(sp) - 5, 7):
        s.line([ust[i], sp[i], alt[i]], '#5a2f0c', 6, .75, lit=.3)
    s.plate(rot(ell(62, K + 22, 26, 76), 32, 62, K + 22), G, b=9, sh=6, o=4.6, edge=GD, spec=1)
    s.plate(rot(ell(68, K + 18, 15, 60), 32, 68, K + 18), '#3d1f06', b=5, sh=0, o=2)
    for x, y, z, c in ((92, K - 26, 1, '#35d6ff'), (140, K + 34, 1.15, '#4be08e'), (86, K + 62, .95, '#ff6ab0'), (136, K + 112, .85, '#35d6ff'), (150, K - 40, .7, '#ffd23a')):
        q = [(x - 34 * z, y - 10 * z), (x - 18 * z, y - 30 * z), (x + 18 * z, y - 30 * z), (x + 34 * z, y - 10 * z), (x, y + 36 * z)]
        s.plate(q, c, b=6, sh=7, o=3.8, edge='#0a2038', spec=1.3)
        s.plate([(x - 34 * z, y - 10 * z), (x - 12 * z, y - 10 * z), (x, y + 36 * z)], mix(c, '#ffffff', .4), b=2, sh=0, o=0, alpha=.8)
        s.plate([(x - 18 * z, y - 30 * z), (x + 18 * z, y - 30 * z), (x + 12 * z, y - 10 * z), (x - 12 * z, y - 10 * z)], mix(c, '#ffffff', .6), b=2, sh=0, o=0, alpha=.85)


def hazine(s):  # hazine çarkı: içinden ne çıkacağı belli olmayan, ağzı açık yıldızlı sandık
    for a in range(-66, 67, 22):
        s.glow([(0, K - 6), (190 * math.sin(math.radians(a)), K - 6 - 190 * math.cos(math.radians(a)))], '#ffd86a', 15, .5)
    s.plate([(-132, K - 34), (-120, K - 116), (-84, K - 146), (84, K - 146), (120, K - 116), (132, K - 34)], '#8a2a8f', b=15, sh=8, o=5, edge='#2a0830')
    s.plate([(-108, K - 40), (-98, K - 104), (-72, K - 124), (72, K - 124), (98, K - 104), (108, K - 40)], '#3a0d44', b=8, sh=0, o=3, edge='#2a0830')
    for d in (-1, 1):
        s.plate([(d * 92, K - 142), (d * 116, K - 118), (d * 130, K - 34), (d * 102, K - 34)], G, b=6, sh=4, o=3.4, edge=GD, spec=.9)
    s.plate(ell(0, K - 16, 118, 44), '#ffcf4a', b=18, sh=0, o=3, edge=GD, spec=1)
    s.plate(yildiz(0, K - 66, 76), '#ffe88a', b=16, sh=9, o=5, edge=GD, spec=1.4)
    s.plate([(-146, K - 4), (146, K - 4), (130, K + 136), (-130, K + 136)], '#b03ab5', b=17, sh=10, o=5, edge='#2a0830')
    for d in (-1, 1):
        s.plate([(d * 92, K - 4), (d * 124, K - 4), (d * 112, K + 136), (d * 82, K + 136)], G, b=7, sh=5, o=3.4, edge=GD, spec=.9)
    s.plate(rect(0, K + 6, 312, 34, 9), G, b=9, sh=6, o=4.4, edge=GD, spec=1)
    s.plate(ell(0, K + 62, 42), G, b=11, sh=8, o=4.4, edge=GD, spec=1)
    s.plate(yildiz(0, K + 64, 27), '#ffffff', b=5, sh=0, o=2.6, edge='#7a1a80')


def carksandigi(s):  # çarkın tema sandığı: deniz mavisi sandık, içinden boya damlaları yükselir
    for a in range(-60, 61, 24):
        s.glow([(0, K - 6), (184 * math.sin(math.radians(a)), K - 6 - 184 * math.cos(math.radians(a)))], '#a8ffe6', 14, .45)
    s.plate([(-132, K - 34), (-120, K - 112), (-84, K - 140), (84, K - 140), (120, K - 112), (132, K - 34)], '#0f7f86', b=15, sh=8, o=5, edge='#04292e')
    s.plate([(-108, K - 40), (-98, K - 100), (-72, K - 118), (72, K - 118), (98, K - 100), (108, K - 40)], '#06383e', b=8, sh=0, o=3, edge='#04292e')
    for d in (-1, 1):
        s.plate([(d * 92, K - 138), (d * 116, K - 114), (d * 130, K - 34), (d * 102, K - 34)], G, b=6, sh=4, o=3.4, edge=GD, spec=.9)
    s.plate(ell(0, K - 16, 118, 42), '#bff5e6', b=18, sh=0, o=3, edge='#0a4a4e', spec=1)
    for x, y, z, c in ((-66, -52, 34, '#ff7a5a'), (66, -52, 34, '#a878f0'), (0, -78, 42, '#ffc83e')):
        s.plate(spline([(x, K + y - z * 1.5), (x + z * .8, K + y - z * .1), (x + z * .55, K + y + z * .75), (x, K + y + z), (x - z * .55, K + y + z * .75), (x - z * .8, K + y - z * .1)], 10, closed=True), c, b=14, sh=6, o=4.2, edge='#14262e', spec=1.2)
    s.plate([(-146, K - 4), (146, K - 4), (130, K + 136), (-130, K + 136)], '#16a0a0', b=17, sh=10, o=5, edge='#04292e')
    for d in (-1, 1):
        s.plate([(d * 92, K - 4), (d * 124, K - 4), (d * 112, K + 136), (d * 82, K + 136)], G, b=7, sh=5, o=3.4, edge=GD, spec=.9)
    s.plate(rect(0, K + 6, 312, 34, 9), G, b=9, sh=6, o=4.4, edge=GD, spec=1)
    s.plate(ell(0, K + 62, 42), G, b=11, sh=8, o=4.4, edge=GD, spec=1)
    s.plate(ell(0, K + 62, 25), '#0f7f86', b=6, sh=0, o=2.6, edge='#04292e', spec=1)


def carksandigi_kapali(s):
    l = [(-146, K - 6)] + spline([(-140, K - 52), (-104, K - 106), (0, K - 122), (104, K - 106), (140, K - 52)]) + [(146, K - 6)]
    s.plate(l, '#1aa5a5', b=32, sh=9, o=5, edge='#04292e', spec=.5)
    s.plate([(-146, K - 4), (146, K - 4), (130, K + 136), (-130, K + 136)], '#16a0a0', b=17, sh=10, o=5, edge='#04292e')
    for d in (-1, 1):
        s.plate([(d * 90, K - 111), (d * 118, K - 96), (d * 124, K - 4), (d * 112, K + 136), (d * 82, K + 136), (d * 92, K - 4)], G, b=7, sh=5, o=3.4, edge=GD, spec=.9)
    s.plate(rect(0, K - 2, 312, 34, 9), G, b=9, sh=6, o=4.4, edge=GD, spec=1)
    s.plate(ell(0, K + 26, 46), G, b=11, sh=8, o=4.4, edge=GD, spec=1)
    for x, y, c in ((-15, 34, '#ff7a5a'), (15, 34, '#a878f0'), (0, 10, '#6ff0d0')): s.plate(ell(x, K + y, 13), c, b=5, sh=0, o=2.6, edge='#14262e', spec=1)


def tema(s):  # tema mağazası: boya paleti ve fırça
    u = []
    for i in range(72):
        a = math.radians(i * 5); q = 1 - .20 * math.exp(-((i * 5 - 38) / 24) ** 2)
        u.append((176 * q * math.cos(a), K + 20 + 146 * q * math.sin(a)))
    s.plate(u, '#d79a56', b=17, sh=11, o=5.5, edge='#3a1c08', spec=.6, hole=ell(74, K + 70, 25, 21), tex=gecis('#e9b473', K - 130, K + 170))
    for x, y, z, c in ((-104, -8, 30, '#ff5a3a'), (-52, -70, 31, '#ffc42e'), (26, -82, 31, '#38d07a'), (-98, 70, 30, '#a55bff'), (-20, 100, 31, '#27b4f5')):
        s.plate(ell(x, K + y, z, z * .88), c, b=13, sh=4, o=3.6, edge='#2a1408', spec=1)
    # fırça: sağ üstten palete iner
    r1 = lambda p: rot(p, 38, 60, K - 40)
    s.plate(r1([(48, K - 206), (72, K - 206), (76, K - 60), (44, K - 60)]), '#2f6cb4', b=9, sh=9, o=4.6, edge='#081a34', spec=.9)
    s.plate(r1(rect(60, K - 40, 42, 46, 6)), G, b=8, sh=6, o=4.2, edge=GD, spec=1)
    s.plate(r1([(41, K - 18), (79, K - 18), (84, K + 16), (62, K + 62), (40, K + 18)]), '#ff6fa8', b=11, sh=6, o=4.2, edge='#5a1034', spec=.7)


def cizme(s):  # çarkın boş dilimi: tabanı ağız gibi açılmış, yamalı, yosunlu eski çizme
    ust = spline([(-116, K - 168), (-40, K - 178), (34, K - 166), (30, K - 60), (44, K - 6), (120, K + 18), (172, K + 62), (168, K + 96)], 12)
    s.plate([(-124, K + 104), (-20, K + 108), (70, K + 128), (156, K + 172), (166, K + 148), (90, K + 104), (-20, K + 84), (-124, K + 84)], '#3b2a1c', b=8, sh=8, o=4.6, edge='#120a04')
    for x, y in ((44, 100), (76, 110), (106, 122), (134, 136)):  # çiviler diş gibi durur
        s.plate([(x - 8, K + y - 6), (x + 8, K + y), (x - 2, K + y - 26)], '#e8eef5', b=3, sh=0, o=2, edge='#2a2018')
    s.plate(ust + [(60, K + 92), (-118, K + 92)], '#a0683a', b=24, sh=9, o=5, edge='#2c1606', spec=.5, tex=gecis('#6e421f', K - 60, K + 110))
    s.plate([(-126, K + 88), (-52, K + 92), (-52, K + 146), (-126, K + 146)], '#2c1e13', b=7, sh=6, o=4.4, edge='#120a04')
    s.plate(spline([(-126, K - 176), (-40, K - 190), (44, K - 176), (46, K - 134), (-40, K - 144), (-124, K - 132)], closed=True), '#c98f54', b=10, sh=6, o=4.4, edge='#2c1606', spec=.6)
    s.plate(rot(rect(-56, K + 14, 78, 70, 8), -9, -56, K + 14), '#4f7fae', b=7, sh=4, o=3.6, edge='#10243a')
    for d in (-1, 1):
        for y in (-12, 16, 42):
            s.line([(-56 + d * 30, K + y), (-56 + d * 50, K + y - d * 4)], '#f3e3bd', 6, 1, lit=0)
    for i in range(3):  # bağcık
        s.line([(-8, K - 112 + i * 38), (32, K - 98 + i * 38)], '#f3e3bd', 8, 1, lit=.2)
    s.plate(spline([(-96, K - 150), (-76, K - 158), (-66, K - 110), (-84, K - 74), (-70, K - 44), (-92, K - 56), (-102, K - 88), (-88, K - 118)], closed=True), '#4fae57', b=7, sh=4, o=3.4, edge='#0e3a18', spec=.6)


def marti(s):  # çarkın hırsızı: gagasında elmasla kaçan martı
    s.plate(spline([(-170, K + 186), (-150, K + 80), (-92, K + 30), (40, K + 40), (96, K + 110), (104, K + 186)], 12), '#f4f8fc', b=26, sh=9, o=5, edge='#1a2a40', tex=gecis('#b6c6d8', K + 80, K + 190))
    s.plate(spline([(-182, K + 186), (-160, K + 96), (-116, K + 66), (-60, K + 110), (-40, K + 186)], 12), '#8fa3ba', b=16, sh=7, o=4.4, edge='#1a2a40')
    s.plate(spline([(-126, K - 40), (-112, K - 128), (-34, K - 172), (52, K - 146), (88, K - 74), (72, K + 14), (0, K + 62), (-90, K + 40)], closed=True), '#ffffff', b=36, sh=8, o=5, edge='#1a2a40', tex=gecis('#cfdbe8', K - 10, K + 70))
    for x, y, a in ((-50, -176, -24), (-22, -190, 0), (8, -186, 22)):
        s.plate(rot(ell(x, K + y, 11, 28), a, x, K + y), '#ffffff', b=7, sh=3, o=4, edge='#1a2a40')
    s.plate([(60, K + 0), (128, K + 6), (112, K + 34), (58, K + 34)], '#d9780f', b=7, sh=4, o=4.4, edge='#4a2204')
    e = [(108, K + 14), (138, K - 10), (178, K - 10), (204, K + 18), (156, K + 78)]
    s.plate(e, '#37c8ff', b=9, sh=6, o=4.6, edge='#06324f', spec=1.2)
    s.plate([(138, K - 10), (178, K - 10), (170, K + 18), (142, K + 18)], '#c4f3ff', b=4, sh=0, o=2, edge='#0e6c9c')
    s.plate(spline([(58, K - 62), (120, K - 58), (172, K - 26), (170, K + 18), (150, K - 6), (100, K + 6), (56, K + 8)], closed=True), '#ffae1f', b=12, sh=6, o=4.6, edge='#4a2204', spec=1)
    for x, r in ((-30, 34), (38, 30)):
        s.plate(ell(x, K - 74, r), '#ffffff', b=5, sh=0, o=4.4, edge='#1a2a40')
        s.plate(ell(x + 12, K - 68, 14), '#10141c', b=3, sh=0, o=1)
        s.plate(ell(x + 17, K - 74, 4.6), '#ffffff', b=1, sh=0, o=0)
    s.plate(rot(rect(-32, K - 110, 78, 18, 6), 14, -32, K - 110), '#33425a', b=5, sh=0, o=3, edge='#10182a')
    s.plate(rot(rect(40, K - 108, 62, 18, 6), -14, 40, K - 108), '#33425a', b=5, sh=0, o=3, edge='#10182a')


def su(s, y):  # binaların altındaki deniz ve rıhtım
    s.plate(rect(0, K + y, 344, 34, 9), '#7f8ea3', b=9, sh=7, o=4.6, edge='#1c2838', spec=.6)
    s.plate(spline([(-186, K + y + 30), (-130, K + y + 14), (-74, K + y + 30), (-18, K + y + 14), (38, K + y + 30), (94, K + y + 14), (150, K + y + 30), (186, K + y + 18)], 8) + [(180, K + y + 62), (-180, K + y + 62)], '#1f9be0', b=10, sh=4, o=4.4, edge='#06324f', spec=.8)


def liman(s):  # liman: çizgili deniz feneri, iskele ve gemi direği
    for d in (-1, 1):
        s.plate([(d * 20, K - 136), (d * 190, K - 180), (d * 190, K - 92)], '#ffe48a', b=4, sh=0, o=0, spec=.3)
    s.plate([(-62, K + 122), (-40, K - 96), (40, K - 96), (62, K + 122)], '#f6f9fd', b=20, sh=9, o=5, edge='#1a2a40')
    for a, b in ((-52, -6), (44, 88)):
        w = lambda y: 40 + (y + 96) / 218 * 22
        s.plate([(-w(a), K + a), (w(a), K + a), (w(b), K + b), (-w(b), K + b)], '#e0403a', b=16, sh=0, o=4, edge='#4d0c0a', spec=.6)
    s.plate(rect(0, K - 104, 116, 22, 7), '#33425a', b=7, sh=6, o=4.4, edge='#0c1524')
    s.plate(rect(0, K - 136, 70, 52, 8), '#ffd75e', b=14, sh=4, o=4.4, edge=GD, spec=1.2)
    s.plate([(-54, K - 160), (0, K - 194), (54, K - 160)], '#e0403a', b=11, sh=5, o=4.6, edge='#4d0c0a', spec=.7)
    s.plate(rect(0, K + 96, 34, 52, 14), '#33425a', b=5, sh=0, o=3.6, edge='#0c1524')
    su(s, 134)


def tersane(s):  # kızakta yapılan gemi gövdesi, iskele ve çekiç
    for x in (-150, 150):
        s.plate(rect(x, K - 6, 20, 262, 4), '#b8743a', b=6, sh=5, o=4, edge='#3a1c08')
    s.plate(rect(0, K - 132, 340, 22, 5), '#c98f4e', b=7, sh=6, o=4, edge='#3a1c08')
    s.plate(spline([(-128, K - 34), (-60, K - 12), (60, K - 12), (136, K - 52)], 10) + spline([(136, K - 52), (110, K + 50), (60, K + 92), (-70, K + 92), (-116, K + 44), (-128, K - 34)], 12), '#a8622c', b=24, sh=9, o=5, edge='#3a1c08', spec=.5, tex=tahta(26, .3))
    s.line(spline([(-120, K + 4), (-50, K + 24), (60, K + 24), (124, K - 12)], 10), G, 9, 1, lit=.4)
    s.plate(rect(0, K - 62, 13, 116, 3), '#7a4a20', b=4, sh=4, o=3.4, edge='#2c1606')
    r = lambda p: rot(p, 36, 62, K - 58)
    s.plate(r(rect(62, K - 24, 24, 150, 7)), '#d79a56', b=8, sh=8, o=4.6, edge='#3a1c08', spec=.5)
    s.plate(r(rect(62, K - 104, 118, 54, 10)), '#9fb4cc', b=13, sh=8, o=4.8, edge='#1c2838', spec=1)
    su(s, 118)


def vinc(s):  # rıhtım vinci: kancasında hediye sandığı
    s.plate([(-124, K + 122), (-104, K - 128), (-56, K - 128), (-36, K + 122)], '#f2b632', b=13, sh=9, o=5, edge=GD, spec=.7)
    for y in (-84, -22, 40):
        s.plate([(-94 - (y + 84) * .07, K + y), (-66 + (y + 84) * .07, K + y), (-62 + (y + 84) * .08, K + y + 38), (-98 - (y + 84) * .08, K + y + 38)], '#5a3608', b=4, sh=0, o=2.6, edge=GD)
    s.plate([(-172, K - 152), (170, K - 190), (178, K - 160), (-172, K - 108)], '#ffc93f', b=10, sh=8, o=5, edge=GD, spec=.9)
    s.plate(rect(-152, K - 106, 58, 56, 8), '#6f86a3', b=10, sh=6, o=4.4, edge='#1c2838')
    s.plate(rect(-72, K - 92, 72, 54, 10), '#e0403a', b=11, sh=6, o=4.6, edge='#4d0c0a', spec=.6)
    s.plate(rect(-62, K - 92, 34, 28, 5), '#9fe4ff', b=5, sh=0, o=3, edge='#0e3a5a', spec=1.1)
    s.plate(rect(112, K - 108, 11, 132, 3), '#8b9bb0', b=3, sh=3, o=3.4, edge='#141e2e')
    s.plate(rect(112, K + 10, 128, 96, 9), '#a8622c', b=11, sh=9, o=5, edge='#3a1c08', tex=tahta(26, .3))
    s.plate(rect(112, K - 34, 138, 30, 8), '#c27a3a', b=10, sh=4, o=4.4, edge='#3a1c08')
    s.plate(rect(112, K + 2, 30, 124, 4), G, b=7, sh=4, o=3.4, edge=GD, spec=.9)
    su(s, 134)


def kule(s):  # fırtına kulesi: taş kule, tepesinde şimşek
    s.plate([(-80, K + 122), (-56, K - 62), (56, K - 62), (80, K + 122)], '#8fa0b8', b=18, sh=9, o=5, edge='#1a2436', tex=gecis('#64748c', K - 40, K + 130))
    for x, y in ((-30, -18), (24, 14), (-34, 52), (36, 76)):
        s.plate(rect(x, K + y, 42, 20, 5), '#a9b9cf', b=4, sh=0, o=2.4, edge='#3a4a63')
    s.plate(rect(0, K + 92, 40, 62, 18), '#22304a', b=5, sh=0, o=4, edge='#0a1220')
    s.plate(rect(0, K - 66, 156, 34, 7), '#6f86a3', b=10, sh=7, o=4.6, edge='#1a2436', spec=.8)
    for x in (-60, 0, 60):
        s.plate(rect(x, K - 92, 34, 30, 5), '#8fa0b8', b=7, sh=3, o=4, edge='#1a2436')
    b = [(24, K - 196), (-58, K - 118), (-10, K - 118), (-30, K - 50), (58, K - 140), (10, K - 140)]
    s.plate(b, '#ffd43a', b=11, sh=8, o=5, edge='#7a4a06', spec=1.3)
    su(s, 134)


def ambar(s):  # ambar: kapısı açık, içi altın dolu depo
    s.plate(rect(0, K + 30, 288, 188, 6), '#b0442f', b=11, sh=9, o=5, edge='#3a0f08', tex=tahta(28, .25))
    s.plate([(-172, K - 58), (-112, K - 146), (112, K - 146), (172, K - 58)], '#5d7087', b=15, sh=9, o=5, edge='#141e2e', spec=.7)
    s.plate(rect(0, K - 62, 352, 20, 6), '#8b9bb0', b=7, sh=5, o=4, edge='#141e2e')
    s.plate(ell(0, K - 100, 27), '#ffd75e', b=7, sh=3, o=4, edge=GD, spec=1)
    s.plate(rect(0, K + 48, 168, 150, 8), '#2a1410', b=6, sh=0, o=5, edge='#1a0804')
    for x, y, r in ((-46, 98, 33), (46, 98, 33), (0, 94, 35), (-24, 56, 30), (26, 54, 30), (2, 20, 27)):
        madeni(s, x, K + y, r, 5)
    for d in (-1, 1):
        s.plate(rect(d * 112, K + 48, 54, 152, 5), '#d9663f', b=7, sh=6, o=4.4, edge='#3a0f08')
        s.line([(d * 92, K - 20), (d * 132, K + 116)], '#f4e3c4', 8, 1, lit=0)
    su(s, 134)


def batarya(s):  # top bataryası: taş siperde altın çemberli top
    for x in (-128, -52, 24, 100):
        s.plate(rect(x + 14, K + 26, 54, 54, 6), '#8fa0b8', b=9, sh=6, o=4.6, edge='#1a2436')
    r = lambda p: rot(p, -24, -20, K - 40)
    s.plate(r([(-140, K - 86), (128, K - 72), (128, K - 8), (-140, K + 6)]), '#3a4558', b=26, sh=10, o=5, edge='#080d16', spec=1.1)
    s.plate(r(ell(-146, K - 40, 28, 42)), '#2b3444', b=14, sh=4, o=4.6, edge='#080d16', spec=.8)
    for x, h in ((-88, 94), (24, 82)):
        s.plate(r(rect(x, K - 40, 24, h, 5)), G, b=8, sh=4, o=3.8, edge=GD, spec=1)
    s.plate(r(rect(128, K - 40, 32, 88, 9)), '#4b5870', b=11, sh=6, o=4.8, edge='#080d16', spec=1.1)
    s.plate(r(ell(146, K - 40, 9, 27)), '#05080e', b=3, sh=0, o=2)
    s.plate(rect(0, K + 84, 336, 92, 8), '#74859c', b=12, sh=9, o=5, edge='#1a2436', tex=gecis('#55657c', K + 50, K + 130))
    for x, y in ((-112, 66), (-30, 66), (58, 66), (-72, 104), (14, 104), (104, 104)):
        s.plate(rect(x, K + y, 68, 27, 5), '#93a4bb', b=5, sh=0, o=2.6, edge='#3a4a63')
    s.plate(ell(-52, K + 22, 44), '#a8622c', b=9, sh=6, o=4.8, edge='#3a1c08'); s.plate(ell(-52, K + 22, 14), G, b=5, sh=2, o=3.4, edge=GD, spec=1)
    su(s, 134)


HEPSI = dict(liman=liman, tersane=tersane, vinc=vinc, kule=kule, ambar=ambar, batarya=batarya, cizme=cizme, marti=marti, tema=tema, melih=melih, melihgemi=melihgemi, boynuz=boynuz, carksandigi=carksandigi, carksandigi_kapali=carksandigi_kapali, hazine=hazine, barut=barut, harita=harita, kalkan=kalkan, dumen=dumen, kasif=kasif, kaptan=kaptan, korsan=korsan, durbun=durbun, kumsaati=kumsaati, muhur=muhur, fener=fener, album=album, pusula=pusula, altincapa=altincapa, inci=inci, disli=disli, amblem=amblem, ayar=ayar, gorev=gorev, gunluk=gunluk, kupa=kupa, madalya=madalya, cark=cark, simsek=simsek, altin=altin, elmas=elmas,
             roket=roket, kese=kese, sandik=sandik, denizalti=denizalti, zincir=zincir, kasa=kasa, bayrak=bayrak, yildiz=yildizs, hesap=hesap)

HEPSI.update({f'{f.__name__}_{k}': (lambda s, f=f, k=k: f(s, k)) for f in (korsan, melihgemi) for k in KORSAN if k != 'mercan'})


def ciz(a):
    ad, out = a
    from PIL import Image
    cv2.setNumThreads(1)
    s = Gemi(7, '#0a1526')
    HEPSI[ad](s)
    im = s.bitir(.8, 400, 800)[200:600]
    Image.fromarray(im, 'RGBA').resize((160, 160), Image.LANCZOS).save(os.path.join(out, ad + '.webp'), quality=92, method=6)
    return ad


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    with ProcessPoolExecutor(10) as ex:
        print(*ex.map(ciz, [(k, sys.argv[1]) for k in (sys.argv[2:] or HEPSI)]))
