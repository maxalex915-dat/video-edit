"""A seamless looping clip of the fluid brand gradient (the moving ground of the video's intro), as MP4.

  python3 scripts/fluid_loop.py --seed 3 --seconds 8 out/fluid_loop3.mp4      (1920x1080, 30 fps, silent, ~5 MB)
  python3 scripts/fluid_loop.py --seed 3 --seconds 8 --size 1080x1350 out/fluid_loop_4x5.mp4   (social portrait)

Every motion is periodic over the clip length (whole sine cycles; the dot grid drifts exactly one grid step), so the
last frame flows into the first with no jump: it loops forever on a slide, a screen or a Teams background.
Same colours and blob recipe as backgrounds.py; the blobs travel and stretch clearly (a barely moving gradient reads
as a still image)."""
import argparse, subprocess, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import backgrounds as B

ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--seed', type=int, default=0); ap.add_argument('--seconds', type=float, default=8)
ap.add_argument('--size', default='1920x1080'); ap.add_argument('--fps', type=int, default=30)
a = ap.parse_args()
W, H = map(int, a.size.split('x')); B.W, B.H = W, H
N = int(a.seconds * a.fps)
r = np.random.default_rng(a.seed); j = lambda v: r.uniform(-v, v)
k = W / 1920; ky = H / 1080
# base blobs (x, y, rx, ry, colour, alpha, core) + their own periodic motion (amplitudes, cycles, phases)
base = [(1450, 260, 820, 560, B.SKY, 1.0, .35), (380, 820, 900, 640, B.GR, 1.0, .35), (1600, 980, 700, 480, B.GR, .8, .25),
        (300, 120, 620, 460, B.CY, 1.0, .4), (960, 460, 780, 520, B.WHITE, .82, .25), (520, 300, 460, 260, B.WHITE, .6, 0)]
mot = [(r.uniform(260, 520), r.uniform(160, 320), r.integers(1, 3), r.integers(1, 3), r.uniform(0, 6.28), r.uniform(0, 6.28), r.uniform(.25, .45), r.uniform(0, 6.28), r.choice([-1, 1])) for _ in base]
GRAIN = np.random.default_rng(a.seed).normal(0, 0.008, (H, W, 1))  # fixed grain: moving grain triples the file size
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(a.fps), '-i', '-',
                       '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-preset', 'slow', '-movflags', '+faststart', a.out], stdin=subprocess.PIPE)
for f in range(N):
    t = 2 * np.pi * f / N
    blobs = []
    for (x, y, rx, ry, col, al, core), (ax, ay, cx, cy, px, py, st, ps, sg) in zip(base, mot):
        sx = 1 + st * np.sin(t * 2 + ps)  # stretch, two cycles per loop
        blobs.append(((x + ax * np.sin(t * cx + px)) * k, (y + ay * np.cos(t * cy + py)) * ky, rx * k * sx, ry * k * (2 - sx), sg * t + px, col, al, core))
    img = B.soft_blobs(B.CY, blobs, 110 * k)
    # dot grid drifting exactly one 40 px step per loop
    G = 40 * k; off = (f / N) * G
    layer = Image.new('L', (W, H), 0); d = ImageDraw.Draw(layer)
    for yy in np.arange(-G, H + G, G):
        for xx in np.arange(-G, W + G, G):
            w = np.sin((xx + off) / (260 * k) + (yy + off) / (340 * k) - t) * .5 + .5; rr = (0.9 + w * 1.3) * k
            d.ellipse([xx + off - rr, yy + off - rr, xx + off + rr, yy + off + rr], fill=255)
    m = np.asarray(layer).astype(float)[..., None] / 255 * 0.22
    img = img * (1 - m) + m
    img = np.clip(img + GRAIN, 0, 1)
    ff.stdin.write((img * 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait()
# a matching still (frame 0) for the slide poster and for viewers without video
first = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.out, '-frames:v', '1', a.out.rsplit('.', 1)[0] + '_poster.jpg'])
print(a.out, f'{os.path.getsize(a.out) / 1e6:.1f} MB')
