# Deck kit

Copy this folder, `npm install`, write a `deck.json`, then:

```bash
node scripts/build_deck.cjs deck.json out/deck.pptx && python3 scripts/post.py out/deck.pptx && python3 scripts/preview.py out/deck.pptx
```

| Path | What it is |
|---|---|
| `tokens.json` | colours, type, radii, glass values (the single source for the look) |
| `deck.example.json` | every layout with sample content (Marketing Dashboard briefing); `example_sheet.jpg` is its render |
| `scripts/build_deck.cjs` | 18 layouts as editable PowerPoint (pptxgenjs) |
| `scripts/post.py` | brand gradient on marked text and shapes, moving-background autoplay + loop, Morph transitions |
| `scripts/backgrounds.py` | fluid, mist, glow and white grounds |
| `scripts/fluid_loop.py` | seamless looping MP4 of the fluid ground (+ poster) |
| `scripts/render_art.cjs` | an illustration template to a transparent PNG |
| `scripts/preview.py` | PDF + contact sheet via LibreOffice |
| `scripts/logos.cjs` | logo PNGs (colour / white) from the official SVGs |
| `art/` | illustration templates: `ui-tilted`, `dial`, `chart-card`, `browser` (HTML + `base.css`) |
| `assets/logo/` | official Archetype Group logo (SVG) and PNG renders |
| `assets/fluid_loop_example.mp4` | a ready moving background (16:9, 8 s, loops) |

Requirements: Node 18+, Python 3 with numpy and Pillow, ffmpeg (moving background), Chromium via Playwright
(illustrations), LibreOffice + poppler (preview only), Inter and Inter Display fonts installed.
