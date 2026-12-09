import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)

def tile_noise(h, w, sy, sx, seed):
    """ruído suave periódico (tileável) por soma de senos aleatórios"""
    r = np.random.default_rng(seed); y = np.arange(h)[:, None] / h; x = np.arange(w)[None, :] / w
    n = np.zeros((h, w))
    for i in range(40):
        fy = r.integers(1, sy + 1); fx = r.integers(0, sx + 1); ph = r.random() * 6.283; a = 1 / (1 + 0.15 * (fy + fx))
        n += a * np.sin(6.283 * (fy * y + fx * x) + ph)
    n -= n.min(); n /= n.max(); return n

def wood(w=512, h=256, planks=3, base=(122, 78, 44), seed=1, name='wood'):
    img = np.zeros((h, w, 3)); ph = h // planks
    for p in range(planks):
        r = np.random.default_rng(seed + p)
        y0 = p * ph
        # veios: ruído muito esticado na horizontal + linhas finas
        g = tile_noise(ph, w, 14, 2, seed * 10 + p)
        fine = tile_noise(ph, w, 60, 3, seed * 20 + p)
        rings = np.sin((g * 9 + fine * 1.5) * 6.283) * 0.5 + 0.5
        tone = 0.86 + 0.18 * r.random()
        streak = tile_noise(ph, w, 90, 1, seed * 30 + p)
        v = (0.72 + 0.28 * g) * (0.80 + 0.20 * rings) * (0.92 + 0.16 * streak) * tone
        v *= 1 - 0.16 * (np.abs(np.sin((g * 7 + streak * 2) * 6.283)) < 0.08)
        # nó
        if r.random() < 0.8:
            kx, ky = r.integers(40, w - 40), r.integers(10, ph - 10); yy, xx = np.mgrid[0:ph, 0:w]
            dx = np.minimum(abs(xx - kx), w - abs(xx - kx)); d = np.sqrt((dx / 2.4) ** 2 + (yy - ky) ** 2)
            v *= 1 - 0.35 * np.exp(-(d / 6) ** 2) - 0.08 * (np.sin(d * 0.9) * np.exp(-(d / 18) ** 2))
        col = np.array(base)[None, None, :] / 255 * v[..., None]
        # bordas da tábua: sombra embaixo, luz em cima, junta escura
        e = np.ones(ph); e[:3] = [0.35, 0.6, 1.15]; e[-4:] = [0.85, 0.7, 0.55, 0.3]
        col *= e[:, None, None]
        img[y0:y0 + ph] = col
    img = np.clip(img * 255, 0, 255).astype('uint8')
    im = Image.fromarray(img)
    im.save(f'{name}.webp', quality=82); im.save(f'{name}.png')

wood(base=(140, 92, 52), seed=3, name='wood-light')
wood(base=(92, 58, 34), seed=11, name='wood-dark')
wood(w=512, h=128, planks=1, base=(132, 84, 46), seed=21, name='wood-board')  # uma tábua só (botões/placas)

# juta (burlap)
s = 96; yy, xx = np.mgrid[0:s, 0:s]
weave = (np.sin(xx / s * 6.283 * 16) * np.sin(yy / s * 6.283 * 16))
fib = tile_noise(s, s, 12, 12, 5)
v = 0.78 + 0.12 * weave + 0.14 * fib
b = np.clip(np.array([176, 140, 92])[None, None] / 255 * v[..., None] * 255, 0, 255).astype('uint8')
Image.fromarray(b).save('burlap.webp', quality=80); Image.fromarray(b).save('burlap.png')

# couro
s = 256; n1 = tile_noise(s, s, 30, 30, 9); n2 = tile_noise(s, s, 8, 8, 13)
v = 0.75 + 0.15 * n2 + 0.10 * (n1 > 0.62)
l = np.clip(np.array([108, 58, 30])[None, None] / 255 * v[..., None] * 255, 0, 255).astype('uint8')
Image.fromarray(l).save('leather.webp', quality=80); Image.fromarray(l).save('leather.png')
print('ok')
