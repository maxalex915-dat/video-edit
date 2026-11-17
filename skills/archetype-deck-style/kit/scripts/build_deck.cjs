// Build an editable PowerPoint deck in the Archetype motion style from a content file.
//   node scripts/build_deck.cjs deck.json out/deck.pptx
// Then: python3 scripts/post.py out/deck.pptx   (gradient text and fills, video autoplay + loop, Morph transitions)
//       python3 scripts/preview.py out/deck.pptx (PDF + contact sheet to look at)
//
// What is a picture and what is live: grounds (fluid, mist, glow, white) and illustrations (tilted UI, dials, chart
// cards, browser) are images; EVERYTHING ELSE is native and editable: all text, glass cards, chips, pills, lines,
// columns, badges. Coordinates below are on the 1920 x 1080 design canvas (px), converted to inches (/144).
const PptxGenJS = require('pptxgenjs');
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path'), {spawnSync} = require('child_process');

const KIT = path.resolve(__dirname, '..');
const T = JSON.parse(fs.readFileSync(path.join(KIT, 'tokens.json'), 'utf8'));
const [deckPath, outPath] = process.argv.slice(2);
const DECK = JSON.parse(fs.readFileSync(deckPath, 'utf8'));
const WORK = path.join(path.dirname(path.resolve(outPath)), 'build');
fs.mkdirSync(WORK, {recursive: true});

const IN = (px) => px / 144; // canvas px -> inches
const PT = (px) => px / 2; // canvas px -> font points (1920 px = 960 pt wide)
const hex = (h) => h.replace('#', '').toUpperCase();
const C = {ink: hex(T.color.ink), mute: hex(T.color.mute), white: 'FFFFFF', teal: hex(T.color.teal), green: hex(T.color.brand.green), cyan: hex(T.color.brand.cyan), sky: hex(T.color.brand.sky), GRAD: '010203'}; // GRAD = marker, post.py swaps it for the brand gradient
const FD = T.font.display, FDB = T.font.displayBold, FT = T.font.text;

// ---------- grounds and illustrations (rendered once per unique request) ----------
const cache = {};
function ground(kind, seed = 0, lift = 0.5) {
  const key = `${kind}_${seed}_${lift}`;
  if (cache[key]) return cache[key];
  const out = path.join(WORK, `bg_${key}.jpg`);
  if (!fs.existsSync(out)) spawnSync('python3', [path.join(KIT, 'scripts/backgrounds.py'), kind, out, '--seed', String(seed), '--lift', String(lift)], {stdio: 'inherit'});
  return (cache[key] = out);
}
function loopClip(seed) {
  const out = path.join(WORK, `loop_${seed}.mp4`);
  if (!fs.existsSync(out)) spawnSync('python3', [path.join(KIT, 'scripts/fluid_loop.py'), out, '--seed', String(seed), '--seconds', '8'], {stdio: 'inherit'});
  return out;
}
let browser;
async function art(template, data, w, h) {
  const key = template + JSON.stringify(data) + w + 'x' + h;
  const out = path.join(WORK, `art_${Buffer.from(key).toString('base64url').slice(0, 40)}_${Object.keys(cache).length}.png`);
  browser = browser || (await chromium.launch());
  const p = await browser.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 2});
  await p.addInitScript(`window.DATA = ${JSON.stringify(data || {})}; window.W = ${w}; window.H = ${h};`);
  await p.goto('file://' + path.join(KIT, 'art', template + '.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(120);
  await p.screenshot({path: out, omitBackground: true}); await p.close();
  cache[key] = out;
  return out;
}

// ---------- building blocks ----------
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE';
pptx.title = DECK.title || 'Archetype deck';
pptx.company = 'Archetype Group';
const SH = pptx.ShapeType;
const shadow = (a = T.glass.shadowAlpha, blur = 22, off = 10) => ({type: 'outer', color: '005A78', opacity: a, blur, offset: off, angle: 90});

// text: runs = string | [{text, grad?, bold?, color?}]  (grad = brand gradient fill, applied by post.py)
function text(s, runs, x, y, w, h, o = {}) {
  const size = o.size || T.type.body;
  const arr = (typeof runs === 'string' ? [{text: runs}] : runs).map((r) => ({text: r.text, options: {color: r.grad ? C.GRAD : (r.color || o.color || C.ink), bold: r.bold ?? o.bold, breakLine: r.br}}));
  s.addText(arr, {x: IN(x), y: IN(y), w: IN(w), h: IN(h), fontFace: o.face || FT, fontSize: PT(size), bold: o.bold, align: o.align || 'left', valign: o.valign || 'top', margin: 0,
    charSpacing: o.track ? PT(size) * o.track : (size >= 48 ? PT(size) * T.type.trackingDisplay : 0), lineSpacingMultiple: o.lh || (size >= 48 ? 0.95 : 1.15), transparency: o.transparency || 0, fit: 'none', autoFit: false, wrap: true});
}
const display = (s, runs, x, y, w, h, size, o = {}) => text(s, runs, x, y, w, h, {face: FD, size, ...o});
// slide titles: up to ~12 words (claim-style action titles); long ones step down a size to stay on one line
const titleSize = (t, size, w) => { const len = (typeof t === 'string' ? t : t.map((r) => r.text).join('')).length; return Math.max(44, Math.min(size, Math.floor(w / (len * 0.5)))); };
// frosted glass: see-through white, white edge, brand-tinted soft shadow (the ground shows through)
function glass(s, x, y, w, h, o = {}) {
  s.addShape(SH.roundRect, {x: IN(x), y: IN(y), w: IN(w), h: IN(h), rectRadius: IN(o.r ?? T.radius.glass), fill: {color: 'FFFFFF', transparency: o.clear ?? 58},
    line: {color: 'FFFFFF', transparency: 12, width: 1.25}, shadow: o.noShadow ? undefined : shadow(o.sa ?? 0.22, o.sb ?? 26, o.so ?? 12)});
}
// solid card (UI panels, readable content): near-white with a soft halo shadow
function card(s, x, y, w, h, o = {}) {
  s.addShape(SH.roundRect, {x: IN(x), y: IN(y), w: IN(w), h: IN(h), rectRadius: IN(o.r ?? T.radius.card), fill: {color: o.fill || 'FFFFFF', transparency: o.t ?? 3},
    line: {color: 'FFFFFF', width: 1.5}, shadow: shadow(0.24, 30, 14)});
}
function pill(s, label, x, y, o = {}) {
  const size = o.size || 22, w = o.w || Math.round(label.length * size * 0.56 + size * 1.8), h = Math.round(size * 2);
  if (o.glass) glass(s, x, y, w, h, {r: h / 2, sa: 0.16, sb: 16, so: 6});
  else s.addShape(SH.roundRect, {x: IN(x), y: IN(y), w: IN(w), h: IN(h), rectRadius: IN(h / 2), fill: {color: o.fill || C.ink}, line: {color: o.fill || C.ink, width: 0}, shadow: o.flat ? undefined : shadow(0.25, 14, 6)});
  text(s, label, x, y, w, h, {size, bold: true, color: o.color || (o.glass ? C.ink : C.white), align: 'center', valign: 'middle'});
  return w;
}
function badge(s, label, x, y, d = 64) { // gradient circle with a number or letter
  s.addShape(SH.ellipse, {x: IN(x), y: IN(y), w: IN(d), h: IN(d), fill: {color: C.GRAD}, line: {color: 'FFFFFF', width: 2}, shadow: shadow(0.25, 12, 5)});
  text(s, label, x, y, d, d, {size: d * 0.42, bold: true, color: C.white, align: 'center', valign: 'middle', face: FDB});
}
function logo(s, which, x, y, w) {
  const f = path.join(KIT, 'assets/logo', which + '.png');
  const {w: iw, h: ih} = require('image-size')(f);
  s.addImage({path: f, x: IN(x), y: IN(y), w: IN(w), h: IN(w * ih / iw)});
}
function img(s, file, x, y, w, h) { s.addImage({path: file, x: IN(x), y: IN(y), w: IN(w), h: IN(h)}); }
function arrow(s, x1, y, x2, color = C.ink) {
  s.addShape(SH.line, {x: IN(x1), y: IN(y), w: IN(x2 - x1), h: 0, line: {color, width: 1.2, transparency: 55, endArrowType: 'arrow'}});
}
function footer(s, n, dark) {
  if (DECK.footer === false) return;
  text(s, DECK.footer || 'Archetype Group', 120, 1010, 900, 30, {size: 15, color: dark ? C.white : C.mute, transparency: dark ? 25 : 0});
  text(s, String(n).padStart(2, '0'), 1700, 1010, 100, 30, {size: 15, color: dark ? C.white : C.mute, align: 'right', transparency: dark ? 25 : 0});
}
// light grounds (mist, glow, white) are one shared image per lift; only fluid slides use their seed
function bgSlide(d, kind, seed, lift) {
  const s = pptx.addSlide();
  s.background = {path: ground(kind, kind === 'fluid' ? seed : 0, lift)};
  if (d.notes) s.addNotes(d.notes);
  return s;
}
function videoBehind(s, seed) { // the moving fluid loop, full-bleed, behind everything (post.py sets autoplay + loop, muted)
  const clip = loopClip(seed), poster = clip.replace('.mp4', '_poster.jpg');
  s.addMedia({type: 'video', path: clip, x: 0, y: 0, w: 13.333, h: 7.5, cover: 'data:image/jpeg;base64,' + fs.readFileSync(poster).toString('base64')});
}

// ---------- layouts ----------
const L = {
  // Cover on the fluid ground (optionally moving): logo, kicker, big title with an optional gradient-free white phrase.
  async cover(d, n) {
    const s = bgSlide(d, 'fluid', d.seed ?? 1); if (d.video) videoBehind(s, d.seed ?? 1);
    logo(s, 'logo_full_white', 120, 90, 230);
    if (d.kicker) pill(s, d.kicker, 120, 330, {glass: true, size: 20, color: C.white});
    display(s, d.title, 120, 410, 1400, 360, d.titleSize || 120, {color: C.white});
    if (d.subtitle) text(s, d.subtitle, 124, 780, 1200, 120, {size: 34, color: C.white, transparency: 8});
    if (d.date) text(s, d.date, 120, 1000, 800, 30, {size: 18, color: C.white, transparency: 20});
  },
  // The video's opener: one huge word, the rest of the sentence under it. White on fluid.
  async statement(d, n) {
    const s = bgSlide(d, 'fluid', d.seed ?? 2); if (d.video) videoBehind(s, d.seed ?? 2);
    display(s, d.big, 0, 300, 1920, 300, d.bigSize || 230, {color: C.white, align: 'center', valign: 'bottom', face: FD});
    if (d.rest) display(s, d.rest, 160, 610, 1600, 200, 84, {color: C.white, align: 'center', face: FT});
  },
  // Section divider: a big gradient number, the title, one line under it. Mist.
  async section(d, n) {
    const s = bgSlide(d, 'mist', n, 0.35);
    display(s, [{text: d.number || String(n).padStart(2, '0'), grad: true}], 120, 250, 900, 300, 260, {face: FDB, lh: 0.9});
    display(s, d.title, 124, 560, 1500, 200, 96);
    if (d.subtitle) text(s, d.subtitle, 128, 770, 1300, 100, {size: 34, color: C.mute});
    footer(s, n);
  },
  // Agenda: numbered glass rows.
  async agenda(d, n) {
    const s = bgSlide(d, 'mist', n, 0.5);
    display(s, d.title || 'Agenda', 120, 110, 1200, 110, 72);
    const items = d.items, rowH = Math.min(118, 700 / items.length);
    items.forEach((it, i) => {
      const y = 270 + i * (rowH + 16);
      glass(s, 120, y, 1180, rowH, {r: 26});
      badge(s, String(i + 1), 146, y + (rowH - 56) / 2, 56);
      text(s, it, 230, y, 1040, rowH, {size: 32, bold: true, valign: 'middle'});
    });
    footer(s, n);
  },
  // Problems: a thin arrow runs in from the left edge to the current problem; earlier ones fade above it.
  async problems(d, n) {
    const s = bgSlide(d, 'mist', n, 0.6);
    const items = d.items, cur = items.length - 1;
    if (d.title) text(s, d.title, 120, 110, 1400, 60, {size: 26, bold: true, color: C.mute});
    items.slice(0, cur).forEach((it, i) => text(s, it, 520, 560 - (cur - i) * 120 - 40, 1300, 80, {size: 56, color: C.ink, transparency: 78 - (cur - 1 - i) * 6, face: FD}));
    arrow(s, 0, 600, 490);
    const big = Math.min(100, Math.floor(1320 / (items[cur].length * 0.52)));
    display(s, items[cur], 520, 540, 1360, 140, big, {valign: 'middle'});
    footer(s, n);
  },
  // One big number in the gradient on the rising glow, a label, and a glass caption chip.
  async bigNumber(d, n) {
    const s = bgSlide(d, 'glow', n);
    display(s, [{text: d.value, grad: true}], 0, 180, 1920, 380, d.size || 300, {align: 'center', valign: 'bottom', face: FDB, lh: 0.9});
    display(s, d.label, 160, 600, 1600, 110, 56, {align: 'center'});
    if (d.caption) { const w = Math.round(d.caption.length * 13 + 60); pill(s, d.caption, 960 - w / 2, 760, {glass: true, size: 24, w}); }
    footer(s, n);
  },
  // Three (or four) glass cards with a gradient badge, a short title and two lines.
  async cards(d, n) {
    const s = bgSlide(d, 'mist', n, 0.55);
    display(s, d.title, 120, 110, 1500, 120, titleSize(d.title, 64, 1600), {});
    if (d.subtitle) text(s, d.subtitle, 124, 220, 1400, 60, {size: 28, color: C.mute});
    const k = d.cards.length, gap = 32, w = (1680 - gap * (k - 1)) / k;
    d.cards.forEach((c, i) => {
      const x = 120 + i * (w + gap), y = 360;
      glass(s, x, y, w, 440);
      badge(s, c.badge || String(i + 1), x + 40, y + 44, 72);
      display(s, c.title, x + 40, y + 160, w - 80, 120, 40, {face: FD});
      text(s, c.text, x + 40, y + 290, w - 80, 130, {size: k > 3 ? 21 : 24, color: C.mute});
    });
    footer(s, n);
  },
  // Feature: text on the left (kicker, title with a gradient phrase, 3 short points), a tilted illustration right.
  async feature(d, n) {
    const s = bgSlide(d, 'mist', n, 0.6);
    if (d.kicker) pill(s, d.kicker, 120, 190, {size: 18, fill: C.teal, flat: true});
    display(s, [{text: d.title + (d.gradient ? ' ' : '')}, ...(d.gradient ? [{text: d.gradient, grad: true}] : [])], 120, 260, 640, 300, 60);
    (d.points || []).forEach((p, i) => { badge(s, '✓', 124, 590 + i * 92, 44); text(s, p, 190, 590 + i * 92, 640, 80, {size: 26, valign: 'middle', h: 44}); });
    const a = d.art || {template: 'ui-tilted', data: {}};
    img(s, await art(a.template, a.data, 1040, 800), 840, 160, 1040, 800);
    footer(s, n);
  },
  // Showcase: a headline on top and one big tilted illustration filling the slide (the video's dashboard shot).
  async showcase(d, n) {
    const s = bgSlide(d, 'mist', n, 1);
    display(s, [{text: d.title + (d.gradient ? ' ' : '')}, ...(d.gradient ? [{text: d.gradient, grad: true}] : [])], 0, 70, 1920, 100, 60, {align: 'center'});
    const a = d.art || {template: 'ui-tilted', data: {}};
    img(s, await art(a.template, a.data, 1700, 860), 110, 190, 1700, 860);
    (d.callouts || []).forEach(([label, x, y]) => pill(s, label, x, y, {size: 24}));
  },
  // Tool sprawl: the line in the middle, glass chips with a logo dot scattered around it.
  async chips(d, n) {
    const s = bgSlide(d, 'mist', n, 0.45);
    display(s, [{text: d.number + ' ', grad: true}, {text: d.line}], 0, 480, 1920, 120, 92, {align: 'center', valign: 'middle'});
    const k = d.chips.length;
    d.chips.forEach(([name, letter, col], i) => {
      const a = -Math.PI / 2 + (i / k) * Math.PI * 2 + (i % 2) * 0.12, rx = 760 - (i % 3) * 70, ry = 380 - (i % 2) * 60;
      const size = 25 * (0.82 + ((i * 7) % 5) * 0.06), h = size * 2.1, w = name.length * size * 0.6 + h + 34;
      const x = 960 + Math.cos(a) * rx - w / 2, y = 540 + Math.sin(a) * ry - h / 2;
      glass(s, x, y, w, h, {r: h / 2, sa: 0.18, sb: 18, so: 8, clear: 40});
      s.addShape(SH.ellipse, {x: IN(x + 7), y: IN(y + 7), w: IN(h - 14), h: IN(h - 14), fill: {color: hex(col)}, line: {color: hex(col), width: 0}});
      text(s, letter, x + 7, y + 7, h - 14, h - 14, {size: size * 0.75, bold: true, color: C.white, align: 'center', valign: 'middle'});
      text(s, name, x + h + 4, y, w - h - 10, h, {size, bold: true, valign: 'middle'});
    });
    footer(s, n);
  },
  // Scores: one or two dials (illustrations) with their parts as live glass chips beside them.
  async scores(d, n) {
    const s = bgSlide(d, 'mist', n, 0.7);
    display(s, [{text: d.title + (d.gradient ? ' ' : '')}, ...(d.gradient ? [{text: d.gradient, grad: true}] : [])], 0, 80, 1920, 100, 60, {align: 'center'});
    const two = d.dials.length > 1;
    for (const [i, dl] of d.dials.entries()) {
      const cx = two ? (i ? 1250 : 670) : 960, S = 460;
      img(s, await art('dial', {value: dl.value, label: dl.label}, S, S), cx - S / 2, 250, S, S);
      if (dl.delta) pill(s, dl.delta, cx - 120, 700, {glass: true, size: 22, w: 240, color: '2F7A4A'});
      (dl.parts || []).slice(0, 4).forEach(([name, v], j) => {
        const x = two ? (i ? 1520 : 100) : (j % 2 ? 1250 : 370), y = two ? 270 + j * 120 : 290 + Math.floor(j / 2) * 240;
        glass(s, x, y, 300, 76, {r: 22, sa: 0.15, sb: 16, so: 6, clear: 30});
        text(s, name, x + 18, y + 10, 210, 30, {size: 19, bold: true});
        text(s, String(v), x + 210, y + 10, 72, 30, {size: 19, bold: true, align: 'right'});
        s.addShape(SH.roundRect, {x: IN(x + 18), y: IN(y + 50), w: IN(264), h: IN(9), rectRadius: IN(4.5), fill: {color: 'E6EEF0'}, line: {color: 'E6EEF0', width: 0}});
        s.addShape(SH.roundRect, {x: IN(x + 18), y: IN(y + 50), w: IN(264 * v / 100), h: IN(9), rectRadius: IN(4.5), fill: {color: C.GRAD}, line: {color: C.cyan, width: 0}});
      });
    }
    if (d.note) { const w = d.note.length * 12 + 60; pill(s, d.note, 960 - w / 2, 880, {glass: true, size: 22, w, color: C.mute}); }
    footer(s, n);
  },
  // Process: steps as glass cards on a line, gradient dots on the line.
  async process(d, n) {
    const s = bgSlide(d, 'mist', n, 0.5);
    display(s, d.title, 120, 110, 1500, 120, titleSize(d.title, 64, 1600));
    const k = d.steps.length, gap = 28, w = (1680 - gap * (k - 1)) / k, y = 470;
    s.addShape(SH.line, {x: IN(160), y: IN(y - 70), w: IN(1600), h: 0, line: {color: C.cyan, width: 2, transparency: 40}});
    d.steps.forEach((st, i) => {
      const x = 120 + i * (w + gap);
      badge(s, String(i + 1), x + 20, y - 100, 60);
      glass(s, x, y, w, 380);
      display(s, st.title, x + 32, y + 36, w - 64, 110, 36, {face: FD});
      text(s, st.text, x + 32, y + 160, w - 64, 200, {size: 22, color: C.mute});
    });
    footer(s, n);
  },
  // Projects: 2 to 4 glass project sheets side by side. Each: a teal place pill, the project type, the client as a
  // descriptor, a hairline, then up to 3 label / value rows (scope, size, status). For signed wins and project news.
  // fields: title, subtitle, projects[{place, title, client, rows[[label, value]]}]
  async projects(d, n) {
    const s = bgSlide(d, 'mist', n, 0.5);
    display(s, d.title, 120, 110, 1600, 120, titleSize(d.title, 64, 1600));
    if (d.subtitle) text(s, d.subtitle, 124, 220, 1400, 60, {size: 28, color: C.mute});
    const k = d.projects.length, gap = 32, w = (1680 - gap * (k - 1)) / k, y = 320, h = 620;
    d.projects.forEach((p, i) => {
      const x = 120 + i * (w + gap);
      glass(s, x, y, w, h);
      if (p.place) pill(s, p.place, x + 40, y + 40, {size: 18, fill: C.teal, flat: true});
      display(s, p.title, x + 40, y + 112, w - 80, 100, 40, {face: FD});
      if (p.client) text(s, p.client, x + 40, y + 172, w - 80, 70, {size: 22, color: C.mute});
      s.addShape(SH.line, {x: IN(x + 40), y: IN(y + 262), w: IN(w - 80), h: 0, line: {color: C.ink, width: 0.75, transparency: 75}});
      (p.rows || []).slice(0, 3).forEach(([label, value], j) => {
        const ry = y + 292 + j * 100;
        text(s, label.toUpperCase(), x + 40, ry, w - 80, 26, {size: 15, bold: true, color: C.mute, track: 0.1});
        text(s, value, x + 40, ry + 30, w - 80, 64, {size: 26, bold: true, lh: 1.05});
      });
    });
    footer(s, n);
  },
  // Action plan board on the fluid ground: glass columns, white cards (the video's To do / In progress / Done).
  // The last column shows ticks (done) unless doneColumn: false (e.g. future priorities by owner).
  async plan(d, n) {
    const s = bgSlide(d, 'fluid', d.seed ?? 4);
    display(s, d.title, 0, 70, 1920, 100, 60, {align: 'center', color: C.white});
    const cols = d.columns, k = cols.length, gap = 32, w = (1680 - gap * (k - 1)) / k;
    cols.forEach((col, i) => {
      const x = 120 + i * (w + gap), y = 210, done = d.doneColumn !== false && i === k - 1;
      glass(s, x, y, w, 760, {clear: 72, r: 30});
      text(s, col.name, x + 28, y + 22, w - 120, 40, {size: 24, bold: true, color: C.white});
      text(s, String(col.cards.length), x + w - 80, y + 22, 52, 40, {size: 20, bold: true, color: C.white, align: 'right'});
      col.cards.forEach((c, j) => {
        const cy = y + 86 + j * 150;
        card(s, x + 20, cy, w - 40, 132, {r: 22});
        s.addShape(SH.rect, {x: IN(x + 20), y: IN(cy + 18), w: IN(6), h: IN(96), fill: {color: C.GRAD}, line: {color: C.cyan, width: 0}});
        if (c.tag) text(s, c.tag.toUpperCase(), x + 46, cy + 16, 300, 24, {size: 15, bold: true, color: C.GRAD, track: 0.12});
        text(s, c.title, x + 46, cy + 44, w - 150, 70, {size: 23, bold: true, lh: 1.05});
        if (c.who) { s.addShape(SH.ellipse, {x: IN(x + w - 92), y: IN(cy + 76), w: IN(40), h: IN(40), fill: {color: done ? C.GRAD : C.teal}, line: {color: 'FFFFFF', width: 1.5}}); text(s, done ? '✓' : c.who, x + w - 92, cy + 76, 40, 40, {size: 15, bold: true, color: C.white, align: 'center', valign: 'middle'}); }
      });
    });
  },
  // Before / after: the old way faded on the left, the new way in a glass card with gradient ticks.
  async compare(d, n) {
    const s = bgSlide(d, 'mist', n, 0.6);
    display(s, d.title, 120, 110, 1600, 120, titleSize(d.title, 64, 1600));
    text(s, d.before.label, 120, 300, 700, 40, {size: 22, bold: true, color: C.mute, track: 0.1});
    d.before.items.forEach((it, i) => text(s, it, 120, 360 + i * 90, 700, 80, {size: 30, color: C.ink, transparency: 55}));
    glass(s, 960, 280, 840, 640, {clear: 50});
    text(s, d.after.label, 1010, 320, 700, 40, {size: 22, bold: true, color: C.GRAD, track: 0.1});
    d.after.items.forEach((it, i) => { badge(s, '✓', 1010, 390 + i * 100, 48); text(s, it, 1080, 390 + i * 100, 680, 48, {size: 30, bold: true, valign: 'middle'}); });
    footer(s, n);
  },
  // Chart cards: two or three live-looking chart cards (illustrations) with a title.
  async charts(d, n) {
    const s = bgSlide(d, 'mist', n, 0.6);
    display(s, d.title, 120, 110, 1600, 120, titleSize(d.title, 64, 1600));
    const k = d.cards.length, gap = 32, w = (1680 - gap * (k - 1)) / k, h = w * 0.68;
    for (const [i, c] of d.cards.entries()) img(s, await art('chart-card', c, Math.round(w), Math.round(h)), 120 + i * (w + gap), 300, w, h);
    footer(s, n);
  },
  // Quote on the fluid ground, white.
  async quote(d, n) {
    const s = bgSlide(d, 'fluid', d.seed ?? 5);
    text(s, '“', 112, 110, 300, 260, {size: 320, color: C.white, transparency: 30, face: 'Georgia', lh: 1});
    display(s, d.quote, 120, 330, 1600, 420, 64, {color: C.white, lh: 1.08});
    text(s, d.name, 124, 820, 1200, 44, {size: 30, bold: true, color: C.white});
    if (d.role) text(s, d.role, 124, 866, 1200, 40, {size: 24, color: C.white, transparency: 15});
  },
  // Closing: white ground, the full colour logo, the tagline, contact.
  async closing(d, n) {
    const s = bgSlide(d, 'white', 0);
    logo(s, 'logo_full', 760, 300, 400);
    if (d.tagline) display(s, d.tagline, 0, 600, 1920, 100, 52, {align: 'center'});
    if (d.contact) text(s, d.contact, 0, 720, 1920, 50, {size: 24, color: C.mute, align: 'center'});
  },
};

(async () => {
  for (const [i, d] of DECK.slides.entries()) {
    if (!L[d.layout]) throw new Error(`Unknown layout "${d.layout}" on slide ${i + 1}. Layouts: ${Object.keys(L).join(', ')}`);
    await L[d.layout](d, i + 1);
  }
  if (browser) await browser.close();
  await pptx.writeFile({fileName: outPath});
  console.log(outPath);
})();
