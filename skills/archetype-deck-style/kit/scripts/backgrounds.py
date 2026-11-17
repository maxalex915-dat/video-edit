"""Slide grounds in the Archetype motion style, as images (the only parts of a slide that are pictures by design).

  python3 scripts/backgrounds.py fluid  --seed 3  out/bg_fluid3.jpg
  python3 scripts/backgrounds.py mist   --lift 0.5 --seed 1 out/bg_mist.jpg
  python3 scripts/backgrounds.py glow   --seed 2 out/bg_glow.jpg
  python3 scripts/backgrounds.py white  out/bg_white.jpg

fluid : the full-colour ground. Core brand cyan base, huge soft blobs of green, light blue and white, stretched and
        turned like a thick liquid. Each seed gives a different, still on-brand arrangement (vary it per slide).
mist  : off-white with the brand gradient rising softly from the bottom edge (lift 0..1 sets how high).
glow  : mist with a soft colour mound swelling from the bottom middle (for "the answer" moments).
white : clean white with the faint dot grid (closing / logo slides).
All grounds carry the fine dot grid and a whisper of grain. Colours come from tokens.json; only brand colours and white.
Output 2560 x 1440 JPEG (sharp on 4K projection, small files)."""
import sys, json, argparse, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, '..', 'tokens.json')))
W, H = 2560, 1440
hexrgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
GR, CY, SKY = (hexrgb(T['color']['brand'][k]) for k in ('green', 'cyan', 'sky'))
MIST, DOT = hexrgb(T['color']['mist']), hexrgb(T['color']['dotOnMist'])
WHITE = np.ones(3)

def soft_blobs(base, blobs, blur):
    """Paint rotated, stretched elliptical blobs at low resolution, blur, upscale: smooth like liquid."""
    s = 8; w, h = W // s, H // s
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    img = np.ones((h, w, 3)) * base
    for cx, cy, rx, ry, rot, col, a, core in blobs:
        c, si = np.cos(rot), np.sin(rot)
        dx, dy = (xx - cx / s), (yy - cy / s)
        u, v = (dx * c + dy * si) / (rx / s), (-dx * si + dy * c) / (ry / s)
        d = np.sqrt(u * u + v * v)
        al = np.clip((1 - d) / (1 - core), 0, 1) ** 1.6 * a
        img = img * (1 - al[..., None]) + col * al[..., None]
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur / s))
    return np.asarray(im.resize((W, H), Image.BICUBIC)).astype(float) / 255

def dots(img, color, opacity, seed=0):
    """40 px grid at 1920 (scaled), dot radius breathing in a slow diagonal wave."""
    k = W / 1920; G = 40 * k
    layer = Image.new('L', (W, H), 0); d = ImageDraw.Draw(layer)
    off = (seed * 13) % 40 * k
    y = -G + off
    while y < H + G:
        x = -G + off * 0.5
        while x < W + G:
            w = np.sin(x / (260 * k) + y / (340 * k) + seed) * 0.5 + 0.5
            r = (0.9 + w * 1.3) * k
            d.ellipse([x - r, y - r, x + r, y + r], fill=255)
            x += G
        y += G
    m = np.asarray(layer).astype(float)[..., None] / 255 * opacity
    return img * (1 - m) + color * m

def grain(img, amount, seed):
    n = np.random.default_rng(seed).normal(0, 1, (H, W, 1))
    return np.clip(img + n * amount, 0, 1)

def fluid(seed):
    r = np.random.default_rng(seed)
    j = lambda a: r.uniform(-a, a)
    k = W / 1920
    B = [  # cx, cy, rx, ry, rotation, colour, alpha, solid core
        (1450 + j(420), 260 + j(240), 820, 560, j(1.2), SKY, 1.0, 0.35),
        (380 + j(460), 820 + j(260), 900, 640, j(1.2), GR, 1.0, 0.35),
        (1600 + j(340), 980 + j(200), 700, 480, j(1.2), GR, 0.8, 0.25),
        (300 + j(300), 120 + j(200), 620, 460, j(1.2), CY, 1.0, 0.4),
        (960 + j(600), 460 + j(300), 780, 520, j(1.2), WHITE, 0.82, 0.25),
        (520 + j(500), 300 + j(220), 460, 260, j(1.2), WHITE, 0.6, 0.0),
    ]
    B = [(cx * k, cy * k, rx * k * r.uniform(0.85, 1.25), ry * k * r.uniform(0.75, 1.2), rot, col, a, core) for cx, cy, rx, ry, rot, col, a, core in B]
    img = soft_blobs(CY, B, 110 * k)
    img = dots(img, WHITE, 0.22, seed)
    return grain(img, 0.018, seed)

def mist(lift, seed):
    k = W / 1920
    img = np.ones((H, W, 3)) * MIST
    # brand gradient band along the bottom, blurred and masked to fade upward
    xs = np.linspace(0, 1, W)[None, :, None]
    band = np.where(xs < 0.5, GR + (CY - GR) * (xs / 0.5), CY + (SKY - CY) * ((xs - 0.5) / 0.5))
    hgt = (0.34 + lift * 0.30)
    ys = np.linspace(0, 1, H)[:, None, None]
    m = np.clip((ys - (1 - hgt)) / hgt, 0, 1) ** 1.4 * 0.72
    img = img * (1 - m) + band * m
    im = Image.fromarray((img * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(60 * k))
    img = np.asarray(im).astype(float) / 255
    img = dots(img, DOT, 0.16, seed)
    return grain(img, 0.008, seed)

def glow(seed):
    k = W / 1920
    img = soft_blobs(MIST, [
        (960 * k, 1250 * k, 1200 * k, 700 * k, 0, CY, 0.95, 0.15),
        (960 * k, 1150 * k, 1500 * k, 520 * k, 0, SKY, 0.8, 0.2),
        (-100 * k, 1150 * k, 700 * k, 520 * k, 0.3, GR, 0.85, 0.2),
        (2020 * k, 1150 * k, 700 * k, 520 * k, -0.3, SKY, 0.85, 0.2)], 120 * k)
    img = dots(img, DOT, 0.1, seed)
    return grain(img, 0.008, seed)

def white(seed):
    img = np.ones((H, W, 3))
    return dots(img, DOT, 0.08, seed)

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('kind', choices=['fluid', 'mist', 'glow', 'white']); ap.add_argument('out')
    ap.add_argument('--seed', type=int, default=0); ap.add_argument('--lift', type=float, default=0.5)
    a = ap.parse_args()
    img = {'fluid': lambda: fluid(a.seed), 'mist': lambda: mist(a.lift, a.seed), 'glow': lambda: glow(a.seed), 'white': lambda: white(a.seed)}[a.kind]()
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(a.out, quality=86, optimize=True)
    print(a.out)
