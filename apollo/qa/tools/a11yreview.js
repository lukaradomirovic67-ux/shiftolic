// Manual-review helper: for every staging page, saves what a screen reader gets.
// Output per page: <out>/<slug>.yml (Playwright ARIA snapshot = reading order, names, roles)
// and <out>/review.json (title, lang, headings, images with alt, links with names/targets, buttons).
// Usage: node qa/tools/a11yreview.js <outDir> [width]
const { chromium } = require('playwright');
const fs = require('fs');
const fontroute = require('./fontroute.js');
const SITE = 'https://apollo-corp-v2.webflow.io';
const SLUGS = ['', 'about', 'products', 'liquid-soap-sanitizers', 'body-wash', 'hair-care', 'skin-care', 'specialty-bath', 'kids-baby', 'nutraceuticals', 'gift-seasonal', 'msds-information', 'services', 'research-development', 'distribution', 'mission', 'our-commitments', 'animal-testing', 'green-initiative', 'offices-locations', 'privacy', 'careers', 'compliance', 'accessibility', 'accessibility-policy', 'multi-year-accessibility-plan', 'site-map'];
(async () => {
  const out = process.argv[2], W = +(process.argv[3] || 1280);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const all = {};
  for (const slug of SLUGS) {
    const p = await b.newPage({ viewport: { width: W, height: 900 } }); await fontroute(p);
    await p.goto(`${SITE}/${slug}`, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(1200);
    const snap = await p.locator('body').ariaSnapshot();
    fs.writeFileSync(`${out}/${slug || 'home'}.yml`, snap);
    all[slug || 'home'] = await p.evaluate(() => {
      const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
      const hidden = el => !!el.closest('[aria-hidden="true"],[inert]');
      const txt = el => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
      const name = el => (el.getAttribute('aria-label') || txt(el) || (el.querySelector('img') && el.querySelector('img').alt) || el.getAttribute('title') || '').trim();
      return {
        title: document.title, lang: document.documentElement.lang,
        headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')].filter(h => !hidden(h)).map(h => `${h.tagName}${vis(h) ? '' : ' (not visible)'}: ${txt(h)}`),
        landmarks: [...document.querySelectorAll('header,nav,main,footer,aside,[role=banner],[role=navigation],[role=main],[role=contentinfo],[role=region],section[aria-label],section[aria-labelledby]')].filter(e => !hidden(e)).map(e => `${e.tagName.toLowerCase()}${e.getAttribute('role') ? '[role=' + e.getAttribute('role') + ']' : ''}${e.getAttribute('aria-label') ? ' "' + e.getAttribute('aria-label') + '"' : ''}`),
        images: [...document.querySelectorAll('img,[role=img],svg')].filter(i => !hidden(i) && (i.tagName !== 'svg' || i.getAttribute('role') === 'img')).map(i => ({ src: (i.currentSrc || i.src || '').split('/').pop(), alt: i.getAttribute('alt'), label: i.getAttribute('aria-label'), role: i.getAttribute('role'), visible: vis(i), w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height) })),
        bgImages: [...document.querySelectorAll('section,div,a')].filter(e => !hidden(e) && vis(e) && /url\(/.test(getComputedStyle(e).backgroundImage) && e.getBoundingClientRect().width > 200).map(e => ({ cls: e.className, bg: getComputedStyle(e).backgroundImage.split('/').pop().slice(0, 60), role: e.getAttribute('role'), label: e.getAttribute('aria-label') })),
        links: [...document.querySelectorAll('a[href]')].filter(a => !hidden(a)).map(a => ({ name: name(a), text: txt(a), href: a.getAttribute('href'), target: a.target || '', visible: vis(a) })),
        buttons: [...document.querySelectorAll('button,[role=button]')].filter(x => !hidden(x)).map(x => ({ name: name(x), expanded: x.getAttribute('aria-expanded'), pressed: x.getAttribute('aria-pressed'), visible: vis(x) })),
      };
    });
    console.log(slug || 'home', all[slug || 'home'].headings.length, 'h', all[slug || 'home'].links.length, 'links', all[slug || 'home'].images.length, 'img');
    await p.close();
  }
  fs.writeFileSync(`${out}/review.json`, JSON.stringify(all, null, 1));
  await b.close();
})();
