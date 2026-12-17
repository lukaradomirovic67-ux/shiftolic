// node fitblocks.js b/<name>.json  -> b/<name>-fit.json (geometry only)
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const D = '/tmp/claude-0/s/709840334991/scratchpad/ban/';
const FONTS = `@font-face{font-family:G;src:url(file://${D}gfont/GothamMedium.ttf);font-weight:500}
@font-face{font-family:G;src:url(file://${D}gfont/GothamBook.ttf);font-weight:400}`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function html(cfg, opt = {}) {
  const bl = cfg.blocks.map((b, i) => {
    const vis = opt.only ? (opt.only[0] === i) : true;
    const paint = opt.mask ? 'color:#000' : (b.gradient ? `background:${b.gradient};-webkit-background-clip:text;background-clip:text;color:transparent` : `color:${b.color}`);
    return `<div class="blk" id="b${i}" style="left:${b.left}px;top:${b.top}px;font-size:${b.size}px;letter-spacing:${b.ls}em;line-height:${b.lh}px;font-weight:${b.weight};${paint};${vis ? '' : 'visibility:hidden'}">` +
      b.lines.map((l, j) => `<span class="ln" style="${opt.only && opt.only[1] >= 0 && opt.only[1] !== j ? 'visibility:hidden' : ''}">${esc(l)}</span>`).join('<br>') + '</div>';
  }).join('');
  return `<!doctype html><html><head><style>${FONTS}
body{margin:0}.ban{position:relative;width:1920px;height:400px;background:${opt.mask ? '#fff' : `url(file://${D}b/${cfg.name}-bg.png)`}}
.blk{position:absolute;margin:0;white-space:nowrap;font-family:G;font-kerning:normal}</style></head><body><div class="ban">${bl}</div></body></html>`;
}
async function shot(p, cfg, opt, file) {
  const hf = D + 'b/tmp-' + cfg.name + '.html'; fs.writeFileSync(hf, html(cfg, opt));
  await p.goto('file://' + hf); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file });
}
module.exports = { html, shot };
if (require.main === module) (async () => {
  const cfg = JSON.parse(fs.readFileSync(process.argv[2]));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 400 }, deviceScaleFactor: 1 });
  for (const [i, bk] of cfg.blocks.entries()) {
    const t = bk.targets, n = t.length, t0 = t[0];
    const h0 = t0[3] - t0[1] + 1;
    if (!bk.fitted) {
      bk.size = bk.role === 'head' ? h0 / 0.72 : h0 / 0.95; bk.ls = 0;
      bk.lh = n > 1 ? (t[n - 1][1] - t0[1]) / (n - 1) : Math.round(bk.size);
      bk.left = t0[0]; bk.top = t0[1] - 0.2 * bk.size;
    }
    const longest = t.map(x => x[2] - x[0]).reduce((a, v, k, arr) => v > arr[a] ? k : a, 0);
    for (let it = 0; it < 10; it++) {
      const r = [];
      for (let j = 0; j < n; j++) { await shot(p, cfg, { mask: true, only: [i, j] }, D + `b/ink-${cfg.name}.png`); r.push(JSON.parse(execSync(`python3 -I ${D}ink.py ${D}b/ink-${cfg.name}.png`).toString())); }
      if (it < 4) { let s = 0; for (let j = 0; j < n; j++) s += (t[j][3] - t[j][1] + 1) / (r[j][3] - r[j][1] + 1); bk.size *= s / n; }
      else { const L = longest; const nch = [...bk.lines[L]].length; bk.ls += ((t[L][2] - t[L][0]) - (r[L][2] - r[L][0])) / Math.max(1, nch - 1) / bk.size; }
      if (n > 1) { let s = 0; for (let j = 1; j < n; j++) s += ((t[j][1] - t0[1]) - (r[j][1] - r[0][1])) / j; bk.lh += s / (n - 1); }
      bk.left += t0[0] - r[0][0]; bk.top += t0[1] - r[0][1];
      bk.meas = r;
    }
    bk.fitted = true;
    const err = bk.meas.map((r, j) => [0, 1, 2, 3].map(k => r[k] - t[j][k]));
    console.log(cfg.name, bk.role, 'size', bk.size.toFixed(2), 'ls', bk.ls.toFixed(4), 'lh', bk.lh.toFixed(2), 'err', JSON.stringify(err));
  }
  fs.writeFileSync(D + 'b/' + cfg.name + '-fit.json', JSON.stringify(cfg, null, 1));
  await b.close();
})();
