// Record the first seconds of loading (phone 390x844) before vs after, to show fade+slide vs slide only.
const { chromium } = require('playwright');
const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const HOME_BLOCK = /<style>\s*\/\* Home hero background on phones \(28\.11\.2026[\s\S]*?<\/style>/;
const CASE_RULE = /\.reveal-on \.cs-hero \.cs-shots:has\(\.cs-shot\.is-side \.cs-shot_img:not\(\.w-dyn-bind-empty\)\):is\(\[data-reveal-stagger\],\[data-reveal-early-stagger\]\):not\(\.is-revealed\)>\*\{opacity:1\}/;
const CS_CSS = '<style>@media (max-width:767px){.cs-stats{grid-template-columns:1fr 1fr!important}}</style>';
const before = { home: h => h.replace(HOME_BLOCK, ''), ballerine: h => h.replace(CASE_RULE, '').replace('</head>', CS_CSS + '</head>') };
const P = { home: '/', ballerine: '/our-work/ballerine' };
const off = {};
(async () => { const b = await chromium.launch();
  for (const [n, path] of Object.entries(P)) for (const mode of ['before', 'after']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, recordVideo: { dir: 'vid/tmp', size: { width: 390, height: 844 } } });
    const t0 = Date.now(); const p = await ctx.newPage();
    if (mode === 'before') await p.route(u => u.pathname === path && u.host.endsWith('webflow.io'), async r => { const res = await r.fetch(); r.fulfill({ response: res, body: before[n](await res.text()) }); });
    await p.setContent('<html><body style="margin:0;background:#fff"><div id=w style="height:100vh"></div><script>let i=0;setInterval(()=>{w.style.background=(i++%2)?"#fff":"#fefefe"},40)</script></body></html>'); await p.waitForTimeout(800); // white frames first, so the first paint can be found in the video
    const t1 = Date.now();
    await p.goto(B + path + '?v=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(4000);
    const v = p.video(); await ctx.close(); const f = await v.path();
    fs.renameSync(f, `vid/${n}-${mode}.webm`); off[`${n}-${mode}`] = (t1 - t0) / 1000; }
  fs.writeFileSync('vid/offsets.json', JSON.stringify(off)); console.log(off); await b.close(); })();
