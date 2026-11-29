// Full QA crawl (written 28.11.2026, rerun 29.11.2026). Every page at phone 360/390/430, tablet 768 and desktop 1440.
// Per page: top-level sections (height, empty space at top/bottom and largest empty gap inside), horizontal overflow,
// clipped text, small text, small tap targets, distorted/soft images, unrevealed elements, placeholder text, head tags, links.
const { chromium } = require('playwright'); const fs = require('fs');
const B = 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const paths = fs.readFileSync('paths43.txt', 'utf8').split('\n').filter(Boolean);
const VPS = [
  { n: 'p390', w: 390, h: 844, m: true, dpr: 2, full: true, shot: true },
  { n: 'p360', w: 360, h: 740, m: true, dpr: 2 },
  { n: 'p430', w: 430, h: 932, m: true, dpr: 2 },
  { n: 't768', w: 768, h: 1024, m: true, dpr: 2 },
  { n: 'd1440', w: 1440, h: 900, m: false, dpr: 1, full: true },
];
const EVAL = (full) => {
  const vw = document.documentElement.clientWidth, vh = innerHeight, sy = scrollY;
  const desc = e => (e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : '')).slice(0, 70);
  const vis = e => { for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; } return true; };
  const main = document.querySelector('main'), foot = document.querySelector('footer');
  const tops = [...(main ? main.children : []), ...(foot ? foot.children : [])].filter(e => e.getBoundingClientRect().height > 0 && !['SCRIPT', 'STYLE'].includes(e.tagName));
  // content boxes: text runs, media, form controls, and boxes with their own background/border (cards), minus full-section backgrounds
  const content = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? 1 : 2 });
  for (let n; (n = tw.nextNode());) { const el = n.parentElement; if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName) || !vis(el)) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 0 && q.height > 0 && q.right > 0 && q.left < vw) content.push({ t: q.top + sy, b: q.bottom + sy, k: 'text' }); }
  for (const el of document.querySelectorAll('img,svg,video,iframe,canvas,input,textarea,select,button,picture,[style*="background-image"]')) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue; const q = el.getBoundingClientRect(); if (q.width < 2 || q.height < 2 || q.right <= 0 || q.left >= vw || !vis(el)) continue;
    const cs = getComputedStyle(el); const sec = tops.find(s => s.contains(el)); const sr = sec && sec.getBoundingClientRect();
    if (sr && cs.position === 'absolute' && q.width >= sr.width * 0.6 && q.height >= sr.height * 0.5) continue; // section background picture
    if (el.closest('.w-webflow-badge')) continue;
    content.push({ t: q.top + sy, b: q.bottom + sy, k: el.tagName.toLowerCase() }); }
  for (const el of document.querySelectorAll('main *, footer *')) { const cs = getComputedStyle(el); const hasBox = (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || cs.boxShadow !== 'none' || cs.backgroundImage !== 'none';
    if (!hasBox) continue; const q = el.getBoundingClientRect(); if (q.width < 8 || q.height < 8 || q.right <= 0 || q.left >= vw) continue; const sec = tops.find(s => s === el || s.contains(el)); if (!sec || sec === el) continue; const sr = sec.getBoundingClientRect(); if (q.height >= sr.height * 0.9 || (cs.position === 'absolute' && q.width >= sr.width * 0.6 && q.height >= sr.height * 0.5)) continue; if (!vis(el)) continue;
    content.push({ t: q.top + sy, b: q.bottom + sy, k: 'box' }); }
  const sections = tops.map(s => { const r = s.getBoundingClientRect(); const T = r.top + sy, Bt = r.bottom + sy;
    const iv = content.filter(c => c.b > T + 1 && c.t < Bt - 1).map(c => [Math.max(c.t, T), Math.min(c.b, Bt)]).sort((a, b) => a[0] - b[0]);
    let gap = 0, gapAt = 0, cur = null; for (const [a, b] of iv) { if (!cur) cur = [a, b]; else if (a > cur[1]) { if (a - cur[1] > gap) { gap = a - cur[1]; gapAt = cur[1] - T; } cur = [a, b]; } else cur[1] = Math.max(cur[1], b); }
    const first = iv.length ? iv[0][0] - T : r.height, last = iv.length ? Bt - Math.max(...iv.map(x => x[1])) : r.height;
    const cs = getComputedStyle(s);
    return { sel: desc(s), top: Math.round(T), h: Math.round(r.height), screens: +(r.height / vh).toFixed(2), padT: Math.round(parseFloat(cs.paddingTop)), padB: Math.round(parseFloat(cs.paddingBottom)), emptyTop: Math.round(first), emptyBottom: Math.round(last), maxGap: Math.round(gap), gapAt: Math.round(gapAt), minH: cs.minHeight }; });
  const over = document.documentElement.scrollWidth - vw;
  const wide = over > 0 ? [...document.querySelectorAll('body *')].filter(e => { const b = e.getBoundingClientRect(); return b.right > vw + 1 && b.width > 0 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 4).map(desc) : [];
  const res = { vw, vh, docH: document.documentElement.scrollHeight, sections, over, wide };
  if (!full) return res;
  // clipped text: text element narrower than its text, with overflow hidden/clip
  res.clipped = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,a,span,li,button,label,div')].filter(e => { if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return false; const cs = getComputedStyle(e); if (!['hidden', 'clip'].includes(cs.overflowX) && !['hidden', 'clip'].includes(cs.overflow)) return false; if (cs.textOverflow === 'ellipsis' && false) return false; const q = e.getBoundingClientRect(); return q.width > 0 && vis(e) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4) && q.left >= -1 && q.right <= vw + 1; }).slice(0, 8).map(e => desc(e) + ' "' + e.textContent.trim().slice(0, 40) + '" ' + e.scrollWidth + '/' + e.clientWidth + 'w ' + e.scrollHeight + '/' + e.clientHeight + 'h');
  const small = new Map(); const tw2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? 1 : 2 });
  for (let n; (n = tw2.nextNode());) { const el = n.parentElement; if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName) || el.closest('.w-webflow-badge')) continue; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 12 && vis(el) && el.getBoundingClientRect().width > 0) { const k = desc(el) + ' ' + fs + 'px'; if (!small.has(k)) small.set(k, n.textContent.trim().slice(0, 30)); } }
  res.smallText = [...small].slice(0, 12).map(([k, v]) => k + ' "' + v + '"');
  const tap = new Map(); for (const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button]')) { const q = e.getBoundingClientRect(); if (!q.width || !vis(e) || e.closest('.w-webflow-badge')) continue; if ((q.width < 24 || q.height < 24) && q.left >= 0 && q.right <= vw) { const k = desc(e); if (!tap.has(k)) tap.set(k, Math.round(q.width) + '×' + Math.round(q.height) + ' "' + (e.textContent.trim() || e.getAttribute('aria-label') || '').slice(0, 24) + '"'); } }
  res.smallTap = [...tap].slice(0, 12).map(([k, v]) => k + ' ' + v);
  res.images = [...document.images].filter(i => i.offsetParent && i.complete && i.naturalWidth && vis(i)).map(i => { const q = i.getBoundingClientRect(); const cs = getComputedStyle(i); const nr = i.naturalWidth / i.naturalHeight, rr = q.width / q.height;
    return { src: (i.currentSrc || i.src).split('/').pop().slice(0, 60), rw: Math.round(q.width), rh: Math.round(q.height), nw: i.naturalWidth, fit: cs.objectFit, distort: cs.objectFit === 'fill' && q.width > 20 && Math.abs(nr / rr - 1) > 0.04 ? +(nr / rr).toFixed(2) : 0, soft: !i.currentSrc.includes('.svg') && !i.currentSrc.startsWith('data:') && q.width >= 150 && i.naturalWidth < q.width * 1.5 ? +(i.naturalWidth / q.width).toFixed(2) : 0 }; }).filter(x => x.distort || x.soft);
  res.unrevealed = [...document.querySelectorAll('[data-reveal],[data-reveal-early],[data-reveal-stagger],[data-reveal-early-stagger]')].filter(e => !e.classList.contains('is-revealed') && e.getBoundingClientRect().height > 0 && vis(e.parentElement || e)).slice(0, 6).map(desc);
  res.hiddenOpacity = [...document.querySelectorAll('main h1,main h2,main h3,main p,main img,main a')].filter(e => { const q = e.getBoundingClientRect(); if (!q.height) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden') return false; if (+cs.opacity < 0.05) return true; } return false; }).slice(0, 6).map(e => desc(e) + ' "' + (e.textContent || e.alt || '').trim().slice(0, 30) + '"');
  const txt = document.body.innerText;
  res.placeholders = [...new Set((txt.match(/lorem|ipsum|\bTODO\b|\bTBD\b|\[\$?X[^\]]*\]|X,XXX|This is some text|placeholder text|\bundefined\b|\bNaN\b|\{\{|\}\}|No items found|Heading \d|Your text here/gi) || []))];
  const q = s => document.querySelector(s);
  res.head = { title: document.title, desc: (q('meta[name=description]') || {}).content || '', robots: (q('meta[name=robots]') || {}).content || '', canonical: (q('link[rel=canonical]') || {}).href || '', ogImage: (q('meta[property="og:image"]') || {}).content || '', ogTitle: (q('meta[property="og:title"]') || {}).content || '', lang: document.documentElement.lang, h1: [...document.querySelectorAll('h1')].filter(vis).map(h => h.textContent.trim().slice(0, 60)), jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { const j = JSON.parse(s.textContent); return (j['@type'] || (j['@graph'] || []).map(x => x['@type']).join('+')) + ''; } catch (e) { return 'INVALID ' + e.message.slice(0, 40); } }) };
  res.links = [...document.querySelectorAll('a')].filter(a => a.getBoundingClientRect().width > 0 || a.closest('nav,.w-nav,.navbar2_component')).map(a => ({ h: a.getAttribute('href'), t: (a.textContent.trim() || a.getAttribute('aria-label') || (a.querySelector('img') || {}).alt || '').slice(0, 40), tb: a.target === '_blank', rel: a.rel }));
  return res; };
(async () => { const b = await chromium.launch(); const out = {}; const errs = [];
  for (const vp of VPS) {
    const queue = paths.slice(); const worker = async () => { while (queue.length) { const path = queue.shift();
      const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.m, hasTouch: vp.m, deviceScaleFactor: vp.dpr });
      const p = await ctx.newPage(); p.on('pageerror', e => errs.push(vp.n + ' ' + path + ' ' + e.message.slice(0, 100)));
      try { await p.goto(B + path + '?qa28=' + Date.now(), { waitUntil: 'load', timeout: 90000 });
        await p.evaluate(async (st) => { for (let y = 0; y < document.documentElement.scrollHeight; y += st) { scrollTo(0, y); await new Promise(r => setTimeout(r, 160)); } scrollTo(0, document.documentElement.scrollHeight); await new Promise(r => setTimeout(r, 400)); scrollTo(0, 0); }, Math.round(vp.h * 0.6));
        await p.waitForTimeout(2000);
        const r = await p.evaluate(EVAL, !!vp.full); (out[path] = out[path] || {})[vp.n] = r;
        if (vp.shot) await p.screenshot({ path: `shots/${(path.replace(/\//g, '_') || '_home').slice(0, 60)}.png`, fullPage: true, scale: 'css' });
      } catch (e) { errs.push(vp.n + ' ' + path + ' FAIL ' + e.message.slice(0, 100)); }
      await ctx.close(); } };
    await Promise.all([worker(), worker(), worker(), worker()]); console.log(vp.n, 'done', Object.keys(out).length);
  }
  fs.writeFileSync('qa-full.json', JSON.stringify({ errs, out }, null, 1)); console.log('errors', errs.length, errs.slice(0, 8)); await b.close(); })();
