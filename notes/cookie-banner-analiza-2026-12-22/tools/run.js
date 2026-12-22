// Live cookie banner check on www.nues.agency. GA hits are recorded and answered locally (never reach Google).
const { chromium } = require('playwright');
const W = 'https://www.nues.agency';
const OUT = process.argv[2] || '.';
function trace(loc){ return `fl=1\nh=x\nip=1.2.3.4\nts=1\nvisit_scheme=https\nuag=x\ncolo=FRA\nhttp=http/2\nloc=${loc}\ntls=TLSv1.3\n`; }
async function ctxFor(browser, { loc='DE', phone=false, gpc=false, dsf=2 } = {}) {
  const ctx = await browser.newContext(phone ? { viewport:{width:390,height:844}, deviceScaleFactor:dsf, isMobile:true, hasTouch:true, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' } : { viewport:{width:1440,height:900}, deviceScaleFactor:dsf });
  if (gpc) await ctx.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true }));
  const log = { ga: [], third: new Set() };
  await ctx.route('**/cdn-cgi/trace*', r => r.fulfill({ status:200, contentType:'text/plain', body: trace(loc) }));
  await ctx.route(/google-analytics\.com\/(g\/)?collect|analytics\.google\.com\/g\/collect/, r => { const u=r.request().url(); log.ga.push(((/[?&]en=([a-z_]+)/.exec(u)||[])[1]||'?')+' gcs='+((/[?&]gcs=([^&]+)/.exec(u)||[])[1]||'-')); r.fulfill({ status:204, body:'' }); });
  ctx.on('request', q => { const h = new URL(q.url()).host; if (!/nues\.agency$/.test(h)) log.third.add(h); });
  return { ctx, log };
}
const cookies = async ctx => (await ctx.cookies()).map(c => c.name + '@' + c.domain);
module.exports = { W, ctxFor, cookies, chromium };
