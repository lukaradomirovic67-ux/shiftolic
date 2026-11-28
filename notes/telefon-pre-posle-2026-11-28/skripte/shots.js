// Phone before/after (390x844, DPR 2). "before" = live staging with the 27-28.11 changes taken out again in the browser
// (old head code from the backups, old Webflow style values from backup/phone-layout-2026-11-28/styles-before.json).
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const HOME_BLOCK = /<style>\s*\/\* Home hero background on phones \(28\.11\.2026[\s\S]*?<\/style>/;
const RES_RULE = /@media \(max-width:767px\)\{\.res-hero>img\.image-cover\{content:url\("data:image\/avif;base64,[^"]*"\)\}\}/;
const CASE_RULE = /\.reveal-on \.cs-hero \.cs-shots:has\(\.cs-shot\.is-side \.cs-shot_img:not\(\.w-dyn-bind-empty\)\):is\(\[data-reveal-stagger\],\[data-reveal-early-stagger\]\):not\(\.is-revealed\)>\*\{opacity:1\}/;
const OW_CSS = '<style>@media (max-width:767px){.ow-hero_content{padding-top:0!important;padding-bottom:0!important}}</style>';
const CS_CSS = '<style>@media (max-width:767px){.cs-stats{grid-template-columns:1fr 1fr!important}}</style>';
const before = {
  home: h => { if (!HOME_BLOCK.test(h)) throw 'home block not found'; return h.replace(HOME_BLOCK, ''); },
  resources: h => { if (!RES_RULE.test(h)) throw 'res rule not found'; return h.replace(RES_RULE, ''); },
  ourwork: h => h.replace('</head>', OW_CSS + '</head>'),
  ballerine: h => { if (!CASE_RULE.test(h)) throw 'case rule not found'; return h.replace(CASE_RULE, '').replace('</head>', CS_CSS + '</head>'); },
  shiftolic: h => h.replace('</head>', CS_CSS + '</head>'),
  veyor: h => h.replace('</head>', CS_CSS + '</head>'),
};
const P = { home: '/', resources: '/resources', ourwork: '/our-work', ballerine: '/our-work/ballerine', shiftolic: '/our-work/shiftolic', veyor: '/our-work/veyor-digital' };
const H = +(process.env.H || 1100);
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [n, path] of Object.entries(P)) for (const mode of ['before', 'after']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(n + ' ' + mode + ' ' + e.message.slice(0, 80)));
    if (mode === 'before') await p.route(u => u.pathname === path && u.host.endsWith('webflow.io'), async r => { const res = await r.fetch(); r.fulfill({ response: res, body: before[n](await res.text()) }); });
    await p.goto(B + path + '?cmp=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(4500);
    await p.screenshot({ path: `${n}-${mode}.png` });
    // taller view of the top (first screen + a bit) to show what moved below the fold
    await p.setViewportSize({ width: 390, height: H }); await p.waitForTimeout(800);
    await p.screenshot({ path: `${n}-${mode}-tall.png` });
    await ctx.close(); }
  console.log('JS errors:', errs.length, errs.slice(0, 5)); await b.close(); })();
