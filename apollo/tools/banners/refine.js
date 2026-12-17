// node refine.js b/<name>-fit.json  -> refines size (and sub weight) by alpha score; writes b/<name>-fit2.json
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const { shot } = require('./fitblocks.js');
const D = '/tmp/claude-0/s/709840334991/scratchpad/ban/';
const ink = f => JSON.parse(execSync(`python3 -I ${D}ink.py ${f}`).toString());
(async () => {
  const cfg = JSON.parse(fs.readFileSync(process.argv[2]));
  const tag = cfg.name;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 400 }, deviceScaleFactor: 1 });
  const tmpi = D + `b/ink-${tag}.png`, tmpm = D + `b/msk-${tag}.png`;
  async function fitGeom(i, iters) { // size fixed: fit ls, lh, left, top
    const bk = cfg.blocks[i], t = bk.targets, n = t.length, t0 = t[0];
    const longest = t.map(x => x[2] - x[0]).reduce((a, v, k, arr) => v > arr[a] ? k : a, 0);
    for (let it = 0; it < iters; it++) {
      const r = [];
      for (let j = 0; j < n; j++) { await shot(p, cfg, { mask: true, only: [i, j] }, tmpi); r.push(ink(tmpi)); }
      const L = longest, nch = [...bk.lines[L]].length;
      bk.ls += ((t[L][2] - t[L][0]) - (r[L][2] - r[L][0])) / Math.max(1, nch - 1) / bk.size;
      if (n > 1) { let s = 0; for (let j = 1; j < n; j++) s += ((t[j][1] - t0[1]) - (r[j][1] - r[0][1])) / j; bk.lh += s / (n - 1); }
      bk.left += t0[0] - r[0][0]; bk.top += t0[1] - r[0][1];
    }
  }
  async function score(i) {
    const bk = cfg.blocks[i];
    await shot(p, cfg, { mask: true, only: [i, -1] }, tmpm); // all lines of block i
    return parseFloat(execSync(`python3 -I ${D}score.py ${tag} ${tmpm} '${JSON.stringify(bk.targets)}'`).toString());
  }
  for (const [i, bk] of cfg.blocks.entries()) {
    const weights = bk.role === 'head' ? [500] : [400, 500];
    let best = null; const base = { ...bk };
    for (const w of weights) {
      for (const k of [0.97, 0.98, 0.99, 1, 1.01, 1.02, 1.03]) {
        Object.assign(bk, base, { weight: w, size: base.size * k }); await fitGeom(i, 3);
        const s = await score(i);
        if (!best || s < best.s) best = { s, st: { ...bk } };
      }
    }
    const c = best.st.size;
    for (const k of [0.9965, 1.0035]) { Object.assign(bk, best.st, { size: c * k }); await fitGeom(i, 3); const s = await score(i); if (s < best.s) best = { s, st: { ...bk } }; }
    Object.assign(bk, best.st); await fitGeom(i, 2);
    bk.score = await score(i);
    console.log(tag, bk.role, 'w', bk.weight, 'size', bk.size.toFixed(2), 'ls', bk.ls.toFixed(4), 'lh', bk.lh.toFixed(2), 'score', bk.score.toFixed(4));
  }
  fs.writeFileSync(D + 'b/' + tag + '-fit2.json', JSON.stringify(cfg, null, 1));
  await b.close();
})();
