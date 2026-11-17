# Design language

All sizes are on the 1920 x 1080 design canvas (a 13.333 x 7.5 in slide: 144 px per inch, 1 px = 0.5 pt).
Values live in `kit/tokens.json`; the builder and the illustrations read them.

## Contents
1. Colour
2. Grounds
3. Glass and cards
4. Type
5. Shapes, pills, badges, lines
6. Illustrations
7. Data and charts
8. Depth and light
9. Logo
10. Motion in PowerPoint
11. What breaks the look

## 1. Colour

| Role | Value | Use |
|---|---|---|
| Brand gradient | `#7FBC42` 0% > `#00B9EF` 55% > `#70CBF3` 100% | grounds, the payoff phrase, big numbers, badges, dial arcs, chart lines, card accent bars |
| White | `#FFFFFF` | text on fluid, glass, cards, highlights inside the fluid ground |
| Ink | `#10242A` | text on mist and white |
| Muted | `#5B6F74` | secondary text, footers, the "before" side |
| Teal (official) | `#055E63` | small solid accents: kicker pills, avatars, the active nav item |
| Mist | `#F3F6F6` | the light ground |
| Dot tint | `#0B6D86` at 8 to 16% | the dot grid on light grounds |
| Status | error `#D9483B`, warning `#E8A33D`, good `#2F7A4A` (on `#E7F4EA`) | only inside data and UI |
| Shadows | `rgb(0,90,120)` at 15 to 30% | every shadow is brand-tinted, never grey or black |

Rules: the gradient always runs in this order (green to light blue). Use it on one phrase or one number per slide,
not on body text. Third-party colours only on small logo dots (platform chips).

## 2. Grounds (`kit/scripts/backgrounds.py`)

- **Fluid**: cyan base with five or six huge, very soft blobs (green, light blue, cyan, white) stretched and turned;
  white dot grid at 22%; light grain. Each seed is a different arrangement: give each fluid slide its own seed so
  consecutive fluid slides don't look copied. White text only. Optional moving version (section 10).
- **Mist**: off-white; the brand gradient (green left to light blue right) rises softly from the bottom, heavily
  blurred, to 34 to 64% of the height (`lift` 0 to 1); dot grid at 16%. Keep text in the top two thirds.
- **Glow**: mist with a colour mound swelling from the bottom middle and the sides; for one big number or "the answer".
- **White**: white with a faint dot grid at 8%; the closing logo slide.
Never: flat colour slides, photos behind text, gradients in other directions or colours, dark slides.

## 3. Glass and cards

- **Frosted glass** (default container): white at ~42% opacity (58% transparent), 1.25 pt white edge at ~88%, radius
  28 px (pills fully round), shadow brand-tinted at ~22%, blur 26, offset 12 down. On the fluid ground use clearer
  glass (70% transparent) so the colour shows. Glass holds text that the ground could disturb.
- **Solid card** (UI and data): white at 97%, radius 22 to 30 px, white 1.5 pt edge, shadow at ~24%, blur 30.
  For task cards, chart cards, anything that imitates the product.
- **Accent bar**: a 6 px gradient bar on the left edge of a task or recommendation card.
- Spacing inside cards: 32 to 40 px padding; 28 to 32 px gaps between cards; never touching the slide edge.

## 4. Type

| Element | Font | Size (px canvas / pt) | Notes |
|---|---|---|---|
| Hero word / number | Inter Display (Bold for numbers) | 230 to 300 / 115 to 150 | one per slide, centred |
| Statement | Inter Display SemiBold | 120 / 60 | cover titles, quotes 64 |
| Slide title | Inter Display SemiBold | 60 to 72 / 30 to 36 | sentence case, 2 to 8 words, no full stop |
| Section title | Inter Display SemiBold | 96 / 48 | with a 260 px gradient number |
| Card title | Inter Display SemiBold | 36 to 40 / 18 to 20 | 2 to 5 words |
| Body | Inter | 24 to 30 / 12 to 15 | 1 to 3 lines |
| Label, kicker | Inter Bold | 15 to 22 / 7.5 to 11 | caps only for kickers of 4 words or fewer, tracked +0.1 em |
| Footer | Inter | 15 / 7.5 | muted |
Tracking: -0.035 em on everything 48 px and up. Line height 0.95 on display sizes, 1.15 on text.
Fonts: Inter and Inter Display (free, OFL). Install them on the presenting machine, or embed fonts when saving
(PowerPoint > Options > Save > Embed fonts), or present the PDF; otherwise PowerPoint swaps in a fallback.

## 5. Shapes, pills, badges, lines

- **Pills**: fully rounded; dark ink pill with white text for callouts on light grounds; glass pill for captions
  and kickers on any ground; teal pill for small kickers.
- **Badges**: gradient circles with a white number, letter or tick, 44 to 72 px, white 2 px ring.
- **Chips** (tools, platforms, tags): glass pill with a coloured logo dot and the name; scatter them at slightly
  different sizes for depth.
- **Lines**: hairlines in ink at 45% opacity, or cyan at 60%; arrows thin with a small open head; the "problem
  arrow" runs in from the slide's left edge to the text.
- Corner radii: 28 to 30 px for containers, 18 to 22 px for things inside them, full round for pills and badges.

## 6. Illustrations (`kit/art/*.html`, rendered to transparent PNG at 2x)

- **Tilted app window** (`ui-tilted`): the product's window with sidebar, KPI cards (the first in the gradient) and
  a hero chart, tilted (rotateX 14 to 26, rotateY -16 to 14, rotateZ 1 to 3) with a white halo. Change its data
  for any product or dashboard.
- **Score dial** (`dial`): 270-degree glass track with ticks, gradient arc, number in the gradient, label.
- **Chart card** (`chart-card`): white card, title, big number, change pill, gradient line + area (or bars with the
  best one in the gradient).
- **Browser check** (`browser`): a tilted browser window, grid of page tiles with status dots, a cyan scan band.
Any illustration showing unverified figures gets `"sample": true` (a SAMPLE DATA stamp).
New illustrations follow the same recipe: real-looking data, white/glass surfaces, the brand gradient for the one
thing that matters, a halo instead of a hard shadow, slight 3D tilt. No stock icons, no clip-art people, no photos
of screens.

## 7. Data and charts

- One number per chart gets the emphasis (gradient line, gradient bar, big figure); everything else is grey
  (`#DFE8EA`) or ink.
- Lines 5 px with round joins, area fill cyan 28% fading to 0, end dot white with a cyan ring.
- Changes in pills: green up, red down, with arrows ▲ ▼. Thousands with commas. Units next to the number.
- Native PowerPoint charts are acceptable for data the client will update: recolour them to these rules
  (gradient-free: cyan line, green for the highlight, grey others) and remove gridlines except light horizontals.

## 8. Depth and light

Light comes from above: top inner highlights on glass, soft shadows below, never black. Things that matter float
higher (bigger, softer shadow). Tilt illustrations, not text: text stays flat and straight.

## 9. Logo

Official files only (`kit/assets/logo/`): full colour on white and mist, all-white on fluid. Top-left on the cover
(230 px wide), centred on the closing slide (400 px). Never recolour, stretch, add effects or place the colour logo
on the fluid ground. Clear space: at least the height of the loop mark around it.

## 10. Motion in PowerPoint

- **Morph** between consecutive slides (set by `post.py`): matching elements glide, like the video's camera. Keep
  the same title position across related slides so Morph moves only what changes. Older PowerPoint shows a fade.
- **Moving fluid ground**: a seamless 8 s loop (`kit/scripts/fluid_loop.py`), muted, starts automatically, loops,
  sits behind everything, with a still poster for viewers without video. Use it on the cover and at most one or
  two statement slides (each adds ~2.5 MB). The same clip works as a Teams background or an event screen loop.
- No other animations: no fly-ins, bounces or spins.

## 11. What breaks the look

Dark slides; extra colours; gradients on body text; drop shadows in grey; boxes with hard borders; screenshots
pasted flat; more than one gradient phrase per slide; long paragraphs; centred body text blocks; icons from
different sets; stretched logos; text closer than 120 px to the side edges.
