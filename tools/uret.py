"""Kullanım: python uret.py CIKTI_KLASORU [seviye ...]   (gerekli: numpy, opencv-python-headless, pillow)"""
import importlib, os, sys, time
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def bul():
    r = {}
    for m in ('gemiler_a', 'gemiler_b', 'gemiler_c', 'gemiler_d', 'gemiler_e', 'gemiler_f', 'gemiler_g', 'gemiler_h', 'gemiler_i', 'gemiler_j', 'gemiler_k', 'gemiler_l', 'gemiler_m'):
        if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), m + '.py')):
            mod = importlib.import_module(m)
            r.update({int(k[1:]): getattr(mod, k) for k in dir(mod) if k[0] == 'g' and k[1:].isdigit()})
    return r


def ciz(a):
    n, out = a
    import cv2
    from PIL import Image
    from motor import Gemi
    cv2.setNumThreads(1)
    t = time.time()
    try:
        s = Gemi(n)
        bul()[n](s)
        Image.fromarray(s.bitir(), 'RGBA').save(os.path.join(out, f'ship_{n}.webp'), quality=92, alpha_quality=95, method=6)
        return f'{n}: {time.time() - t:.1f}s'
    except Exception as e:
        import traceback
        return f'{n}: HATA ' + traceback.format_exc()[-500:]


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    ns = [int(x) for x in sys.argv[2:]] or sorted(bul())
    with ProcessPoolExecutor(6) as ex:
        print('\n'.join(ex.map(ciz, [(n, out) for n in ns])))
