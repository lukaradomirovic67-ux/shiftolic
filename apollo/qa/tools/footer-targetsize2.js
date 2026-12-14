// Footer with candidate CSS: per state (normal + each link focused) shoot old, old again (noise check), new. Plus axe target-size and hit boxes.
const { chromium } = require('playwright'); const fs = require('fs');
const fontroute = require('/home/user/shiftolic/apollo/qa/tools/fontroute.js');
const CAND = fs.readFileSync('/home/user/shiftolic/apollo/build/webflow/draft-footer-target-size.css', 'utf8');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
(async () => { const b = await chromium.launch(); let bad = 0, noisy = 0;
  for (const slug of ['', 'about']) for (const [W, dpr] of [[1440,1],[1280,1],[992,1],[768,1],[479,1],[414,1],[412,1.75],[390,1],[375,1],[360,1],[320,1]]) {
    const p = await b.newPage({ viewport: { width: W, height: 823 }, deviceScaleFactor: dpr }); await fontroute(p);
    await p.goto('https://apollo-corp-v2.webflow.io/' + slug, { waitUntil: 'load' });
    await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}' }); await p.waitForTimeout(700);
    await p.addScriptTag({ content: AXE });
    const f = p.locator('footer').first(); const n = await p.locator('.ft-sub-link').count();
    const setCand = on => p.evaluate(([css, on]) => { let s = document.getElementById('cand'); if (!s) { s = document.createElement('style'); s.id = 'cand'; document.head.appendChild(s); } s.textContent = on ? css + '\n.ft-sub-link::after{content:none!important}' : ''; }, [CAND, on]);
    const shoot = async (i) => { if (i >= 0) { await p.locator('.ft-sub-link').nth(i).focus(); } else { await p.evaluate(() => document.activeElement && document.activeElement.blur()); } await p.waitForTimeout(80); return f.screenshot(); };
    let diff = [], fvOk = true;
    for (let i = -1; i < n; i++) {
      await setCand(false); const a1 = await shoot(i); const a2 = await shoot(i);
      await setCand(true); const b1 = await shoot(i);
      if (i >= 0 && !(await p.evaluate(() => document.activeElement.matches(':focus-visible')))) fvOk = false;
      if (!a1.equals(a2)) { noisy++; continue; }
      if (!a1.equals(b1)) { const PNG = require('playwright-core/lib/utilsBundle').PNG; let mx = 0, np = 0; try { const A = PNG.sync.read(a1), B = PNG.sync.read(b1); for (let k = 0; k < A.data.length; k++) { const dd = Math.abs(A.data[k] - B.data[k]); if (dd) { np++; mx = Math.max(mx, dd); } } } catch (e) { mx = -1; } diff.push((i < 0 ? 'normal' : 'focus' + i) + '(max ' + mx + ')'); if (mx > 2 || mx < 0) bad++; }
    }
    await setCand(true); await p.evaluate(() => document.activeElement && document.activeElement.blur());
    const ax = await p.evaluate(async () => (await axe.run(document, { runOnly: ['target-size'] })).violations.flatMap(v => v.nodes.map(x => x.target.join(' '))));
    const foot = ax.filter(s => /ft-sub/.test(s));
    const hits = await p.evaluate(() => [...document.querySelectorAll('.ft-sub-link')].map(e => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect();
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for (let y = r.y - 14; y <= r.bottom + 14; y++) for (let x = r.x - 8; x <= r.right + 8; x++) { const h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) { x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);} }
      return (x1-x0+1) + 'x' + (y1-y0+1); }));
    const small = hits.filter(h => h.split('x').some(v => +v < 24)).length;
    bad += foot.length + small + (fvOk ? 0 : 1);
    console.log((slug||'home').padEnd(6), String(W).padEnd(5), 'states', n + 1, '| different:', diff.length ? diff.join(',') : 0, '| focus-visible ok:', fvOk, '| axe footer:', foot.length, '| hit', hits.join(' '));
    await p.close(); }
  console.log('PROBLEMS', bad, '| noisy states skipped', noisy); await b.close(); })();
