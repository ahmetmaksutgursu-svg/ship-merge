"""81-90: siber filo, güneş sistemi filosu."""
from parca import *

KA, GR, MO, CY, YE = '#1a1826', '#383548', '#ff2e9a', '#28f0ff', '#b6ff3a'   # siyah, gri, magenta, camgöbeği, yeşil
E = '#07060d'


def devre(s, yol, col, r=3.2, w=2):
    s.bglow(yol, col, w, .95); s.bglow(ell(*yol[-1], r), col, fill=True)


def g81(s):  # neon avcı
    s.both([(26, 330), (70, 300), (176, 560), (186, 690), (140, 640), (26, 650)], KA, b=11, sh=12, o=3, edge=E, spec=.8); s.both([(42, 372), (66, 350), (146, 560), (140, 604), (42, 612)], GR, b=6, sh=0, o=1.6, edge=E)
    s.bglow([(74, 312), (174, 562), (183, 676)], MO, 4.5); s.bglow([(48, 610), (136, 602), (142, 560)], CY, 2.4)
    for k in range(4):
        s.bglow([(52, 440 + k * 36), (84 + k * 14, 440 + k * 36)], [MO, CY][k % 2], 4)
    s.both([(18, 150), (74, 236), (60, 262), (18, 230)], KA, b=8, sh=8, o=2.6, edge=E, spec=.8); s.bglow([(24, 162), (70, 236)], CY, 3)
    st = [(14, 0), (140, 24), (320, 42), (520, 44), (660, 34), (742, 24)]
    gov(s, st, GR, KA, E, ins=8, b=15, smooth=False, spec=.8)
    s.bglow([(3, 40), (22, 150), (39, 320), (40, 520), (32, 650)], MO, 2.6)
    s.plate([(0, 150), (17, 220), (19, 300), (0, 330), (-19, 300), (-17, 220)], '#101a3a', b=9, sh=6, o=2.2, edge=E, spec=1.8); s.glow([(0, 172), (12, 222), (13, 292), (0, 314), (-13, 292), (-12, 222)], CY, 2.4, .95, True)
    s.core(0, 430, 22, KA, MO, 5, 6); s.glow([(0, 480), (0, 610)], CY, 3)
    devre(s, [(8, 500), (24, 516), (24, 560)], CY); devre(s, [(8, 550), (18, 562), (18, 610)], MO)
    s.nozzle(0, 740, 34, KA, MO, 56); s.both(rect(110, 640, 22, 40, 4), KA, b=6, sh=6, edge=E); s.flame(110, 656, 20, 56, CY); s.flame(-110, 656, 20, 56, CY)


def g82(s):  # hologram vatozu
    s.plate(kol([(0, 560), (14, 640), (-14, 700), (6, 770)], 26, 4), KA, b=8, sh=8, o=2.6, edge=E); s.glow(spline([(0, 580), (14, 640), (-14, 700), (6, 764)], 12), CY, 2.8)
    q = spline([(0, 150), (40, 160), (110, 250), (190, 370), (180, 420), (110, 450), (50, 560), (0, 590)], 10)
    P = q + mir(q)[::-1]; s.plate(P, KA, b=17, sh=15, o=3.2, edge=E, spec=.8); s.plate(P, GR, inset=15, b=26, sh=0, o=1.6, edge=E, spec=.6, tex=gecis('#2a1846', 200, 560))
    s.glow(P, CY, 4, .95, True)
    for k in range(5):
        f = .84 - k * .15; s.glow([(x * f, 380 + (y - 380) * f) for x, y in P], mix(CY, MO, k / 4), 2.2, .85, True)
    s.both(kol([(24, 166), (52, 110), (34, 52)], 24, 6), KA, b=8, sh=8, o=2.6, edge=E); s.bglow([(38, 150), (50, 108), (37, 64)], MO, 2.8)
    goz(s, 38, 226, 15, MO, 34); s.plate(ngon(0, 360, 50, 6), KA, b=10, sh=9, o=2.8, edge=E, spec=.9); s.core(0, 360, 27, GR, CY, 7, 6)
    for x, y in ((120, 340), (92, 420), (74, 300)):
        s.both(ngon(x, y, 14, 6), KA, b=5, sh=4, o=1.8, edge=E); s.bglow(ngon(x, y, 8, 6), YE, fill=True)
    s.plate(rect(0, 480, 26, 80, 6), KA, b=6, sh=6, o=2, edge=E)
    for y in range(452, 512, 14):
        s.glow([(-7, y), (7, y)], MO, 3.4)


def g83(s):  # mekanik akrep
    for k, y in enumerate((330, 390, 450, 510)):
        s.both(kol([(46, y), (110, y - 36 + k * 12), (150, y + 6 + k * 12), (166, y + 76 + k * 8)], 17, 5), KA, b=6, sh=7, o=2.2, edge=E, spec=.8); s.bglow(ell(112, y - 34 + k * 12, 5), MO, fill=True); s.bglow([(150, y + 8 + k * 12), (163, y + 64 + k * 8)], CY, 1.8)
    s.both(kol([(40, 280), (112, 276), (140, 208)], 30, 24), GR, b=10, sh=9, o=2.8, edge=E, spec=.8); s.both(ell(114, 272, 17), KA, b=8, sh=5, o=2, edge=E, spec=.8); s.bglow(ell(114, 272, 7), YE, fill=True)
    s.both(spline([(120, 214), (106, 150), (118, 70), (142, 40), (136, 110), (146, 140), (160, 104), (178, 60), (188, 130), (172, 200)], 7, True), KA, b=13, sh=11, o=3, edge=E, spec=.9); s.bglow(spline([(120, 190), (116, 140), (126, 80), (138, 56)], 8), MO, 3); s.bglow(spline([(166, 190), (178, 140), (177, 84)], 8), MO, 3)
    bogum(s, [(0, 540), (0, 640), (40, 716), (96, 706), (104, 640)], 62, 24, 8, GR, KA, MO, ayna=False, edge=E, spec=.8)
    s.plate(rot([(104, 640), (86, 616), (104, 560), (122, 616)], 6, 104, 640), YE, b=8, sh=8, o=2.4, edge=E, spec=1.3); s.orb(105, 616, 11, YE)
    st = [(196, 26), (236, 54), (330, 66), (460, 62), (560, 36), (580, 0)]
    gov(s, st, GR, KA, E, ins=9, b=22, spec=.8)
    for y in (316, 372, 428, 484):
        s.plate([(-56, y - 8), (0, y + 6), (56, y - 8), (54, y + 10), (0, y + 25), (-54, y + 10)], KA, b=6, sh=6, o=2, edge=E, spec=.8); s.glow([(-44, y + 4), (0, y + 16), (44, y + 4)], CY if y % 112 else MO, 2.4)
    for x, y, r in ((14, 226, 7), (30, 238, 5.5), (42, 254, 4.5)):
        s.both(ell(x, y, r + 3), KA, b=3, sh=2, o=1.2, edge=E); s.bglow(ell(x, y, r), MO, fill=True)
    s.core(0, 284, 17, KA, YE, 4, 6)


def g84(s):  # kuantum halkası
    for r, c, a in ((188, MO, 28), (188, CY, -28)):
        s.ring(0, 400, r, 74, c, 9, a, 'back', metal=GR)
    s.both([(40, 560), (120, 640), (112, 736), (44, 690)], KA, b=11, sh=10, o=3, edge=E, spec=.8); s.bglow([(48, 584), (112, 648), (107, 716)], CY, 3)
    st = [(16, 0), (110, 34), (240, 56), (400, 62), (560, 56), (680, 42), (746, 26)]
    gov(s, st, GR, KA, E, b=20, spec=.8)
    s.plate(prof([(60, 0), (110, 17), (190, 26), (226, 0)]), '#101a3a', b=10, sh=7, o=2.4, edge=E, spec=1.8); s.glow(prof([(76, 0), (112, 11), (188, 18), (212, 0)]), MO, 2.2, .9, True)
    for y in (262, 520, 560, 600, 640):
        w = float(np.interp(y, *zip(*st))) * .74; s.glow([(-w, y - 5), (0, y + 7), (w, y - 5)], [CY, MO][(y // 40) % 2], 3)
    s.plate(ell(0, 400, 86), KA, b=15, sh=13, o=3, edge=E, spec=.9)
    for k in range(12):
        q = rot(rect(0, 400 - 71, 20, 10, 2), 30 * k, 0, 400); s.glow(q, [MO, CY, YE][k % 3], fill=True)
    s.core(0, 400, 42, GR, CY, 9)
    for r, c, a in ((188, MO, 28), (188, CY, -28)):
        s.ring(0, 400, r, 74, c, 9, a, 'front', metal=GR)
    for a, c in ((28, MO), (-28, CY)):
        for m in (-1, 1):
            q = rot([(m * 184, 400)], a, 0, 400)[0]; s.plate(ngon(*q, 17, 6), KA, b=6, sh=6, o=2.2, edge=E, spec=.9); s.orb(*q, 12, c)
    for x in (-24, 24):
        s.nozzle(x, 744, 30, KA, CY, 50)


def g85(s):  # siber titan
    s.both([(70, 200), (150, 250), (184, 380), (176, 560), (128, 690), (70, 700)], KA, b=15, sh=14, o=3.4, edge=E, spec=.8); s.both([(84, 250), (138, 284), (166, 386), (158, 550), (116, 660), (84, 664)], GR, b=9, sh=0, o=1.8, edge=E, spec=.6)
    s.bglow([(76, 208), (148, 254), (181, 382), (173, 558), (126, 684)], MO, 4.5)
    for y in (330, 400, 470, 540):
        s.both([(120, y - 22), (186, y - 34), (192, y + 4), (120, y + 20)], KA, b=8, sh=8, o=2.4, edge=E, spec=.8); s.bglow([(132, y - 2), (182, y - 14)], CY, 5)
    s.both(rect(108, 226, 24, 124, 5), GR, b=8, sh=9, o=2.4, edge=E, spec=.9); s.both(rect(108, 160, 15, 40, 3), KA, b=5, sh=5, o=1.8, edge=E); s.bglow([(108, 176), (108, 138)], YE, 5)
    st = [(20, 0), (80, 40), (200, 80), (400, 96), (620, 86), (712, 60), (750, 40)]
    gov(s, st, GR, KA, E, ins=11, b=24, smooth=False, spec=.8)
    s.bglow([(34, 82), (72, 200), (87, 400), (78, 616), (52, 708)], CY, 3)
    # miğfer
    s.plate([(0, 26), (30, 74), (62, 150), (54, 226), (24, 262), (-24, 262), (-54, 226), (-62, 150), (-30, 74)], KA, b=17, sh=10, o=3, edge=E, spec=1)
    s.plate([(0, 20), (12, 60), (9, 150), (-9, 150), (-12, 60)], MO, b=6, sh=6, o=2, edge=E, spec=.8)
    s.both([(10, 176), (50, 154), (46, 188), (14, 200)], '#120418', b=3, sh=0, o=2, edge=E); s.bglow([(17, 182), (45, 165), (42, 184), (18, 193)], CY, fill=True)
    for y in (220, 234, 248):
        s.glow([(-18, y), (18, y)], MO, 3)
    for r, c, n in ((94, KA, 12), (80, GR, 12)):
        s.plate(ngon(0, 416, r, n), c, b=10, sh=11, o=2.8, edge=E, spec=.9)
    for k in range(24):
        s.glow(rot([(0, 416 - 76), (0, 416 - 66)], 15 * k, 0, 416), [MO, CY][k % 2], 4)
    s.core(0, 416, 42, KA, MO, 9); s.glow(ell(0, 416, 57), YE, 2.6, .9, True)
    devre(s, [(46, 510), (60, 530), (60, 590)], CY, 4, 2.6); devre(s, [(28, 520), (40, 540), (40, 610)], MO, 4, 2.6); devre(s, [(10, 524), (20, 540), (20, 630)], YE, 4, 2.6)
    s.vls(0, 672, 84, 36, 6, 2, KA, MO)
    for x, c in ((-44, CY), (0, MO), (44, CY)):
        s.nozzle(x, 748, 34, KA, c, 44)


BE, LC, SO = '#e9edf4', '#24304e', '#ffc23a'
EU = '#0c1226'


def g86(s):  # kuyruklu yıldız (burun taş, arkası alev)
    for x, L, c in ((0, 520, '#5ad8ff'), (34, 440, '#8a7bff'), (-34, 440, '#8a7bff'), (62, 330, '#ff8ad8'), (-62, 330, '#ff8ad8')):
        s.flame(x, 210, 86, L, c)
    for x, y0, y1, c in ((58, 250, 560, '#bff2ff'), (30, 300, 680, '#ffffff'), (84, 230, 460, '#ffb8ea')):
        s.bglow([(x, y0), (x * .45, y1)], c, 3, .9)
    P = [(0, 24), (52, 34), (96, 78), (112, 150), (92, 222), (44, 266), (0, 276), (-48, 262), (-98, 218), (-110, 140), (-88, 74), (-44, 36)]
    s.plate(P, '#7a6f8e', b=36, sh=12, o=3.4, edge='#1a1226', tex=kaya(86, 60, '#7ae8ff', 2.4), spec=.4)
    for x, y, r in ((-46, 104, 21), (40, 86, 15), (56, 190, 19), (-58, 194, 13)):
        s.plate(ell(x, y, r), '#4a4060', b=6, sh=0, o=1.4, edge='#1a1226'); s.orb(x, y, r * .6, '#7ae8ff', 0, .8)
    st = [(120, 0), (170, 30), (280, 42), (420, 40), (520, 28), (560, 14)]
    gov(s, st, BE, SO, EU, ins=7, b=14, spec=.8); s.plate(prof([(160, 0), (190, 18), (240, 22), (262, 0)]), '#1c4a8a', b=9, sh=5, o=2, edge=EU, spec=1.8)
    s.both([(34, 380), (104, 470), (100, 540), (30, 490)], LC, b=9, sh=9, o=2.8, edge=EU, spec=.7); s.bglow([(42, 398), (98, 472)], SO, 2.8)
    s.core(0, 336, 20, SO, '#7ae8ff', 5); s.seams(st, [400, 450, 490], EU, .6, 1.4, .8); s.nozzle(0, 556, 30, LC, '#8ae8ff', 130)


def g87(s):  # Satürn
    B = dict(tilt=-20)
    for r, c, w in ((190, '#f7dca0', 9), (166, '#c79a5e', 8), (145, '#fff0c8', 6)):
        s.ring(0, 360, r, r * .36, c, w, -20, 'back', metal=c)
    s.plate(ell(0, 360, 114), '#e8b46a', b=80, sh=14, o=3.2, edge='#3a2208', spec=.5, amb=.22)
    for y, h, c in ((286, 9, '#fbe3b4'), (314, 13, '#c98848'), (344, 8, '#fbe3b4'), (372, 14, '#d79a58'), (404, 9, '#b87438'), (432, 10, '#f3cf94')):
        w = math.sqrt(max(0, 108 ** 2 - (y - 360) ** 2)); s.plate([(p, q) for p, q in rot(rect(0, y, w * 1.94, h, 4), -4, 0, 360)], c, b=4, sh=0, o=0, alpha=.75, spec=.1)
    s.plate(ell(42, 394, 19, 11), '#a8502a', b=6, sh=0, o=1, edge='#6a2c10')
    for r, c, w in ((190, '#f7dca0', 9), (166, '#c79a5e', 8), (145, '#fff0c8', 6)):
        s.ring(0, 360, r, r * .36, c, w, -20, 'front', metal=c)
    s.plate(prof([(14, 0), (90, 26), (180, 42), (240, 50), (262, 0)]), BE, b=16, sh=13, o=3, edge=EU, spec=.8); s.plate(prof([(70, 0), (110, 14), (160, 20), (184, 0)]), '#1c4a8a', b=8, sh=5, o=2, edge=EU, spec=1.8); s.both([(30, 170), (66, 216), (60, 252), (30, 236)], SO, b=7, sh=6, o=2.2, edge=EU, spec=.8)
    st = [(468, 40), (520, 50), (620, 44), (710, 32), (744, 24)]
    s.both([(34, 540), (110, 620), (118, 724), (34, 668)], LC, b=11, sh=10, o=3, edge=EU, spec=.7); s.bglow([(44, 562), (103, 624), (110, 706)], SO, 3)
    gov(s, st, BE, SO, EU, ins=8, b=14, smooth=False, spec=.8); s.core(0, 540, 22, LC, SO, 5); s.seams(st, [590, 640, 684], EU, .6, 1.5, .8)
    for x, y, r, c in ((150, 200, 15, '#b9c4d6'), (-160, 236, 11, '#e89a6a'), (158, 520, 12, '#8ad0ff')):
        s.dome(x, y, r, c, 2, 6)
    for x in (-15, 15):
        s.nozzle(x, 742, 26, LC, '#8ae8ff', 46)


def g88(s):  # yörünge istasyonu
    for y in (250, 540):
        s.both(rect(74, y, 90, 14, 2), '#aeb8c8', b=4, sh=5, o=1.8, edge=EU, spec=.8)
        s.both(rect(146, y, 82, 176, 4), SO, b=5, sh=11, o=2.8, edge=EU, spec=.8)
        for i in range(3):
            for j in range(7):
                s.both(rect(146 + (i - 1) * 25, y + (j - 3) * 24, 22, 21, 1), '#1c4fb0' if (i + j) % 2 else '#2a6ad8', b=3, sh=0, o=.7, edge='#081a44', spec=1.2)
    s.ring(0, 395, 124, 124, '#ffd27a', 17, 0, 'all', metal=BE)
    for k in range(16):
        q = rot([(0, 395 - 110)], 22.5 * k + 11, 0, 395)[0]; s.plate(ell(*q, 6), '#1c4a8a', b=4, sh=0, o=1.4, edge=EU, spec=1.5); s.glow(ell(*q, 3), '#8ae8ff', fill=True)
    for a in (45, 135, 225, 315):
        s.plate(rot(rect(0, 395 - 70, 17, 74, 2), a, 0, 395), '#aeb8c8', b=5, sh=6, o=1.8, edge=EU, spec=.8)
    st = [(22, 0), (80, 26), (160, 42), (300, 46), (520, 46), (660, 42), (742, 28)]
    gov(s, st, BE, '#aeb8c8', EU, ins=7, b=18, spec=.8)
    s.plate(prof([(50, 0), (84, 15), (134, 24), (166, 0)]), '#1c4a8a', b=10, sh=6, o=2.4, edge=EU, spec=1.8)
    for y in (196, 224):
        s.plate(rect(0, y, 78, 12, 2), SO if y < 200 else '#e2503a', b=4, sh=3, o=1.4, edge=EU)
    s.plate(ell(0, 395, 61), BE, b=17, sh=11, o=3, edge=EU, spec=.9); s.plate(ell(0, 395, 45), '#143a78', b=20, sh=0, o=2.2, edge=EU, spec=2)
    s.plate(spline([(-26, 372), (-4, 364), (6, 384), (-10, 402), (-28, 394)], 8, True), '#4fc06a', b=5, sh=0, o=0); s.plate(spline([(10, 396), (30, 388), (30, 414), (14, 426)], 8, True), '#4fc06a', b=5, sh=0, o=0); s.glow(ell(0, 395, 46), '#8ae8ff', 2.4, .9, True)
    s.plate(ell(0, 580, 35), BE, b=7, sh=9, o=2.4, edge=EU, spec=.8); s.plate(ell(0, 580, 26), '#c2cad8', b=14, sh=0, o=1.2, edge=EU); s.dome(0, 580, 6, '#e2503a', 1.4, 3)
    s.seams(st, [270, 500, 632, 680], EU, .55, 1.5, .84)
    for x in (-20, 20):
        s.nozzle(x, 742, 30, LC, '#8ae8ff', 48)


def g89(s):  # nebula denizanası
    R = s.rng; C = ['#ff7ad8', '#8a7bff', '#5ad8ff', '#ffb86a']
    for i, (x, dx) in enumerate(((14, 26), (40, -22), (66, 30), (92, -16))):
        q = spline([(x, 330), (x + dx, 440), (x - dx * .5, 550), (x + dx * .8, 660 - i * 14), (x * 1.05, 768 - i * 34)], 10)
        s.both(kol(q[::4] + [q[-1]], 17 - i * 2, 3), mix(C[i], '#1a0a3a', .25), b=6, sh=6, o=1.8, edge='#1c0838', spec=.8); s.bglow(q, C[i], 2.4, .95)
        for p in q[6::7]:
            s.bglow(ell(*p, 3.6), '#ffffff', fill=True)
    q = spline([(0, 40), (80, 58), (148, 140), (166, 250), (150, 330), (112, 304), (76, 346), (38, 316), (0, 350)], 9)
    P = q + mir(q)[::-1]; s.plate(P, '#7a3fd0', b=62, sh=16, o=3.4, edge='#1c0838', spec=1, tex=gecis('#e0489a', 60, 340, '#ff9a5a'), amb=.3); s.glow(P, '#ffb8f0', 3, .9, True)
    for f in (.3, .6, .86):
        s.bglow(spline([(6 + 20 * f, 58), (86 * f + 20, 130), (140 * f, 250), (132 * f, 306)], 10), '#ffd0f4', 1.8, .7)
    for _ in range(46):
        x, y = R.uniform(4, 130), R.uniform(80, 300)
        if (x / 150) ** 2 + ((y - 230) / 180) ** 2 < .8:
            s.bglow(ell(x, y, R.uniform(.9, 2.6)), '#ffffff', fill=True)
    s.plate(ell(0, 200, 60), '#2a1058', b=10, sh=8, o=2.6, edge='#1c0838', spec=1); s.orb(0, 200, 52, '#ff8ae0', 10, 1, 4); s.ring(0, 200, 86, 26, '#8ae8ff', 3, -16)
    s.both(ell(92, 176, 13), SO, b=6, sh=5, o=2, edge='#1c0838', spec=1); s.bglow(ell(92, 176, 7), '#fff4c8', fill=True)


def g90(s):  # güneş
    for n, r0, r1, w, c in ((16, 120, 196, 20, '#ff5a1e'), (16, 116, 176, 17, '#ffb02e')):
        for i in range(n):
            a = 360 / n * i + (11.25 if c == '#ffb02e' else 0)
            q = [(-w, 360 - r0), (-w * .5, 360 - (r0 + r1) / 2), (7, 360 - r1), (w * .7, 360 - (r0 + r1) / 2), (w, 360 - r0)]
            s.plate(rot(q, a, 0, 360), c, b=8, sh=8, o=2.4, edge='#4a1000', spec=.8, tex=None)
    st = [(14, 0), (80, 26), (200, 44), (300, 50), (560, 50), (680, 40), (744, 28)]
    s.both([(36, 540), (130, 630), (138, 740), (36, 680)], '#ff7a1e', b=13, sh=11, o=3, edge='#4a1000', spec=.8, tex=gecis('#ffc23a', 540, 740)); s.bglow([(48, 566), (122, 636), (130, 720)], '#fff0a0', 3)
    gov(s, st, '#fff1cf', SO, '#4a1000', b=18, spec=.8)
    s.plate(prof([(48, 0), (90, 14), (156, 24), (184, 0)]), '#d8431a', b=10, sh=6, o=2.2, edge='#4a1000', spec=1.4)
    s.plate(ell(0, 360, 130), '#ffb02e', b=22, sh=15, o=3.4, edge='#4a1000', spec=.9)
    s.plate(ell(0, 360, 112), '#ff7a1e', b=60, sh=0, o=2, edge='#4a1000', tex=kaya(90, 90, '#fff09a', 3, .5), spec=.3, amb=.6); s.orb(0, 360, 92, '#ffc23a', 13, .8, 5); s.glow(ell(0, 360, 113), '#fff0a0', 4, .9, True)
    for i in range(8):
        q = rot([(0, 360 - 121)], 45 * i + 22.5, 0, 360)[0]; s.dome(*q, 7, '#d8431a', 1.6, 3)
    s.core(0, 566, 22, SO, '#ff8a2a', 5)
    for y in (620, 648, 676):
        s.plate([(-34, y - 6), (0, y + 6), (34, y - 6), (32, y + 6), (0, y + 19), (-32, y + 6)], '#d8431a', b=5, sh=4, o=1.6, edge='#4a1000')
    for x in (-22, 22):
        s.nozzle(x, 742, 32, SO, '#ffb03a', 50)
