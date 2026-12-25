"""71-80: Mısır filosu, samuray filosu."""
from parca import *
from gemiler_e import kanat

AL, LZ, TU, KU, KI = '#e8b23a', '#1f4fae', '#22b8a8', '#e3c48a', '#c8402c'   # altın, lacivert taş, turkuaz, kum, kızıl
E = '#2c1a06'


def bant(s, x, y, w, h, n, ayna=False):
    """Altın çerçeveli Mısır çizgisi (lacivert/turkuaz/kızıl)."""
    for q in ((x, -x) if ayna else (x,)):
        s.plate(rect(q, y, w, h, 2), AL, b=4, sh=4, o=1.6, edge=E, spec=.9)
        c = (w - 6) / n
        for i in range(n):
            s.plate(rect(q - w / 2 + 3 + c * (i + .5), y, c - 1.6, h - 7, 1), [LZ, TU, KI][min(i, n - 1 - i) % 3], b=2, sh=0, o=.7, edge=E, spec=.7)


def ankh(s, x, y, z, col):
    s.glow(ell(x, y - 13 * z, 7 * z, 9 * z), col, 2.6 * z, closed=True); s.glow([(x, y - 4 * z), (x, y + 20 * z)], col, 3 * z); s.glow([(x - 10 * z, y + 2 * z), (x + 10 * z, y + 2 * z)], col, 3 * z)


def g71(s):  # güneş kayığı
    for y in range(330, 600, 45):
        s.both(kol([(56, y), (110, y + 12), (164, y + 30)], 8, 6), AL, b=3, sh=4, o=1.4, edge=E); s.both(rot(ell(172, y + 33, 19, 8), 20, 172, y + 33), LZ, b=5, sh=4, o=1.6, edge=E)
    st = [(40, 0), (110, 22), (240, 54), (400, 68), (560, 56), (680, 24), (752, 0)]
    gov(s, st, KU, AL, E, tex=tahta(8, .3))
    for y in (170, 210, 590, 630):
        w = float(np.interp(y, *zip(*st))); bant(s, 0, y, w * 1.72, 20, 9)
    s.plate(rect(0, 480, 82, 118, 8), LZ, b=9, sh=11, o=2.6, edge=E, spec=.6)
    for i in range(-2, 3):
        s.plate(rect(i * 15, 480, 7, 106, 2), AL, b=3, sh=0, o=.9, edge=E, spec=.8)
    for a in range(0, 360, 20):
        s.plate(rot([(-8, 330 - 58), (8, 330 - 58), (0, 330 - 96)], a, 0, 330), AL if a % 40 else KI, b=5, sh=5, o=1.6, edge=E, spec=.9)
    s.plate(ell(0, 330, 64), AL, b=13, sh=10, o=2.8, edge=E, spec=1); s.core(0, 330, 36, KI, '#ffb02e', 7)
    s.plate(prof([(14, 0), (34, 17), (66, 21), (96, 12), (112, 0)]), TU, b=11, sh=8, o=2.4, edge=E, spec=.7)
    for d in (-24, 0, 24):
        s.glow(rot([(0, 90), (0, 34)], d, 0, 100), '#ffe28a', 1.8, .8)
    s.plate(prof([(690, 0), (712, 18), (742, 22), (768, 0)]), TU, b=9, sh=7, o=2.2, edge=E, spec=.7)


def g72(s):  # bokböceği
    for q, w in (([(80, 250), (138, 210), (150, 130), (120, 90)], 24), ([(100, 380), (164, 372), (184, 440)], 21), ([(92, 520), (150, 560), (156, 670)], 24)):
        s.both(kol(q, w, 7), AL, b=9, sh=8, o=2.4, edge=E, spec=.9)
    st = [(246, 60), (300, 104), (420, 124), (560, 106), (680, 56), (726, 10)]
    s.plate(prof(st), AL, b=14, sh=15, o=3.2, edge=E, spec=.9)
    yy, ww = zip(*st); r = np.linspace(262, 712, 40)
    s.both([(5, y) for y in r] + [(float(np.interp(y, yy, ww)) - 13, y) for y in r[::-1]], TU, b=40, sh=0, o=2, edge='#04302c', spec=1.1, tex=gecis('#1546b8', 270, 720))
    for f in (.3, .55, .8):
        s.bline([(float(np.interp(y, yy, ww)) * f, y) for y in np.linspace(290, 670, 24)], '#02201e', 2, .55)
    s.plate(rect(0, 484, 10, 440, 3), AL, b=5, sh=4, o=1.6, edge=E, spec=1)
    s.plate(prof([(178, 58), (206, 96), (246, 104), (276, 88), (290, 0)]), LZ, b=22, sh=9, o=3, edge=E, spec=1)
    s.bglow([(28, 216), (70, 232), (74, 250), (28, 262)], TU, 2.6)
    s.plate(prof([(120, 34), (150, 52), (182, 56), (198, 0)]), AL, b=14, sh=7, o=2.6, edge=E, spec=1); s.both(ell(41, 160, 9), KI, b=9, sh=2, o=1.4, edge=E, spec=1.4)
    s.plate(ell(0, 74, 54), '#f0902a', b=24, sh=10, o=3, edge=E, spec=.8); s.orb(0, 74, 43, '#ffb02e', 7)
    s.plate(ell(0, 420, 46), AL, b=9, sh=9, o=2.6, edge=E, spec=1); s.plate(ell(0, 420, 36), '#0d2550', b=4, sh=0, o=1.4); ankh(s, 0, 418, 1.15, '#ffd95a')
    for y in (520, 570, 616):
        s.plate(ell(0, y, 13), KI, b=9, sh=4, o=1.8, edge=E, spec=1.3)


def g73(s):  # kobra
    bogum(s, [(0, 420), (72, 500), (0, 580), (-70, 650), (0, 730), (44, 766)], 78, 14, 21, LZ, AL, ayna=False, edge=E, spec=.7)
    H = [(0, 40), (46, 60), (110, 130), (150, 230), (138, 330), (84, 420), (36, 476), (0, 490)]
    q = spline(H, 10); q = q + mir(q)[::-1]
    s.plate(q, AL, b=15, sh=16, o=3.2, edge=E, spec=.9); s.plate(q, LZ, inset=13, b=34, sh=0, o=2, edge=E, spec=.5, tex=pul(21, .35))
    for i, y in enumerate(range(190, 440, 30)):
        w = 118 - abs(y - 262) * .42; s.plate([(-w, y - 14), (0, y), (w, y - 14), (w * .93, y + 4), (0, y + 19), (-w * .93, y + 4)], [AL, TU, AL, KI][i % 4], b=5, sh=4, o=1.4, edge=E, spec=.8)
    s.both(ell(78, 226, 23, 31), AL, b=8, sh=6, o=2.2, edge=E, spec=1); s.both(ell(78, 226, 14, 21), '#0d1c40', b=3, sh=0, o=1.2); s.bglow(ell(78, 226, 6, 12), '#ffcf3e', fill=True)
    s.plate(prof([(22, 16), (46, 38), (96, 50), (142, 40), (184, 26), (206, 0)]), TU, b=22, sh=12, o=3, edge=E, spec=.8, tex=pul(13, .28))
    goz(s, 30, 88, 14, '#ff4a2a', 30); s.bline([(7, 34), (10, 42)], E, 3, .9)
    s.plate([(0, 104), (13, 132), (0, 168), (-13, 132)], KI, b=7, sh=4, o=1.8, edge=E, spec=1.5)
    s.plate(kol([(0, 24), (0, 6)], 5, 4), KI, b=2, sh=2, o=1); s.both(kol([(0, 10), (8, -6)], 4, 1.5), KI, b=1, sh=1, o=.8)
    s.core(0, 334, 25, AL, '#ff8a2a', 5)


def g74(s):  # Anubis
    KA = '#26232e'
    for k in range(7):
        tuy(s, 40, 356 + k * 19, 156 - abs(k - 2) * 13, 32, -22 + k * 12, [LZ, AL, TU][k % 3], '#ffdf7a' if k % 3 == 1 else None, E)
    st = [(250, 40), (340, 66), (480, 58), (620, 40), (720, 26), (750, 14)]
    gov(s, st, KA, AL, E, b=22)
    for y in (530, 566, 602, 638):
        bant(s, 0, y, float(np.interp(y, *zip(*st))) * 1.66, 20, 7)
    s.both([(26, 146), (40, 22), (54, 30), (66, 120), (60, 178)], KA, b=11, sh=10, o=3, edge='#08060c', spec=.8); s.both([(38, 136), (44, 52), (55, 118), (52, 156)], AL, b=5, sh=0, o=1.4, edge=E)
    s.both(spline([(40, 170), (82, 230), (90, 320), (66, 372), (30, 350)], 10), AL, b=10, sh=11, o=2.8, edge=E, spec=.8)
    for k in range(7):
        s.both(rot(rect(62, 226 + k * 21, 50, 10, 2), 14 - k * 5, 62, 226 + k * 21), LZ, b=3, sh=1, o=1, edge=E, spec=.7)
    s.plate(prof([(30, 9), (62, 18), (110, 27), (150, 50), (206, 54), (258, 36), (284, 0)]), KA, b=20, sh=11, o=3, edge='#08060c', spec=.9)
    s.plate(rect(0, 34, 18, 13, 4), '#0b0a10', b=5, sh=2, o=1.4, spec=1.4); s.line([(0, 50), (0, 128)], '#7a748c', 1.6, .6)
    goz(s, 27, 160, 15, '#ffcf3e', 34); s.bline([(42, 166), (54, 186)], AL, 3, .95)
    s.plate(prof([(292, 20), (318, 70), (362, 78), (398, 0)]), AL, b=11, sh=10, o=2.8, edge=E, spec=1)
    s.core(0, 344, 24, LZ, '#ffb02e', 5); s.plate(ngon(0, 462, 42, 4), AL, b=10, sh=8, o=2.4, edge=E, spec=.9); ankh(s, 0, 460, .95, '#7affea')
    s.nozzle(0, 744, 32, AL, '#ffb02e', 46)


def g75(s):  # piramit kalesi
    s.both([(96, 300), (176, 398), (188, 560), (150, 668), (96, 640)], KU, b=15, sh=12, o=3, edge=E, tex=pul(26, .22)); s.both([(110, 344), (160, 406), (170, 550), (140, 636), (110, 616)], LZ, b=7, sh=0, o=1.8, edge=E)
    for y in (418, 478, 538, 598):
        s.both(rect(138, y, 42, 14, 2), AL, b=5, sh=4, o=1.4, edge=E, spec=.9)
    st = [(150, 70), (260, 104), (560, 116), (690, 90), (742, 54)]
    gov(s, st, KU, AL, E, ins=11, b=18, smooth=False, tex=pul(30, .2))
    # sfenks başı
    s.both(spline([(26, 34), (66, 70), (84, 150), (74, 216), (26, 222)], 10), AL, b=13, sh=12, o=3, edge=E, spec=.8)
    for k in range(8):
        s.both(rot(rect(58, 82 + k * 17, 46, 8, 2), 18 - k * 3, 58, 82 + k * 17), LZ, b=3, sh=1, o=1, edge=E)
    s.plate(prof([(26, 24), (52, 42), (104, 42), (150, 32), (176, 0)]), '#f0cf96', b=20, sh=8, o=2.8, edge=E); s.plate(prof([(18, 14), (30, 36), (56, 42), (62, 0)]), AL, b=8, sh=5, o=2.2, edge=E, spec=1)
    s.plate([(0, 8), (8, 28), (0, 50), (-8, 28)], TU, b=5, sh=4, o=1.6, edge=E, spec=1.4)
    goz(s, 18, 96, 11, '#38e0ff', 6); s.bline([(8, 134), (0, 137)], E, 2.6, .8); s.plate(rect(0, 186, 15, 44, 3), LZ, b=5, sh=5, o=1.8, edge=E, spec=.8)
    # yukarıdan piramit
    c = (0, 424)
    for r, sh in ((122, 18),):
        A, B, C, D = (-r, 424 - r), (r, 424 - r), (r, 424 + r), (-r, 424 + r)
        s.plate([A, B, C, D], AL, b=6, sh=sh, o=3.2, edge=E, spec=.8)
        for q, k in (((A, B), .28), ((D, A), .12), ((B, C), -.16), ((C, D), -.34)):
            f = lambda p: (p[0] * .93, 424 + (p[1] - 424) * .93)
            s.plate([f(q[0]), f(q[1]), c], mix('#e9b94a', '#ffffff' if k > 0 else '#3a1a00', abs(k)), b=3, sh=0, o=1.4, edge=E, spec=.2, tex=None)
        for f in (.8, .64, .48, .33):
            s.line(rect(0, 424, r * 2 * f, r * 2 * f), E, 1.8, .5, True)
    s.glow([A, B, C, D], '#ffd95a', 2.6, .9, True)
    s.plate(ngon(0, 424, 42, 4, -45), TU, b=16, sh=9, o=2.4, edge=E, spec=1.2); s.orb(0, 424, 23, '#5affea', 5)
    for x in (92, 0):
        for q in ((x, -x) if x else (0,)):
            s.core(q, 610, 17 if x else 22, AL, '#ffb02e', 0, 8)
    bant(s, 0, 660, 148, 24, 11)
    for x in (-44, 0, 44):
        s.nozzle(x, 742, 32, AL, '#ffb02e', 46)


KZ, SI, ALT, KE, GU = '#c22a2e', '#1f1b22', '#e6b450', '#f7efe2', '#ff9cc0'   # kırmızı, siyah, altın, krem, sakura
ES = '#16080a'


def cati(s, x, y, w, h, col=SI, kir=KZ):
    """Yukarıdan bakılan kıvrık uçlu çatı katı."""
    a, b = w / 2, h / 2
    q = [(-a - 13, -b - 13), (-a * .5, -b), (a * .5, -b), (a + 13, -b - 13), (a, -b * .4), (a, b * .4), (a + 13, b + 13), (a * .5, b), (-a * .5, b), (-a - 13, b + 13), (-a, b * .4), (-a, -b * .4)]
    s.plate([(x + p, y + r) for p, r in q], kir, b=6, sh=12, o=2.6, edge=ES, spec=.6)
    s.plate([(x + p * .9, y + r * .9) for p, r in q], col, b=12, sh=0, o=1.4, edge=ES, spec=.6)
    n = int(w / 13)
    for i in range(1, n):
        p = x - a + i * w / n; s.line([(p, y - b * .8), (p, y + b * .8)], '#000000', 1.6, .5, lit=.25)
    for i in (-1, 1):
        for j in (-1, 1):
            s.dome(x + i * (a + 8), y + j * (b + 8), 5, ALT, 1.2, 3)


def sakura(s, x, y, r, col=GU):
    for i in range(5):
        a = math.radians(72 * i - 90); s.plate(ell(x + r * .55 * math.cos(a), y + r * .55 * math.sin(a), r * .46), col, b=r * .3, o=1, sh=2, edge='#8a2a50', spec=.4)
    s.dome(x, y, r * .24, '#ffd95a', 1, 1)


def g76(s):  # samuray cengi
    for y, w in ((268, 128), (420, 150), (560, 118)):
        for m in (1, -1):
            q = [(m * 20, y - 40), (m * w, y - 62), (m * (w + 30), y - 10), (m * (w - 4), y + 52), (m * 20, y + 44)]
            s.plate(q, KZ, b=9, sh=11, o=2.8, edge=ES, spec=.4)
            for f in (-.66, -.22, .22, .66):
                s.plate([(m * 22, y + 42 * f), (m * (w + 18 - abs(f) * 14), y + 55 * f - 8), (m * (w + 18 - abs(f) * 14), y + 55 * f - 2), (m * 22, y + 42 * f + 6)], ALT, b=2, sh=2, o=1, edge=ES, spec=.8)
    st = [(26, 0), (100, 24), (230, 46), (420, 54), (600, 46), (700, 36), (752, 22)]
    gov(s, st, '#6d3b26', SI, ES, tex=tahta(9, .3)); percin(s, st, range(120, 730, 36), 3.6, ALT, .92)
    s.plate(prof([(60, 0), (90, 14), (150, 21), (176, 0)]), KZ, b=8, sh=5, o=2, edge=ES, spec=.8)
    for y in (268, 420, 560):
        s.dome(0, y, 18, ALT); s.plate(ell(0, y, 9), KZ, b=5, sh=0, o=1.2)
    s.plate(ell(0, 344, 27), KE, b=6, sh=6, o=2.2, edge=ES); s.plate(ell(0, 344, 17), KZ, b=6, sh=0, o=1)
    cati(s, 0, 656, 62, 58)
    for x, y in ((128, 250), (142, 440), (112, 548)):
        sakura(s, x, y, 14); sakura(s, -x, y, 14)


def g77(s):  # katana
    s.both([(26, 470), (110, 500), (160, 590), (152, 690), (104, 620), (26, 600)], KZ, b=12, sh=11, o=3, edge=ES, spec=.6); s.both([(40, 496), (100, 518), (136, 592), (134, 636), (100, 594), (40, 580)], SI, b=6, sh=0, o=1.6, edge=ES); s.bglow([(48, 512), (94, 530), (128, 596)], '#ff6a5a', 2.6)
    B = [(-34, 456), (-36, 250), (-26, 110), (12, 8), (34, 120), (38, 260), (34, 456)]
    s.plate(B, '#c9d4e0', b=9, sh=13, o=3, edge=ES, spec=1.2)
    s.plate([(-4, 452), (-6, 250), (2, 120), (13, 26), (30, 120), (34, 260), (30, 452)], '#8896a8', b=6, sh=0, o=1.2, edge='#3a4454', spec=1)
    h = [(-20 + 5 * math.sin(i * 1.1), 440 - i * 14) for i in range(28)]; s.line(h, '#ffffff', 5, .85, lit=0)
    s.glow([(-34, 440), (-35, 250), (-25, 112), (11, 14)], '#ff7a6a', 2.6)
    s.glow([(12, 420), (12, 160)], '#ff9a8a', 2); s.plate([(-38, 440), (38, 440), (36, 468), (-36, 468)], ALT, b=7, sh=6, o=2.2, edge=ES, spec=1)
    s.plate(ell(0, 482, 74, 27), SI, b=11, sh=11, o=2.8, edge=ES, spec=.8); s.plate(ell(0, 482, 62, 18), ALT, b=5, sh=0, o=1.4, edge=ES, spec=.9)
    s.both(ell(40, 482, 8), SI, b=3, sh=0, o=1)
    s.plate(rect(0, 610, 54, 246, 8), KE, b=16, sh=10, o=2.8, edge=ES, tex=pul(9, .2))
    for y in range(512, 722, 34):
        s.plate([(-27, y - 15), (-18, y - 15), (27, y + 11), (27, y + 19), (18, y + 19), (-27, y - 7)], SI, b=4, sh=3, o=1, edge=ES); s.plate(mir([(-27, y - 15), (-18, y - 15), (27, y + 11), (27, y + 19), (18, y + 19), (-27, y - 7)]), SI, b=4, sh=3, o=1, edge=ES)
    s.plate(rect(0, 738, 60, 26, 7), ALT, b=8, sh=6, o=2.4, edge=ES, spec=1); s.core(0, 482, 14, ALT, '#ff4a3a'); s.nozzle(0, 758, 30, SI, '#ff6a3a', 34)


def g78(s):  # koi
    for c, q in ((KE, [(60, 290), (150, 290), (190, 370), (150, 410), (84, 370)]), ('#ff7a2a', [(56, 500), (120, 520), (140, 590), (104, 604), (62, 560)])):
        s.both(spline(q, 9, True), c, b=10, sh=10, o=2.6, edge='#4a1a08', spec=.7)
        for f in (.25, .5, .75):
            a = (q[1][0] * (1 - f) + q[3][0] * f, q[1][1] * (1 - f) + q[3][1] * f); s.bline([q[0], (a[0], a[1])], '#4a1a08', 1.4, .4)
    s.plate(spline([(0, 640), (40, 690), (120, 740), (96, 776), (30, 762), (0, 726), (-30, 762), (-96, 776), (-120, 740), (-40, 690)], 9, True), KE, b=11, sh=10, o=2.8, edge='#4a1a08', tex=gecis('#ff7a2a', 670, 780))
    for x in (16, 34, 54):
        s.bline([(6, 684), (x * 1.7, 764)], '#4a1a08', 1.5, .45)
    st = [(26, 22), (60, 56), (150, 84), (290, 94), (440, 80), (580, 48), (680, 20), (706, 10)]
    s.plate(prof(st), KE, b=46, sh=14, o=3.2, edge='#4a1a08', tex=pul(22, .22), spec=.6)
    yy, ww = zip(*st)
    for P, c in (([(-70, 190), (-20, 170), (40, 200), (66, 270), (30, 340), (-30, 330), (-76, 270)], '#f2541b'), ([(-6, 400), (50, 390), (62, 460), (30, 520), (-20, 500)], '#f2541b'), ([(-24, 556), (12, 548), (30, 600), (6, 652), (-18, 620)], '#f2541b'), ([(-66, 390), (-40, 372), (-26, 420), (-52, 456)], SI), ([(46, 300), (74, 290), (76, 340), (56, 360)], SI)):
        s.plate(spline(P, 9, True), c, b=12, sh=0, o=0, tex=pul(22, .24), spec=.7)
    s.plate(spline([(-30, 50), (0, 38), (34, 52), (40, 110), (0, 142), (-36, 108)], 9, True), '#f2541b', b=16, sh=0, o=0, spec=.8)
    s.both(kol([(34, 38), (72, 26), (98, 54)], 8, 2), KE, b=3, sh=4, o=1.6, edge='#4a1a08')
    s.both(ell(54, 92, 12), ALT, b=6, sh=4, o=1.8, edge='#2a0e04', spec=1); s.both(ell(55, 91, 7), '#120808', b=5, sh=0, o=0, spec=1.6); s.bglow(ell(52, 88, 2.4), '#ffffff', fill=True)
    s.plate(spline([(0, 220), (16, 300), (12, 420), (0, 500), (-12, 420), (-16, 300)], 8, True), '#ff9a4a', b=8, sh=10, o=2.4, edge='#4a1a08', spec=.7)
    s.core(0, 330, 19, ALT, '#5ae0ff', 4)
    for y in (412, 456):
        s.dome(0, y, 8, ALT, 1.4, 4)


def g79(s):  # oni miğferi
    s.both(kol([(56, 178), (124, 156), (150, 80), (122, 14)], 50, 4), KE, b=15, sh=12, o=3, edge=ES, spec=.8)
    for t in ((104, 168, 16), (136, 134, -28), (148, 96, -72)):
        s.both(rot(rect(t[0], t[1], 12, 38 - (168 - t[1]) * .2, 2), t[2], t[0], t[1]), ALT, b=4, sh=3, o=1.4, edge=ES, spec=1)
    for k in range(5):
        a = 116 + k * 12 - (k > 2) * (k - 2) * 26; y = 268 + k * 50
        s.both([(52, y - 30), (a, y - 18), (a + 20, y + 30), (52, y + 28)], [KZ, SI][k % 2], b=9, sh=9, o=2.6, edge=ES, spec=.6)
        s.bline([(60, y + 18), (a + 10, y + 20)], ALT, 3, .95)
    F = spline([(0, 128), (56, 140), (100, 200), (108, 290), (86, 390), (54, 470), (0, 500)], 9)
    s.plate(F + mir(F)[::-1], KZ, b=30, sh=14, o=3.4, edge=ES, spec=.8)
    s.both(spline([(10, 246), (52, 222), (96, 212), (92, 240), (52, 258)], 9, True), SI, b=8, sh=6, o=2, edge=ES)
    s.both(spline([(22, 272), (56, 252), (86, 258), (72, 290), (40, 298)], 9, True), '#120608', b=4, sh=0, o=1.8); s.bglow(spline([(32, 276), (56, 262), (76, 266), (66, 284), (42, 290)], 9, True), '#ffcf3e', fill=True); s.both(ell(55, 275, 5), '#3a0a00', b=2, sh=0, o=0)
    s.plate([(0, 250), (15, 300), (28, 336), (14, 350), (-14, 350), (-28, 336), (-15, 300)], '#a01f24', b=12, sh=7, o=2, edge=ES, spec=.9)
    s.plate(spline([(0, 372), (50, 362), (76, 384), (50, 430), (0, 442), (-50, 430), (-76, 384), (-50, 362)], 8, True), '#120608', b=4, sh=0, o=2.4, edge=ES)
    for x in (10, 28, 46):
        s.both(rect(x, 384, 15, 19, 3), KE, b=4, sh=2, o=1.2, edge=ES); s.both(rect(x * .92, 420, 14, 15, 3), KE, b=4, sh=2, o=1.2, edge=ES)
    s.both([(50, 438), (68, 434), (66, 366)], '#ffffff', b=6, sh=5, o=1.8, edge=ES, spec=1); s.both([(24, 366), (38, 366), (30, 412)], '#ffffff', b=5, sh=4, o=1.6, edge=ES, spec=1)
    s.plate(prof([(86, 0), (112, 44), (160, 74), (206, 70), (218, 0)]), SI, b=16, sh=11, o=3, edge=ES, spec=.9)
    s.plate([(0, 24), (22, 90), (54, 60), (40, 150), (0, 178), (-40, 150), (-54, 60), (-22, 90)], ALT, b=11, sh=9, o=2.8, edge=ES, spec=1.1); s.core(0, 134, 15, KZ, '#ff6a3a')
    st = [(496, 40), (560, 48), (660, 40), (736, 24)]
    gov(s, st, SI, ALT, ES, ins=8, b=13, smooth=False)
    for y in (536, 580, 624, 668):
        s.plate([(-38, y - 13), (38, y - 13), (34, y + 13), (-34, y + 13)], KZ, b=6, sh=5, o=1.8, edge=ES); s.line([(-28, y), (28, y)], ALT, 3, .9)
    for x in (-17, 17):
        s.nozzle(x, 738, 28, ALT, '#ff6a3a', 48)


def g80(s):  # şogun kalesi
    s.both([(70, 210), (150, 280), (176, 420), (166, 580), (120, 690), (70, 700)], SI, b=15, sh=13, o=3.2, edge=ES, spec=.7); s.both([(80, 250), (138, 300), (160, 424), (150, 570), (110, 662), (80, 670)], KZ, b=9, sh=0, o=1.8, edge=ES, spec=.6)
    bogum(s, [(96, 268), (170, 340), (128, 430), (172, 520), (124, 620), (150, 712)], 34, 10, 17, ALT, '#f6d98a', edge=ES, spec=.9)
    st = [(60, 30), (170, 72), (400, 92), (620, 84), (712, 60), (752, 34)]
    gov(s, st, '#6d3b26', ALT, ES, b=18, tex=tahta(11, .3)); percin(s, st, range(100, 740, 30), 4, KZ, .93)
    # ejder başı
    s.both(kol([(30, 74), (78, 58), (92, 6)], 20, 3), KE, b=7, sh=7, o=2.4, edge=ES, spec=.8); s.both(kol([(32, 110), (84, 122), (104, 176)], 7, 2), ALT, b=3, sh=5, o=1.6, edge=ES, spec=1)
    s.both([(34, 96), (78, 92), (56, 122), (76, 142), (40, 142)], KZ, b=7, sh=6, o=2.2, edge=ES)
    s.plate(prof([(8, 13), (26, 26), (56, 30), (100, 46), (146, 40), (176, 0)]), ALT, b=19, sh=11, o=3, edge=ES, spec=1); goz(s, 27, 92, 13, '#ff3a2a', 28); s.bline([(9, 16), (14, 26)], ES, 3.4, .9); s.line([(0, 48), (0, 148)], ES, 1.8, .5)
    cati(s, 0, 440, 226, 232); cati(s, 0, 440, 164, 168, '#2c2630'); cati(s, 0, 440, 104, 106)
    s.plate(ngon(0, 440, 45, 8, -67.5), ALT, b=11, sh=10, o=2.6, edge=ES, spec=1); s.core(0, 440, 24, KZ, '#ffb03a', 6)
    for y in (230, 270):
        s.plate(rect(0, y, 112, 19, 4), KZ, b=6, sh=5, o=2, edge=ES); s.both(ell(38, y, 5), ALT, b=5, sh=1, o=1)
    s.turret(0, 216, 21, SI, 3, 32, 0, '#ff6a3a'); cati(s, 0, 632, 90, 58)
    for x, y in ((92, 210), (106, 330), (106, 560), (72, 690), (150, 470)):
        sakura(s, x, y, 15); sakura(s, -x, y, 15)
    for x in (-38, 0, 38):
        s.nozzle(x, 752, 30, ALT, '#ff6a3a', 40)
