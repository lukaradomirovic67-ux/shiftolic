// Sketch only (nothing saved in Webflow): Home "Four ways" on phone with the card deck and the text merged into one card.
// The deck is stretched behind the text block (same cards, same shuffle on tab change); the text sits on the front card in white.
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io'; const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const BASE = '.home-ways_layout *{transition:none!important;animation:none!important}.w-webflow-badge{display:none!important}[data-reveal],[data-reveal-early],[data-reveal-stagger]>*,[data-reveal-early-stagger]>*{opacity:1!important;transform:none!important;filter:none!important}';
const MERGE = `@media (max-width:767px){
.home-ways_content{position:relative;row-gap:0!important;margin-top:14px}
.home-ways_deck{position:absolute!important;left:0!important;top:0!important;right:0!important;bottom:0!important;inset:0!important;max-width:none!important;aspect-ratio:auto!important;height:auto!important;align-self:stretch!important;width:auto!important;z-index:0;margin:0!important}
.home-ways_card{left:0!important;top:0!important;width:100%!important;height:100%!important;border-radius:22px;overflow:hidden}
.home-ways_card-content{display:none!important}
.home-ways_card-icon svg{width:100%!important;height:42%!important;top:auto!important;bottom:0!important;opacity:.55}
.home-ways_panels{position:relative;z-index:1;padding:28px 22px 30px}
.home-ways_panel,.home-ways_panel *{color:#fff!important}
.home-ways_panel-text{opacity:.78}
.home-ways_list-item{border-color:rgba(255,255,255,.18)!important;padding-top:14px!important;padding-bottom:14px!important}
.home-ways_list{border-color:rgba(255,255,255,.18)!important}
.home-ways_panel{row-gap:28px!important}
.home-ways_stats *{opacity:1}
.home-ways_panel .arrow-link_icon{border-color:rgba(255,255,255,.5)!important}
}`;
(async () => { const b = await chromium.launch(); const res = {};
  for (const [vn, css] of [['now', ''], ['merge', MERGE]]) for (const tab of [0, 1]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    await p.goto(B + '/?w2=' + Date.now(), { waitUntil: 'load' }); await p.addStyleTag({ content: BASE + css });
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 110)); } scrollTo(0, 0); });
    if (tab) { const t = await p.$$('.home-ways_tab'); await t[tab].tap(); }
    await p.waitForTimeout(2200);
    const box = await p.evaluate(() => { const e = document.querySelector('section.section_home-ways'); const r = e.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; });
    await p.screenshot({ path: `${OUT}/ways-${vn}-tab${tab}.png`, fullPage: true, clip: { x: 0, y: box.y, width: 390, height: box.h } });
    res[`${vn} tab${tab}`] = Math.round(box.h); console.log(vn, tab, Math.round(box.h)); await ctx.close(); }
  fs.writeFileSync(`${OUT}/heights.json`, JSON.stringify(res)); await b.close(); })();
