"""Gemi çizim motoru: her parça kabartmalı (bevel) bir plaka olarak ışıklandırılır,
alttaki parçalara gölge düşürür; ışıklı parçalar ayrı katmanda toplanıp parlatılır."""
import math
import cv2
import numpy as np

W, H, S = 400, 800, 2          # birim tuval ve süper örnekleme
CX = W / 2
LIGHT = np.array([-.46, -.60, .655], np.float32)
HALF = LIGHT + np.array([0, 0, 1], np.float32)
HALF /= np.linalg.norm(HALF)


def hx(c):
    if not isinstance(c, str):
        return np.array(c, np.float32)
    c = c.lstrip('#')
    return np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def mix(a, b, t):
    return hx(a) * (1 - t) + hx(b) * t


def mir(p):
    """Noktaları merkez eksenine göre aynala."""
    return [(-x, y) for x, y in p]


def rot(p, ang, cx=0, cy=0):
    a = math.radians(ang)
    c, s = math.cos(a), math.sin(a)
    return [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for x, y in p]


def spline(pts, n=14, closed=False):
    """Catmull-Rom eğrisi."""
    P = [np.array(p, float) for p in pts]
    if closed:
        P = [P[-1]] + P + [P[0], P[1]]
    else:
        P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t
                                   + (3 * b - a - 3 * c + d) * t ** 3)))
    if not closed:
        out.append(tuple(P[-2]))
    return out


def prof(stations, smooth=True):
    """(y, yarı genişlik) listesinden simetrik gövde."""
    r = [(w, y) for y, w in stations]
    if smooth:
        r = [(max(0, x), y) for x, y in spline(r)]
    return r + [(-x, y) for x, y in reversed(r)]


def rect(x, y, w, h, c=0):
    """Merkezi (x,y), köşeleri c kadar kırpılmış dikdörtgen."""
    a, b = w / 2, h / 2
    if c <= 0:
        return [(x - a, y - b), (x + a, y - b), (x + a, y + b), (x - a, y + b)]
    return [(x - a + c, y - b), (x + a - c, y - b), (x + a, y - b + c), (x + a, y + b - c),
            (x + a - c, y + b), (x - a + c, y + b), (x - a, y + b - c), (x - a, y - b + c)]


def ell(x, y, rx, ry=None, n=56, a0=0, a1=360):
    ry = rx if ry is None else ry
    return [(x + rx * math.cos(math.radians(a)), y + ry * math.sin(math.radians(a)))
            for a in np.linspace(a0, a1, n, endpoint=(a1 - a0) % 360 != 0)]


def ngon(x, y, r, n, a0=-90):
    return [(x + r * math.cos(math.radians(a0 + 360 * i / n)),
             y + r * math.sin(math.radians(a0 + 360 * i / n))) for i in range(n)]


def gear(x, y, r, n, d):
    p = []
    for i in range(n):
        for f, q in ((0, r - d), (.18, r), (.5, r), (.68, r - d)):
            a = 2 * math.pi * (i + f) / n
            p.append((x + q * math.cos(a), y + q * math.sin(a)))
    return p


class Gemi:
    def __init__(s, seed=1, out='#0b111b'):
        s.rgb = np.zeros((H * S, W * S, 3), np.float32)
        s.a = np.zeros((H * S, W * S), np.float32)
        s.em = np.zeros_like(s.rgb)
        s.rng = np.random.default_rng(seed)
        s.out = hx(out)

    # ---------- yardımcılar ----------
    def _px(s, pts):
        return np.round((np.array(pts, float) + [CX, 0]) * S * 16).astype(np.int32)

    def _box(s, pts, pad):
        q = (np.array(pts, float) + [CX, 0]) * S
        x0, y0 = np.floor(q.min(0) - pad * S).astype(int)
        x1, y1 = np.ceil(q.max(0) + pad * S).astype(int)
        return max(0, x0), max(0, y0), min(W * S, x1 + 1), min(H * S, y1 + 1)

    def _mask(s, pts, box):
        x0, y0, x1, y1 = box
        m = np.zeros((y1 - y0, x1 - x0), np.uint8)
        cv2.fillPoly(m, [s._px(pts) - np.array([x0, y0]) * 16], 255, cv2.LINE_AA, 4)
        return m.astype(np.float32) / 255

    def _lines(s, pts, w, box, closed):
        x0, y0, x1, y1 = box
        m = np.zeros((y1 - y0, x1 - x0), np.uint8)
        cv2.polylines(m, [s._px(pts) - np.array([x0, y0]) * 16], closed, 255,
                      max(1, int(round(w * S))), cv2.LINE_AA, 4)
        return m.astype(np.float32) / 255

    # ---------- parçalar ----------
    def plate(s, pts, col, b=6, o=2.2, sh=6, spec=.35, inset=0, tex=None, flat=False,
              alpha=1., edge=None, amb=.38, hgt=1., soft=.7, hole=None):
        """Kabartmalı plaka. b=pah, o=kontur, sh=gölge, inset=içeri çekme."""
        box = s._box(pts, 3 + sh * 2)
        x0, y0, x1, y1 = box
        if x1 - x0 < 3 or y1 - y0 < 3:
            return
        m = s._mask(pts, box)
        if hole is not None:
            m = m * (1 - s._mask(hole, box))
        d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5)
        if inset:
            m = np.clip(d - inset * S + .5, 0, 1)
            d = np.maximum(0, d - inset * S)
        t = np.clip(d / (b * S), 0, 1)
        h = b * S * hgt * (.62 * t if flat else np.sqrt(np.maximum(0, 1 - (1 - t) ** 2)))
        h = cv2.GaussianBlur(h, (0, 0), soft * S)
        gy, gx = np.gradient(h)
        nz = 1 / np.sqrt(gx * gx + gy * gy + 1)
        dif = np.maximum(0, (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) * nz) / LIGHT[2]
        shade = amb + (1 - amb) * dif
        sp = np.maximum(0, (-gx * HALF[0] - gy * HALF[1] + HALF[2]) * nz) ** 38
        sp = np.maximum(0, sp - HALF[2] ** 38) * spec
        Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        X, Y = X / S - CX, Y / S
        xs, ys = np.array(pts, float).T
        gr = 1.10 - .10 * (X - xs.min()) / max(1, np.ptp(xs)) - .10 * (Y - ys.min()) / max(1, np.ptp(ys))
        c = np.broadcast_to(hx(col), m.shape + (3,)).copy()
        if tex is not None:
            c = tex(X, Y, c, d / S)
        c = c * (shade * gr)[..., None] + sp[..., None]
        if o:
            k = np.clip(1 - (d - o * S) / S, 0, 1)[..., None]
            c = c * (1 - k) + (s.out if edge is None else hx(edge)) * k
        c = np.clip(c, 0, 1)
        R, A, E = s.rgb[y0:y1, x0:x1], s.a[y0:y1, x0:x1], s.em[y0:y1, x0:x1]
        if sh:
            M = np.float32([[1, 0, sh * .45 * S], [0, 1, sh * .75 * S]])
            q = cv2.warpAffine(m, M, (m.shape[1], m.shape[0]))
            R *= (1 - .55 * alpha * cv2.GaussianBlur(q, (0, 0), sh * .45 * S))[..., None]
        m = m * alpha
        R *= (1 - m)[..., None]
        R += c * m[..., None]
        E *= (1 - m)[..., None]
        A += (1 - A) * m

    def both(s, pts, col, **k):
        s.plate(pts, col, **k)
        s.plate(mir(pts), col, **k)

    def line(s, pts, col='#000000', w=1, k=.5, closed=False, lit=.12):
        """Gövdeye kazınmış çizgi (altında ince ışık)."""
        box = s._box(pts, w + 3)
        x0, y0, x1, y1 = box
        if x1 <= x0 or y1 <= y0:
            return
        m = s._lines(pts, w, box, closed) * s.a[y0:y1, x0:x1]
        R = s.rgb[y0:y1, x0:x1]
        if lit:
            R += (np.roll(m, (S, S), (0, 1)) * lit)[..., None] * R
        R *= (1 - m * k)[..., None]
        R += hx(col) * (m * k)[..., None]

    def bline(s, pts, *a, **k):
        s.line(pts, *a, **k)
        s.line(mir(pts), *a, **k)

    def glow(s, pts, col, w=2, k=1., closed=False, fill=False):
        box = s._box(pts, w + 3)
        x0, y0, x1, y1 = box
        if x1 <= x0 or y1 <= y0:
            return
        m = s._mask(pts, box) if fill else s._lines(pts, w, box, closed)
        E = s.em[y0:y1, x0:x1]
        np.maximum(E, hx(col) * (m * k)[..., None], out=E)
        if not fill and w >= 2:     # sıcak çekirdek
            c = s._lines(pts, max(.5, w * .4), box, closed)
            np.maximum(E, mix(col, '#ffffff', .75) * (c * k)[..., None], out=E)

    def bglow(s, pts, *a, **k):
        s.glow(pts, *a, **k)
        s.glow(mir(pts), *a, **k)

    def orb(s, x, y, r, col, swirl=0, k=1., arms=3):
        """Enerji çekirdeği."""
        box = s._box(ell(x, y, r), 2)
        x0, y0, x1, y1 = box
        Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        X, Y = X / S - CX - x, Y / S - y
        q = np.sqrt(X * X + Y * Y) / r
        v = np.clip(1 - q, 0, 1)
        if swirl:
            v = v * (.45 + .75 * (.5 + .5 * np.sin(arms * np.arctan2(Y, X) + swirl * q)) ** 1.5) + v ** 4
        c = hx(col) * (1.5 * v ** .7)[..., None] + np.clip(v * 1.7 - .85, 0, 1)[..., None]
        E = s.em[y0:y1, x0:x1]
        np.maximum(E, np.clip(c, 0, 1.3) * (q < 1)[..., None] * k, out=E)

    def core(s, x, y, r, metal, col, swirl=0, n=0):
        """Metal yuvalı reaktör."""
        s.plate(ngon(x, y, r * 1.45, n) if n else ell(x, y, r * 1.45), metal, b=r * .25, sh=6)
        s.plate(ell(x, y, r * 1.12), mix(metal, '#000000', .55), b=r * .15, sh=0)
        s.orb(x, y, r, col, swirl)
        s.glow(ell(x, y, r * 1.02), col, w=max(1.2, r * .07), closed=True, k=.9)

    def ring(s, x, y, rx, ry, col, w=3, tilt=0, part='all', k=1., metal=None):
        a0, a1 = {'all': (0, 360), 'back': (180, 360), 'front': (0, 180)}[part]
        p = rot(ell(x, y, rx, ry, 90, a0, a1), tilt, x, y)
        if metal is not None:
            q = rot(ell(x, y, rx - w * 1.6, max(1, ry - w * 1.6), 90, a0, a1), tilt, x, y)
            if part == 'all':
                s.plate(p, metal, b=w * .8, o=1.6, sh=3, hole=q)
            else:
                s.plate(p + q[::-1], metal, b=w * .8, o=1.2, sh=3 if part != 'back' else 0)
            s.glow(rot(ell(x, y, rx - w * .8, max(1, ry - w * .8), 90, a0, a1), tilt, x, y), col, w * .35, k,
                   closed=part == 'all')
        else:
            s.glow(p, col, w, k, closed=part == 'all')

    def shard(s, x, y, w, h, ang, col, k=.35, up=.36, col2=None, o=1.4, sh=4, edge=None):
        """Yüzeyli kristal/taş parçası."""
        a, b, t = w / 2, h / 2, -h / 2 + h * up
        T, B, L, R = (0, -b), (0, b), (-a, t), (a, t)
        L2, R2 = (-a * .62, b * .45), (a * .62, b * .45)
        M, M2 = (-a * .12, t + h * .06), (a * .08, b * .5)
        P = lambda q: rot([(x + u, y + v) for u, v in q], ang, x, y)
        c2 = col if col2 is None else col2
        s.plate(P([T, R, R2, B, L2, L]), col, b=2, o=o, sh=sh, edge=edge)
        light = math.radians(ang)
        for q, l, c in (([T, M, L], 1.38, col), ([T, R, M], 1.02, col), ([L, M, M2, L2], .98, c2),
                        ([M, R, R2, M2], .66, c2), ([L2, M2, B], .8, c2), ([M2, R2, B], .5, c2)):
            l = l + .12 * math.sin(light)
            s.plate(P(q), np.clip(hx(c) * l, 0, 1), b=1.2, o=0, sh=0, alpha=.92, spec=.15)
        if k:
            s.glow(P([T, M, M2, B]), mix(c2, '#ffffff', .55), w=1.1, k=k)
            s.glow(P([L, M, R]), mix(c2, '#ffffff', .4), w=.8, k=k * .7)

    def bshard(s, x, y, w, h, ang, col, **k):
        s.shard(x, y, w, h, ang, col, **k)
        s.shard(-x, y, w, h, -ang, col, **k)

    # ---------- donanım ----------
    def dome(s, x, y, r, col, o=1.8, sh=5):
        s.plate(ell(x, y, r), col, b=r, o=o, sh=sh, spec=.8)

    def turret(s, x, y, r, col, n=2, L=34, ang=0, glow=None, bw=4.5):
        P = lambda q: rot(q, ang, x, y)
        dk = mix(col, '#0a0d14', .55)
        s.plate(ell(x, y, r * 1.22), mix(col, '#000000', .4), b=3, sh=5)
        gap = bw * 1.55
        for i in range(n):
            bx = x + (i - (n - 1) / 2) * gap
            s.plate(P(rect(bx, y - r * .6 - L / 2, bw, L)), dk, b=bw / 2, o=1, sh=4)
            s.plate(P(rect(bx, y - r * .6 - L, bw * 1.45, 6)), dk, b=2, o=1, sh=2)
            if glow is not None:
                s.glow(P([(bx, y - r * .6 - L * .2), (bx, y - r * .6 - L)]), glow, 1.4)
        a = r * .98
        s.plate(P([(x - a * .55, y - a), (x + a * .55, y - a), (x + a, y - a * .3), (x + a * .85, y + a),
                   (x - a * .85, y + a), (x - a, y - a * .3)]), col, b=r * .34, flat=True, sh=6)
        s.plate(P(rect(x, y + r * .25, r * .8, r * .7, 2)), mix(col, '#ffffff', .12), b=2, o=1, sh=2)
        if glow is not None:
            s.glow(P([(x - r * .5, y + r * .25), (x + r * .5, y + r * .25)]), glow, 1.8)

    def bridge(s, x, y, w, h, col, glass='#2c6b92', lit=None):
        """Camlı kaptan köşkü."""
        a, b = w / 2, h / 2
        s.plate([(x - a * .6, y - b), (x + a * .6, y - b), (x + a, y - b * .35), (x + a, y + b * .7), (x + a * .75, y + b),
                 (x - a * .75, y + b), (x - a, y + b * .7), (x - a, y - b * .35)], col, b=7, flat=True, sh=9)
        g = [(x - a * .5, y - b * .74), (x + a * .5, y - b * .74), (x + a * .78, y - b * .22), (x - a * .78, y - b * .22)]
        s.plate(g, glass, b=3, o=1.6, sh=0, spec=.9)
        for f in (-.33, 0, .33):
            s.line([(x + a * f, y - b * .74), (x + a * f * 1.5, y - b * .22)], '#0b111b', 1.6, .9)
        if lit is not None:
            s.glow([(x - a * .7, y - b * .12), (x + a * .7, y - b * .12)], lit, 1.6)
        s.plate(rect(x, y + b * .36, w * .56, h * .36, 3), mix(col, '#ffffff', .14), b=3, o=1.4, sh=4, flat=True)

    def vls(s, x, y, w, h, nx, ny, col, lit=None):
        s.plate(rect(x, y, w, h, 3), mix(col, '#000000', .35), b=3, sh=3)
        cw, ch = (w - 7) / nx, (h - 7) / ny
        for i in range(nx):
            for j in range(ny):
                px, py = x - w / 2 + 3.5 + cw * (i + .5), y - h / 2 + 3.5 + ch * (j + .5)
                s.plate(rect(px, py, cw - 1.6, ch - 1.6, 1.2), col, b=1.8, o=.8, sh=0)
                if lit is not None and (i + j) % 2 == 0:
                    s.glow(rect(px, py, cw * .35, ch * .35), lit, fill=True, k=.85)

    def heli(s, x, y, r, col='#2c3644', mark='#eef3f7', ringc='#f4c430'):
        s.plate(rect(x, y, r * 2.3, r * 2.3, 5), col, b=2, sh=2)
        s.line(rect(x, y, r * 2.06, r * 2.06, 4), ringc, 1.8, .95, True)
        s.line(ell(x, y, r * .72), mark, 1.9, .95, True)
        for q in ([(-.26, -.36), (-.26, .36)], [(.26, -.36), (.26, .36)], [(-.26, 0), (.26, 0)]):
            s.line([(x + a * r, y + b * r) for a, b in q], mark, 2.6, 1)

    def jet(s, x, y, z, ang, col='#8d9aa9', lit=None):
        P = lambda q: rot([(x + a * z, y + b * z) for a, b in q], ang, x, y)
        s.plate(P([(0, -1), (.14, -.45), (.2, -.1), (.82, .42), (.82, .58), (.2, .45), (.42, .9), (.1, .8), (0, .95),
                   (-.1, .8), (-.42, .9), (-.2, .45), (-.82, .58), (-.82, .42), (-.2, -.1), (-.14, -.45)]),
                col, b=2.4, o=1.1, sh=4)
        s.plate(P(ell(0, -.42, .1, .22)), '#17364e', b=1.4, o=0, sh=0, spec=1)
        if lit is not None:
            s.glow(P([(0, .62), (0, .92)]), lit, 1.8)

    def fan(s, x, y, r, col, blades=6, hub=None):
        s.plate(ell(x, y, r), col, b=4, sh=6)
        s.plate(ell(x, y, r * .82), '#0d131c', b=2, o=1, sh=0)
        for i in range(blades):
            a = 360 / blades * i
            s.plate(rot([(x - 1, y), (x + r * .3, y - r * .72), (x + r * .02, y - r * .78), (x - r * .12, y)], a, x, y),
                    mix(col, '#ffffff', .15), b=2, o=.7, sh=1)
        s.dome(x, y, r * .2, hub if hub is not None else col, o=1, sh=2)

    def flame(s, x, y, w, L, col):
        """Motor alevi."""
        box = s._box([(x - w, y - 2), (x + w, y + L)], 2)
        x0, y0, x1, y1 = box
        Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        X, Y = X / S - CX - x, (Y / S - y) / L
        hw = w / 2 * np.clip(1 - Y, 0, 1) ** .6 * (1 + .25 * np.sin(np.clip(Y, 0, 1) * 3.1))
        v = np.clip(1 - np.abs(X) / np.maximum(hw, .01), 0, 1) * np.clip(1 - Y, 0, 1) * (Y >= 0)
        E = s.em[y0:y1, x0:x1]
        np.maximum(E, hx(col) * (v ** .6 * 1.3)[..., None] + np.clip(v * 1.6 - .7, 0, 1)[..., None], out=E)

    def nozzle(s, x, y, w, col, fl=None, L=46):
        if fl is not None:
            s.flame(x, y + 5, w * .95, L, fl)
        s.plate([(x - w * .38, y - 14), (x + w * .38, y - 14), (x + w * .55, y + 8), (x - w * .55, y + 8)],
                col, b=w * .3, sh=4)
        s.line([(x - w * .43, y - 5), (x + w * .43, y - 5)], '#000000', 1.4, .6)
        if fl is not None:
            s.glow([(x - w * .4, y + 6), (x + w * .4, y + 6)], fl, 2.4)

    def greeble(s, region, n, cols, smin=5, smax=17, lit=None, plit=.15, mirror=True):
        """Gövde içine rastgele, simetrik küçük donanım."""
        R = np.array(region, np.float32).reshape(-1, 1, 2)
        lo, hi = R.min((0, 1)), R.max((0, 1))
        done = tries = 0
        while done < n and tries < n * 25:
            tries += 1
            w, h = s.rng.uniform(smin, smax, 2)
            x, y = s.rng.uniform(lo[0], hi[0]), s.rng.uniform(lo[1], hi[1])
            q = rect(x, y, w, h, min(w, h) * .2)
            if any(cv2.pointPolygonTest(R, (float(a), float(b)), True) < 2 for a, b in q):
                continue
            c = cols[int(s.rng.integers(len(cols)))]
            f = s.both if mirror else s.plate
            f(q, c, b=2, o=1, sh=2.5, flat=True)
            if s.rng.random() < .4:
                for u in (-.2, .2):
                    l = [(x - w * .3, y + h * u), (x + w * .3, y + h * u)]
                    (s.bline if mirror else s.line)(l, '#000000', .9, .55)
            elif lit is not None and s.rng.random() < plit * 2:
                l = [(x - w * .25, y), (x + w * .25, y)]
                (s.bglow if mirror else s.glow)(l, lit, 1.5)
            done += 1

    def seams(s, st, ys, col='#000000', k=.38, w=1.1, f=.94, longi=()):
        """Gövde profiline uyan enine/boyuna panel çizgileri."""
        yy, ww = zip(*st)
        g = lambda y: float(np.interp(y, yy, ww))
        for y in ys:
            s.line([(-g(y) * f, y), (g(y) * f, y)], col, w, k)
        for q in longi:
            r = np.linspace(yy[0] + 14, yy[-1] - 8, 50)
            s.bline([(g(y) * q, y) for y in r], col, w, k)

    # ---------- son işlem ----------
    def bitir(s, bloom=1., w=320, h=640):
        E = np.clip(s.em, 0, 1.4)
        G = E.copy()
        for sg, k in ((3, .55), (9, .42), (24, .30)):
            G += cv2.GaussianBlur(E, (0, 0), sg * S) * k * bloom
        # gemi yüzeyine vuran ışık + dışarı taşan hale
        rgb = s.rgb + cv2.GaussianBlur(E, (0, 0), 14 * S) * s.rgb * 1.3 * bloom
        G = np.clip(G, 0, 1)
        ga = np.clip(G.max(2) * 1.15, 0, 1)
        rgb = 1 - (1 - np.clip(rgb, 0, 1)) * (1 - G)
        a = np.clip(s.a + (1 - s.a) * ga, 0, 1)
        # hafif doygunluk ve kontrast
        g = rgb.mean(2, keepdims=True)
        rgb = np.clip(g + (rgb - g) * 1.10, 0, 1)
        im = np.dstack([rgb, a])
        im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
        al = im[..., 3:]
        c = np.where(al > 1e-3, im[..., :3] / np.maximum(al, 1e-3), 0)
        blur = cv2.GaussianBlur(c, (0, 0), .8)
        c = np.clip(c + (c - blur) * .45, 0, 1)
        return (np.dstack([c, al]) * 255 + .5).astype(np.uint8)


# ---------- dokular ----------
def tahta(w=11, k=.22):
    def f(X, Y, c, d):
        g = np.abs(((X / w) % 1) - .5)
        v = 1 - k * (g > .44) + .05 * np.sin(Y * .7 + np.floor(X / w) * 9) + .05 * np.sin(np.floor(X / w) * 5.3)
        return c * v[..., None]
    return f


def kamuflaj(cols, z=34, seed=3):
    r = np.random.default_rng(seed)
    pts = [(r.uniform(-200, 200), r.uniform(0, 800), int(r.integers(len(cols) + 1))) for _ in range(int(150 * 34 / z))]

    def f(X, Y, c, d):
        best, idx = np.full(X.shape, 1e9, np.float32), np.zeros(X.shape, int)
        for x, y, i in pts:
            q = np.abs(X - x) * .9 + np.abs(Y - y) * .7 + np.abs(X - x + Y - y) * .4
            m = q < best
            best[m], idx[m] = q[m], i
        c = c.copy()
        for i, k in enumerate(cols):
            c[idx == i + 1] = hx(k)
        return c
    return f


def hucre(seed, n, sx=190, y0=20, y1=780):
    """Voronoi hücreleri: (kenara uzaklık, hücre no) döndürür."""
    r = np.random.default_rng(seed)
    P = np.column_stack([r.uniform(-sx, sx, n), r.uniform(y0, y1, n)])

    def g(X, Y):
        a, b = np.full(X.shape, 1e9, np.float32), np.full(X.shape, 1e9, np.float32)
        idx = np.zeros(X.shape, int)
        for i, (x, y) in enumerate(P):
            q = np.hypot(X - x, Y - y)
            m = q < a
            b = np.where(m, a, np.minimum(b, q))
            idx[m] = i
            a = np.minimum(a, q)
        return b - a, idx
    return g


def kaya(seed, n, crack, w=2.2, var=.35):
    g = hucre(seed, n)

    def f(X, Y, c, d):
        e, i = g(X, Y)
        v = 1 - var / 2 + var * ((i * 37 % 17) / 17)
        c = c * v[..., None]
        k = np.clip(1 - e / w, 0, 1)[..., None]
        return c * (1 - k) + hx(crack) * k
    return f


def serit(c2, w=12, ang=45):
    a = math.radians(ang)

    def f(X, Y, c, d):
        m = (((X * math.cos(a) + Y * math.sin(a)) / w) % 1) < .5
        return np.where(m[..., None], hx(c2), c)
    return f


def gecis(c2, y0, y1, c3=None):
    """Dikey renk geçişi."""
    def f(X, Y, c, d):
        t = np.clip((Y - y0) / (y1 - y0), 0, 1)[..., None]
        if c3 is None:
            return c * (1 - t) + hx(c2) * t
        return np.where(t < .5, c * (1 - 2 * t) + hx(c2) * 2 * t, hx(c2) * (2 - 2 * t) + hx(c3) * (2 * t - 1))
    return f


def pul(w=16, k=.35):
    """Pullu zırh."""
    def f(X, Y, c, d):
        r = np.floor(Y / (w * .6))
        x = (X / w + .5 * (r % 2)) % 1 - .5
        y = (Y / (w * .6)) % 1
        q = np.hypot(x * 1.5, y - .1)
        return c * (1.12 - k * np.clip((q - .35) * 1.6, 0, 1) - .1 * y)[..., None]
    return f
