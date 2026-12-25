"""21-34: reaktör, neon ve kızıl filo."""
from motor import *

YS, YS2, T1, T2, T3 = '#6cff4a', '#b6ff5a', '#7d8a86', '#4a5653', '#2a3331'


def g21(s):  # hoverkraft
    h = prof([(110, 40), (134, 96), (190, 128), (560, 134), (660, 122), (700, 70)])
    s.plate(h, '#23292b', b=30, sh=0, o=3.2, spec=.5)
    for y in range(150, 690, 22):
        s.bline([(100, y), (140, y + 4)], '#000000', 2, .5)
    d = prof([(150, 40), (190, 88), (240, 102), (640, 102), (664, 88)], False)
    s.plate(d, T1, b=8, flat=True, sh=6, o=2.2)
    s.plate(d, T2, inset=12, b=3, sh=0, o=1.3)
    s.plate(rect(0, 196, 126, 20), '#f2c12e', b=2, sh=2, tex=serit('#1a1d1f', 20), o=1.6)
    s.bridge(0, 278, 104, 94, '#93a19c', lit=YS)
    s.dome(0, 298, 11, '#e6ecf1')
    for x in (-74, 74):
        s.plate(rect(x, 420, 32, 230, 6), T1, b=7, flat=True, sh=7)
        for y in range(330, 530, 32):
            s.plate(ell(x, y, 10), T3, b=3, o=1.1, sh=0); s.glow(ell(x, y, 6), YS, fill=True)
    s.core(0, 420, 32, T1, YS, 5, 8)
    s.turret(-34, 505, 13, T1, 2, 26, 180, YS); s.turret(34, 505, 13, T1, 2, 26, 180, YS)
    for x in (-54, 54):
        s.plate(rect(x, 560, 14, 60, 3), T1, b=4, sh=6)
        s.fan(x, 622, 48, '#f2c12e', 7, T1)
        s.plate(rect(x, 682, 78, 11, 3), T1, b=4, sh=5)
    s.bglow([(118, 220), (122, 560)], YS, 2, .8)


def g22(s):  # raylı top muhribi
    st = [(150, 40), (230, 62), (380, 86), (600, 92), (720, 74), (752, 56)]
    s.both([(70, 380), (138, 470), (142, 640), (112, 690), (66, 660)], T2, b=12, flat=True, sh=0, o=3)
    s.bglow([(98, 440), (124, 486), (126, 630)], YS, 2.2)
    s.plate(prof(st, False), T1, b=15, flat=True, sh=8, o=3)
    s.plate(prof(st, False), T3, inset=12, b=4, sh=0, o=1.4)
    s.both([(10, 22), (30, 40), (32, 470), (10, 470)], '#8d9b97', b=8, flat=True, sh=9, o=2.6)
    s.plate(rect(0, 254, 16, 436), '#0a1210', b=2, sh=0, o=0)
    s.glow([(0, 40), (0, 460)], YS, 7); s.bglow([(8, 44), (8, 462)], YS2, 1)
    for y in range(82, 470, 42):
        s.plate(rect(0, y, 84, 15, 4), T2, b=5, sh=6, o=2)
        s.plate(rect(0, y, 30, 15, 0), '#2f7a28', b=5, sh=0, o=1)
        s.glow([(-10, y), (10, y)], YS2, 3); s.bglow([(26, y), (37, y)], YS, 2)
    s.core(0, 512, 36, '#8d9b97', YS, 6, 8)
    s.bridge(0, 626, 88, 88, '#93a19c', lit=YS)
    for x in (-68, 68):
        s.turret(x, 420, 16, T1, 2, 34, 0, YS); s.vls(x, 560, 26, 84, 2, 6, T1, YS)
    for x in (-46, 0, 46):
        s.nozzle(x, 742, 28, T3, YS, 44)
    s.greeble(prof([(300, 60), (700, 76)], False), 12, [T1, T2], 5, 13, YS)


def g23(s):  # üç reaktörlü kruvazör
    for sx in (-1, 1):
        s.plate([(sx * 96, 236), (sx * 130, 300), (sx * 142, 620), (sx * 118, 700), (sx * 88, 700), (sx * 72, 620), (sx * 72, 320)], T1, b=15, sh=0, o=3)
        s.plate([(sx * 98, 290), (sx * 118, 330), (sx * 126, 610), (sx * 100, 670), (sx * 88, 600), (sx * 86, 340)], T3, b=4, sh=0, o=1.3)
        s.nozzle(sx * 104, 698, 34, T3, YS, 48)
    for y in (400, 560):
        s.plate(rect(0, y, 200, 34, 4), T2, b=8, sh=8)
        s.glow([(-88, y), (88, y)], YS, 3)
    st = [(24, 0), (120, 34), (260, 60), (560, 64), (700, 50), (748, 34)]
    s.plate(prof(st), '#8d9b97', b=18, sh=10, o=3)
    s.plate(prof(st), '#384340', inset=12, b=4, sh=0, o=1.4)
    s.seams(st, [110, 300, 330, 640, 676], longi=(.55,), f=.8)
    s.turret(0, 170, 21, T1, 2, 54, 0, YS)
    s.bridge(0, 262, 84, 76, '#a0aeaa', lit=YS)
    s.core(0, 480, 44, '#8d9b97', YS, 7)
    for a in range(0, 360, 45):
        s.plate(rot(rect(0, 480 - 62, 14, 18, 3), a, 0, 480), '#f2c12e' if a % 90 else T2, b=4, sh=3)
    for x in (-104, 104):
        s.core(x, 480, 23, T1, YS, 5); s.turret(x, 370, 14, T1, 2, 30, 0, YS); s.vls(x, 584, 26, 56, 2, 4, T1, YS)
    s.plate(rect(0, 378, 70, 13), '#f2c12e', b=2, sh=1, tex=serit('#1a1d1f', 14))
    s.plate(rect(0, 620, 54, 70, 8), T1, b=9, flat=True, sh=8); s.dome(0, 606, 13, '#e6ecf1'); s.vls(0, 638, 36, 22, 4, 2, T2, YS)
    s.nozzle(0, 744, 40, T3, YS, 48)


def g24(s):  # altıgen kale
    R = 74
    d = R * math.sqrt(3)
    hexes = [(0, 400 - d), (d * .866, 400 - d / 2), (-d * .866, 400 - d / 2), (d * .866, 400 + d / 2), (-d * .866, 400 + d / 2), (0, 400 + d)]
    s.plate([(0, 90), (50, 170), (50, 640), (24, 720), (-24, 720), (-50, 640), (-50, 170)], T2, b=16, flat=True, sh=0, o=3)
    for x, y in hexes:
        s.plate([(x + a * .94, y + b) for a, b in ngon(0, 0, R + 4, 6, 0)], T1, b=13, flat=True, sh=7, o=3)
        s.plate(ngon(x, y, R - 14, 6, 0), T3, b=4, sh=0, o=1.4)
        s.glow(ngon(x, y, R - 19, 6, 0), YS, 1.8, .9, True)
    s.plate(ngon(0, 400, R + 8, 6, 0), '#93a19c', b=16, flat=True, sh=12, o=3)
    s.core(0, 400, 40, '#a0aeaa', YS, 7, 6)
    s.turret(0, 400 - d, 27, T1, 3, 62, 0, YS, 6); s.turret(0, 400 + d, 27, T1, 3, 48, 180, YS, 6)
    for sx in (-1, 1):
        s.turret(sx * d * .866, 400 - d / 2, 22, T1, 2, 46, sx * 34, YS, 5.5); s.turret(sx * d * .866, 400 + d / 2, 22, T1, 2, 42, sx * 146, YS, 5.5)
        for y in (336, 464):
            s.glow([(sx * 40, 400 + (y - 400) * .6), (sx * 74, 400 + (y - 400) * .8)], YS2, 3)
    s.plate(prof([(70, 0), (110, 30), (190, 46), (204, 30)], False), '#93a19c', b=10, flat=True, sh=9)
    s.glow([(0, 96), (0, 176)], YS, 4); s.bglow([(14, 126), (24, 178)], YS, 1.8)
    s.bridge(0, 652, 70, 66, '#93a19c', lit=YS)
    for x in (-24, 24):
        s.nozzle(x, 722, 32, T3, YS, 50)


def g25(s):  # plazma titanı
    s.both([(70, 300), (150, 380), (190, 540), (168, 560), (128, 520), (120, 640), (74, 650)], T2, b=14, flat=True, sh=0, o=3.2)
    s.bglow([(92, 350), (142, 410), (172, 536)], YS, 3); s.bglow([(94, 420), (112, 500), (106, 620)], YS, 2)
    s.both([(52, 130), (84, 60), (98, 64), (96, 300), (52, 330)], '#8d9b97', b=13, flat=True, sh=6, o=3)
    s.bglow([(76, 104), (78, 290)], YS, 4)
    st = [(150, 40), (230, 72), (400, 100), (610, 104), (710, 78), (742, 58)]
    s.plate(prof(st, False), '#8d9b97', b=18, flat=True, sh=11, o=3.2)
    s.plate(prof(st, False), T3, inset=14, b=4, sh=0, o=1.5)
    s.greeble(prof([(230, 50), (400, 82), (610, 84), (700, 60)], False), 26, [T1, T2, '#5c6a66'], 6, 18, YS)
    s.plate(prof([(28, 26), (52, 36), (330, 40), (352, 30)], False), '#93a19c', b=13, sh=11, o=3)
    s.plate(rect(0, 180, 40, 250, 6), '#0a1210', b=3, sh=0)
    s.glow([(0, 62), (0, 300)], YS, 14); s.bglow([(15, 66), (15, 300)], YS2, 1.6)
    for y in range(74, 320, 46):
        s.plate(rect(0, y, 92, 14, 4), T1, b=5, sh=6, o=2)
        s.bglow([(18, y), (38, y)], YS, 2.4)
    s.orb(0, 34, 22, YS, 0)
    s.core(0, 412, 52, '#a0aeaa', YS, 8, 8)
    for a in range(0, 360, 60):
        s.plate(rot([(-9, 412 - 92), (9, 412 - 92), (6, 412 - 62), (-6, 412 - 62)], a, 0, 412), '#a0aeaa', b=4, sh=5)
    s.bridge(0, 566, 100, 92, '#a0aeaa', lit=YS)
    for x in (-74, 74):
        s.turret(x, 500, 19, T1, 2, 44, 0, YS, 5); s.turret(x, 600, 17, T1, 2, 34, 180, YS)
    s.vls(0, 652, 84, 40, 8, 4, T1, YS)
    for x, w in ((-54, 34), (0, 46), (54, 34)):
        s.nozzle(x, 736, w, T3, YS, 56)


C, C2, K1, K2, K3 = '#1fc8ff', '#8ae9ff', '#3a4660', '#232c40', '#151b29'


def g26(s):  # neon önleyici
    w = [(0, 30), (30, 170), (74, 400), (168, 640), (150, 690), (70, 650), (40, 700), (0, 690)]
    s.plate(w + mir(w)[::-1], K1, b=18, flat=True, sh=0, o=3)
    v = [(0, 90), (20, 190), (62, 410), (140, 630), (66, 620), (34, 670), (0, 660)]
    s.plate(v + mir(v)[::-1], K3, b=5, sh=0, o=1.4)
    s.bglow([(4, 60), (30, 190), (72, 410), (156, 640)], C, 3.4)
    for i in range(4):
        s.bglow([(28 + i * 16, 330 + i * 62), (36 + i * 21, 400 + i * 58), (30 + i * 12, 470 + i * 44)], C, 1.8, .9)
    s.both([(70, 500), (128, 628), (74, 606)], K1, b=6, flat=True, sh=5)
    s.plate(prof([(120, 0), (220, 20), (420, 34), (600, 30), (670, 16)], False), '#4c5b7a', b=14, flat=True, sh=11, o=2.4)
    s.plate([(0, 224), (15, 270), (17, 340), (0, 372), (-17, 340), (-15, 270)], '#0f6f9e', b=10, sh=0, spec=1.3)
    s.glow([(0, 384), (0, 600)], C, 4); s.bglow([(14, 400), (18, 500), (12, 610)], C, 1.4)
    for x in (-22, 22):
        s.nozzle(x, 690, 32, K2, C, 80)
    for x in (-108, 108):
        s.nozzle(x, 668, 20, K2, C, 46); s.plate(rect(x, 560, 7, 90, 2), '#4c5b7a', b=3, sh=5); s.glow([(x, 516), (x, 540)], C, 2.4)


def g27(s):  # ikiz bıçak
    for sx in (-1, 1):
        p = [(sx * 86, 24), (sx * 112, 200), (sx * 134, 420), (sx * 118, 620), (sx * 96, 716), (sx * 60, 700), (sx * 50, 560), (sx * 62, 380), (sx * 66, 200)]
        s.plate(p, K1, b=17, flat=True, sh=0, o=3)
        s.plate([(sx * 87, 110), (sx * 100, 220), (sx * 116, 420), (sx * 102, 610), (sx * 88, 676), (sx * 70, 660), (sx * 66, 560), (sx * 78, 380), (sx * 78, 210)], K3, b=5, sh=0, o=1.4)
        s.glow([(sx * 86, 46), (sx * 108, 205), (sx * 129, 420), (sx * 114, 616)], C, 3.2)
        s.glow([(sx * 88, 170), (sx * 94, 300), (sx * 88, 330), (sx * 100, 420), (sx * 90, 520), (sx * 84, 640)], C, 2)
        for y in (260, 350, 470, 560):
            s.plate(ngon(sx * 96, y, 11, 6), '#4c5b7a', b=4, sh=4, o=1.4); s.glow(ngon(sx * 96, y, 4.5, 6), C2, fill=True)
        s.nozzle(sx * 80, 712, 36, K2, C, 66)
    for y, h in ((300, 22), (560, 30)):
        s.plate([(-74, y - h), (74, y - h), (62, y + h), (-62, y + h)], K2, b=8, flat=True, sh=7, o=2.4); s.glow([(-60, y), (60, y)], C, 3)
    s.plate(prof([(190, 0), (270, 30), (380, 44), (540, 40), (650, 22), (680, 10)], False), '#4c5b7a', b=15, flat=True, sh=12, o=2.8)
    s.plate([(0, 236), (15, 280), (0, 318), (-15, 280)], '#0f6f9e', b=9, sh=0, spec=1.3)
    s.core(0, 432, 31, '#5b6c90', C, 7, 6)
    s.glow([(0, 500), (0, 640)], C, 4); s.bglow([(14, 500), (18, 570), (10, 640)], C, 1.5)


def g28(s):  # dört kanatlı kruvazör
    for y, L, a in ((300, 150, 0), (500, 168, 0)):
        p = [(40, y - 40), (40 + L * .55, y + 6), (28 + L, y + 86), (20 + L, y + 104), (40 + L * .4, y + 74), (40, y + 64)]
        s.both(p, K1, b=12, flat=True, sh=6, o=3)
        s.bglow([(46, y - 28), (40 + L * .55, y + 14), (24 + L, y + 90)], C, 3)
        for f in (.25, .45, .65):
            s.bglow([(44 + L * f, y - 6 + 60 * f), (44 + L * f, y + 30 + 42 * f)], C, 1.8)
        s.plate(rect(28 + L - 10, y + 60, 9, 76, 3), '#4c5b7a', b=4, sh=5); s.plate(rect(-(28 + L - 10), y + 60, 9, 76, 3), '#4c5b7a', b=4, sh=5)
        s.bglow([(18 + L, y + 26), (18 + L, y + 46)], C2, 2.4)
    st = [(22, 0), (120, 26), (240, 52), (420, 64), (620, 58), (720, 40), (742, 30)]
    s.plate(prof(st, False), '#4c5b7a', b=17, flat=True, sh=11, o=3)
    s.plate(prof(st, False), K3, inset=12, b=4, sh=0, o=1.4)
    s.greeble(prof([(220, 32), (420, 46), (620, 42), (700, 30)], False), 20, [K1, K2, '#4c5b7a'], 5, 13, C)
    s.plate(prof([(90, 0), (150, 14), (330, 24), (350, 14)], False), '#5b6c90', b=8, flat=True, sh=7)
    s.glow([(0, 120), (0, 250)], C, 3.4)
    s.bridge(0, 350, 74, 78, '#5b6c90', '#0f6f9e', C)
    for y in (446, 520, 594):
        s.core(0, y, 17, '#5b6c90', C, 4, 8)
        s.bglow([(26, y), (46, y)], C, 2.4)
    s.turret(0, 230, 16, '#4c5b7a', 2, 42, 0, C)
    for x in (-26, 26):
        s.nozzle(x, 736, 38, K2, C, 58)


def g29(s):  # halka gemisi
    s.ring(0, 420, 172, 172, C, 15, part='all', metal=K1)
    for a in range(0, 360, 30):
        s.plate(rot(rect(0, 420 - 164, 26, 34, 5), a, 0, 420), '#4c5b7a', b=7, flat=True, sh=5)
        s.glow(rot([(0, 420 - 172), (0, 420 - 156)], a, 0, 420), C2, 3)
    for a in (45, 135, 225, 315):
        s.plate(rot(rect(0, 420 - 106, 22, 96, 4), a, 0, 420), K2, b=7, flat=True, sh=6, o=2.4); s.glow(rot([(0, 420 - 150), (0, 420 - 70)], a, 0, 420), C, 2.4)
    st = [(20, 0), (110, 26), (240, 50), (420, 70), (600, 54), (700, 48), (738, 34)]
    s.plate(prof(st, False), '#4c5b7a', b=18, flat=True, sh=13, o=3)
    s.plate(prof(st, False), K3, inset=12, b=4, sh=0, o=1.4)
    s.greeble(prof([(150, 22), (420, 52), (700, 30)], False), 22, [K1, K2, '#4c5b7a'], 5, 14, C)
    s.bglow([(3, 50), (22, 116), (44, 242)], C, 2.6); s.bglow([(46, 600), (40, 700)], C, 2.6)
    s.plate(prof([(140, 0), (190, 18), (280, 28), (300, 18)], False), '#5b6c90', b=9, flat=True, sh=8)
    s.plate([(0, 176), (11, 206), (12, 246), (-12, 246), (-11, 206)], '#0f6f9e', b=6, sh=0, spec=1.3)
    s.core(0, 420, 46, '#5b6c90', C, 9)
    s.ring(0, 420, 64, 64, C2, 2)
    s.bridge(0, 560, 66, 66, '#5b6c90', '#0f6f9e', C)
    s.turret(0, 640, 15, '#4c5b7a', 2, 34, 180, C)
    for x in (-24, 24):
        s.nozzle(x, 734, 34, K2, C, 58)


R, R2, B1, B2, B3 = '#ff2a24', '#ff8a4a', '#46262c', '#2b171b', '#180f13'


def g31(s):  # kızıl yırtıcı
    w = [(44, 470), (120, 330), (176, 190), (190, 200), (178, 400), (120, 560), (46, 630)]
    s.both(w, B1, b=15, flat=True, sh=0, o=3)
    s.bglow([(60, 470), (128, 346), (180, 206)], R, 3.4); s.bglow([(66, 580), (118, 530), (166, 400)], R, 2)
    for f in (0, 1, 2):
        s.bline([(76 + f * 30, 440 - f * 56), (84 + f * 30, 560 - f * 58)], '#000000', 2, .6)
        s.both([(70 + f * 32, 600 - f * 56), (84 + f * 32, 644 - f * 50), (92 + f * 32, 570 - f * 54)], '#7a2229', b=5, sh=4, o=1.8)
    s.both([(26, 640), (92, 716), (84, 756), (22, 710)], B1, b=10, flat=True, sh=6, o=2.8); s.bglow([(36, 664), (80, 722)], R, 2.4)
    st = [(20, 0), (90, 22), (210, 40), (380, 60), (560, 56), (700, 34), (724, 26)]
    s.plate(prof(st, False), '#7a2229', b=17, flat=True, sh=12, o=3)
    s.plate(prof(st, False), B3, inset=12, b=4, sh=0, o=1.4)
    s.greeble(prof([(210, 24), (380, 44), (560, 40), (690, 24)], False), 20, [B1, B2, '#5c2329'], 5, 13, R)
    s.plate(prof([(76, 0), (160, 16), (300, 26), (330, 0)], False), '#97282d', b=9, flat=True, sh=7)
    s.both([(6, 176), (20, 196), (20, 214), (6, 204)], '#7a0f0c', b=3, sh=0, spec=1); s.bglow([(8, 184), (18, 200)], R2, 2.4)
    s.core(0, 420, 27, '#97282d', R, 6, 6)
    s.glow([(0, 474), (0, 650)], R, 4)
    for y in (500, 540, 580, 620):
        s.bglow([(4, y), (20, y - 14)], R, 2)
    for x in (-20, 20):
        s.nozzle(x, 720, 32, B2, R, 64)


def g32(s):  # akrep
    for sx in (-1, 1):
        arm = spline([(sx * 50, 330), (sx * 112, 288), (sx * 142, 210), (sx * 128, 150)])
        for i, (x, y) in enumerate(arm[::7]):
            s.plate(ngon(x, y, 21, 7, i * 9), B1, b=9, flat=True, sh=5, o=2.6)
        s.glow(arm, R, 3)
        s.plate(spline([(sx * 104, 168), (sx * 90, 104), (sx * 112, 30), (sx * 120, 84), (sx * 130, 126), (sx * 152, 116), (sx * 168, 40), (sx * 182, 112), (sx * 160, 176), (sx * 130, 190)], closed=True),
                '#7a2229', b=13, sh=7, o=3)
        s.glow(spline([(sx * 106, 140), (sx * 105, 90), (sx * 111, 52)]), R, 2.4); s.glow(spline([(sx * 160, 146), (sx * 172, 110), (sx * 169, 62)]), R, 2.4)
        for y, L in ((380, 100), (450, 108), (520, 96)):     # bacaklar
            s.plate([(sx * 48, y - 12), (sx * (48 + L * .7), y - 32), (sx * (54 + L), y + 34), (sx * (44 + L * .7), y - 4), (sx * 48, y + 14)], B1, b=8, flat=True, sh=6, o=2.4)
            s.glow([(sx * 56, y), (sx * (46 + L * .7), y - 17), (sx * (50 + L), y + 18)], R, 1.8)
    for i, (y, w) in enumerate(((650, 22), (612, 34), (566, 48), (514, 60), (456, 68), (396, 70))):
        s.plate([(-w * .8, y - 34), (w * .8, y - 34), (w, y), (w * .7, y + 32), (-w * .7, y + 32), (-w, y)], mix(B1, '#97282d', i / 6), b=13, flat=True, sh=8, o=2.8)
        s.glow([(-w * .5, y + 22), (w * .5, y + 22)], R, 2.4)
    s.plate(prof([(206, 14), (244, 46), (310, 66), (368, 62), (392, 40)]), '#97282d', b=24, sh=12, o=3)
    s.plate(prof([(232, 0), (262, 20), (330, 26), (372, 0)]), '#c23a38', b=10, sh=6, o=1.8)
    s.bglow([(28, 276), (46, 296), (40, 306), (26, 292)], R2, fill=True)
    for x in (12, 24):
        s.bglow(ell(x, 236 + x * .4, 3.6), R, fill=True)
    s.core(0, 452, 23, '#97282d', R, 6)
    s.nozzle(-34, 634, 20, B2, R, 40); s.nozzle(34, 634, 20, B2, R, 40)
    for i, (x, y) in enumerate(((0, 680), (0, 704), (0, 726))):
        s.plate(ell(x, y, 15 - i * 2, 15), '#7a2229', b=9, sh=4, o=2.2)
    s.plate([(0, 786), (-15, 742), (0, 730), (15, 742)], '#c23a38', b=8, sh=5, o=2.2); s.glow([(0, 740), (0, 778)], R2, 3)


def g33(s):  # lav kalesi
    r = np.random.default_rng(7)
    pts = [(w * r.uniform(.88, 1.12), y) for y, w in ((26, 8), (80, 40), (150, 84), (230, 110), (310, 142), (400, 150), (490, 158), (580, 134), (660, 112), (720, 70), (752, 24))]
    h = pts + [(-x * r.uniform(.94, 1.06), y) for x, y in reversed(pts)]
    s.plate(h, '#45353a', b=34, sh=0, o=3.4, tex=kaya(4, 64, '#ff5a18', 3.4, .5), spec=.25)
    g = hucre(4, 64)
    s_ = s._box(h, 1); x0, y0, x1, y1 = s_     # lav damarları ışık saçar
    Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    e, _ = g(X / 2 - CX, Y / 2)
    m = np.clip(1 - e / 3.4, 0, 1) * (cv2.erode(s._mask(h, s_), np.ones((21, 21))) > .5)
    np.maximum(s.em[y0:y1, x0:x1], hx('#ff4a10') * m[..., None] + np.clip(m - .6, 0, 1)[..., None] * .8, out=s.em[y0:y1, x0:x1])
    for x, y, z, a in ((132, 240, 60, 40), (158, 380, 70, 62), (160, 520, 66, 100), (124, 650, 60, 138)):
        s.bshard(x, y, z * .5, z, a, '#5a4449', k=0, sh=5)
    s.plate(prof([(120, 0), (180, 34), (300, 52), (560, 56), (660, 30), (680, 0)], False), '#5e3a38', b=18, flat=True, sh=12, o=3)
    s.plate(prof([(120, 0), (180, 34), (300, 52), (560, 56), (660, 30), (680, 0)], False), B3, inset=13, b=4, sh=0, o=1.4)
    s.core(0, 400, 38, '#7c4a42', '#ff5a18', 8, 8)
    for y, a in ((220, 0), (560, 180)):
        s.turret(0, y, 24, '#7c4a42', 3, 56, a, '#ff7a28', 6)
    s.bridge(0, 306, 70, 60, '#7c4a42', '#7a1d0c', '#ff7a28')
    s.glow([(0, 470), (0, 530)], '#ff7a28', 5); s.bglow([(18, 470), (24, 530)], '#ff5a18', 2.4)
    for sx in (-1, 1):
        s.core(sx * 96, 330, 15, '#5e3a38', '#ff5a18', 4, 6); s.core(sx * 98, 510, 15, '#5e3a38', '#ff5a18', 4, 6)
    for x in (-40, 0, 40):
        s.nozzle(x, 736, 32, B2, '#ff5a18', 50)


def g34(s):  # iblis zırhlısı
    for x, y, h, a in ((140, 250, 110, 8), (164, 400, 130, 4), (150, 560, 110, -6), (118, 680, 80, -14)):
        s.bshard(x, y, 30, h, a, '#6e1a20', k=0, sh=0, edge='#1a0508')
        s.bglow(rot([(x, y - h * .36), (x, y + h * .32)], a, x, y), R, 3)
    s.both(spline([(34, 196), (78, 130), (70, 34), (104, 100), (108, 180), (74, 250)], closed=True), '#c23a38', b=14, sh=0, o=3)
    s.bglow(spline([(60, 200), (88, 140), (82, 76)]), R, 2.6)
    for y, L in ((330, 74), (420, 84), (510, 80), (596, 64)):
        s.both([(60, y - 30), (62 + L, y - 58), (56 + L * .62, y + 4), (58, y + 32)], B1, b=11, flat=True, sh=6, o=2.8)
        s.bglow([(66, y), (56 + L * .8, y - 40)], R, 2.6)
    st = [(56, 0), (130, 28), (230, 60), (400, 82), (600, 74), (700, 50), (736, 34)]
    s.plate(prof(st, False), '#7a2229', b=19, flat=True, sh=13, o=3.2)
    s.plate(prof(st, False), B3, inset=13, b=4, sh=0, o=1.5)
    s.greeble(prof([(230, 40), (400, 62), (600, 56), (700, 34)], False), 28, [B1, B2, '#5c2329'], 6, 16, R)
    s.plate(prof([(92, 0), (150, 20), (240, 40), (288, 26), (304, 0)], False), '#a52c30', b=13, flat=True, sh=10, o=2.6)
    s.both([(10, 196), (32, 214), (30, 232), (12, 220)], '#2a0506', b=2, sh=0, o=1.6); s.bglow([(13, 203), (29, 217), (27, 226), (14, 215)], R2, fill=True)
    s.glow([(0, 112), (0, 176)], R, 4)
    s.core(0, 396, 46, '#97282d', R, 9, 8)
    for a in range(0, 360, 45):
        s.plate(rot([(0, 396 - 92), (8, 396 - 66), (-8, 396 - 66)], a, 0, 396), '#c23a38', b=4, sh=5, o=1.8)
    s.turret(0, 520, 24, '#97282d', 3, 50, 180, R, 6)
    s.core(0, 636, 18, '#97282d', R, 5, 6)
    for x in (-36, 0, 36):
        s.nozzle(x, 730, 32, B2, R, 58)
