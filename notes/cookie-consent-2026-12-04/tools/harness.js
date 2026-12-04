// Cookie consent tests (04.12.2026). Run from this folder: node t1.js (region matrix), t3.js (one page_view per region delay),
// t5.js (buttons, settings, keyboard, withdrawal), t8.js (screenshots into ./shots), tall.js (all audit URLs).
// Shared helpers: inject consent code into staging HTML, fake Cloudflare region, count GA hits.
const fs = require('fs');
const S = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
// Default: test the published staging as is (NOINJECT=1 behaviour). Set HEADF and FOOTF to code files to inject them instead.
const INJECT = !!(process.env.HEADF && process.env.FOOTF) && process.env.NOINJECT !== '1';
const HEAD = INJECT ? fs.readFileSync(process.env.HEADF, 'utf8') : '';
const FOOT = INJECT ? fs.readFileSync(process.env.FOOTF, 'utf8') : '';
async function setup(ctx, { loc = 'DE', traceDelay = 0, traceFail = false } = {}) {
  const hits = [];
  if (INJECT) await ctx.route(u => u.host === new URL(S).host && !/\.(js|css|png|jpg|webp|svg|woff2?|avif|json|xml)$/.test(u.pathname) && !u.pathname.startsWith('/cdn-cgi') && !u.pathname.match(/^\/[A-Za-z0-9_-]{20,}\//), async (route) => {
    const req = route.request();
    if (req.resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    let body = await res.text();
    if (!body.includes('Nues site head (minified)')) throw new Error('head marker missing');
    body = body.replace('<!-- Nues site head (minified)', HEAD + '\n<!-- Nues site head (minified)');
    body = body.replace(/<\/body>/, FOOT + '\n</body>');
    route.fulfill({ response: res, body, headers: { ...res.headers(), 'content-type': 'text/html; charset=utf-8' } });
  });
  await ctx.route('**/cdn-cgi/trace*', async (route) => {
    if (traceDelay) await new Promise(r => setTimeout(r, traceDelay));
    if (traceFail) return route.fulfill({ status: 503, body: '' });
    route.fulfill({ status: 200, contentType: 'text/plain', body: `fl=1\nh=x\nip=1.2.3.4\nts=1\nvisit_scheme=https\nuag=x\ncolo=FRA\nsliver=none\nhttp=http/2\nloc=${loc}\ntls=TLSv1.3\nsni=plaintext\nwarp=off\ngateway=off\nrbi=off\nkex=X25519\n` });
  });
  ctx.on('request', r => {
    const u = r.url();
    if (/[?&]tid=G-NNTMD9FV5D/.test(u) || /\/g\/collect/.test(u) || (r.postData() || '').includes('tid=G-NNTMD9FV5D')) {
      const all = u + '\n' + (r.postData() || '');
      const ens = [...all.matchAll(/(?:^|[&?\n])en=([a-z_]+)/g)].map(m => m[1]);
      hits.push({ url: u.slice(0, 120), ens, gcs: (/[?&]gcs=([^&]+)/.exec(u) || [])[1] });
    }
  });
  return hits;
}
const gaCookies = async ctx => (await ctx.cookies()).filter(c => /^_ga/.test(c.name)).map(c => c.name + '@' + c.domain);
const consentCookie = async ctx => ((await ctx.cookies()).find(c => c.name === 'nues_consent') || {}).value || null;
const vis = (page, sel) => page.evaluate(s => [...document.querySelectorAll(s)].map(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none'), sel);
module.exports = { S, setup, gaCookies, consentCookie, vis };
