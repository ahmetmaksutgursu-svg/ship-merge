"""51-60: buhar çağı ve fırtına filosu."""
from parca import *

BK, PR, KO, TA, KR = '#b8653a', '#d9a441', '#5b3a26', '#8a5530', '#efe0bd'   # bakır, pirinç, koyu, tahta, krem
E, KOR = '#2a1708', '#ff9a2e'


def g51(s):  # yandan çarklı vapur
    for y in range(322, 486, 15):
        s.both(rect(98, y, 58, 10, 2), KO, b=3, o=1.4, sh=3, edge=E)
    for q in (98, -98):
        s.plate(rect(q, 404, 74, 206, 22), PR, b=9, o=2.4, sh=9, edge=E, hole=rect(q, 404, 48, 176, 10), spec=.7)
    s.both(rect(68, 404, 40, 26, 5), BK, b=6, sh=6, edge=E)
    s.both(ell(98, 404, 15), PR, b=12, sh=5, edge=E, spec=1)
    st = [(26, 0), (80, 30), (190, 60), (380, 70), (600, 66), (700, 50), (746, 26)]
    gov(s, st, TA, BK, E, tex=tahta(12))
    percin(s, st, range(120, 720, 34), 3.6, PR, .93)
    s.plate(prof([(88, 0), (120, 18), (178, 26), (196, 0)]), PR, b=9, sh=5, edge=E, spec=.9)
    s.plate(rect(0, 420, 84, 400, 16), KR, b=8, flat=True, sh=10, edge=E)
    s.plate(rect(0, 420, 84, 400, 16), BK, inset=8, b=4, sh=0, o=1.2, edge=E)
    s.bridge(0, 262, 82, 70, KR, '#2f8aa0', KOR)
    for y in (350, 424):
        baca(s, 0, y, 26, PR)
    cark(s, 0, 512, 34, PR, 12)
    for y in (574, 598):
        s.plate(rect(0, y, 54, 12, 4), PR, b=4, sh=3, edge=E); s.glow([(-18, y), (18, y)], KOR, 2.2)
    s.both(ell(27, 690, 9), PR, b=9, sh=3, edge=E, spec=1)
    s.fan(0, 716, 26, PR, 6, BK)


def g52(s):  # zeplin
    s.both([(70, 560), (150, 640), (158, 718), (60, 668)], BK, b=11, sh=9, edge=E, spec=.6); s.bline([(78, 590), (146, 690)], E, 2, .7)
    for y in (300, 500):
        s.both(rect(116, y, 56, 13, 3), KO, b=4, sh=6, edge=E)
        s.both(prof([(-44, 0), (-26, 12), (20, 14), (44, 5)]) and [(x + 146, yy + y) for x, yy in prof([(-44, 0), (-26, 12), (20, 14), (44, 5)])], PR, b=10, sh=7, edge=E, spec=.9)
        s.both(rect(146, y - 46, 58, 7, 3), KO, b=3, sh=4, o=1.2, edge=E)
    st = [(24, 0), (60, 46), (160, 92), (330, 112), (520, 98), (660, 54), (738, 14)]
    p = prof(st)
    s.plate(p, KR, b=70, sh=16, o=3, edge=E, spec=.35, amb=.3)
    yy, ww = zip(*st)
    for f in (.3, .66):
        r = np.linspace(40, 726, 60); g = [float(np.interp(y, yy, ww)) for y in r]
        s.both([(a * (f - .09), y) for a, y in zip(g, r)] + [(a * (f + .09), y) for a, y in zip(g[::-1], r[::-1])], '#2b7f86', b=5, o=1.4, sh=1, edge=E, amb=.45)
    for y in (150, 250, 350, 450, 550, 640):
        w = float(np.interp(y, yy, ww))
        s.plate([(-w, y - 5), (0, y - 9), (w, y - 5), (w, y + 5), (0, y + 1), (-w, y + 5)], PR, b=4, o=1.2, sh=2, edge=E, spec=.8)
    s.plate(prof([(20, 0), (52, 36), (84, 50), (96, 0)]), BK, b=16, sh=5, edge=E, spec=.9)
    s.dome(0, 40, 11, PR)
    s.plate(rect(0, 400, 46, 176, 18), KO, b=9, sh=9, edge=E, tex=tahta(9)); s.bridge(0, 352, 44, 54, PR, '#2f8aa0', KOR)
    s.core(0, 446, 17, PR, KOR)
    s.plate([(-9, 560), (9, 560), (15, 742), (-15, 742)], BK, b=7, sh=9, edge=E, spec=.7)
    s.fan(0, 738, 24, PR, 4, BK)


def g53(s):  # saat gemisi
    cark(s, 112, 300, 46, BK, 14, True); cark(s, 122, 496, 56, PR, 16, True); cark(s, 84, 610, 34, BK, 12, True)
    st = [(24, 0), (90, 30), (220, 62), (400, 80), (580, 66), (690, 44), (748, 22)]
    gov(s, st, '#3b4a5a', PR, E, b=22)
    s.seams(st, [130, 175, 640, 676], E, .6, 1.4, .84)
    percin(s, st, list(range(110, 260, 30)) + list(range(560, 720, 30)), 3.6, PR, .92)
    s.plate(prof([(58, 0), (110, 15), (210, 26), (244, 0)]), PR, b=11, sh=6, edge=E, spec=1); s.glow([(0, 96), (0, 214)], KOR, 2.6)
    s.plate(ell(0, 400, 104), PR, b=13, sh=14, o=3, edge=E, spec=.9)
    s.plate(ell(0, 400, 86), KR, b=6, sh=0, o=2, edge=E, amb=.6)
    for i in range(60):
        a = math.radians(6 * i); L = 14 if i % 5 == 0 else 5
        s.line([(78 * math.sin(a), 400 - 78 * math.cos(a)), ((78 - L) * math.sin(a), 400 - (78 - L) * math.cos(a))], '#3a200c', 4 if i % 15 == 0 else 2.6 if i % 5 == 0 else 1, .95, lit=0)
    cark(s, 0, 432, 21, PR, 10)
    s.plate(rot([(-5, 412), (-7, 350), (0, 336), (7, 350), (5, 412)], -58, 0, 400), '#3a200c', b=3, o=1, sh=4)
    s.plate(rot([(-4, 414), (-5, 342), (0, 322), (5, 342), (4, 414)], 62, 0, 400), '#3a200c', b=3, o=1, sh=4)
    s.dome(0, 400, 11, PR); s.glow(ell(0, 400, 95), KOR, 2.4, .8, True)
    s.bridge(0, 556, 62, 58, PR, '#2f8aa0', KOR)
    s.core(0, 646, 18, PR, KOR, 0, 8)
    for x in (-26, 26):
        s.nozzle(x, 744, 26, BK, KOR, 40)


def g54(s):  # mekanik balina
    s.both(kol([(76, 330), (132, 392), (166, 480), (150, 520)], 62, 8), BK, b=14, sh=9, edge=E, spec=.7)
    s.bline([(92, 356), (140, 430), (152, 490)], E, 2, .6)
    s.plate([(0, 668), (44, 690), (126, 664), (168, 706), (120, 752), (40, 742), (0, 766), (-40, 742), (-120, 752), (-168, 706), (-126, 664), (-44, 690)], BK, b=15, sh=10, o=3, edge=E, spec=.7)
    s.bline([(24, 706), (140, 706)], E, 2, .6); s.bline([(24, 720), (112, 734)], E, 2, .5)
    st = [(26, 0), (40, 58), (120, 96), (280, 106), (430, 86), (580, 48), (690, 22), (716, 14)]
    p = prof(st); s.plate(p, PR, b=16, sh=14, o=3, edge=E, spec=.7); s.plate(p, BK, inset=9, b=62, sh=0, o=1.6, edge=E, spec=.5, amb=.3)
    for y in (180, 262, 344, 426, 504, 576, 640):
        yy, ww = zip(*st); w = float(np.interp(y, yy, ww)) * .95
        q = [(-w, y - 8), (-w * .5, y + 6), (0, y + 11), (w * .5, y + 6), (w, y - 8)]
        s.line(q, E, 3, .75); s.line([(a, b - 5) for a, b in q], '#ffd9a0', 1.2, .35, lit=0)
    percin(s, st, range(200, 640, 27), 3.4, PR, .82)
    s.both(kol([(30, 46), (72, 90), (84, 166)], 9, 5), PR, b=4, sh=3, edge=E)
    for x, y in ((74, 206), (80, 286), (66, 372)):
        s.both(ell(x, y, 13), PR, b=6, sh=4, edge=E, spec=.9); s.bglow(ell(x, y, 7), KOR, fill=True)
    goz(s, 70, 136, 14, '#ffd23e', 60)
    s.plate(prof([(150, 0), (190, 22), (440, 30), (500, 0)]), PR, b=9, sh=9, edge=E, spec=.7)
    baca(s, 0, 212, 17, BK, '#9fe8ff'); cark(s, 0, 292, 27, BK, 12); s.core(0, 384, 24, PR, KOR, 4)
    s.plate([(0, 520), (10, 566), (0, 640), (-10, 566)], PR, b=6, sh=7, edge=E, spec=.9)


def g55(s):  # buhar kalesi
    cark(s, 140, 252, 48, PR, 14, True); cark(s, 150, 560, 46, PR, 14, True)
    s.both([(60, 200), (128, 268), (152, 380), (146, 520), (112, 640), (60, 690)], '#4a4f58', b=16, sh=12, o=3, edge=E, spec=.6)
    s.both([(60, 200), (128, 268), (152, 380), (146, 520), (112, 640), (60, 690)], BK, inset=11, b=10, sh=0, o=1.6, edge=E, spec=.6)
    for y in (324, 396, 468, 540):
        s.both(rect(158, y, 34, 24, 4), PR, b=6, sh=6, edge=E); s.both(rect(180, y, 22, 11, 2), '#1d1a1c', b=4, sh=3, o=1.2); s.bglow([(186, y), (191, y)], KOR, 5)
    st = [(20, 0), (70, 34), (180, 66), (400, 84), (600, 74), (700, 52), (752, 30)]
    gov(s, st, '#454c58', PR, E, b=24)
    s.seams(st, [120, 160, 660, 700], E, .6, 1.4, .82); percin(s, st, range(90, 730, 28), 3.8, PR, .92)
    s.plate([(0, 14), (26, 74), (20, 130), (0, 156), (-20, 130), (-26, 74)], PR, b=14, sh=8, o=2.6, edge=E, spec=1)
    s.turret(0, 212, 27, BK, 3, 44, 0, KOR)
    s.both(prof([(-1, 0)] * 2) and rect(108, 330, 36, 36, 8), PR, b=8, sh=6, edge=E)
    for y in (330, 520):
        s.turret(108, y, 19, BK, 2, 30, 18, KOR); s.turret(-108, y, 19, BK, 2, 30, -18, KOR)
    s.plate(ngon(0, 400, 80, 8, -67.5), PR, b=13, sh=13, o=2.8, edge=E, spec=.8)
    s.plate(gear(0, 400, 66, 18, 8), BK, b=6, sh=5, o=1.8, edge=E); s.core(0, 400, 36, PR, KOR, 6)
    for a in range(0, 360, 45):
        q = rot([(0, 400 - 71)], a, 0, 400)[0]; s.plate(ell(*q, 5), KR, b=5, o=1.2, sh=2, edge=E, spec=1)
    s.bridge(0, 520, 74, 66, KR, '#2f8aa0', KOR)
    for x, y in ((-28, 590), (28, 590), (-28, 640), (28, 640)):
        baca(s, x, y, 20, PR)
    s.vls(0, 692, 56, 26, 4, 2, BK, KOR)
    for x in (-34, 0, 34):
        s.nozzle(x, 750, 28, BK, KOR, 38)


LA, LB, CE, SA, EL = '#22345c', '#35528a', '#8fa6c8', '#ffd92e', '#bfe6ff'   # lacivert, mavi, çelik, sarı, elektrik
EF = '#0a1022'


def g56(s):  # yıldırım mızrağı
    s.both([(26, 250), (150, 372), (100, 384), (182, 520), (118, 508), (160, 672), (28, 500)], SA, b=12, sh=11, o=3.2, edge='#5a4200', spec=.7, tex=gecis('#ff9d12', 300, 680))
    s.bglow([(40, 292), (118, 372), (78, 392), (146, 490), (98, 488), (128, 592)], '#fff6b0', 3)
    st = [(18, 0), (120, 20), (300, 40), (480, 46), (640, 34), (742, 16)]
    gov(s, st, LA, CE, EF, ins=8)
    s.seams(st, [180, 230, 590, 640], EF, .6, 1.3, .8)
    s.plate(prof([(40, 0), (110, 10), (210, 17), (250, 0)]), SA, b=8, sh=5, edge='#5a4200', spec=1)
    s.plate([(0, 270), (15, 306), (0, 356), (-15, 306)], '#2fb0ff', b=8, sh=6, spec=1.4, edge=EF)
    s.plate([(9, 392), (-19, 462), (-2, 462), (-11, 534), (21, 446), (3, 446)], SA, b=5, sh=5, o=2, edge='#5a4200', spec=1); s.glow([(4, 408), (-10, 455), (8, 453), (-5, 512)], '#fffbe0', 2.6)
    s.core(0, 590, 17, CE, SA)
    s.nozzle(0, 738, 28, CE, SA, 52)


def g57(s):  # tesla
    P = [(108, 250), (118, 540)]
    s.both(kol([(50, 330), (90, 300), (108, 250)], 22, 14), LB, b=7, sh=7, edge=EF); s.both(kol([(50, 470), (90, 500), (118, 540)], 22, 14), LB, b=7, sh=7, edge=EF)
    st = [(22, 0), (100, 28), (230, 54), (400, 66), (580, 56), (690, 40), (746, 20)]
    gov(s, st, LA, CE, EF)
    s.seams(st, [130, 170, 620, 664], EF, .6, 1.3, .8); s.greeble([(14, 560), (44, 560), (40, 650), (14, 650)], 7, [LB, CE], 6, 14, SA)
    s.plate(prof([(48, 0), (100, 13), (190, 22), (222, 0)]), LB, b=9, sh=5, edge=EF); s.glow([(0, 84), (0, 196)], SA, 2.6)
    for x, y in P:
        for r, c in ((38, CE), (30, '#b8653a'), (23, '#d98a52'), (17, '#b8653a')):
            s.both(ell(x, y, r), c, b=r * .22, sh=6, o=1.7, edge=EF, spec=.8)
        s.both(ell(x, y, 11), '#e8f2ff', b=11, sh=3, edge=EF, spec=1.2); s.bglow(ell(x, y, 34), EL, 2, .9, True); s.orb(x, y, 10, EL); s.orb(-x, y, 10, EL)
    for r, c in ((60, CE), (50, '#b8653a'), (41, '#d98a52'), (32, '#b8653a')):
        s.plate(ell(0, 398, r), c, b=r * .18, sh=9, o=2, edge=EF, spec=.8)
    s.core(0, 398, 20, CE, EL, 5)
    for (x, y) in P:
        simsek(s, (22, 398 + (y - 398) * .12), (x - 10, y), EL, 3, 6, 15); simsek(s, (22, 398), (x - 6, y + 4), '#7cc4ff', 1.6, 7, 20, .8)
    simsek(s, (108, 290), (118, 500), EL, 2.4, 8, 17); simsek(s, (120, 285), (128, 505), '#7cc4ff', 1.4, 9, 20, .8)
    s.bridge(0, 520, 56, 54, CE, '#2f7fd0', SA)
    for x in (-18, 18):
        s.nozzle(x, 742, 26, CE, EL, 46)


def g58(s):  # fırtına bulutu
    for x, y in ((92, 600), (130, 330), (128, 540)):
        simsek(s, (x, y), (x + 34, y + 128), SA, 5, 5, 17)
    for x, y, r, c in ((66, 610, 54, '#59698c'), (120, 540, 58, '#6b7da3'), (142, 430, 56, '#8ea1c4'), (122, 322, 60, '#a9bad8'), (74, 236, 52, '#c2d0e8')):
        bulut(s, x, y, r, c); bulut(s, -x, y, r, c)
    st = [(20, 0), (110, 32), (250, 58), (420, 66), (590, 54), (690, 38), (748, 18)]
    gov(s, st, LA, '#dfe9f8', EF)
    s.seams(st, [140, 184, 640, 676], EF, .6, 1.3, .8)
    s.plate(prof([(44, 0), (106, 14), (196, 23), (230, 0)]), SA, b=10, sh=5, edge='#5a4200', spec=1)
    s.bridge(0, 292, 70, 68, '#dfe9f8', '#2f7fd0', SA)
    s.plate(ell(0, 432, 54), CE, b=11, sh=9, o=2.4, edge=EF, spec=.8); s.plate(ell(0, 432, 42), '#101a34', b=5, sh=0, o=1.5)
    s.plate([(14, 392), (-26, 444), (-3, 444), (-14, 476), (26, 424), (3, 424)], SA, b=6, sh=0, o=2, edge='#5a4200', spec=1); s.glow([(6, 402), (-11, 438), (11, 430), (-5, 462)], '#fffbe0', 3)
    s.glow(ell(0, 432, 48), EL, 2.6, .9, True)
    s.turret(0, 558, 22, CE, 2, 34, 180, SA); s.core(0, 636, 15, CE, SA)
    for x in (-18, 18):
        s.nozzle(x, 744, 24, CE, SA, 42)


def g59(s):  # fırtına kartalı
    for k in range(9):
        tuy(s, 40, 300 + k * 17, 158 - abs(k - 2) * 11, 31, -34 + k * 13, [LB, LA, CE][k % 3], SA if k % 2 == 0 else EL, EF)
    for k in range(5):
        tuy(s, 30, 286 + k * 22, 90 - k * 7, 27, -28 + k * 14, ['#e9f1fc', CE][k % 2], None, EF)
    for k, a in enumerate((74, 82, 90)):
        tuy(s, 6 + k * -2, 600, 150 + k * 10, 32, a, [LA, LB, SA][k], EL, EF)
    st = [(118, 26), (200, 44), (340, 58), (480, 50), (600, 28), (660, 10)]
    p = prof(st); s.plate(p, LB, b=26, sh=13, o=2.8, edge=EF, tex=pul(20, .4))
    s.plate(prof([(48, 10), (72, 38), (120, 48), (178, 46), (222, 22), (238, 0)]), '#f4f8ff', b=22, sh=10, o=2.8, edge=EF, spec=.5)
    for a in (-1, 1):
        for k in range(4):
            s.plate([(a * (12 + k * 9), 196 - k * 9), (a * (22 + k * 9), 200 - k * 12), (a * (20 + k * 8), 240 - k * 14)], '#dbe6f7', b=4, sh=3, o=1.4, edge=EF)
    s.plate([(0, 14), (17, 40), (20, 76), (0, 92), (-20, 76), (-17, 40)], SA, b=12, sh=6, o=2.6, edge='#5a4200', spec=1); s.line([(0, 22), (0, 76)], '#5a4200', 1.6, .6); s.bline([(7, 62), (10, 72)], '#5a4200', 2.4, .9)
    goz(s, 28, 112, 13, SA, 24)
    s.plate(ngon(0, 356, 40, 6), CE, b=9, sh=9, o=2.4, edge=EF, spec=.9); s.core(0, 356, 21, CE, EL, 5)
    for y in (446, 492, 534):
        s.plate([(0, y - 18), (18, y), (0, y + 20), (-18, y)], SA, b=7, sh=5, o=1.8, edge='#5a4200', spec=.9)
    simsek(s, (44, 330), (170, 250), EL, 2.4, 8, 12); simsek(s, (46, 372), (188, 400), EL, 2, 8, 12)


def g60(s):  # çekiç kalesi
    R = '#7fd4ff'
    s.both([(36, 470), (92, 520), (78, 536), (150, 640), (100, 628), (128, 730), (36, 650)], SA, b=11, sh=10, o=3, edge='#5a4200', spec=.8, tex=gecis('#ff9d12', 470, 730)); s.bglow([(46, 500), (72, 528), (60, 544), (116, 620), (84, 614), (100, 672)], '#fff6b0', 2.6)
    st = [(250, 34), (330, 42), (560, 42), (650, 52), (720, 46), (752, 24)]
    gov(s, st, '#5a3a2a', CE, EF, smooth=False, tex=tahta(9))
    for y in range(330, 640, 44):
        s.plate([(-46, y), (46, y + 18), (46, y + 34), (-46, y + 16)], SA if (y // 44) % 2 else CE, b=5, sh=4, o=1.6, edge=EF, spec=.8)
    H = [(-150, 86), (-166, 112), (-166, 232), (-150, 258), (150, 258), (166, 232), (166, 112), (150, 86)]
    s.plate(H, CE, b=20, sh=16, o=3.4, edge=EF, spec=.9); s.plate(rect(0, 172, 236, 142, 12), LB, b=12, sh=0, o=2, edge=EF, spec=.6)
    s.both(rect(142, 172, 24, 176, 6), SA, b=8, sh=7, o=2.2, edge='#5a4200', spec=1); s.both(rect(94, 172, 13, 146, 3), CE, b=5, sh=4, o=1.6, edge=EF)
    s.plate([(0, 22), (32, 82), (-32, 82)], SA, b=12, sh=6, edge='#5a4200', spec=1)
    for x, q in ((66, [(-8, -26), (-8, 26)]), (66, [(-8, -26), (10, -8), (-8, 8), (12, 28)]), (118, [(0, -26), (0, 26)]), (118, [(-9, -10), (0, -24), (9, -10)]), (118, [(-9, 14), (9, 4)])):
        s.bglow([(x + a, 172 + b) for a, b in q], R, 3.4)
    s.plate(ngon(0, 172, 52, 8, -67.5), CE, b=10, sh=8, o=2.4, edge=EF, spec=.9); s.core(0, 172, 30, SA, EL, 6)
    for a, b in (((166, 120), (190, 330)), ((160, 246), (74, 380)), ((140, 256), (170, 420))):
        simsek(s, a, b, EL, 3, 7, 13)
    s.bridge(0, 300, 66, 56, CE, '#2f7fd0', SA); s.core(0, 676, 25, CE, SA, 0, 8)
    for x in (-24, 24):
        s.nozzle(x, 748, 26, CE, EL, 42)
