"""61-70: Viking ve buz filosu, yaşayan orman filosu."""
from parca import *

TH, KT, DE, BZ, BM, KL = '#9a6236', '#5d3820', '#aeb9c6', '#cfefff', '#5fb8ea', '#8fe6ff'
E, EB = '#24140a', '#0d2238'


def kalkan(s, x, y, r, c1, c2, ayna=True):
    """Yuvarlak Viking kalkanı."""
    for q in ((x, -x) if ayna else (x,)):
        s.plate(ell(q, y, r), DE, b=r * .2, sh=5, o=1.8, edge=E, spec=.8)
        s.plate(ell(q, y, r * .84), c1, b=3, sh=0, o=1, edge=E)
        for a in (0, 180):
            s.plate([(q, y)] + ell(q, y, r * .82, n=9, a0=a, a1=a + 90), c2, b=2, sh=0, o=.8, edge=E)
        s.plate(ell(q, y, r * .27), DE, b=r * .25, sh=2, o=1.2, edge=E, spec=1)


def g61(s):  # uzun gemi
    for y in range(300, 610, 38):
        s.both(kol([(58, y), (120, y + 14), (176, y + 34)], 7, 6), TH, b=3, sh=4, o=1.4, edge=E); s.both(rot(ell(182, y + 36, 17, 6), 18, 182, y + 36), KT, b=4, sh=3, o=1.4, edge=E)
    st = [(70, 0), (120, 20), (220, 52), (400, 72), (580, 54), (680, 22), (736, 0)]
    gov(s, st, TH, KT, E, tex=tahta(10, .35))
    for y in range(190, 640, 50):
        w = float(np.interp(y, *zip(*st))); s.plate(rect(0, y, w * 1.62, 11, 2), KT, b=4, sh=4, o=1.4, edge=E, tex=None)
    R = [('#c23a30', '#f2e6cf'), ('#2f62b5', '#f2c23e'), ('#f2c23e', '#7a2a22'), ('#f2e6cf', '#2f62b5')]
    for i, y in enumerate(range(244, 600, 42)):
        w = float(np.interp(y, *zip(*st))); kalkan(s, w * .98, y, 21, *R[i % 4])
    p = [(-116, 300), (-60, 282), (0, 276), (60, 282), (116, 300), (110, 418), (56, 442), (0, 450), (-56, 442), (-110, 418)]
    s.plate(p, '#f2e6cf', b=22, sh=17, o=3, edge=E, amb=.5)
    for i in range(-2, 3, 2):
        a = i * 42; s.plate([(a - 19, 285 + abs(a) * .12), (a + 19, 285 + abs(a) * .12), (a + 18, 444 - abs(a) * .2), (a - 18, 444 - abs(a) * .2)], '#c23a30', b=8, sh=0, o=0, amb=.5)
    s.plate(rect(0, 288, 246, 13, 5), KT, b=5, sh=6, o=1.8, edge=E); s.dome(0, 288, 13, '#d9a441')
    s.plate(kol([(0, 170), (0, 100), (0, 50)], 30, 26), TH, b=11, sh=8, o=2.4, edge=E)
    s.plate(prof([(16, 9), (34, 20), (64, 27), (90, 18), (100, 0)]), '#c9803f', b=12, sh=8, o=2.6, edge=E, spec=.6)
    s.both(kol([(18, 74), (42, 84), (46, 110)], 12, 2), '#f2e6cf', b=4, sh=3, o=1.6, edge=E); goz(s, 13, 62, 9, '#ffcf3e', 40)
    s.plate(kol([(0, 640), (0, 700), (22, 744), (4, 764), (-10, 748)], 24, 7), TH, b=8, sh=7, o=2.2, edge=E)


def g62(s):  # buz kurdu
    C = ['#7f93ad', '#a9bcd2', '#d6e4f2']
    s.plate(kol([(0, 600), (34, 680), (10, 740), (-34, 770)], 66, 10), '#a9bcd2', b=24, sh=10, o=2.8, edge=EB)
    s.plate(kol([(4, 716), (-10, 748), (-36, 771)], 38, 8), '#f1f8ff', b=12, sh=0, o=1.6, edge=EB)
    for y in (330, 540):
        for k in (-17, 0, 17):
            s.both([(134 + k - 7, y - 74), (134 + k + 7, y - 74), (136 + k * 1.2, y - 116)], BZ, b=5, sh=4, o=1.8, edge=EB, spec=1)
        s.both(kol([(48, y), (112, y - 2), (134, y - 56)], 50, 36), C[0], b=17, sh=9, o=2.6, edge=EB)
        s.both(ell(134, y - 66, 29, 24), C[1], b=16, sh=6, o=2.4, edge=EB)
    st = [(190, 40), (260, 78), (360, 84), (480, 66), (600, 62), (680, 26)]
    s.plate(prof(st), C[0], b=36, sh=13, o=3, edge=EB)
    for j, y in enumerate(range(640, 230, -40)):
        w = float(np.interp(y, *zip(*st)))
        for f in (.86, .52, .16):
            s.both([(w * f - 19, y - 30), (w * f + 19, y - 30), (w * f + 6, y + 26)], C[(j + int(f * 6)) % 3], b=8, sh=4, o=1.3, edge='#4a6078')
    H = [(0, 30), (22, 40), (32, 84), (62, 126), (84, 172), (66, 230), (30, 262), (0, 270)]
    s.both([(34, 142), (96, 70), (92, 196)], C[0], b=10, sh=8, o=2.8, edge=EB); s.both([(52, 142), (86, 100), (84, 172)], '#33445c', b=5, sh=0, o=1)
    s.plate(H + mir(H)[::-1], C[1], b=28, sh=12, o=3, edge=EB)
    s.plate([(0, 56), (17, 66), (22, 116), (30, 170), (0, 214), (-30, 170), (-22, 116), (-17, 66)], '#f1f8ff', b=11, sh=4, o=1.4, edge='#4a6078')
    s.plate([(-14, 34), (14, 34), (9, 56), (0, 62), (-9, 56)], '#1b2636', b=7, sh=2, o=1.4, spec=1.2); goz(s, 42, 146, 15, '#38d6ff', 28)
    s.plate(ngon(0, 372, 42, 6), '#4d6688', b=9, sh=8, o=2.4, edge=EB, spec=.9); s.core(0, 372, 22, DE, KL, 5)
    for y, w in ((440, 44), (490, 38), (540, 34)):
        s.plate([(0, y - 24), (w, y), (0, y + 26), (-w, y)], '#4d6688', b=8, sh=6, o=2, edge=EB, spec=.8); s.glow([(-w * .5, y), (0, y + 12), (w * .5, y)], KL, 2.4)


def g63(s):  # çift ağızlı balta
    B = [(30, 196), (70, 178), (132, 110), (172, 176), (186, 290), (172, 404), (132, 470), (70, 402), (30, 384)]
    s.both(spline(B, 10), DE, b=30, sh=15, o=3.2, edge=EB, spec=1, tex=gecis('#6e8198', 90, 520))
    s.both(spline([(44, 220), (84, 206), (122, 166), (136, 290), (122, 414), (84, 374), (44, 360)], 10), '#3d5878', b=9, sh=0, o=2, edge=EB, spec=.6)
    s.bglow(spline([(134, 124), (168, 182), (180, 290), (168, 398), (134, 456)], 10), KL, 3.6)
    for q in ([(74, 250), (104, 230), (104, 350), (74, 330)], [(74, 290), (118, 290)], [(88, 262), (112, 290), (88, 318)]):
        s.bglow(q, KL, 2.8)
    st = [(56, 0), (110, 22), (180, 34), (420, 36), (640, 30), (700, 38), (744, 22)]
    gov(s, st, KT, '#c99a45', E, ins=8, tex=tahta(8, .3))
    for y in range(470, 660, 24):
        s.plate([(-33, y), (33, y + 12), (33, y + 22), (-33, y + 10)], '#8c2f28', b=5, sh=3, o=1.4, edge=E)
    s.plate([(0, 18), (20, 84), (0, 124), (-20, 84)], BZ, b=10, sh=6, o=2.4, edge=EB, spec=1.2)
    s.plate(rect(0, 290, 94, 216, 14), '#c99a45', b=11, sh=10, o=2.8, edge=E, spec=.9); s.plate(rect(0, 290, 94, 216, 14), '#2c3f58', inset=9, b=5, sh=0, o=1.4, edge=E)
    s.core(0, 290, 28, '#c99a45', KL, 5); s.both(ell(30, 214, 7), '#c99a45', b=7, sh=2, o=1.2, edge=E, spec=1); s.both(ell(30, 366, 7), '#c99a45', b=7, sh=2, o=1.2, edge=E, spec=1)
    s.glow([(0, 206), (0, 240)], KL, 3); s.glow([(0, 342), (0, 374)], KL, 3)
    s.core(0, 704, 15, '#c99a45', KL)


def g64(s):  # savaş mamutu
    K = ['#5f3b27', '#7a4e33', '#94633f']
    for y in (330, 590):
        s.both(ell(100, y, 36, 44), K[0], b=20, sh=10, o=2.8, edge=E)
        for k in (-18, 0, 18):
            s.both(ell(100 + k, y - 40, 8, 10), '#e8d9b8', b=6, sh=3, o=1.4, edge=E)
    s.plate(kol([(0, 690), (10, 730), (-6, 768)], 14, 6), K[0], b=5, sh=5, o=2, edge=E)
    st = [(220, 60), (300, 104), (440, 116), (600, 98), (690, 54), (712, 20)]
    s.plate(prof(st), K[1], b=50, sh=15, o=3, edge=E, amb=.3)
    for j, y in enumerate(range(688, 300, -34)):
        w = float(np.interp(y, *zip(*st)))
        for f in (.9, .66):
            s.both([(w * f - 17, y - 26), (w * f + 17, y - 26), (w * f + 8, y + 24)], K[(j + int(f * 10)) % 3], b=7, sh=3, o=1.1, edge=E)
    s.both(kol([(52, 214), (112, 178), (128, 96), (84, 34), (52, 36)], 30, 4), '#f6ead0', b=11, sh=11, o=2.8, edge='#6b5430', spec=.7)
    for t in ((112, 176), (126, 128)):
        s.both(rot(rect(t[0], t[1], 32, 11, 2), 20 if t[1] > 150 else -4, *t), '#d9a441', b=4, sh=3, o=1.6, edge=E, spec=1)
    s.both(spline([(56, 214), (118, 212), (134, 266), (104, 320), (62, 296)], 10), K[0], b=13, sh=8, o=2.6, edge=E)
    s.plate(prof([(140, 26), (170, 58), (232, 72), (290, 52), (318, 0)]), K[2], b=26, sh=11, o=2.8, edge=E)
    bogum(s, [(0, 150), (0, 96), (8, 48), (-10, 22)], 44, 20, 9, K[1], K[2], ayna=False, edge=E)
    goz(s, 40, 196, 11, '#ffcf3e', 40)
    s.plate(prof([(200, 0), (222, 30), (270, 34), (304, 0)]), DE, b=9, sh=6, o=2, edge=EB, spec=1); s.dome(0, 250, 11, '#c23a30')
    s.plate(rect(0, 470, 146, 270, 26), '#a8322b', b=9, sh=11, o=2.8, edge=E); s.plate(rect(0, 470, 146, 270, 26), '#d9a441', inset=10, b=4, sh=0, o=1.4, edge=E); s.plate(rect(0, 470, 118, 242, 18), '#7f2420', b=5, sh=0, o=1.2, edge=E)
    kalkan(s, 74, 390, 25, '#2f62b5', '#f2c23e'); kalkan(s, 74, 470, 25, '#f2e6cf', '#c23a30'); kalkan(s, 74, 550, 25, '#f2c23e', '#7a2a22')
    s.turret(0, 396, 25, DE, 2, 42, 0, KL); s.core(0, 486, 24, '#d9a441', KL, 5); s.bridge(0, 566, 58, 50, TH, '#2f8aa0', '#ffcf3e')


def kanat(s, x, y, P, C, zar, e, lit, b=9):
    """Zar kanat: P=parmak uçları, (x,y)=omuz, C=kemik rengi."""
    k = [(x, y)] + [P[0]]
    for a, c in zip(P, P[1:]):
        m = ((a[0] + c[0]) / 2 * .84 + x * .16, (a[1] + c[1]) / 2 * .84 + y * .16)
        k += [m, c]
    q = [k[0], k[1]]
    for i in range(1, len(k) - 2, 2):
        q += spline([k[i], k[i + 1], k[i + 2]], 7)[1:]
    s.both(q, zar, b=b, sh=12, o=2.8, edge=e, spec=.4)
    for p in P:
        s.both(kol([(x, y), ((x + p[0]) / 2 + 6, (y + p[1]) / 2 - 7), p], 13, 3), C, b=5, sh=4, o=1.5, edge=e, spec=.7)
        if lit is not None:
            s.bglow([((x * 3 + p[0]) / 4, (y * 3 + p[1]) / 4), ((x + p[0] * 5) / 6, (y + p[1] * 5) / 6)], lit, 1.3, .7)


def g65(s):  # buz ejderi
    kanat(s, 34, 300, [(120, 150), (192, 250), (188, 392), (150, 500), (82, 540)], '#eef8ff', '#4f9fd8', EB, KL)
    s.plate(kol([(0, 560), (26, 640), (-14, 712), (10, 766)], 58, 6), '#a9d6f2', b=18, sh=10, o=2.6, edge=EB, tex=pul(15))
    s.plate(rot([(10, 730), (34, 764), (10, 790), (-14, 764)], 0, 10, 760), KL, b=8, sh=4, o=2, edge=EB, spec=1.2)
    st = [(150, 20), (230, 40), (330, 58), (470, 54), (570, 34), (610, 24)]
    s.plate(prof(st), '#a9d6f2', b=30, sh=13, o=3, edge=EB, tex=pul(18, .45))
    s.both(kol([(44, 480), (94, 510), (100, 566)], 34, 14), '#8cc4e8', b=12, sh=7, o=2.4, edge=EB)
    for k in (-8, 4, 16):
        s.both([(94 + k, 562), (104 + k, 562), (102 + k, 592)], '#f6fcff', b=4, sh=2, o=1.3, edge=EB)
    for y in range(640, 170, -38):
        x = 14 * math.sin((y - 560) / 40) if y > 570 else 0; h = 30 - abs(y - 360) * .04
        s.shard(x, y, 21, h + 24, 0, '#dff6ff', sh=5, edge=EB)
    H = [(0, 22), (18, 28), (26, 70), (48, 108), (44, 152), (20, 184), (0, 190)]
    s.both(kol([(34, 146), (74, 152), (92, 206)], 24, 3), '#f6fcff', b=8, sh=7, o=2.4, edge=EB, spec=1); s.both(kol([(26, 160), (50, 186), (54, 232)], 18, 3), '#dff0fa', b=6, sh=5, o=2, edge=EB)
    s.both([(44, 116), (74, 116), (46, 138)], '#8cc4e8', b=5, sh=4, o=1.8, edge=EB)
    s.plate(H + mir(H)[::-1], '#bfe3f7', b=18, sh=10, o=2.8, edge=EB, spec=.6); s.bline([(8, 34), (13, 42)], EB, 3.4, .9); s.line([(0, 60), (0, 150)], EB, 1.6, .5)
    goz(s, 28, 106, 13, '#22d8ff', 34); s.core(0, 340, 22, '#eef8ff', KL, 6)
    for k in range(6):
        s.bshard(110 + (k * 37) % 70, 590 + (k * 53) % 150, 11, 26, 20 * k, KL, k=.7)


YA, YK, YO, SR, AG, KH = '#5fbf3a', '#2f7d2b', '#a8e05a', '#ffd23e', '#8a5a34', '#5a3820'
EY = '#10290f'


def yaprak(x, y, L, w, a):
    return rot([(x, y)] + spline([(x, y), (x + w * .5, y - L * .35), (x + w * .34, y - L * .74), (x, y - L)], 8) + spline([(x, y - L), (x - w * .34, y - L * .74), (x - w * .5, y - L * .35), (x, y)], 8), a, x, y)


def yap(s, x, y, L, w, a, c, ayna=True, damar=EY):
    for m in ((1, -1) if ayna else (1,)):
        q = yaprak(x, y, L, w, a); r = rot([(x, y), (x, y - L * .92)], a, x, y)
        s.plate(q if m > 0 else mir(q), c, b=w * .22, sh=6, o=2, edge=EY, spec=.45)
        s.line(r if m > 0 else mir(r), damar, 1.8, .55)
        for f in (.3, .5, .7):
            for d in (-1, 1):
                v = rot([(x, y - L * f), (x + d * w * .32, y - L * (f + .14))], a, x, y); s.line(v if m > 0 else mir(v), damar, 1, .4)


def g66(s):  # yaprak gemi
    yap(s, 34, 600, 170, 84, 122, YK); yap(s, 36, 430, 150, 78, 74, YO); yap(s, 30, 270, 112, 60, 52, YK)
    q = yaprak(0, 744, 724, 250, 0)
    s.plate(q, YK, b=16, sh=14, o=3.2, edge=EY); s.plate(q, YA, inset=9, b=34, sh=0, o=1.4, edge=EY, spec=.6, tex=gecis('#2f8f35', 60, 760))
    for y in range(660, 150, -58):
        w = 96 * math.sin(math.pi * (744 - y) / 724) ** .7
        s.both(kol([(4, y), (w * .5, y - 26), (w * .92, y - 60)], 7, 2), YO, b=3, sh=2, o=.8, edge=EY)
    s.plate([(-7, 748), (7, 748), (2, 60), (-2, 60)], YO, b=5, sh=5, o=1.4, edge=EY)
    for x, y, r in ((52, 300, 13), (-64, 420, 16), (44, 540, 11), (-34, 220, 10), (60, 440, 8), (-48, 580, 9)):
        s.plate(ell(x, y, r), '#bff4ff', b=r, sh=5, o=1.2, edge='#2a7f8a', spec=1.6, alpha=.92); s.glow(ell(x - r * .3, y - r * .3, r * .2), '#ffffff', fill=True)
    s.plate(ell(0, 392, 47, 54), '#e23a2c', b=40, sh=11, o=2.8, edge='#2a0a08', spec=1); s.line([(0, 344), (0, 446)], '#1a0806', 3.4, .9)
    for x, y in ((21, 372), (28, 408), (15, 428)):
        s.both(ell(x, y, 8), '#1a0806', b=5, sh=0, o=0)
    s.plate(ell(0, 338, 25, 18), '#1f1512', b=14, sh=6, o=2, spec=1); s.both(ell(11, 334, 5), '#ffffff', b=4, sh=0, o=1)
    s.both(kol([(8, 324), (20, 300), (32, 296)], 3.4, 2.4), '#1f1512', b=1.5, sh=2, o=0); s.nozzle(0, 744, 22, AG, YO, 40)


def g67(s):  # ada kaplumbağası
    C = '#6fae7a'
    s.both(kol([(74, 270), (140, 226), (184, 268), (178, 330)], 60, 14), C, b=17, sh=11, o=2.8, edge=EY, tex=pul(19, .5)); s.both(kol([(70, 560), (126, 610), (138, 668)], 48, 14), C, b=15, sh=10, o=2.6, edge=EY, tex=pul(17, .5))
    s.plate([(-13, 640), (13, 640), (0, 752)], C, b=9, sh=8, o=2.4, edge=EY)
    s.plate(prof([(26, 18), (52, 40), (108, 48), (160, 40), (230, 40)]), C, b=24, sh=11, o=2.8, edge=EY, tex=pul(17, .3)); goz(s, 29, 84, 11, '#ffd23e', 50); s.bline([(5, 40), (8, 46)], EY, 3, .9)
    st = [(170, 30), (220, 92), (330, 130), (450, 134), (570, 104), (650, 44), (672, 0)]
    p = prof(st); s.plate(p, '#c9a25a', b=16, sh=15, o=3.2, edge='#33220d', spec=.6); s.plate(p, '#4a7a3a', inset=17, b=56, sh=0, o=2, edge='#33220d', amb=.32)
    for i, (x, y) in enumerate(((0, 262), (0, 356), (0, 450), (0, 544), (80, 309), (80, 403), (80, 497))):
        for q in ((x, -x) if x else (0,)):
            s.plate(ngon(q, y, 50, 6, 0), ['#6d9a44', '#83ad4e'][i % 2], b=11, sh=5, o=2.6, edge='#33220d', spec=.4)
    s.plate(spline([(-46, 370), (-20, 330), (34, 336), (56, 384), (44, 448), (0, 470), (-44, 440)], 8, True), '#f2d891', b=13, sh=8, o=2, edge='#8a6a30'); s.plate(spline([(-34, 378), (-10, 346), (30, 354), (42, 394), (28, 436), (-8, 446), (-34, 424)], 8, True), '#62b544', b=9, sh=2, o=1.2, edge=EY)
    for x, y, z in ((14, 372, 1), (-18, 416, .8)):
        s.plate(kol([(x - 8, y + 34), (x - 5, y + 16), (x, y)], 8, 5), AG, b=3, sh=4, o=1.2, edge=EY)
        for a in range(0, 360, 60):
            yap(s, x, y, 44 * z, 19 * z, a + 12, ['#3fa03a', '#6fce4a'][(a // 60) % 2], False)
        s.dome(x + 3, y + 3, 6 * z, KH, o=1, sh=2)
    s.plate(rect(26, 424, 21, 19, 2), '#e9d3a0', b=4, sh=4, o=1.4, edge=E); s.plate([(13, 418), (26, 405), (39, 418)], '#d0483a', b=4, sh=2, o=1.4, edge=E)


def g68(s):  # lotus
    for a in (118, 146):
        yap(s, 14, 560, 196, 78, a, YK if a > 130 else YA)
    P = ['#e0418f', '#f26bab', '#ff9ac8', '#ffc6e0']
    for k, (n, L, w, a0) in enumerate(((10, 190, 78, 18), (10, 156, 68, 0), (8, 118, 58, 22.5), (8, 82, 44, 0))):
        for i in range(n):
            a = a0 + 360 / n * i
            q = yaprak(0, 340, L, w, a); s.plate(q, P[k], b=w * .3, sh=6, o=2.2, edge='#5a0f36', spec=.6, tex=None)
            s.line(rot([(0, 340 - L * .3), (0, 340 - L * .9)], a, 0, 340), '#8a1a55', 1.4, .4)
            s.glow(rot([(-w * .12, 340 - L * .86), (0, 340 - L * .97), (w * .12, 340 - L * .86)], a, 0, 340), '#ffe3f1', 1.8, .7)
    s.plate(ell(0, 340, 45), '#f0a91e', b=12, sh=9, o=2.4, edge='#5a3a00', spec=.8)
    for i in range(18):
        s.plate(ell(37 * math.cos(i * math.pi / 9), 340 + 37 * math.sin(i * math.pi / 9), 5), '#ffe25a', b=5, sh=2, o=1, edge='#7a5200')
    s.orb(0, 340, 26, '#ffe25a', 5)
    st = [(500, 0), (540, 18), (620, 30), (700, 22), (746, 10)]
    gov(s, st, YA, YO, EY, ins=6, b=12); s.glow([(0, 560), (0, 690)], '#e8ff9a', 3); s.both(ell(15, 640, 6), SR, b=6, sh=3, o=1.2, edge=EY); s.nozzle(0, 742, 22, YK, '#ff9ac8', 44)


def g69(s):  # peygamberdevesi
    for y, u in ((372, 440), (430, 540)):
        s.both(kol([(24, y), (98, y - 36), (134, u - 30), (164, u + 60)], 12, 4), YK, b=5, sh=5, o=1.8, edge=EY)
    for c, a, L, w in (('#d9f7b0', 152, 300, 92), (YA, 164, 330, 92)):
        q = yaprak(16, 400, L, w, a); s.both(q, c, b=11, sh=9, o=2.4, edge=EY, spec=.6)
        for f in (-.16, 0, .16):
            s.bline(rot([(16 + w * f * .4, 400 - 26), (16 + w * f * 1.7, 400 - L * .55), (16 + w * f, 400 - L * .86)], a, 16, 400), EY, 1.3, .45)
    bogum(s, [(0, 420), (0, 560), (0, 740)], 58, 16, 9, YO, YA, ayna=False, edge=EY)
    s.plate(prof([(178, 14), (230, 25), (330, 28), (400, 34), (440, 20)]), YA, b=14, sh=10, o=2.6, edge=EY, spec=.6)
    s.both(kol([(22, 250), (92, 276), (128, 206)], 28, 20), YA, b=10, sh=8, o=2.4, edge=EY, spec=.6)
    s.both(kol([(128, 212), (132, 120), (92, 36), (66, 34)], 32, 3), YO, b=11, sh=9, o=2.6, edge=EY, spec=.8)
    for k in range(6):
        t = k / 5; x, y = 121 - 20 * t ** 2, 196 - 124 * t; s.both([(x + 4, y - 7), (x + 4, y + 7), (x - 20, y + 2)], '#f4ffd8', b=3, sh=2, o=1.2, edge=EY)
    s.both(kol([(12, 112), (34, 60), (60, 26)], 4, 1.6), YK, b=2, sh=2, o=.8, edge=EY)
    s.plate([(0, 186), (24, 164), (58, 118), (44, 98), (0, 108), (-44, 98), (-58, 118), (-24, 164)], YO, b=14, sh=9, o=2.6, edge=EY, spec=.6)
    s.both(ell(44, 116, 17, 21), '#ff5a3c', b=16, sh=4, o=2, edge='#3a0a04', spec=1.6); s.bglow(ell(39, 108, 4), '#fff1d8', fill=True)
    s.core(0, 292, 17, YK, '#e8ff5a', 4); s.plate([(0, 340), (15, 366), (0, 398), (-15, 366)], SR, b=6, sh=4, o=1.6, edge=EY, spec=1)


def g70(s):  # dünya ağacı
    for p, w in (([(20, 600), (70, 660), (120, 676), (150, 746)], 36), ([(10, 620), (44, 700), (66, 768)], 32), ([(26, 560), (104, 600), (176, 628)], 30)):
        s.both(kol(p, w, 4), KH, b=11, sh=8, o=2.6, edge=E, tex=tahta(7, .3))
    s.plate(kol([(0, 610), (0, 700), (0, 772)], 44, 6), AG, b=14, sh=8, o=2.6, edge=E)
    R = s.rng
    for q in ([(20, 420), (70, 400), (120, 330)], [(20, 330), (60, 280), (118, 236)], [(16, 260), (40, 200), (66, 150)], [(20, 500), (60, 500), (96, 470)]):
        s.both(kol(q, 26, 9), AG, b=9, sh=7, o=2.4, edge=E, tex=tahta(7, .3))
    for x, y, r in ((120, 250, 66), (128, 380, 60), (70, 150, 60), (92, 470, 46), (0, 100, 62)):
        for q in ((x, -x) if x else (0,)):
            s.plate(ell(q, y, r), YK, b=r * .7, sh=10, o=2.6, edge=EY)
            for i in range(12):
                a = i * 30 + 8; d = r * .7; yap(s, q + d * math.cos(math.radians(a)), y + d * math.sin(math.radians(a)), r * .62, r * .36, a + 90, [YA, '#46a03a', YO][i % 3], False)
            for i in range(7):
                a = i * 51; d = r * .28; yap(s, q + d * math.cos(math.radians(a)), y + d * math.sin(math.radians(a)), r * .52, r * .34, a + 90, [YO, YA][i % 2], False)
    st = [(150, 10), (260, 40), (380, 58), (520, 50), (620, 40), (660, 14)]
    s.plate(prof(st), AG, b=26, sh=14, o=3, edge=E, tex=tahta(9, .34))
    for q in ([(6, 250), (26, 330), (20, 420)], [(34, 380), (40, 470), (26, 560)], [(8, 500), (14, 580), (4, 630)]):
        s.bglow(q, '#b8ff6a', 2.6, .9)
    s.plate(ell(0, 382, 46, 54), KH, b=11, sh=6, o=2.4, edge=E); s.core(0, 382, 29, AG, '#a8ff4a', 6)
    for x, y in ((118, 226), (150, 282), (96, 330), (66, 132), (132, 404), (88, 470), (30, 74)):
        for q in (x, -x):
            s.dome(q, y, 9, '#ffb02e', o=1.4, sh=4); s.orb(q, y, 9, '#ffd94a', 0, .85)
    for i in range(10):
        s.bglow(ell(R.uniform(60, 190), R.uniform(520, 740), R.uniform(1.5, 3)), '#d8ff8a', fill=True)
