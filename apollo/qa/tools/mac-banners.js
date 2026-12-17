// node mac-banners.js <outdir> <widths> <gothamFont.ttf> [only]
// Mac test for the 12 banners: screenshots of www.apollocorp.com (original) and staging
// at Mac viewport sizes with deviceScaleFactor 2 (Retina). Staging gets Gotham Medium from
// the given file (use a copy with only hhea metrics = what macOS CoreText reads) and
// Century Gothic from the local original fonts (fontroute.js).
const { chromium } = require('playwright'); const fs = require('fs');
const [,, out, ws, FONT, only] = process.argv; fs.mkdirSync(out, { recursive: true });
const ORIG = 'https://www.apollocorp.com/', STG = 'https://apollo-corp-v2.webflow.io/';
const P0 = [['home-s1', '', 'index.html', 1], ['home-s2', '', 'index.html', 2], ['home-s3', '', 'index.html', 3],
  ['products', 'products', 'products.html'], ['research-development', 'research-development', 'research.html'],
  ['about', 'about', 'about.html'], ['compliance', 'compliance', 'compliance.html'], ['services', 'services', 'services.html'],
  ['distribution', 'distribution', 'distribution.html'], ['mission', 'mission', 'mission.html'],
  ['animal-testing', 'animal-testing', 'animal-testing.html'], ['green-initiative', 'green-initiative', 'green.html'],
  ['offices-locations', 'offices-locations', 'location.html'], ['privacy', 'privacy', 'privacy.html'], ['careers', 'careers', 'careers.html']];
const P = only ? P0.filter(x => only.split(',').includes(x[0])) : P0;
(async () => {
  const b = await chromium.launch(); const meta = {};
  for (const w of ws.split(',').map(Number)) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    await ctx.route(/google-analytics|googletagmanager|www\.google\.com/, r => r.abort());
    await ctx.route(/webflow-files-prod\.global\.ssl\.fastly\.net/, r => {
      const u = r.request().url(), m = u.match(/-(CenturyGothic\w*)\.woff2/);
      if (m) return r.fulfill({ path: '/home/user/shiftolic/apollo/source/www.apollocorp.com/fonts/' + m[1] + '.woff2', contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } });
      if (/GothamMedium[^/]*\.ttf/.test(u)) return r.fulfill({ body: fs.readFileSync(FONT), contentType: 'font/ttf', headers: { 'access-control-allow-origin': '*' } });
      return r.abort();
    });
    const p = await ctx.newPage();
    for (const [name, slug, ourl, k] of P) {
      // original
      await p.goto(ORIG + ourl, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
      await p.waitForSelector('#slider1_container img[u=image]', { timeout: 20000 });
      if (k) { await p.locator('[u=navigator] > div').nth(k - 1).click(); }
      else { const bb = await p.locator('#slider1_container').boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); }
      await p.waitForTimeout(1400);
      await p.addStyleTag({ content: '[u=navigator],[u=arrowleft],[u=arrowright],[u=loading]{visibility:hidden!important}' });
      await p.waitForTimeout(200);
      await p.locator('#slider1_container').screenshot({ path: `${out}/${name}-${w}-orig.png` });
      // staging
      await p.goto(STG + slug + '?m=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
      await p.evaluate(async () => { document.querySelectorAll('.hero img').forEach(i => i.loading = 'eager');
        await document.fonts.load('500 40px Gotham').catch(() => 0); await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('.hero img')].map(i => i.decode().catch(() => 0))); });
      await p.addStyleTag({ content: '.hero-pause,.hero-arrow,.hero-dots{visibility:hidden!important}' + (k ? `.hero-slide{visibility:hidden!important;transform:none!important;transition:none!important}.hero-slide:nth-child(${k}){visibility:visible!important}` : '') });
      await p.waitForTimeout(250);
      const hero = p.locator('.hero').first();
      await hero.screenshot({ path: `${out}/${name}-${w}-stg.png` });
      meta[`${name}-${w}`] = await p.evaluate((k) => {
        const h = document.querySelector('.hero').getBoundingClientRect();
        const scope = k ? document.querySelectorAll('.hero-slide')[k - 1] : document.querySelector('.hero');
        return { font: [...document.fonts].filter(f => f.family.includes('Gotham') && f.status === 'loaded').map(f => f.weight),
          boxes: [...scope.querySelectorAll('.ban-t')].map(e => { const r = e.getBoundingClientRect(); return [e.className, r.x - h.x, r.y - h.y, r.width, r.height]; }) };
      }, k);
      process.stdout.write(`${name}-${w} `);
    }
    await ctx.close();
  }
  fs.writeFileSync(`${out}/meta.json`, JSON.stringify(meta, null, 1)); await b.close(); console.log('\ndone');
})();
