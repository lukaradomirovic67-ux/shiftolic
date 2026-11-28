// Top 1150 px of the page without resizing the viewport (svh/vh stay as on a 390x844 phone).
const { chromium } = require('playwright');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const CASE_RULE = /\.reveal-on \.cs-hero \.cs-shots:has\(\.cs-shot\.is-side \.cs-shot_img:not\(\.w-dyn-bind-empty\)\):is\(\[data-reveal-stagger\],\[data-reveal-early-stagger\]\):not\(\.is-revealed\)>\*\{opacity:1\}/;
const OW_CSS = '<style>@media (max-width:767px){.ow-hero_content{padding-top:0!important;padding-bottom:0!important}}</style>';
const CS_CSS = '<style>@media (max-width:767px){.cs-stats{grid-template-columns:1fr 1fr!important}}</style>';
const before = { ourwork: h => h.replace('</head>', OW_CSS + '</head>'), ballerine: h => h.replace(CASE_RULE, '').replace('</head>', CS_CSS + '</head>'), shiftolic: h => h.replace('</head>', CS_CSS + '</head>'), veyor: h => h.replace('</head>', CS_CSS + '</head>') };
const P = { ourwork: '/our-work', ballerine: '/our-work/ballerine', shiftolic: '/our-work/shiftolic', veyor: '/our-work/veyor-digital' };
(async () => { const b = await chromium.launch();
  for (const [n, path] of Object.entries(P)) for (const mode of ['before', 'after']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    if (mode === 'before') await p.route(u => u.pathname === path && u.host.endsWith('webflow.io'), async r => { const res = await r.fetch(); r.fulfill({ response: res, body: before[n](await res.text()) }); });
    await p.goto(B + path + '?cmp=' + Date.now(), { waitUntil: 'load' });
    // scroll a little and back so below-the-fold reveals near the top have run, like a visitor glancing down
    await p.waitForTimeout(3000); await p.mouse.wheel(0, 320); await p.waitForTimeout(1500); await p.mouse.wheel(0, -320); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${n}-${mode}-tall.png`, fullPage: true, clip: { x: 0, y: 0, width: 390, height: 1150 } });
    await ctx.close(); }
  await b.close(); })();
