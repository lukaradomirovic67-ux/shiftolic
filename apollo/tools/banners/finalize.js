// node finalize.js <name>  : color fit + final render b/<name>-final.png + diff
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const { shot } = require('./fitblocks.js');
const D = '/tmp/claude-0/s/709840334991/scratchpad/ban/';
(async () => {
  const n = process.argv[2]; const f = D + `b/${n}-fit3.json`;
  fs.copyFileSync(D + `b/${n}-fit2.json`, f);
  let cfg = JSON.parse(fs.readFileSync(f));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 400 }, deviceScaleFactor: 1 });
  await shot(p, cfg, { mask: true }, D + `b/${n}-allmask.png`);
  const rects = await p.$$eval('.blk', els => els.map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
  fs.writeFileSync(D + `b/${n}-rects.json`, JSON.stringify(rects));
  console.log(execSync(`python3 -I ${D}colorfit.py ${f} ${D}b/${n}-allmask.png ${D}b/${n}-rects.json`).toString().trim());
  cfg = JSON.parse(fs.readFileSync(f)); cfg.rects = rects;
  await shot(p, cfg, {}, D + `b/${n}-final.png`);
  fs.writeFileSync(f, JSON.stringify(cfg, null, 1));
  await b.close();
})();
