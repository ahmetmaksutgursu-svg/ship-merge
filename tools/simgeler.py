"""Arayüz simgeleri. Kullanım: python simgeler.py CIKTI_KLASORU"""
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


HEPSI = dict(pusula=pusula, altincapa=altincapa, inci=inci, disli=disli, amblem=amblem, ayar=ayar, gorev=gorev, gunluk=gunluk, kupa=kupa, madalya=madalya, cark=cark, simsek=simsek, altin=altin, elmas=elmas,
             roket=roket, kese=kese, sandik=sandik, denizalti=denizalti, zincir=zincir, kasa=kasa, bayrak=bayrak, yildiz=yildizs, hesap=hesap)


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
        print(*ex.map(ciz, [(k, sys.argv[1]) for k in HEPSI]))
