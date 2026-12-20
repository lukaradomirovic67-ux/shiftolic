// node fullcmp.js <outdir> <widths> [pages]
// Whole-site visual comparison: www.apollocorp.com (original) vs staging, page by page,
// viewport by viewport from top to bottom (scroll steps of 800 px, viewport 900 px high).
// Both sites are frozen: original Jssor autoplay is switched off before the slider starts,
// staging hero is stopped with its own pause button (prefers-reduced-motion is NOT used: it also stops
// the parallax on staging). Staging hides only the Webflow badge and the pause button (approved WCAG 2.2.2 addition). Google (map) is blocked on both.
// Writes <outdir>/<page>-<w>-<step>-o.png / -s.png and <outdir>/meta-<w>.json.
const { chromium } = require('playwright'); const fs = require('fs');
const [,, OUT, WS, ONLY] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const ORIG = 'https://www.apollocorp.com', STG = 'https://apollo-corp-v2.webflow.io/';
const GOTHAM = process.env.GOTHAM; // local copy of the published GothamMedium.ttf (fastly host is blocked here)
// BOOTSTRAP: local bootstrap.min.css 3.3.7 from the npm package (see prep)
const PAGES = [['home', '/index.html', ''], ['about', '/about.html', 'about'], ['products', '/products.html', 'products'],
  ['liquid-soap', '/liquid-soap.html', 'liquid-soap-sanitizers'], ['body-wash', '/body-wash.html', 'body-wash'],
  ['hair-care', '/hair-care.html', 'hair-care'], ['skin-care', '/skin-care.html', 'skin-care'],
  ['specialty-bath', '/specialty-bath.html', 'specialty-bath'], ['kids-baby', '/kids-bath.html', 'kids-baby'],
  ['nutraceuticals', '/nutraceuticals.html', 'nutraceuticals'], ['gift-seasonal', '/gift-seasonal.html', 'gift-seasonal'],
  ['msds', '/msds-information.html', 'msds-information'], ['services', '/services.html', 'services'],
  ['research', '/research.html', 'research-development'], ['distribution', '/distribution.html', 'distribution'],
  ['mission', '/mission.html', 'mission'], ['commitments', '/commitment.html', 'our-commitments'],
  ['animal-testing', '/animal-testing.html', 'animal-testing'], ['green', '/green.html', 'green-initiative'],
  ['offices', '/location.html', 'offices-locations'], ['privacy', '/privacy.html', 'privacy'],
  ['careers', '/careers.html', 'careers'], ['compliance', '/compliance.html', 'compliance']];
const P = ONLY ? PAGES.filter(x => ONLY.split(',').includes(x[0])) : PAGES;
const H = 900, STEP = 800;
const NOJSSOR = () => {
  let real;
  Object.defineProperty(window, '$JssorSlider$', { configurable: true,
    get() { return real; },
    set(v) { real = function (id, o) { if (o) o.$AutoPlay = false; return new v(id, o); }; Object.assign(real, v); real.prototype = v.prototype; } });
};
async function prep(ctx) {
  // Our Commitments (original) loads Bootstrap 3.3.7 from cdn.jsdelivr.net, which this sandbox blocks: serve the same
  // file from the npm package (sha384 equals the page's integrity attribute)
  if (process.env.BOOTSTRAP) await ctx.route(/cdn\.jsdelivr\.net\/npm\/bootstrap@3\.3\.7\/dist\/css\/bootstrap\.min\.css/, r => r.fulfill({ path: process.env.BOOTSTRAP, contentType: 'text/css', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route(/google-analytics|googletagmanager|www\.google\.com|maps\.google|gstatic\.com\/maps/, r => r.abort());
  await ctx.route(/webflow-files-prod\.global\.ssl\.fastly\.net/, r => {
    const u = r.request().url(), m = u.match(/-(CenturyGothic\w*)\.woff2/);
    if (m) return r.fulfill({ path: '/home/user/shiftolic/apollo/source/www.apollocorp.com/fonts/' + m[1] + '.woff2', contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } });
    if (GOTHAM && /GothamMedium[^/]*\.ttf/.test(u)) return r.fulfill({ path: GOTHAM, contentType: 'font/ttf', headers: { 'access-control-allow-origin': '*' } });
    return r.abort();
  });
}
async function shoot(p, url, isOrig, tag, w) {
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  if (!isOrig) { await p.locator('.hero-pause').first().click({ timeout: 3000 }).catch(() => {}); await p.mouse.move(1, 1); }
  if (!isOrig) await p.addStyleTag({ content: '.w-webflow-badge{display:none!important}.hero-pause{visibility:hidden!important}' });
  await p.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await document.fonts.ready; });
  // warm up: scroll to the bottom and back (fade-ins, lazy images, parallax init)
  const sh0 = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < sh0; y += 600) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(120); }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(700);
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))));
  await p.mouse.move(1, 1);
  const m = await p.evaluate(() => {
    const ft = document.querySelector('footer, .site-footer, #footer'); const fr = ft ? ft.getBoundingClientRect() : null;
    return { sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      footerTop: fr ? Math.round(fr.top + scrollY) : null };
  });
  m.steps = 0;
  for (let y = 0; ; y += STEP) {
    const yy = Math.min(y, Math.max(m.sh - H, 0));
    await p.evaluate(y => window.scrollTo(0, y), yy); await p.waitForTimeout(450);
    await p.screenshot({ path: `${OUT}/${tag}-${w}-${String(m.steps).padStart(2, '0')}-${isOrig ? 'o' : 's'}.png` });
    m.steps++;
    if (yy >= m.sh - H) break;
  }
  return m;
}
(async () => {
  const b = await chromium.launch();
  for (const w of WS.split(',').map(Number)) {
    const meta = {};
    for (const [tag, ou, slug] of P) {
      const co = await b.newContext({ viewport: { width: w, height: H } }); await prep(co); await co.addInitScript(NOJSSOR);
      const po = await co.newPage(); const mo = await shoot(po, ORIG + ou, true, tag, w); await co.close();
      const cs = await b.newContext({ viewport: { width: w, height: H } }); await prep(cs);
      const ps = await cs.newPage(); const ms = await shoot(ps, STG + slug + '?c=' + Date.now(), false, tag, w); await cs.close();
      meta[tag] = { o: mo, s: ms }; process.stdout.write(`${tag}-${w} `);
    }
    fs.writeFileSync(`${OUT}/meta-${w}.json`, JSON.stringify(meta, null, 1));
  }
  await b.close(); console.log('\ndone');
})();
