// Sketch only: opens www.nues.agency as an EU visitor, opens Cookie settings and changes the page IN THE BROWSER
// (nothing is saved to Webflow): "Cookies used" lists with the cookies from our Cookie Policy, a Reject all button
// (same action as Decline on the banner) and a soft glow on the switch when it is on. Screenshots go next to this folder.
const { chromium } = require('playwright');
const OUT = __dirname + '/..';
const W = 'https://www.nues.agency';
const trace = loc => `fl=1\nh=x\nip=1.2.3.4\nts=1\ncolo=FRA\nloc=${loc}\n`;
const CSS = `
.cookie-modal_item{flex-wrap:wrap}
.sk-used{flex:0 0 100%;margin-top:4px}
.sk-used_btn{display:inline-flex;align-items:center;gap:8px;padding:8px 0;border:0;background:none;font:inherit;font-size:14px;font-weight:500;color:#0d1928;cursor:pointer}
.sk-used_count{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 7px;border-radius:11px;background:#f1f4f1;border:1px solid #e3eae6;font-size:12px;color:#4a5a52}
.sk-used_chev{width:12px;height:12px;transition:transform .3s}.sk-used.is-open .sk-used_chev{transform:rotate(180deg)}
.sk-table{display:none;margin-top:6px;border:1px solid #e3eae6;border-radius:14px;overflow:hidden;background:#fbfaf7;font-size:14px;line-height:1.3}
.sk-used.is-open .sk-table{display:block}
.sk-row{display:grid;grid-template-columns:1.5fr 1fr .9fr;gap:12px;padding:12px 16px;border-top:1px solid #e3eae6;color:#4a5a52}
.sk-row.is-head{border-top:0;background:#f4f5f1;font-size:13px;font-weight:500}
.sk-row b{font-weight:500;color:#0d1928;word-break:break-all}
.cookie-modal_toggle.is-on{box-shadow:0 0 0 6px rgba(91,211,169,.18),0 8px 18px -6px rgba(31,107,74,.45)}
.cookie-modal_actions .sk-save{margin-right:auto}
[data-cookie="modal"] .cookie-modal_actions{position:sticky;z-index:2;background:#fff}
@media (min-width:768px){[data-cookie="modal"] .cookie-modal_actions{display:flex!important;justify-content:flex-end;gap:12px}[data-cookie="modal"] .cookie-modal_actions .cookie-button{flex:0 0 auto;min-width:146px}}
@media (max-width:767px){[data-cookie="modal"] .cookie-modal_actions{display:grid!important;grid-template-columns:1fr 1fr!important;grid-auto-flow:row!important;gap:10px 8px}[data-cookie="modal"] .cookie-modal_actions .sk-save{grid-column:1 / -1!important;order:3;margin:0!important}
.sk-row{grid-template-columns:1.3fr 1fr .9fr;padding:11px 12px;gap:8px;font-size:13px}}
`;
const chev = '<svg class="sk-used_chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5l3 3 3-3"/></svg>';
const block = (rows, open) => `<div class="sk-used${open ? ' is-open' : ''}"><button class="sk-used_btn" type="button">Cookies used <span class="sk-used_count">${rows.length}</span>${chev}</button>
<div class="sk-table"><div class="sk-row is-head"><span>Name</span><span>Provider</span><span>Expiry</span></div>${rows.map(r => `<div class="sk-row"><b>${r[0]}</b><span>${r[1]}</span><span>${r[2]}</span></div>`).join('')}</div></div>`;
async function shot(b, { name, w, h, phone, openNec, openAna, on }) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: !!phone, hasTouch: !!phone });
  await c.route('**/cdn-cgi/trace*', r => r.fulfill({ status: 200, contentType: 'text/plain', body: trace('DE') }));
  await c.route(/google|challenges\.cloudflare/, r => r.abort());
  const p = await c.newPage();
  await p.goto(W + '/', { waitUntil: 'networkidle' }); await p.waitForSelector('[data-cookie="banner"]', { state: 'visible' }); await p.waitForTimeout(1200);
  if (name.startsWith('banner')) { await p.screenshot({ path: `${OUT}/${name}.png` }); await c.close(); return; }
  await p.click('[data-cookie="banner"] [data-cookie="open-settings"]'); await p.waitForTimeout(900);
  if (on) { await p.click('[data-cookie="toggle-analytics"]'); await p.waitForTimeout(500); }
  await p.evaluate(({ CSS, nec, ana, openNec, openAna }) => {
    const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    const items = document.querySelectorAll('.cookie-modal_item');
    items[0].insertAdjacentHTML('beforeend', nec.replace('sk-used', 'sk-used' + (openNec ? ' is-open' : '')));
    items[1].insertAdjacentHTML('beforeend', ana.replace('sk-used', 'sk-used' + (openAna ? ' is-open' : '')));
    const act = document.querySelector('[data-cookie="modal"] .cookie-modal_actions');
    act.querySelector('[data-cookie="save"]').classList.add('sk-save');
    act.querySelector('[data-cookie="accept"]').insertAdjacentHTML('beforebegin', '<button class="cookie-button is-primary" type="button">Reject all</button>');
    { const d = document.querySelector('.cookie-modal_dialog'), pb = parseFloat(getComputedStyle(d).paddingBottom), a = act, ap = parseFloat(getComputedStyle(a).paddingBottom);
      a.style.bottom = (-pb) + 'px'; a.style.paddingBottom = (ap + pb) + 'px'; a.style.marginBottom = (-pb) + 'px'; }
    document.querySelectorAll('.sk-used_btn').forEach(x => x.addEventListener('click', () => x.parentElement.classList.toggle('is-open')));
  }, { CSS, nec: block([['nues_consent', 'Nues', '12 months'], ['_cfuvid', 'Cloudflare', 'Session']], false), ana: block([['_ga', 'Google', '2 years'], ['_ga_NNTMD9FV5D', 'Google', '2 years']], false), openNec, openAna });
  await p.waitForTimeout(500);
  const info = await p.evaluate(() => { const d = document.querySelector('.cookie-modal_dialog'); const btns = [...document.querySelectorAll('[data-cookie="modal"] .cookie-modal_actions button')].map(x => x.textContent.trim() + ':' + (x.scrollWidth > x.clientWidth ? 'CLIPPED' : 'ok') + ':' + Math.round(x.getBoundingClientRect().width)); return { scroll: d.scrollHeight + '/' + d.clientHeight, btns, overflowX: document.documentElement.scrollWidth > innerWidth }; });
  console.log(name, JSON.stringify(info));
  await p.screenshot({ path: `${OUT}/${name}.png` });
  if (phone) { await p.evaluate(() => { const d = document.querySelector('.cookie-modal_dialog'); d.scrollTop = d.scrollHeight; }); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/${name}-dole.png` }); }
  await c.close();
}
(async () => {
  const b = await chromium.launch();
  await shot(b, { name: 'desktop-1-zatvoreno', w: 1440, h: 1000 });
  await shot(b, { name: 'desktop-2-otvoreno', w: 1440, h: 1000, openNec: true, openAna: true, on: true });
  await shot(b, { name: 'telefon-375', w: 375, h: 812, phone: true, openNec: true, on: true });
  await b.close();
})();
