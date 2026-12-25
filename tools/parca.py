"""51-100 arası gemilerin ortak parçaları."""
from motor import *


def kol(p, w0, w1, n=12):
    """Eğri boyunca incelen şerit (dokunaç, kuyruk, boynuz, bıyık)."""
    P = np.array(spline(p, n))
    T = np.gradient(P, axis=0)
    N = np.column_stack([-T[:, 1], T[:, 0]]) / np.maximum(1e-6, np.hypot(T[:, 0], T[:, 1]))[:, None]
    w = (np.linspace(w0, w1, len(P)) / 2)[:, None]
    return [tuple(q) for q in P + N * w] + [tuple(q) for q in (P - N * w)[::-1]]


def bogum(s, p, w0, w1, n, col, col2=None, lit=None, ayna=True, **k):
    """Eğri boyunca üst üste binen boğumlar (kuyruktan başa doğru çizilir)."""
    P = np.array(spline(p, 16))
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    for i in range(n - 1, -1, -1):
        t = d[-1] * i / max(1, n - 1)
        x, y = np.interp(t, d, P[:, 0]), np.interp(t, d, P[:, 1])
        x2, y2 = np.interp(min(t + 4, d[-1]), d, P[:, 0]), np.interp(min(t + 4, d[-1]), d, P[:, 1])
        x1, y1 = np.interp(max(t - 4, 0), d, P[:, 0]), np.interp(max(t - 4, 0), d, P[:, 1])
        a = math.degrees(math.atan2(y2 - y1, x2 - x1)) - 90
        w = w0 + (w1 - w0) * i / max(1, n - 1)
        h = d[-1] / n * .95
        q = rot([(x - w * .42, y - h * .6), (x + w * .42, y - h * .6), (x + w * .5, y + h * .3), (x, y + h * .75), (x - w * .5, y + h * .3)], a, x, y)
        c = col if col2 is None or i % 2 else col2
        (s.both if ayna else s.plate)(q, c, **{'b': w * .3, 'o': 1.8, 'sh': 4, **k})
        if lit is not None:
            (s.bglow if ayna else s.glow)(ell(x, y, max(1.2, w * .09)), lit, fill=True)


def gov(s, st, c, t, e='#1a1410', ins=10, b=20, smooth=True, sh=11, spec=.5, tex=None, ttex=None):
    """Kenar kuşaklı gövde."""
    p = prof(st, smooth)
    s.plate(p, t, b=b * .55, sh=sh, o=3, edge=e, spec=spec + .2, tex=ttex)
    s.plate(p, c, inset=ins, b=b, sh=0, o=1.8, edge=mix(e, t, .25), spec=spec, tex=tex)


def tuy(s, x, y, L, w, a, col, lit=None, e='#2a1c08', o=2, tex=None):
    """Kanat tüyü (iki yanda)."""
    p = rot([(x, y - w * .5), (x + L * .6, y - w * .62), (x + L, y - w * .1), (x + L * .8, y + w * .45), (x, y + w * .5)], a, x, y)
    s.both(p, col, b=w * .4, sh=5, o=o, edge=e, tex=tex)
    s.bline(rot([(x + L * .08, y), (x + L * .85, y - w * .05)], a, x, y), '#000000', 1.2, .3)
    if lit is not None:
        s.bglow(rot([(x + L * .3, y - w * .45), (x + L * .62, y - w * .5), (x + L * .97, y - w * .1)], a, x, y), lit, 1.7, .85)


def simsek(s, a, b, col, w=2.2, n=6, amp=12, k=1., ayna=True):
    """Elektrik arkı."""
    A, B = np.array(a, float), np.array(b, float)
    d = B - A
    N = np.array([-d[1], d[0]]) / max(1e-6, np.hypot(*d))
    p = [tuple(A)] + [tuple(A + d * (i / n) + N * amp * (1 if i % 2 else -1) * s.rng.uniform(.4, 1)) for i in range(1, n)] + [tuple(B)]
    (s.bglow if ayna else s.glow)(p, col, w, k)


def percin(s, st, ys, r, col, f=.86):
    """Gövde kenarına perçin dizisi."""
    yy, ww = zip(*st)
    for y in ys:
        x = float(np.interp(y, yy, ww)) * f
        s.both(ell(x, y, r, n=16), col, b=r, o=.9, sh=1.5, spec=.9)


def goz(s, x, y, r, col, ang=0, ak='#fff6d8', ayna=True):
    """Parlayan göz."""
    q = rot([(x - r, y), (x - r * .1, y - r * .62), (x + r, y - r * .25), (x + r * .3, y + r * .5)], ang, x, y)
    (s.both if ayna else s.plate)(q, mix(col, '#000000', .6), b=2, o=2, sh=0)
    (s.bglow if ayna else s.glow)(rot([(x - r * .7, y), (x, y - r * .4), (x + r * .75, y - r * .18), (x + r * .2, y + r * .3)], ang, x, y), col, fill=True)
    (s.bglow if ayna else s.glow)(ell(x + r * .08, y - r * .05, r * .2), ak, fill=True)


def cark(s, x, y, r, col, dis=12, ayna=False, ic='#20140c', e='#2a1708'):
    """Dişli çark."""
    for q in ((x, -x) if ayna and x else (x,)):
        s.plate(gear(q, y, r, dis, r * .17), col, b=r * .2, sh=5, o=1.8, edge=e, spec=.7)
        s.plate(ell(q, y, r * .58), ic, b=2, o=1.2, sh=0)
        for i in range(3):
            s.plate(rot(rect(q, y, r * 1.2, r * .2), 60 * i + 15, q, y), col, b=r * .1, o=.9, sh=2, edge=e)
        s.plate(ell(q, y, r * .24), mix(col, '#ffffff', .2), b=r * .2, o=1.2, sh=2, edge=e, spec=.9)


def baca(s, x, y, r, col, kor='#ff8a2a'):
    """Yukarıdan bakılan baca; içi kor."""
    s.plate(ell(x, y, r), col, b=r * .35, sh=9, o=2, edge='#2a1708', spec=.7)
    s.plate(ell(x, y, r * .66), '#120c0a', b=2, sh=0, o=1)
    s.orb(x, y, r * .55, kor, 0, .8)


def bulut(s, x, y, r, col):
    """Kabarık bulut yumağı."""
    for a, q, f in ((200, .62, .62), (320, .6, .66), (90, .5, .6), (30, .6, .5), (150, .6, .52), (0, 0, .85)):
        s.plate(ell(x + r * q * math.cos(math.radians(a)), y + r * q * math.sin(math.radians(a)) * .8, r * f), col, b=r * f * .8, o=0, sh=3, spec=.12, amb=.6)
