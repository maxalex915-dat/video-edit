# Build

## Setup (once per machine)

```bash
cp -r <skill>/kit my-deck && cd my-deck   # the kit ships without node_modules and without build output
npm install                 # pptxgenjs, playwright (for illustrations)
npx playwright install chromium   # only if no Chromium is available
pip install numpy pillow    # grounds and the moving background
# fonts: install Inter and Inter Display (OFL) so illustrations and previews render with the right type
# preview needs LibreOffice (soffice) and poppler (pdftoppm)
```

## Build a deck

```bash
node scripts/build_deck.cjs deck.json out/deck.pptx    # grounds, illustrations, editable slides
python3 scripts/post.py out/deck.pptx                  # gradient text/fills, video autoplay+loop, Morph
python3 scripts/preview.py out/deck.pptx               # out/deck.pdf + out/deck_sheet.jpg to look at
python3 <pptx skill>/scripts/office/validate.py out/deck.pptx
```
Grounds and illustrations are cached in `out/build/`; delete it after changing `tokens.json`.

## What each script does

| Script | Purpose |
|---|---|
| `backgrounds.py` | fluid / mist / glow / white grounds as 2560 x 1440 JPEG (only brand colours and white) |
| `fluid_loop.py` | seamless 8 s loop of the fluid ground (MP4, ~2.5 MB) + poster still; `--size 1080x1350` for social |
| `render_art.cjs` | one illustration (`art/*.html`) to a transparent PNG at 2x, with its data (`"sample": true` stamps SAMPLE DATA) |
| `build_deck.cjs` | the 18 layouts; content from `deck.json` |
| `post.py` | marker colour `#010203` -> brand gradient (text horizontal, shapes diagonal); videos to the back, autoplay, loop, muted; Morph transitions with a fade fallback (`--no-morph` to skip); removes zip folder entries that break SharePoint co-editing |
| `preview.py` | LibreOffice PDF and a numbered contact sheet |
| `logos.cjs` | regenerates the colour and white logo PNGs from the official SVGs |

## Limits to know (and tell the client)

- **Gradient text** shows as flat cyan in LibreOffice and Google Slides; PowerPoint shows the gradient. Judge
  gradient text in PowerPoint, or export the PDF from PowerPoint.
- **Moving background and Morph** need PowerPoint 2019 / Microsoft 365 (Windows or Mac). Older versions show the
  still poster and a fade. Keynote and Google Slides show the poster.
- **Glass blur** is not a real backdrop blur in PowerPoint; the grounds are already soft, so semi-transparent white
  reads the same. Do not put glass over sharp images.
- **Fonts**: if Inter is not installed where the deck is shown, embed fonts when saving or present the PDF.
- **File size**: ~0.5 MB per fluid ground, ~2.5 MB per moving background; keep moving backgrounds to 1 to 3 slides.

## Moving background on its own

```bash
python3 scripts/fluid_loop.py out/loop.mp4 --seed 3 --seconds 8                 # 16:9
python3 scripts/fluid_loop.py out/loop_4x5.mp4 --seed 3 --size 1080x1350        # LinkedIn portrait
```
Each seed is a different arrangement; all are on-brand and loop seamlessly.
