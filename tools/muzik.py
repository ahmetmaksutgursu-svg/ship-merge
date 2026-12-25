"""Oyunun arka plan müziği: sıfırdan bestelendi, telif gerektirmez.
Kullanım: python muzik.py cikti.wav   (sonra ffmpeg ile mp3)
Dosyanın başında ve sonunda döngüden 1'er saniyelik pay vardır; oyun aradaki DONGU saniyeyi döndürür."""
import sys, wave
import numpy as np

SR, BPM, BAR = 44100, 76, 32          # 6/8'lik, dakikada 76 vuruş, 32 ölçü
E = 60 / BPM / 3                      # sekizlik nota süresi
N = int(round(E * 6 * BAR * SR))      # döngünün tam örnek sayısı
rng = np.random.default_rng(4)
kuru, islak = np.zeros((2, N)), np.zeros((2, N))
NOTA = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def f(n):
    return 440 * 2 ** ((NOTA[n[0]] + 12 * (int(n[1]) + 1) - 69) / 12)


def koy(ses, birim, kazanc, pan=0., yanki=.35):
    i = (int(birim * E * SR) + np.arange(len(ses))) % N   # taşan kuyruk başa sarar: döngü pürüzsüz
    for k, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))):
        np.add.at(kuru[k], i, ses * kazanc * g)
        np.add.at(islak[k], i, ses * kazanc * g * yanki)


def t_(sn):
    return np.arange(int(sn * SR)) / SR


def marimba(fr, sn=1.3):
    t = t_(sn)
    s = np.sin(2 * np.pi * fr * t) * np.exp(-t * 5) + .22 * np.sin(2 * np.pi * fr * 3.95 * t) * np.exp(-t * 16) + .05 * np.sin(2 * np.pi * fr * 9.2 * t) * np.exp(-t * 40)
    return s * np.minimum(1, t / .004) * np.minimum(1, (sn - t) / .05)


def flut(fr, sn):
    t = t_(sn + .15)
    v = 1 + .004 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / .4)
    p = 2 * np.pi * np.cumsum(fr * v) / SR
    z = np.minimum(1, t / .07) * np.minimum(1, (t[-1] - t) / .16)
    return (np.sin(p) + .18 * np.sin(2 * p) + .05 * np.sin(3 * p)) * z


def tel(fr, sn=1.1):                  # naylon tel tınısı
    t = t_(sn)
    s = sum(np.sin(2 * np.pi * fr * k * t) / k ** 1.5 * np.exp(-t * (3.2 + 1.5 * k)) for k in range(1, 7))
    return s * np.minimum(1, t / .003) * np.minimum(1, (sn - t) / .05)


def yastik(fr, sn):
    t = t_(sn)
    s = sum(np.sin(2 * np.pi * fr * d * t + i) + .25 * np.sin(4 * np.pi * fr * d * t) for i, d in enumerate((.997, 1, 1.003)))
    return s / 3 * np.minimum(1, t / .5) * np.minimum(1, (sn - t) / .6)


AKOR = dict(C=('C3', 'E4', 'G4', 'C4'), F=('F2', 'F4', 'A4', 'C4'), G=('G2', 'D4', 'G4', 'B3'), a=('A2', 'E4', 'A4', 'C4'), e=('E2', 'E4', 'G4', 'B3'), d=('D3', 'F4', 'A4', 'D4'))
A1 = 'E5 2 G5 1 E5 2 D5 1|C5 3 G4 3|A4 2 C5 1 D5 2 C5 1|E5 6|E5 2 G5 1 A5 2 G5 1|E5 2 D5 1 C5 2 A4 1|D5 3 E5 1 D5 1 B4 1|D5 6'
A2 = A1[:A1.rindex('D5 3')] + 'D5 2 E5 1 D5 2 B4 1|C5 6'
B = 'A5 3 G5 2 E5 1|G5 3 E5 3|F5 2 E5 1 D5 2 C5 1|E5 3 G4 3|A4 2 C5 1 F5 2 E5 1|E5 2 D5 1 C5 3|D5 2 E5 1 F5 2 A5 1|G5 6'
FORM = [(A1, 'CCFCaFGG', 'm'), (A2, 'CCFCaFGC', 'mg'), (B, 'aeFCFCdG', 'f'), (A2, 'CCFCaFGC', 'mf')]

for bol, (ezgi, akor, calgi) in enumerate(FORM):
    for o, (olcu, ak) in enumerate(zip(ezgi.split('|'), akor)):
        b0 = (bol * 8 + o) * 6
        bas, *ust = AKOR[ak]
        for v in (0, 3):
            koy(marimba(f(bas), 1.4) + .4 * yastik(f(bas), 1.4), b0 + v, .20 if v == 0 else .13, 0, .1)
        for i, n in enumerate((ust[2], ust[0], ust[1], ust[2], ust[1], ust[0])):
            koy(tel(f(n)), b0 + i + rng.uniform(0, .03), .055 if i % 3 else .075, -.35, .4)
        for n, p in zip(ust, (-.6, .6, 0)):
            koy(yastik(f(n), 6 * E + .6), b0, .028, p, .8)
        u, q = olcu.split(), 0
        for n, d in zip(u[::2], map(int, u[1::2])):
            k = rng.uniform(.88, 1)
            if 'm' in calgi: koy(marimba(f(n)), b0 + q, .22 * k, .2, .45)
            if 'g' in calgi: koy(marimba(f(n) * 2, .9), b0 + q, .035 * k, .5, .8)
            if 'f' in calgi: koy(flut(f(n), d * E * .92), b0 + q, (.13 if calgi == 'f' else .05) * k, .15, .7)
            q += d


def suz(x, alt, ust):                 # çembersel süzgeç: döngü bozulmaz
    X, fr = np.fft.rfft(x), np.fft.rfftfreq(N, 1 / SR)
    return np.fft.irfft(X / (1 + (fr / ust) ** 4) * (fr / alt) ** 2 / (1 + (fr / alt) ** 2), N)


t = np.arange(N) / N
out = np.zeros((2, N))
for k in range(2):
    ir = np.zeros(N); m = int(1.8 * SR)
    ir[:m] = rng.normal(size=m) * np.exp(-np.arange(m) / SR * 3.4)
    yk = np.fft.irfft(np.fft.rfft(islak[k]) * np.fft.rfft(ir / np.sqrt((ir ** 2).sum())), N)
    dalga = suz(rng.normal(size=N), 150, 900)
    dalga *= .012 / dalga.std() * (.35 + .65 * np.sin(np.pi * (t * 7 + k * .08)) ** 2)   # hafif deniz
    out[k] = kuru[k] + suz(yk, 200, 5000) * .8 + dalga
out = np.stack([suz(o, 45, 9000) for o in out])
out *= .5 / np.abs(out).max()
out = np.concatenate([out[:, -SR:], out, out[:, :SR]], 1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out.T * 32767).astype('<i2').tobytes())
print('DONGU', N / SR)
