// Render an illustration (art/*.html) to a transparent PNG at 2x, with its data.
//   node scripts/render_art.cjs art/ui-tilted.html '{"title":"Home"}' 1500 900 out/art_ui.png
//   (data can also be a path to a .json file). The page reads window.DATA and lays itself out in a W x H box.
// Pictures are used ONLY for illustrations (tilted UI, dials, charts) and grounds; all slide text stays live.
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [html, data, w, h, out, scale = '2'] = process.argv.slice(2);
  const DATA = data && fs.existsSync(data) ? fs.readFileSync(data, 'utf8') : (data || '{}');
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: +w, height: +h}, deviceScaleFactor: +scale});
  await p.addInitScript(`window.DATA = ${DATA}; window.W = ${w}; window.H = ${h};`);
  await p.goto('file://' + path.resolve(html));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150);
  fs.mkdirSync(path.dirname(path.resolve(out)), {recursive: true});
  await p.screenshot({path: out, omitBackground: true});
  await b.close();
  console.log(out);
})();
