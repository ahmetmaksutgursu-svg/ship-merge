"""101-200 arası gemilerin ortak parçaları."""
from parca import *
from gemiler_e import kanat

AL, GU, KY = '#f0bd45', '#dfe7f2', '#2a1804'   # altın, gümüş, altının koyu kenarı


def ar(s, e, spec=.7):
    """Kenar rengi sabit kısa çizim işlevleri: tek parça ve iki yanlı parça."""
    def f(yap):
        def g(pts, col, b=10, sh=8, o=2.6, **k):
            yap(pts, col, b=b, sh=sh, o=o, **{'edge': e, 'spec': spec, **k})
        return g
    return f(s.plate), f(s.both)


def sm(h):
    """Yarım çizgiden iki yanlı şekil."""
    return h + mir(h)[::-1]


def gz(s, x, y, r, iris='#1a1430', e='#14101c', ak='#ffffff'):
    """Canlı göz (iki yanda)."""
    s.both(ell(x, y, r), ak, b=r * .7, sh=2, o=2, edge=e, spec=.4)
    s.both(ell(x - r * .1, y - r * .22, r * .6), iris, b=r * .4, sh=0, o=1, edge=e, spec=1.2)
    s.bglow(ell(x - r * .3, y - r * .42, r * .2), '#ffffff', fill=True)


def mot(s, xs, w, metal, fl, y=746, L=46):
    for x in xs:
        for q in ((x, -x) if x else (0,)):
            s.nozzle(q, y, w, metal, fl, L)


def tas(s, pts, col, e='#1a1030', k=.56, sh=9, parlak=1.5):
    """Yüzleri ayrı ışıklanan kesme taş."""
    c = np.array(pts, float).mean(0)
    ic = [tuple(c + (np.array(p) - c) * k) for p in pts]
    s.plate(pts, col, b=3, sh=sh, o=2.8, edge=e)
    n = len(pts)
    for i in range(n):
        a, b2 = np.array(pts[i], float), np.array(pts[(i + 1) % n], float)
        d = (a + b2) / 2 - c
        d = d / max(1e-6, np.hypot(*d))
        l = .92 + .42 * float(-d[0] * .6 - d[1] * .8)
        s.plate([tuple(a), tuple(b2), ic[(i + 1) % n], ic[i]], mix(mix(col, '#000000', max(0, 1 - l)), '#ffffff', max(0, l - 1)), b=2, sh=0, o=.9, edge=mix(col, '#ffffff', .45), spec=.5, alpha=.95)
    s.plate(ic, mix(col, '#ffffff', .28), b=3, sh=0, o=1, edge=mix(col, '#ffffff', .6), spec=parlak)


def yildiz(s, x, y, r, col, n=5, ic=.45, a0=-90, **k):
    q = [(x + (r if i % 2 == 0 else r * ic) * math.cos(math.radians(a0 + 180 / n * i)), y + (r if i % 2 == 0 else r * ic) * math.sin(math.radians(a0 + 180 / n * i))) for i in range(2 * n)]
    s.plate(q, col, **{'b': r * .3, 'sh': 5, 'o': 1.8, 'edge': KY, 'spec': 1.1, **k})


def baklava(s, x, y, w, h, col, **k):
    s.plate([(x, y - h), (x + w, y), (x, y + h), (x - w, y)], col, **{'b': w * .5, 'sh': 5, 'o': 1.9, 'edge': KY, 'spec': 1.2, **k})


def halka(s, x, y, r, w, col, e=KY, **k):
    s.plate(ell(x, y, r), col, hole=ell(x, y, r - w), **{'b': w * .4, 'sh': 8, 'o': 2.6, 'edge': e, 'spec': 1, **k})


def pence(s, x, y, col='#f6ecd0', e='#1c1408', ac=(-9, 0, 9), L=22, yon=1):
    """Pati ucunda tırnaklar (iki yanda)."""
    for k in ac:
        s.both([(x + k - 4.5, y), (x + k + 4.5, y), (x + k * 1.4, y + L * yon)], col, b=4, sh=3, o=1.6, edge=e, spec=.9)


def kivilcim(s, n, x0, x1, y0, y1, cols, r=2.6):
    for _ in range(n):
        s.glow(ell(s.rng.uniform(x0, x1), s.rng.uniform(y0, y1), s.rng.uniform(.8, r)), cols[int(s.rng.integers(len(cols)))], fill=True)
