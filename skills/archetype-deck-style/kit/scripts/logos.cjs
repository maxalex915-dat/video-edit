// Logo PNGs for slides, from the official vector files in assets/logo (colour and all-white versions).
//   node scripts/logos.cjs   -> assets/logo/{logo_full,logo_full_white,mark,mark_white}.png
const {chromium} = require('playwright');
const fs = require('fs');
(async () => {
const jobs = [['logo_full.svg', 'logo_full.png', false], ['logo_full.svg', 'logo_full_white.png', true], ['logo_loop.svg', 'mark.png', false], ['logo_loop.svg', 'mark_white.png', true]];
const b = await chromium.launch(); const p = await b.newPage();
for (const [src, out, white] of jobs) {
  let svg = fs.readFileSync('assets/logo/' + src, 'utf8');
  if (white) svg = svg.replace(/fill="#[0-9a-fA-F]{3,6}"/g, 'fill="#ffffff"');
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/); const w = 1600, h = Math.round(w * vb[2] / vb[1]);
  svg = svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${h}"`);
  await p.setViewportSize({width: w, height: h});
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await p.screenshot({path: 'assets/logo/' + out, omitBackground: true, clip: {x: 0, y: 0, width: w, height: h}});
  console.log(out, w, h);
}
await b.close();
})();
