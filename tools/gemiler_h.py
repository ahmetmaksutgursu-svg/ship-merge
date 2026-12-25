"""91-100: tanrılar filosu ve son filo."""
from parca import *
from gemiler_e import kanat

AL, ME, DZ, TQ = '#f0bd45', '#f3f1ea', '#0f6a86', '#2fe0c8'   # altın, mermer, deniz, turkuaz
E = '#2a1804'


def defne(s, x, y, r, n=9, col='#f0bd45'):
    """Defne çelengi."""
    for i in range(n):
        a = math.radians(70 - i * 150 / n); px, py = x + r * math.cos(a), y + r * math.sin(a)
        for d in (-24, 34):
            s.both(rot([(px, py), (px + 7, py - 10), (px, py - 25), (px - 7, py - 10)], -math.degrees(a) * -1 + d - 10, px, py), col, b=4, sh=3, o=1.4, edge=E, spec=1)


def g91(s):  # Poseidon'un üç dişli mızrağı
    EE = '#04222c'
    s.both(kol([(24, 330), (92, 316), (124, 230), (112, 120)], 38, 24), AL, b=12, sh=12, o=3, edge=E, spec=1)
    s.both([(94, 140), (112, 16), (138, 140), (128, 128), (116, 150), (104, 128)], AL, b=11, sh=9, o=3, edge=E, spec=1.2); s.bglow([(112, 44), (114, 210), (90, 296)], TQ, 3)
    s.both(spline([(26, 420), (110, 440), (176, 540), (160, 640), (120, 570), (100, 640), (72, 560), (26, 600)], 8, True), DZ, b=13, sh=11, o=3, edge=EE, spec=.9, tex=gecis('#25c6c0', 430, 640))
    for q in ([(40, 450), (110, 480), (156, 600)], [(40, 480), (90, 520), (104, 610)], [(38, 510), (60, 530), (72, 560)]):
        s.bline(q, EE, 2, .5)
    st = [(230, 26), (330, 40), (500, 42), (640, 32), (740, 18)]
    s.plate([(-22, 250), (-15, 130), (-34, 118), (0, 10), (34, 118), (15, 130), (22, 250)], AL, b=12, sh=10, o=3, edge=E, spec=1.2); s.glow([(0, 40), (0, 230)], TQ, 3.4)
    gov(s, st, DZ, AL, E, ins=8, b=16, tex=pul(15, .3), spec=.8)
    s.plate(ngon(0, 326, 56, 8, -67.5), AL, b=11, sh=11, o=2.8, edge=E, spec=1); s.core(0, 326, 32, DZ, TQ, 7)
    for y in range(430, 700, 42):
        w = float(np.interp(y, *zip(*st))); s.plate([(-w, y - 9), (0, y + 5), (w, y - 9), (w, y + 3), (0, y + 17), (-w, y + 3)], AL, b=5, sh=5, o=1.8, edge=E, spec=1); s.dome(0, y + 11, 6, TQ, 1.4, 2)
    for x, y, r in ((150, 330, 9), (168, 372, 6), (140, 700, 8), (110, 730, 5), (158, 672, 5)):
        s.both(ell(x, y, r), '#c8fbff', b=r, sh=3, o=1.4, edge='#1a7f8a', spec=1.6, alpha=.9)
    s.nozzle(0, 738, 26, AL, TQ, 50)


def g92(s):  # anka
    F = ['#d8231a', '#ff5a1e', '#ff9a2a', '#ffcf4a']; EE = '#3a0600'
    for k, (a, L) in enumerate(((60, 210), (72, 236), (84, 250), (90, 236))):
        q = [(6, 520), (6 + L * .6 * math.cos(math.radians(a)) + 12, 520 + L * .6 * math.sin(math.radians(a))), (6 + L * math.cos(math.radians(a - 8)), 520 + L * math.sin(math.radians(a - 8)))]
        s.both(kol(q, 40, 8), F[k], b=11, sh=8, o=2.4, edge=EE, spec=.7); p = spline(q, 10); s.bglow(p, '#fff0a0', 2, .8)
        s.both(ell(q[-1][0], q[-1][1] - 6, 15, 19), F[3 - k], b=8, sh=5, o=2, edge=EE, spec=1); s.bglow(ell(q[-1][0], q[-1][1] - 6, 6), '#6af0ff', fill=True)
    for lay, (n, L, w) in enumerate(((9, 172, 36), (8, 128, 32), (6, 84, 28))):
        for k in range(n):
            tuy(s, 32, 262 + k * (15 - lay), L - abs(k - 2.2) * L * .055, w, -58 + k * 14.5, F[(lay + (k % 2)) if lay else k % 2], '#fff0a0' if lay == 0 else '#ffe07a', EE)
    st = [(140, 26), (220, 42), (330, 50), (450, 40), (560, 18), (580, 0)]
    s.plate(prof(st), F[1], b=26, sh=13, o=3, edge=EE, tex=pul(17, .4), spec=.6)
    for k, x in enumerate((0, 15, 30)):
        for m in ((1, -1) if x else (1,)):
            s.plate(kol([(m * x * .5, 70), (m * x, 40), (m * (x * 1.7), 14 + k * 9)], 12, 5), F[3 - k], b=4, sh=5, o=1.8, edge=EE, spec=.9)
    s.plate(prof([(48, 0), (74, 22), (110, 35), (150, 36), (192, 0)]), F[3], b=18, sh=10, o=2.8, edge=EE, spec=.7); s.plate([(0, 32), (14, 66), (0, 90), (-14, 66)], '#fff3c8', b=8, sh=5, o=2.2, edge=EE, spec=1.2); goz(s, 22, 104, 12, '#fffbe0', 30)
    s.core(0, 300, 28, AL, '#ffd23a', 7); s.glow([(0, 372), (0, 500)], '#fff0a0', 3.4)
    for y in (392, 430, 466):
        s.plate([(0, y - 17), (15, y), (0, y + 18), (-15, y)], AL, b=6, sh=5, o=1.8, edge=EE, spec=1)
    for _ in range(14):
        s.bglow(ell(s.rng.uniform(70, 190), s.rng.uniform(440, 760), s.rng.uniform(1.6, 3.8)), '#ffb03a', fill=True)


def g93(s):  # hidra
    EE = '#06201a'; Y1, Y2 = '#1f9a6a', '#0f6a58'
    for q in ([(60, 560), (130, 610), (150, 700), (110, 752)], [(80, 470), (150, 470), (184, 540)]):
        s.both(kol(q, 44, 6), Y2, b=13, sh=10, o=2.8, edge=EE, tex=pul(15, .35))
    s.plate(kol([(0, 600), (22, 680), (-16, 730), (6, 776)], 56, 6), Y2, b=16, sh=9, o=2.8, edge=EE, tex=pul(15, .35))
    def bas(x, y, z, ang):
        P = lambda q: rot([(x + a * z, y + b * z) for a, b in q], ang, x, y)
        s.plate(P([(20, 6), (52, 14), (40, -12)]), AL, b=5, sh=5, o=2, edge=E); s.plate(P([(-20, 6), (-52, 14), (-40, -12)]), AL, b=5, sh=5, o=2, edge=E)
        for m in (1, -1):
            s.plate(P(kol([(m * 16, 14), (m * 34, 34), (m * 34, 62)], 13, 2)), '#f6ecd0', b=4, sh=4, o=1.8, edge=EE, spec=.9)
        h = [(0, -62), (13, -56), (17, -26), (32, 2), (25, 30), (0, 40)]; s.plate(P(h + mir(h)[::-1]), Y1, b=13 * z, sh=9, o=2.8, edge=EE, spec=.9)
        for m in (1, -1):
            e = P([(m * 19, 0)])[0]; s.plate(ell(*e, 8 * z), '#1a0a04', b=2, sh=0, o=1); s.glow(ell(*e, 6 * z), '#ff5a2a', fill=True); s.line(P([(m * 6, -52), (m * 8, -44)]), EE, 3, .9)
        s.line(P([(0, -36), (0, 28)]), EE, 1.8, .5)
    for q, e in (([(66, 440), (150, 390), (156, 290), (120, 232)], (120, 222, 1., -10)), ([(40, 400), (92, 320), (60, 220), (66, 140)], (67, 122, 1.04, 6))):
        for m in (1, -1):
            bogum(s, [(m * a, b) for a, b in q][::-1], 34, 58, 13, Y1, Y2, ayna=False, edge=EE, spec=.7); bas(m * e[0], e[1], e[2], m * e[3])
    st = [(330, 40), (420, 82), (540, 84), (630, 50), (660, 0)]
    s.plate(prof(st), Y1, b=40, sh=13, o=3.2, edge=EE, tex=pul(20, .4), spec=.6)
    bogum(s, [(0, 96), (0, 220), (0, 400)], 40, 74, 13, Y1, Y2, ayna=False, edge=EE, spec=.7); bas(0, 76, 1.25, 0)
    s.plate(ngon(0, 500, 52, 6), AL, b=11, sh=10, o=2.8, edge=E, spec=1); s.core(0, 500, 28, Y2, '#a8ff4a', 7)
    for y in (580, 616):
        s.plate([(0, y - 19), (17, y), (0, y + 19), (-17, y)], AL, b=7, sh=5, o=2, edge=E, spec=1)


def g94(s):  # pegasus
    EE = '#2a2a48'; W = ['#ffffff', '#dfe6fa', '#c3cff2']; YE = ['#ff8ad0', '#b48cff', '#7accff', '#ffd0ec']
    # kuyruk: tek gür demet
    for x0, xm, x1, y1, c in ((26, 74, 40, 730, 2), (16, 52, 52, 764, 1), (6, 26, 20, 778, 0)):
        s.both(kol([(x0, 600), (xm, 680), (x1, y1)], 40, 5), YE[c], b=11, sh=6, o=2.2, edge=EE, spec=.7)
    s.plate(kol([(0, 600), (0, 690), (0, 780)], 34, 5), YE[3], b=10, sh=5, o=2.2, edge=EE, spec=.7)
    # bacaklar
    for q in ([(46, 560), (100, 596), (104, 660)],):
        s.both(kol(q, 40, 21), W[1], b=12, sh=9, o=2.8, edge=EE); x, y = q[-1]; s.both(ell(x, y, 15, 13), AL, b=8, sh=5, o=2.2, edge=E, spec=1.1)
    for lay, (n, L, w) in enumerate(((8, 158, 40), (7, 118, 36), (5, 78, 30))):
        for k in range(n):
            tuy(s, 38, 352 + k * (19 - lay), L - abs(k - 2) * L * .06, w, -40 + k * 14, (W[1] if k % 2 else YE[1 + k % 2]) if lay == 0 else W[2 - lay], AL if lay == 0 else None, EE)
    st = [(250, 40), (320, 62), (430, 64), (550, 60), (624, 38), (648, 0)]
    s.plate(prof(st), W[0], b=36, sh=13, o=3, edge=EE, spec=.5)
    # boyun ve baş
    s.plate(prof([(176, 36), (240, 42), (310, 52), (340, 0)]), W[0], b=22, sh=9, o=2.8, edge=EE, spec=.5)
    s.both([(26, 168), (66, 120), (56, 192)], W[1], b=8, sh=8, o=2.8, edge=EE); s.both([(36, 164), (58, 138), (52, 178)], '#ffb8dc', b=4, sh=0, o=1, edge=EE)
    s.plate(prof([(52, 18), (66, 27), (88, 27), (116, 30), (150, 46), (186, 44), (216, 26), (226, 0)]), W[0], b=20, sh=11, o=3.2, edge=EE, spec=.6)
    s.plate(prof([(53, 16), (66, 24), (86, 23), (100, 0)]), '#f6c4d8', b=11, sh=0, o=1.4, edge=EE, spec=.6); s.both(ell(11, 68, 4, 5.5), EE, b=2, sh=0, o=0)
    s.both(ell(34, 144, 9, 13), '#1c1840', b=8, sh=3, o=1.8, edge=EE, spec=1.6); s.bglow(ell(32, 139, 3), '#ffffff', fill=True); s.bglow(ell(35, 149, 3.4), '#7a8bff', fill=True)
    # yele
    for k in range(8):
        m = (-1) ** k; y = 172 + k * 26; s.plate(kol([(0, y - 8), (m * 30, y + 12), (m * 24, y + 40), (m * 40, y + 58)], 27, 4), YE[k % 4], b=9, sh=6, o=2, edge=EE, spec=.8)
    s.plate([(-13, 134), (13, 134), (0, 6)], AL, b=9, sh=9, o=2.8, edge=E, spec=1.3)
    for y in (116, 94, 72, 50):
        w = 12 * (y - 6) / 128; s.line([(-w, y + 5), (w, y - 5)], E, 2.2, .7)
    yildiz(s, 0, 152, 15, '#fff3b0', 4, .4, o=1.6)
    s.plate(rect(0, 462, 92, 90, 18), AL, b=10, sh=10, o=2.8, edge=E, spec=1); s.plate(rect(0, 462, 74, 72, 13), '#5b4fd0', b=6, sh=0, o=1.4, edge=E); s.core(0, 462, 23, AL, '#b8a8ff', 6)
    for y in (536, 570, 602):
        s.plate(ell(0, y, 11), AL, b=8, sh=4, o=1.8, edge=E, spec=1.1)


def g95(s):  # Olimpos tapınağı
    s.both([(80, 230), (166, 300), (186, 470), (160, 640), (80, 690)], AL, b=14, sh=14, o=3.2, edge=E, spec=.9); s.both([(88, 262), (150, 314), (168, 470), (144, 622), (88, 660)], ME, b=11, sh=0, o=1.8, edge=E, spec=.5)
    for y in range(326, 640, 48):
        s.both(ell(142, y, 17), AL, b=5, sh=7, o=2, edge=E, spec=1); s.both(ell(142, y, 12), ME, b=6, sh=0, o=1.2, edge=E)
        s.bglow(ell(142, y, 4), '#8ad8ff', fill=True)
    st = [(20, 0), (90, 44), (200, 90), (420, 104), (620, 92), (706, 64), (750, 40)]
    gov(s, st, ME, AL, E, ins=11, b=20, spec=.6)
    s.plate(prof([(40, 0), (92, 24), (170, 48), (196, 0)]), '#2a62c8', b=13, sh=7, o=2.6, edge=E, spec=.9); simsek(s, (0, 66), (0, 180), '#fff3a0', 4, 5, 9, 1, False)
    # çatı: üçgen alınlık yukarıdan
    s.plate(rect(0, 430, 188, 330, 6), AL, b=9, sh=15, o=3.2, edge=E, spec=.9)
    s.both([(3, 274), (84, 274), (84, 586), (3, 586)], '#dcd6c8', b=5, sh=0, o=1.4, edge=E); s.plate([(-84, 274), (-3, 274), (-3, 586), (-84, 586)], '#ffffff', b=5, sh=0, o=1.4, edge=E)
    for y in range(292, 584, 20):
        s.bline([(8, y), (80, y)], '#8a7a5a', 2, .5)
    s.plate(rect(0, 430, 12, 326, 3), AL, b=6, sh=5, o=1.8, edge=E, spec=1.1)
    for y in (272, 588):
        for x in (88, 0):
            for q in ((x, -x) if x else (0,)):
                s.dome(q, y, 11, AL, 1.8, 6)
    s.plate(ell(0, 430, 70), AL, b=12, sh=13, o=3, edge=E, spec=1.1); s.plate(ell(0, 430, 55), '#1c3f98', b=7, sh=0, o=1.8, edge=E)
    s.plate([(18, 380), (-32, 440), (-5, 438), (-18, 484), (34, 418), (6, 420)], '#ffe04a', b=8, sh=6, o=2.4, edge='#5a3a00', spec=1.2); s.glow([(9, 394), (-15, 432), (13, 428), (-8, 468)], '#fffbe0', 3.4); s.glow(ell(0, 430, 61), '#8ad8ff', 3, .9, True)
    defne(s, 0, 430, 88)
    for a, b in (((70, 260), (176, 330)), ((178, 560), (110, 700))):
        simsek(s, a, b, '#bfe6ff', 3, 7, 12)
    s.core(0, 648, 20, AL, '#8ad8ff', 5)
    for x in (-48, 0, 48):
        s.nozzle(x, 746, 32, AL, '#8ad8ff', 46)


GK = ['#ff4a6a', '#ff9a3a', '#ffe04a', '#5ae87a', '#3ad0ff', '#6a7bff', '#c86aff']   # gökkuşağı
BY, GC = '#fbfaff', '#1a1140'


def yildiz(s, x, y, r, col, n=5, ic=.45, a0=-90, **k):
    q = [(x + (r if i % 2 == 0 else r * ic) * math.cos(math.radians(a0 + 180 / n * i)), y + (r if i % 2 == 0 else r * ic) * math.sin(math.radians(a0 + 180 / n * i))) for i in range(2 * n)]
    s.plate(q, col, **{'b': r * .3, 'sh': 5, 'o': 1.8, 'edge': E, 'spec': 1.1, **k})


def g96(s):  # yıldız kılıcı
    for k, (y, L) in enumerate(((470, 176), (512, 150), (552, 118))):
        s.both([(20, y - 26), (L * .7, y - 44 - k * 4), (L + 8, y - 96 + k * 14), (L * .84, y + 4), (20, y + 24)], [GC, '#3a2a8a', '#5a46c8'][k], b=10, sh=10, o=2.8, edge='#080418', spec=.9); s.bglow([(28, y - 18), (L * .7, y - 36 - k * 4), (L, y - 82 + k * 14)], ['#8ae8ff', '#c8a8ff', '#ffb8ea'][k], 3)
    s.plate([(-40, 440), (-46, 200), (0, 8), (46, 200), (40, 440)], BY, b=13, sh=14, o=3.2, edge='#0c0a28', spec=1.4)
    s.plate([(-26, 434), (-29, 208), (0, 70), (29, 208), (26, 434)], GC, b=6, sh=0, o=1.6, edge='#0c0a28', spec=.7)
    for _ in range(50):
        x, y = s.rng.uniform(-23, 23), s.rng.uniform(160, 425); s.glow(ell(x, y, s.rng.uniform(.7, 2.3)), ['#ffffff', '#8ae8ff', '#ffb8ea'][int(s.rng.integers(3))], fill=True)
    P = [(0, 130), (-13, 190), (14, 236), (-9, 290), (13, 344), (0, 400)]; s.glow(P, '#8ae8ff', 1.8, .8)
    for p in P:
        yildiz(s, *p, 8, '#fff3b0', 4, .35, o=.8, sh=1); s.glow(ell(*p, 2.4), '#ffffff', fill=True)
    s.glow([(-43, 430), (-43, 202), (0, 18), (43, 202), (43, 430)], '#8ae8ff', 3.4)
    yildiz(s, 0, 484, 66, AL, 8, .62, o=3, sh=12); s.core(0, 484, 29, GC, '#8ae8ff', 7)
    s.plate(prof([(536, 22), (600, 27), (690, 23), (712, 20)]), GC, b=13, sh=9, o=2.8, edge='#080418', spec=.8)
    for y in range(556, 704, 24):
        s.plate([(-26, y - 8), (26, y + 2), (26, y + 10), (-26, y)], AL, b=4, sh=3, o=1.4, edge=E, spec=1)
    yildiz(s, 0, 728, 32, AL, 6, .6, o=2.4); s.orb(0, 728, 13, '#ffb8ea'); s.flame(0, 744, 26, 46, '#8ae8ff')


def g97(s):  # sonsuzluk
    for y, m in ((236, 1), (520, -1)):
        s.plate(ell(0, y, 168), GC, b=11, sh=15, o=3.4, edge='#080418', spec=.9, hole=ell(0, y, 92)); s.plate(ell(0, y, 154), AL, b=8, sh=0, o=1.8, edge=E, spec=1, hole=ell(0, y, 106)); s.plate(ell(0, y, 145), GC, b=8, sh=0, o=1.4, edge=E, spec=.9, hole=ell(0, y, 115))
        for i in range(42):
            a = 360 / 42 * i; s.glow(rot([(0, y - 141), (0, y - 119)], a, 0, y), GK[int(i / 6) % 7], 6, .95)
        for i in range(12):
            q = rot([(0, y - 130)], 30 * i, 0, y)[0]; s.plate(ell(*q, 9), AL, b=6, sh=4, o=1.6, edge=E, spec=1.2)
    st = [(10, 0), (100, 28), (236, 42), (378, 58), (520, 42), (660, 32), (748, 20)]
    gov(s, st, BY, AL, E, ins=8, b=18, spec=.8)
    s.plate(prof([(52, 0), (100, 13), (160, 20), (190, 0)]), '#4a3ad0', b=9, sh=6, o=2.2, edge=E, spec=1.6)
    for y in (236, 520):
        s.core(0, y, 24, AL, '#c8a8ff' if y < 300 else '#8ae8ff', 6)
    # kum saati
    s.plate(rect(0, 378, 92, 120, 12), AL, b=9, sh=12, o=3, edge=E, spec=1.1); s.plate(rect(0, 378, 72, 100, 8), GC, b=5, sh=0, o=1.6, edge=E)
    s.plate([(-29, 334), (29, 334), (5, 378), (29, 422), (-29, 422), (-5, 378)], '#d8ecff', b=8, sh=3, o=1.8, edge='#2a3a6a', spec=1.5); s.plate([(-17, 348), (17, 348), (0, 372)], '#f0a020', b=3, sh=0, o=1, edge='#6a3a00'); s.plate([(-22, 419), (0, 396), (22, 419)], '#f0a020', b=3, sh=0, o=1, edge='#6a3a00'); s.line([(0, 366), (0, 402)], '#f0a020', 2.6, 1, lit=0)
    for y in (610, 646, 680):
        s.plate([(0, y - 15), (14, y), (0, y + 15), (-14, y)], ['#c8a8ff', '#8ae8ff', '#ffb8ea'][(y // 34) % 3], b=6, sh=4, o=1.8, edge=E, spec=1.4)
    s.nozzle(0, 746, 30, AL, '#c8a8ff', 48)


def g98(s):  # kozmik ejder
    EE = '#0a0420'; M1, M2 = '#3a2a9a', '#241668'
    kanat(s, 40, 300, [(104, 84), (190, 190), (196, 340), (164, 470), (90, 540)], '#ffd98a', '#6a2ab8', EE, '#ff9af0', 12)
    for _ in range(40):
        x, y = s.rng.uniform(70, 175), s.rng.uniform(190, 440); s.bglow(ell(x, y, s.rng.uniform(.8, 2.4)), ['#ffffff', '#8ae8ff', '#ffb8ea'][int(s.rng.integers(3))], fill=True)
    bogum(s, [(0, 540), (60, 610), (24, 680), (-46, 700), (-60, 752)], 66, 12, 15, M1, M2, '#8ae8ff', ayna=False, edge=EE, spec=.9)
    yildiz(s, -62, 750, 25, AL, 4, .4, o=2.2); s.orb(-62, 750, 9, '#8ae8ff')
    st = [(150, 30), (230, 50), (340, 66), (460, 62), (560, 40), (590, 26)]
    s.plate(prof(st), M1, b=34, sh=14, o=3.2, edge=EE, tex=pul(20, .45), spec=.8)
    s.both(kol([(50, 490), (112, 520), (118, 590)], 40, 17), M2, b=13, sh=9, o=2.8, edge=EE)
    for k in (-11, 3, 17):
        s.both([(114 + k - 6, 584), (114 + k + 6, 584), (116 + k, 622)], AL, b=5, sh=3, o=1.6, edge=E, spec=1.1)
    for i, y in enumerate(range(560, 200, -40)):
        s.shard(0, y, 27, 58, 0, GK[(i + 3) % 7], sh=6, edge=EE)
    s.both(kol([(34, 150), (92, 130), (104, 40)], 28, 3), AL, b=10, sh=9, o=2.8, edge=E, spec=1.2); s.both(kol([(38, 172), (86, 186), (104, 250)], 22, 3), AL, b=8, sh=7, o=2.4, edge=E, spec=1.2)
    s.both([(44, 130), (86, 146), (50, 160)], '#6a2ab8', b=6, sh=5, o=2, edge=EE)
    H = [(0, 14), (21, 22), (29, 66), (54, 112), (48, 162), (22, 200), (0, 208)]
    s.plate(H + mir(H)[::-1], M1, b=20, sh=12, o=3.2, edge=EE, spec=1); s.both([(8, 60), (22, 76), (30, 116), (12, 150)], '#5a46d0', b=6, sh=0, o=1.4, edge=EE, spec=.8)
    goz(s, 32, 112, 17, '#ffe04a', 34); s.bline([(9, 26), (15, 36)], EE, 4, .9); s.plate([(0, 128), (13, 156), (0, 188), (-13, 156)], '#8ae8ff', b=7, sh=5, o=2, edge=EE, spec=1.6)
    s.plate(ngon(0, 356, 50, 8, -67.5), AL, b=11, sh=11, o=2.8, edge=E, spec=1.2); s.core(0, 356, 30, GC, '#ff8af0', 8)


def g99(s):  # galaksi
    R = s.rng; c = (0, 380)
    for arm in range(4):
        P = [(c[0] + (26 + t * 162) * math.cos(t * 3.5 + .62 + arm * math.pi / 2), c[1] + (26 + t * 162) * math.sin(t * 3.5 + .62 + arm * math.pi / 2)) for t in np.linspace(0, 1, 16)]
        s.plate(kol(P, 100, 13, 6), ['#5a2ac8', '#c83aa8', '#2a5ad8', '#e8603a'][arm], b=22, sh=13, o=2.8, edge='#10062e', spec=.8)
        s.glow(P, ['#c8a8ff', '#ffb8ea', '#8ae8ff', '#ffd98a'][arm], 4, .95)
    for _ in range(150):
        a, r = R.uniform(0, 2 * math.pi), R.uniform(40, 186); s.glow(ell(r * math.cos(a), 380 + r * math.sin(a), R.uniform(.7, 2.8)), ['#ffffff', '#8ae8ff', '#ffd98a', '#ffb8ea'][int(R.integers(4))], fill=True)
    s.both([(26, 560), (96, 620), (120, 748), (60, 700), (26, 712)], AL, b=12, sh=11, o=3, edge=E, spec=1); s.both([(36, 594), (84, 632), (100, 706), (62, 676), (36, 684)], GC, b=6, sh=0, o=1.6, edge=E)
    s.plate(prof([(8, 0), (90, 25), (190, 42), (290, 46), (306, 0)]), BY, b=17, sh=13, o=3.2, edge=E, spec=.9); s.plate(prof([(60, 0), (100, 14), (164, 23), (194, 0)]), '#4a3ad0', b=10, sh=6, o=2.4, edge=E, spec=1.7); s.both([(28, 180), (62, 240), (52, 284), (28, 270)], AL, b=8, sh=7, o=2.4, edge=E, spec=1.1)
    st = [(462, 34), (520, 44), (640, 38), (748, 24)]
    gov(s, st, BY, AL, E, ins=8, b=15, smooth=False, spec=.8)
    s.plate(ell(*c, 94), AL, b=13, sh=14, o=3.2, edge=E, spec=1.2); s.plate(ell(*c, 78), GC, b=6, sh=0, o=1.8, edge=E); s.orb(*c, 74, '#ffd98a', 15, 1, 4)
    for i in range(12):
        q = rot([(0, 380 - 86)], 30 * i, *c)[0]; s.plate(ell(*q, 6), GK[i % 7], b=5, sh=2, o=1.4, edge=E, spec=1.5)
    for i, y in enumerate((524, 566, 608, 650)):
        s.plate([(0, y - 16), (17, y), (0, y + 17), (-17, y)], GK[(i * 2 + 4) % 7], b=7, sh=5, o=2, edge=E, spec=1.5)
    for x in (-18, 18):
        s.nozzle(x, 746, 30, AL, '#c8a8ff', 48)


def g100(s):  # Evrenin Tacı
    # ışın halesi
    for i in range(28):
        a = 360 / 28 * i; L = 192 if i % 2 == 0 else 168
        s.plate(rot([(-11, 312 - 140), (0, 312 - L), (11, 312 - 140)], a, 0, 312), AL if i % 2 == 0 else BY, b=5, sh=6, o=1.8, edge=E, spec=1.2)
    s.plate(ell(0, 312, 152), AL, b=9, sh=10, o=3, edge=E, spec=1.2, hole=ell(0, 312, 118)); s.plate(ell(0, 312, 144), GC, b=5, sh=0, o=1.4, edge=E, hole=ell(0, 312, 126))
    for i in range(42):
        s.glow(rot([(0, 312 - 140), (0, 312 - 130)], 360 / 42 * i, 0, 312), GK[(i // 6) % 7], 5)
    # gökkuşağı kristal kanatlar
    for k in range(7):
        a = -24 + k * 15; L = 156 - abs(k - 2.5) * 8
        tuy(s, 40, 446 + k * 17, L, 39, a, GK[k], '#ffffff', '#1c0c30', 2.4)
    for k in range(6):
        tuy(s, 38, 450 + k * 17, 100 - k * 4, 30, -18 + k * 15, BY if k % 2 == 0 else AL, None, E)
    s.both([(46, 610), (118, 668), (140, 772), (80, 734), (46, 744)], AL, b=13, sh=12, o=3, edge=E, spec=1.1); s.both([(54, 640), (106, 682), (120, 742), (80, 712), (54, 718)], GC, b=7, sh=0, o=1.6, edge=E, spec=.9); s.bglow([(60, 654), (100, 686), (112, 728)], '#8ae8ff', 2.8)
    st = [(40, 0), (120, 44), (240, 74), (400, 86), (580, 74), (690, 52), (752, 32)]
    gov(s, st, BY, AL, E, ins=11, b=26, spec=.9)
    s.bglow([(38, 130), (64, 244), (75, 400), (64, 576), (44, 686)], '#8ae8ff', 2.6)
    # taç
    s.plate([(-84, 176), (-92, 62), (-56, 118), (-40, 26), (-17, 100), (0, 2), (17, 100), (40, 26), (56, 118), (92, 62), (84, 176), (0, 200)], AL, b=14, sh=13, o=3.4, edge=E, spec=1.3)
    s.plate([(-80, 158), (0, 178), (80, 158), (80, 180), (0, 203), (-80, 180)], '#c8202e', b=7, sh=5, o=2.2, edge=E, spec=1)
    for x, y, r, c in ((0, 20, 10, '#ffffff'), (40, 40, 8, '#3ad0ff'), (90, 72, 8, '#5ae87a')):
        for q in ((x, -x) if x else (0,)):
            s.plate(ell(q, y, r), c, b=r, sh=5, o=1.8, edge=E, spec=1.7); s.orb(q, y, r * .8, c, 0, .6)
    s.plate([(0, 92), (21, 122), (0, 162), (-21, 122)], '#ff3a5a', b=11, sh=6, o=2.4, edge=E, spec=1.8); s.both([(44, 122), (56, 140), (44, 160), (32, 140)], '#3a8aff', b=7, sh=4, o=1.8, edge=E, spec=1.7)
    for i, x in enumerate((20, 42, 64)):
        s.both(ell(x, 186 - x * .23, 5), '#fff3b0', b=5, sh=2, o=1.1, edge=E, spec=1.5)
    # büyük elmas çekirdek
    yildiz(s, 0, 350, 98, AL, 8, .74, o=3.2, sh=14); s.plate(ell(0, 350, 71), GC, b=8, sh=5, o=2.2, edge=E, spec=.9)
    for i in range(35):
        s.glow(rot([(0, 350 - 66), (0, 350 - 57)], 360 / 35 * i, 0, 350), GK[i // 5], 5.5)
    for i in range(8):
        q = rot([(0, 350 - 52), (20, 350 - 47.5), (0, 350)], 45 * i, 0, 350); s.plate(rot([(-21, 350 - 50), (21, 350 - 50), (0, 350)], 45 * i, 0, 350), mix('#bfeaff', ['#ffffff', '#7ab8ff'][i % 2], .55), b=4, sh=0, o=1, edge='#2a5aa8', spec=1.4)
    s.plate(ngon(0, 350, 27, 8, -67.5), '#ffffff', b=6, sh=2, o=1.2, edge='#2a5aa8', spec=1.8); s.orb(0, 350, 20, '#8ae8ff', 0, .8)
    # sancak ve alt donanım
    s.plate(rect(0, 520, 66, 104, 14), AL, b=9, sh=9, o=2.6, edge=E, spec=1.1); s.plate(rect(0, 520, 50, 88, 9), GC, b=6, sh=0, o=1.6, edge=E); yildiz(s, 0, 508, 24, '#fff3b0', 5, .45); s.glow([(-13, 548), (13, 548)], '#8ae8ff', 4)
    for i in range(7):
        s.shard((i - 3) * 16, 614 - abs(i - 3) * 6, 15, 42 - abs(i - 3) * 4, (i - 3) * 6, GK[i], sh=5, edge=E)
    s.core(0, 672, 20, AL, '#ff8af0', 6)
    for x, c in ((-36, '#8ae8ff'), (0, '#ffe07a'), (36, '#8ae8ff')):
        s.nozzle(x, 750, 30, AL, c, 42)
