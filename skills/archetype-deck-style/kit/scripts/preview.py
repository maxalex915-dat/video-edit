"""Look at the deck: PDF via LibreOffice, then a labelled contact sheet of every slide.
  python3 scripts/preview.py out/deck.pptx            -> out/deck.pdf, out/deck_sheet.jpg, out/deck_slides/slide-NN.png
Note: LibreOffice shows videos as their poster frame, ignores Morph, and renders shadows and transparency a little
flatter than PowerPoint; judge layout, text fit and colour here, and motion in PowerPoint itself."""
import sys, os, subprocess, glob
from PIL import Image, ImageDraw
src = os.path.abspath(sys.argv[1]); d = os.path.dirname(src); base = os.path.splitext(os.path.basename(src))[0]
subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', d, src], check=True, capture_output=True)
outd = os.path.join(d, base + '_slides'); os.makedirs(outd, exist_ok=True)
for f in glob.glob(outd + '/*.png'): os.remove(f)
subprocess.run(['pdftoppm', '-png', '-r', '72', os.path.join(d, base + '.pdf'), os.path.join(outd, 'slide')], check=True)
ims = sorted(glob.glob(outd + '/*.png')); cols = 3; W = 640
first = Image.open(ims[0]); H = int(W * first.height / first.width)
S = Image.new('RGB', (W * cols, H * ((len(ims) + cols - 1) // cols)), 'white')
for i, f in enumerate(ims):
    S.paste(Image.open(f).convert('RGB').resize((W, H)), ((i % cols) * W, (i // cols) * H))
    ImageDraw.Draw(S).text(((i % cols) * W + 6, (i // cols) * H + 4), str(i + 1), fill='red')
S.save(os.path.join(d, base + '_sheet.jpg'), quality=85)
print(os.path.join(d, base + '_sheet.jpg'))
