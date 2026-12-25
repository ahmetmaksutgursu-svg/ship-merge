"""36-49: altın, karadelik ve kristal filo."""
from motor import *

A1, A2, A3, F1, F2, GL = '#f3c14b', '#c98f24', '#8a5a14', '#f7f1e2', '#ddd0b4', '#ffd76a'


def tuy(s, x, y, L, w, a, col, lit=GL, o=2):
    """Kanat tüyü (iki yanda)."""
    p = rot([(x, y - w * .5), (x + L * .6, y - w * .62), (x + L, y - w * .1), (x + L * .8, y + w * .45), (x, y + w * .5)], a, x, y)
    s.both(p, col, b=w * .4, sh=5, o=o, edge='#5a3a0c')
    s.bglow(rot([(x + L * .08, y - w * .05), (x + L * .88, y - w * .12)], a, x, y), lit, 1.5, .8)


def govde(s, st, d=F1, t=A1, ins=11, smooth=True, b=20, sh=11):
    p = prof(st, smooth)
    s.plate(p, t, b=b * .6, sh=sh, o=3, edge='#4a2f0a', spec=.8)
    s.plate(p, d, inset=ins, b=b, sh=0, o=1.8, edge='#8a5a14', spec=.6)


def g36(s):  # kraliyet teknesi
    for i, y in enumerate((300, 360, 420, 480, 540)):
        tuy(s, 60, y, 82 - abs(i - 1.5) * 9, 26, 26, F2 if i % 2 else A1)
    st = [(24, 0), (70, 20), (180, 58), (360, 82), (560, 78), (690, 56), (752, 26)]
    govde(s, st)
    s.seams(st, [150, 230, 610, 660], '#8a5a14', .6, 1.4, .8)
    s.plate(prof([(40, 0), (90, 12), (170, 22), (196, 0)]), A1, b=9, sh=5, edge='#4a2f0a', spec=1)
    s.plate(prof([(210, 20), (240, 44), (500, 52), (580, 40), (600, 22)], False), A1, b=8, flat=True, sh=9, edge='#4a2f0a', spec=.8)
    s.plate(prof([(210, 20), (240, 44), (500, 52), (580, 40), (600, 22)], False), '#8f1f2c', inset=8, b=3, sh=0, o=1.2, edge='#4a2f0a')
    s.bridge(0, 290, 72, 74, F1, '#2c8fb8', GL)
    s.core(0, 420, 29, A1, '#ffb52e', 0)
    for a in range(0, 360, 30):
        s.plate(rot([(0, 420 - 60), (6, 420 - 44), (-6, 420 - 44)], a, 0, 420), A1, b=3, sh=3, o=1.3, edge='#4a2f0a')
    for y in (510, 552):
        s.dome(0, y, 13, A1); s.both(ell(28, y, 8), F1, b=8, o=1.4, sh=3)
    s.plate(prof([(620, 0), (640, 26), (700, 30), (724, 0)]), A1, b=12, sh=6, edge='#4a2f0a', spec=1)
    s.orb(0, 672, 13, '#ffb52e')
    s.bglow([(58, 214), (68, 380), (62, 580)], GL, 2, .9)
    for x in (-20, 20):
        s.nozzle(x, 748, 26, A2, '#ffb52e', 40)


def g37(s):  # serafim
    for k in range(9):
        a = -62 + k * 15
        tuy(s, 34, 330 + k * 14, 152 - abs(k - 2.6) * 9, 30, a, [F1, A1, F2][k % 3])
    for k in range(6):
        tuy(s, 30, 500 + k * 18, 92 - k * 6, 24, 18 + k * 12, [A1, F1][k % 2])
    st = [(26, 0), (110, 22), (240, 42), (420, 52), (580, 38), (690, 18), (740, 8)]
    govde(s, st, sh=14)
    s.plate(prof([(70, 0), (130, 12), (250, 20), (290, 0)]), A1, b=9, sh=6, edge='#4a2f0a', spec=1)
    s.glow([(0, 96), (0, 250)], GL, 2.6)
    s.plate([(0, 300), (15, 326), (0, 352), (-15, 326)], '#2fb8e8', b=7, sh=3, spec=1.4, o=1.6, edge='#4a2f0a')
    s.core(0, 424, 27, A1, '#ffc23e', 0)
    s.ring(0, 424, 47, 47, GL, 2.4)
    for y in (500, 540, 578, 614):
        s.plate([(0, y - 16), (15, y), (0, y + 18), (-15, y)], A1, b=6, sh=4, o=1.5, edge='#4a2f0a', spec=1)
    s.ring(0, 74, 44, 15, GL, 4)
    s.nozzle(0, 734, 24, A2, '#ffc23e', 50)


def g38(s):  # güneş gemisi
    for k in range(24):
        L = 186 if k % 2 == 0 else 158
        s.plate(rot([(-11, 400 - 110), (0, 400 - L), (11, 400 - 110)], k * 15, 0, 400), A1 if k % 2 == 0 else F1, b=6, sh=4, o=2.2, edge='#5a3a0c', spec=.9)
    s.ring(0, 400, 126, 126, GL, 15, metal=A1)
    st = [(22, 0), (120, 30), (260, 60), (400, 72), (560, 58), (690, 38), (752, 14)]
    govde(s, st, sh=14)
    s.seams(st, [130, 180, 600, 640], '#8a5a14', .6, 1.4, .8)
    s.both([(34, 580), (104, 660), (112, 724), (26, 700)], A1, b=11, sh=8, o=2.8, edge='#4a2f0a', spec=.8); s.bglow([(44, 610), (98, 680)], GL, 2)
    s.plate(prof([(76, 0), (140, 15), (240, 26), (276, 0)]), A1, b=10, sh=6, edge='#4a2f0a', spec=1); s.glow([(0, 104), (0, 244)], GL, 3)
    s.plate(ell(0, 400, 84), A1, b=15, sh=12, o=3, edge='#4a2f0a', spec=1)
    s.plate(gear(0, 400, 68, 16, 8), A2, b=5, sh=4, o=1.6, edge='#4a2f0a')
    s.core(0, 400, 40, A1, '#ffab1f', 6)
    for y in (520, 560, 600):
        s.dome(0, y, 13 - (y - 520) * .05, A1)
    s.nozzle(-20, 740, 24, A2, '#ffc23e', 40); s.nozzle(20, 740, 24, A2, '#ffc23e', 40)


def g39(s):  # taç sancak gemisi
    s.ring(0, 260, 150, 46, GL, 6, part='back'); s.ring(0, 540, 172, 54, GL, 6, part='back')
    for x, y, L, a in ((112, 250, 190, 0), (150, 420, 230, 0), (118, 600, 180, 0)):
        for sx in (-1, 1):
            X = sx * x
            s.plate([(X, y - L / 2), (X + 14, y - L * .26), (X + 9, y + L * .3), (X, y + L / 2), (X - 9, y + L * .3), (X - 14, y - L * .26)], F1, b=9, sh=0, o=2.6, edge='#5a3a0c', spec=.8)
            s.plate(rect(X, y - L * .12, 34, 13, 4), A1, b=5, sh=4, o=1.6, edge='#4a2f0a', spec=1); s.plate(rect(X, y + L * .16, 28, 10, 3), A1, b=4, sh=3, o=1.5, edge='#4a2f0a', spec=1)
            s.glow([(X, y - L * .4), (X, y - L * .16)], GL, 2.4); s.orb(X, y + L * .02, 8, '#ffb52e')
    for k in range(5):
        tuy(s, 50, 330 + k * 60, 84 - k * 4, 34, -34 + k * 17, A1 if k % 2 else F1)
    st = [(20, 0), (90, 26), (200, 62), (380, 88), (560, 82), (680, 60), (744, 30)]
    govde(s, st, sh=14, ins=13)
    s.seams(st, [150, 640], '#8a5a14', .6, 1.4, .8, longi=(.55,))
    c = [(-62, 330), (-70, 236), (-36, 286), (-20, 212), (0, 278), (20, 212), (36, 286), (70, 236), (62, 330)]
    s.plate(c, A1, b=9, sh=11, o=2.8, edge='#4a2f0a', spec=1.1)
    for x, y in ((-68, 236), (-20, 212), (20, 212), (68, 236)):
        s.dome(x, y, 7, '#ff5a6a', 1.4, 3)
    for x, cc in ((-36, '#2fb8e8'), (0, '#ff5a6a'), (36, '#2fb8e8')):
        s.plate([(x, 296), (x + 10, 309), (x, 322), (x - 10, 309)], cc, b=5, sh=2, o=1.4, spec=1.4, edge='#4a2f0a')
    s.plate(prof([(56, 0), (110, 14), (176, 24), (200, 0)]), A1, b=9, sh=6, edge='#4a2f0a', spec=1)
    s.core(0, 432, 45, A1, '#ffb52e', 7, 8)
    s.core(0, 580, 20, A1, '#ffb52e', 4); s.bglow([(28, 520), (44, 580), (30, 640)], GL, 2.4)
    s.ring(0, 260, 150, 46, GL, 6, part='front', k=.8); s.ring(0, 540, 172, 54, GL, 6, part='front', k=.8)
    for x in (-30, 0, 30):
        s.nozzle(x, 738, 26, A2, '#ffc23e', 48)


V, V2, P1, P2, P3 = '#a63cff', '#e08aff', '#4a3a72', '#2a1f48', '#130c26'


def g41(s):  # boşluk iğnesi
    for x, y, z, a in ((92, 220, 50, 14), (126, 330, 66, 6), (140, 460, 74, -4), (120, 590, 60, -12), (86, 690, 46, -22)):
        s.bshard(x, y, z * .52, z, a, P1, k=.6, sh=0, col2='#5b2f9a')
    s.both([(26, 420), (92, 520), (106, 680), (66, 620), (24, 640)], P1, b=13, flat=True, sh=5, o=3); s.bglow([(38, 460), (84, 536), (98, 650)], V, 3)
    st = [(16, 0), (140, 22), (320, 44), (500, 54), (650, 36), (760, 10)]
    s.plate(prof(st), P1, b=24, sh=11, o=3)
    s.plate(prof(st), P3, inset=12, b=5, sh=0, o=1.4)
    r = s.rng
    for i in range(12):
        y = 130 + i * 46
        w = np.interp(y, [a for a, _ in st], [b for _, b in st]) * .72
        s.bglow([(2, y), (w * .5, y + r.uniform(-16, 8)), (w * .6, y + 18), (w, y + r.uniform(6, 26))], V, 1.9)
    s.glow(spline([(0, 60), (5, 180), (-5, 300), (0, 380)]), V2, 3.4); s.glow(spline([(0, 470), (-5, 580), (0, 720)]), V2, 3.4)
    s.core(0, 424, 26, '#6a529c', V, 7)
    s.ring(0, 424, 84, 24, V2, 3, -14)
    s.nozzle(0, 752, 24, P2, V, 34)


def g42(s):  # hilal
    a = ell(0, 400, 180, 180, 60, -62, 242)[::1]
    p = [(x, y) for x, y in ell(0, 410, 182, 200, 70, -52, 232)] + [(x, y) for x, y in reversed(ell(0, 350, 122, 150, 70, -40, 220))]
    s.plate(p, P1, b=34, sh=0, o=3.2, spec=.6)
    s.glow(ell(0, 350, 128, 156, 70, -36, 216), V, 3.6)
    s.glow(ell(0, 408, 164, 184, 70, -40, 220), V, 1.8, .8)
    for d in range(-30, 211, 20):
        x, y = 152 * math.cos(math.radians(d)), 392 + 180 * math.sin(math.radians(d))
        s.shard(x * 1.02, y, 20, 38, d + 90, '#6a4aa8', k=.5, sh=4)
    s.both([(130, 262), (150, 180), (120, 60), (98, 150), (104, 236)], '#6a529c', b=14, sh=8, o=3); s.bglow([(120, 100), (126, 180), (118, 240)], V2, 2.8)
    st = [(90, 0), (170, 24), (330, 44), (520, 52), (680, 34), (770, 8)]
    s.plate(prof(st), '#5b478a', b=24, sh=13, o=3); s.plate(prof(st), P3, inset=11, b=4, sh=0, o=1.4)
    s.glow([(0, 130), (0, 270)], V2, 3); s.bglow([(14, 190), (24, 290)], V, 1.8)
    for y in (510, 570, 630):
        s.core(0, y, 13 - (y - 510) * .03, '#6a529c', V, 4, 6)
    for i, (q, k) in enumerate(((78, .7), (66, .9), (54, 1))):
        s.ring(0, 372, q, q * .94, (V, V2, '#ffffff')[i], 3, k=k)
    s.plate(ell(0, 372, 48), '#05020b', b=6, o=0, sh=0)
    s.glow(ell(0, 372, 49), '#ffc27a', 4, 1, True)
    s.nozzle(0, 760, 20, P2, V, 26)


def g43(s):  # kraken
    T = [[(40, 420), (110, 460), (158, 420), (170, 340), (142, 300)], [(44, 470), (120, 540), (164, 560), (174, 640), (148, 664)],
         [(38, 520), (90, 610), (134, 700), (110, 770), (76, 752)], [(16, 540), (34, 640), (22, 720), (46, 784)]]
    for t in T:
        c = spline(t, 22)
        n = len(c)
        for sx in (1, -1):
            for i, (x, y) in enumerate(c[::3]):
                q = 25 * (1 - i * 3 / n) ** .75 + 4
                s.plate(ell(sx * x, y, q, n=26), mix(P1, '#7a4ac0', i * 3 / n), b=q, o=1.8, sh=3, spec=.5)
            s.glow([(sx * x, y) for x, y in c], V, 2.6, .95)
            for x, y in c[6::9]:
                s.glow(ell(sx * x, y, 4), V2, fill=True)
    st = [(20, 6), (70, 52), (170, 92), (280, 88), (380, 66), (470, 62), (560, 30)]
    s.plate(prof(st), '#5b478a', b=52, sh=13, o=3.2, spec=.55)
    s.plate(prof([(50, 0), (110, 34), (220, 48), (340, 34), (380, 0)]), '#7460a8', b=20, sh=7, o=2)
    for i in range(5):
        s.bglow(spline([(6, 90 + i * 46), (34, 104 + i * 46), (70, 96 + i * 44)]), V, 2.2)
    s.both(spline([(26, 392), (52, 376), (62, 402), (40, 424)], closed=True), '#0a0416', b=3, sh=0, o=1.8)
    s.bglow(spline([(32, 395), (50, 383), (56, 401), (41, 415)], closed=True), '#ffb04a', fill=True)
    s.core(0, 208, 31, '#7460a8', V, 8)
    s.core(0, 482, 16, '#6a529c', V2, 5)
    for x, y, a in ((84, 80, 34), (112, 170, 56), (112, 262, 80)):
        s.bshard(x, y, 24, 60, a, '#7a5cc0', k=.5, sh=4)


def g44(s):  # tekillik
    r = s.rng
    for i in range(16):
        a = i * 22.5 + 8
        q = 172 + r.uniform(-10, 14)
        x, y = q * math.cos(math.radians(a)), 400 + q * 1.75 * math.sin(math.radians(a))
        z = r.uniform(28, 54)
        s.shard(np.clip(x, -164, 164), np.clip(y, 60, 740), z * .5, z, a + 90, P1, k=.6, sh=0, col2='#6a35b0')
    s.ring(0, 400, 180, 60, V, 9, -16, 'back'); s.ring(0, 400, 156, 48, '#ffb56a', 7, -16, 'back')
    st = [(18, 0), (110, 32), (230, 66), (400, 96), (570, 70), (690, 38), (780, 6)]
    s.both([(60, 190), (128, 120), (118, 260), (74, 300)], P1, b=13, flat=True, sh=0, o=3); s.both([(66, 520), (132, 660), (100, 700), (48, 640)], P1, b=13, flat=True, sh=0, o=3)
    s.bglow([(74, 210), (118, 146)], V, 3); s.bglow([(72, 560), (118, 666)], V, 3)
    s.plate(prof(st, False), '#5b478a', b=22, flat=True, sh=12, o=3.2); s.plate(prof(st, False), P3, inset=13, b=5, sh=0, o=1.5)
    s.greeble(prof([(150, 28), (260, 56), (540, 58), (680, 26)], False), 22, [P1, P2, '#5b478a'], 6, 16, V)
    s.glow([(0, 60), (0, 250)], V2, 4); s.glow([(0, 550), (0, 740)], V2, 4)
    for y in (130, 180, 230):
        s.bglow([(4, y), (22 + (y - 130) * .2, y + 20)], V, 2.2)
    for y in (580, 630, 680):
        s.bglow([(4, y), (30 - (y - 580) * .12, y - 20)], V, 2.2)
    s.orb(0, 400, 92, V, 9, .9, 2)
    for q, c, w in ((80, V, 3), (70, V2, 4), (60, '#ffc27a', 5)):
        s.ring(0, 400, q, q, c, w)
    s.plate(ell(0, 400, 54), '#030107', b=6, o=0, sh=0); s.glow(ell(0, 400, 55), '#fff0d8', 3, 1, True)
    s.ring(0, 400, 180, 60, V2, 9, -16, 'front'); s.ring(0, 400, 156, 48, '#ffb56a', 7, -16, 'front')


I1, I2 = '#8fe4ff', '#3f9be8'


def g46(s):  # buz kristali
    for x, y, h, a in ((60, 270, 200, 20), (96, 390, 220, 27), (112, 520, 200, 38), (88, 630, 170, 50), (44, 690, 130, 30)):
        s.bshard(x, y, h * .3, h, a if y < 600 else 180 - a, I2 if y % 60 else '#5fb8f4', col2='#2f78cf', k=.6, sh=4, edge='#123a66', o=2)
    s.shard(0, 390, 136, 720, 0, I1, col2='#4aa6ee', k=.8, up=.40, sh=11, edge='#123a66', o=2.8)
    s.bshard(40, 330, 46, 230, 7, '#bdf1ff', col2='#66bdf6', k=.7, sh=7, edge='#123a66', o=1.8)
    s.bshard(38, 530, 44, 200, 172, '#9fe8ff', col2='#58aef0', k=.7, sh=7, edge='#123a66', o=1.8)
    s.shard(0, 400, 62, 330, 0, '#e4fbff', col2='#8fd8ff', k=1, sh=9, edge='#1f5a94', o=1.8)
    s.orb(0, 392, 34, '#4fc8ff', 0, .7)
    s.ring(0, 392, 104, 30, '#bff4ff', 3)
    for x, y, h in ((148, 300, 40), (166, 420, 48), (150, 170, 30), (156, 640, 34)):
        s.bshard(x, y, h * .45, h, 8, I1, k=.9, sh=0, edge='#1f5a94', o=1.2)
    s.flame(0, 730, 44, 56, '#5fd0ff')


def g47(s):  # aurora
    cols = ['#36f5b0', '#33d6e8', '#5a9bff', '#a56bff', '#f06bd8']
    for i, c in enumerate(cols):
        y = 250 + i * 66
        L = 160 - abs(i - 1.6) * 14
        up = spline([(28, y), (28 + L * .4, y - 70), (24 + L * .9, y - 96 + i * 22), (30 + L, y - 40 + i * 24)])
        dn = spline([(30 + L, y - 40 + i * 24), (24 + L * .7, y + 6 + i * 10), (28 + L * .3, y + 28), (28, y + 60)])
        s.both(up + dn, c, b=18, sh=6, o=2, edge=mix(c, '#0a1030', .72), alpha=.93, spec=.8, tex=gecis(cols[(i + 1) % 5], y - 90, y + 60))
        for f in (.25, .5, .75):
            s.bglow(spline([(30, y + 50 * f), (28 + L * .4, y - 60 + 80 * f), (26 + L * .92, y - 78 + i * 22 + 34 * f)]), mix(c, '#ffffff', .45), 1.5, .75)
        s.bglow(up, mix(c, '#ffffff', .3), 2.4)
    st = [(20, 0), (110, 22), (260, 44), (430, 54), (600, 40), (720, 18), (776, 3)]
    s.plate(prof(st), '#e8f0ff', b=26, sh=12, o=2.8, edge='#1c2a5a', spec=.9, tex=gecis('#8fd6ff', 60, 760, '#c79bff'))
    s.plate(prof([(80, 0), (150, 14), (320, 26), (340, 0)]), '#ffffff', b=9, sh=5, o=1.6, edge='#3a4c8a', spec=1)
    s.plate(prof([(170, 0), (200, 9), (250, 11), (270, 0)]), '#2a6fd0', b=6, sh=0, o=1.2, spec=1.4, edge='#1c2a5a')
    s.core(0, 420, 28, '#dfe8ff', '#5af0d0', 6)
    s.ring(0, 420, 78, 22, '#ffffff', 3)
    for y in (500, 540, 580, 620):
        s.shard(0, y, 22, 40, 0, '#bfe6ff', col2='#9f8cff', k=.7, sh=4, edge='#2a3a78')
    s.flame(0, 736, 34, 60, '#a56bff')


def g48(s):  # prizma
    cols = ['#ff5a7a', '#ff9d3c', '#ffe14d', '#5df08a', '#3fc8ff', '#7a7bff', '#d06bff']
    for i in range(14):       # tayf tacı
        a = i * 360 / 14
        x, y = 128 * math.cos(math.radians(a - 90)), 400 + 215 * math.sin(math.radians(a - 90))
        s.shard(x, y, 50, 136, a, cols[i % 7], col2=mix(cols[(i + 1) % 7], '#ffffff', .1), k=.7, sh=5, edge='#2a1a4a', o=2, up=.3)
    s.ring(0, 400, 182, 54, '#ffffff', 3.4, 12, 'back')
    T, B, L, R = (0, 36), (0, 770), (-86, 340), (86, 340)
    s.plate([T, R, (62, 560), B, (-62, 560), L], '#dfeaff', b=8, sh=13, o=3, edge='#2a2a5a')
    f = [([T, (-30, 330), L], '#ff8fb8'), ([T, (30, 330), (-30, 330)], '#ffe3f0'), ([T, R, (30, 330)], '#7fb0ff'),
         ([L, (-30, 330), (-24, 580), (-62, 560)], '#ff7fb0'), ([(-30, 330), (30, 330), (24, 580), (-24, 580)], '#bfe9ff'), ([(30, 330), R, (62, 560), (24, 580)], '#6f86ff'),
         ([(-62, 560), (-24, 580), B], '#a765f5'), ([(-24, 580), (24, 580), B], '#6fc4ff'), ([(24, 580), (62, 560), B], '#4a4fd0')]
    for p, c in f:
        s.plate(p, c, b=5, o=0, sh=0, inset=2, spec=.8)
    for l, c in (([T, (-30, 330), (-24, 580), B], '#ffb0e0'), ([T, (30, 330), (24, 580), B], '#a0e8ff'), ([L, (-30, 330), (30, 330), R], '#ffffff'), ([(-62, 560), (-24, 580), (24, 580), (62, 560)], '#ffffff')):
        s.glow(l, c, 1.8, .8)
    for i, c in enumerate(cols):       # kırılan ışık
        s.glow([(0, 440), (-50 + i * 16.6, 552)], c, 5, .9)
    s.glow([(0, 90), (0, 400)], '#ffffff', 2.2, .8)
    s.orb(0, 440, 26, '#ff9be0', 0, .9)
    s.ring(0, 400, 182, 54, '#ffffff', 3.4, 12, 'front', .9)
    s.flame(0, 744, 30, 46, '#c79bff')


def g49(s):  # nebula anka kuşu
    s.ring(0, 370, 186, 70, '#ff9be8', 4, -12, 'back'); s.ring(0, 370, 170, 60, '#7ae8ff', 3.4, 14, 'back')
    pal = ['#ff7ac8', '#ff9d6a', '#ffd76a', '#b98cff', '#6ab8ff', '#66f0e0']
    for k in range(10):
        a = -66 + k * 13
        L = 158 - abs(k - 3) * 7
        x, y = 30 + L * .5 * math.cos(math.radians(a)), 330 + k * 10 + L * .5 * math.sin(math.radians(a))
        s.bshard(x, y, 38, L, a + 90, pal[k % 6], col2=pal[(k + 3) % 6], k=.7, sh=5, edge='#2c1650', o=2, up=.34)
    for k, (dx, L, a) in enumerate(((62, 190, 154), (36, 230, 166), (0, 250, 180))):    # kuyruk
        for sx in ((-1, 1) if dx else (1,)):
            s.shard(sx * dx, 640 + k * 8, 36, L, sx * a if dx else 180, pal[k + 1], col2=pal[k + 3], k=.8, sh=5, edge='#2c1650', o=2, up=.3)
    s.plate(prof([(60, 0), (110, 24), (190, 44), (330, 60), (480, 52), (600, 22), (640, 0)]), '#fff0fa', b=26, sh=13, o=3, edge='#3a1c66', spec=.9, tex=gecis('#ffb0dc', 90, 620, '#8f9bff'))
    for i in range(6):
        y = 220 + i * 56
        s.shard(0, y, 46 - i * 4, 74, 0, mix(pal[i], '#ffffff', .45), col2=pal[(i + 4) % 6], k=.7, sh=6, edge='#3a1c66')
    s.plate(prof([(28, 0), (70, 13), (100, 25), (140, 28), (176, 0)]), '#fff6d8', b=14, sh=8, o=2.4, edge='#3a1c66', spec=1)
    s.plate([(0, 14), (9, 62), (0, 82), (-9, 62)], '#ffc23e', b=5, sh=4, o=1.8, edge='#5a3a0c', spec=1)
    s.bglow([(10, 100), (20, 94), (19, 106)], '#35d0ff', fill=True)
    s.bshard(26, 128, 15, 70, 34, '#ffd76a', col2='#ff7ac8', k=.7, sh=4, edge='#3a1c66')
    s.orb(0, 330, 48, '#ff9be0', 7)
    s.ring(0, 370, 186, 70, '#ffc4f2', 4, -12, 'front'); s.ring(0, 370, 170, 60, '#a8f2ff', 3.4, 14, 'front')
    r = s.rng
    for _ in range(26):
        x, y, q = r.uniform(-185, 185), r.uniform(60, 760), r.uniform(1.2, 3)
        s.glow([(x - q * 2.4, y), (x + q * 2.4, y)], '#ffffff', 1, .9); s.glow([(x, y - q * 2.4), (x, y + q * 2.4)], '#ffffff', 1, .9)
