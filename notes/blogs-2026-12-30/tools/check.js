// Checks the two new blog posts on staging (or W=...): text against the Word docs (JSON), bullets styled like an existing post,
// Key takeaways split, table of contents, tables (scroll on phone), FAQ, author, no horizontal overflow, no JS errors.
// Screenshots go to the folder above this one.
const { chromium } = require('playwright');
const fs = require('fs');
const W = process.env.W || 'https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io';
const DIR = __dirname + '/..';
const REF = '/blog/webflow-vs-squarespace-in-2026-when-each-one-makes-sense';
const POSTS = [
  { key: 'a', file: 'best-easy-website-builder.json', author: 'Aleksandar Dumic', cols: 5, thumb: 'best-easy-website-builder-share-v2.webp' },
  { key: 'b', file: 'saas-webflow-agency.json', author: 'Danilo Stikovic', cols: 3, thumb: 'saas-webflow-agency-share-v2.webp' },
];
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const norm = s => s.replace(/\s+/g, ' ').trim();
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function open(b, path, { w = 1440, h = 900, phone = false, dsf = 1 } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, isMobile: phone, hasTouch: phone });
  await c.route(/challenges\.cloudflare/, r => r.abort());
  const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(W + path, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '[data-cookie="banner"],[data-cookie="modal"]{display:none!important}' });
  // scroll through so lazy images and reveal animations finish
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
  await p.waitForTimeout(1200);
  return { c, p, errs };
}

const bulletStyle = p => p.evaluate(() => {
  const li = document.querySelector('.bp-rich ul li'); const cs = getComputedStyle(li), be = getComputedStyle(li, '::before');
  return { pad: cs.paddingLeft, fs: cs.fontSize, lh: cs.lineHeight, color: cs.color, mb: cs.marginBottom,
    bContent: be.content, bW: be.width, bH: be.height, bBg: be.backgroundColor, bRad: be.borderRadius, bTop: be.top, bLeft: be.left, bPos: be.position,
    listStyle: getComputedStyle(li.parentNode).listStyleType, ulMb: getComputedStyle(li.parentNode).marginBottom };
});

const inspect = p => p.evaluate(() => {
  const t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const rich = document.querySelector('.bp-rich');
  const cnt = s => rich.querySelectorAll(s).length;
  const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y + scrollY), w: Math.round(b.width), h: Math.round(b.height) }; };
  // bullet dot vertically centred on the first text line
  const align = [...rich.querySelectorAll('ul li')].slice(0, 40).map(li => {
    const range = document.createRange(); range.selectNodeContents(li); const lines = range.getClientRects(); const first = lines[0];
    const lb = li.getBoundingClientRect(), be = getComputedStyle(li, '::before');
    const dotTop = lb.top + parseFloat(be.top), dotMid = dotTop + parseFloat(be.height) / 2;
    return first ? Math.round(dotMid - (first.top + first.height / 2)) : 99;
  });
  const wrap = rich.querySelector('.nues-table-wrap'), shell = rich.querySelector('.bp-table-shell');
  return {
    h1: t(document.querySelector('h1')),
    title: document.title,
    metaDesc: (document.querySelector('meta[name="description"]') || {}).content,
    ogImage: (document.querySelector('meta[property="og:image"]') || {}).content,
    canonical: (document.querySelector('link[rel="canonical"]') || {}).href,
    heroMeta: t(document.querySelector('.bp-hero_meta')),
    heroCat: t(document.querySelector('.bp-hero_cat')),
    heroMedia: (() => { const m = document.querySelector('.bp-hero_media'); if (!m) return null; const i = m.querySelector('img'); return { display: getComputedStyle(m).display, box: r(m), img: i ? { src: i.getAttribute('src'), w: i.naturalWidth, display: getComputedStyle(i).display } : null }; })(),
    tk: [...document.querySelectorAll('[data-bp-tldr] .bp-tk_text')].map(t),
    toc: [...document.querySelectorAll('.bp-toc_link')].map(t),
    counts: { h2: cnt('h2'), h3: cnt('h3'), ul: cnt('ul'), li: cnt('li'), p: cnt('p'), a: cnt('a'), strong: cnt('strong'), blockquote: cnt('blockquote'), u: cnt('u'), emptyP: [...rich.querySelectorAll('p')].filter(x => !t(x)).length, table: cnt('table') },
    links: [...rich.querySelectorAll('a')].map(a => ({ href: a.getAttribute('href'), target: a.target, text: t(a), deco: getComputedStyle(a).textDecorationLine, decoColor: getComputedStyle(a).textDecorationColor })),
    strongStyle: rich.querySelector('strong') ? (s => ({ c: s.color, w: s.fontWeight }))(getComputedStyle(rich.querySelector('strong'))) : null,
    h2Style: (s => ({ fs: s.fontSize, mt: s.marginTop, mb: s.marginBottom }))(getComputedStyle(rich.querySelector('h2'))),
    h3Style: rich.querySelector('h3') ? (s => ({ fs: s.fontSize, mt: s.marginTop, mb: s.marginBottom }))(getComputedStyle(rich.querySelector('h3'))) : null,
    align,
    table: wrap ? { inShell: !!shell, bg: getComputedStyle(wrap).backgroundColor, cols: wrap.querySelectorAll('thead th').length, rows: wrap.querySelectorAll('tbody tr').length,
      scrollW: wrap.scrollWidth, clientW: wrap.clientWidth, role: wrap.getAttribute('role'), tabindex: wrap.getAttribute('tabindex'), more: shell && shell.classList.contains('is-more'),
      firstCellW: getComputedStyle(wrap.querySelector('tbody td')).fontWeight, box: r(wrap) } : null,
    faqQ: [...document.querySelectorAll('[data-bp-faq] .bp-faq_q')].map(t),
    faqA: [...document.querySelectorAll('[data-bp-faq] .bp-faq_a')].map(t),
    faqSchema: (() => { const s = document.querySelector('script[data-bp-faq-schema]'); return s ? JSON.parse(s.textContent).mainEntity.length : 0; })(),
    author: t(document.querySelector('.bp-author')),
    related: [...document.querySelectorAll('.bp-more_item.is-on')].map(x => t(x.querySelector('h3,h4,.blog-card_title') || x)).slice(0, 3),
    overflowX: document.documentElement.scrollWidth - innerWidth,
    wide: [...document.querySelectorAll('.bp-rich *')].filter(e => !e.closest('.nues-table-wrap') && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.tagName + '.' + e.className).slice(0, 5),
    secs: { tk: document.querySelector('[data-bp-tldr]') && r(document.querySelector('[data-bp-tldr]')), rich: r(rich), faq: document.querySelector('[data-bp-faq]') && r(document.querySelector('[data-bp-faq]')), author: document.querySelector('.bp-author') && r(document.querySelector('.bp-author')) },
  };
});

(async () => {
  const b = await chromium.launch();
  // reference post: bullet style that the new posts must match
  const ref = await open(b, REF); const refB = await bulletStyle(ref.p); await ref.c.close();
  const refPh = await open(b, REF, { w: 375, h: 812, phone: true }); const refBPh = await bulletStyle(refPh.p); await refPh.c.close();
  console.log('reference bullet desktop', JSON.stringify(refB)); console.log('reference bullet phone  ', JSON.stringify(refBPh));
  const report = {};
  for (const post of POSTS) {
    const d = JSON.parse(fs.readFileSync(DIR + '/' + post.file, 'utf8'));
    const path = '/blog/' + slug(d.name); d._rt = post.key === 'a' ? 18 : 17;
    // what the content should contain, from the converted Word doc
    const exp = await (async () => { const c = await b.newContext(); const p = await c.newPage(); await p.setContent('<div id=x>' + d.content + '</div>');
      const e = await p.evaluate(() => { const x = document.getElementById('x'); const n = s => x.querySelectorAll(s).length;
        return { h2: n('h2'), h3: n('h3'), ul: n('ul'), li: n('li'), p: n('p'), a: n('a'), strong: n('strong'), h2t: [...x.querySelectorAll('h2')].map(h => h.textContent.trim()), text: x.textContent.replace(/\s+/g, ' ').trim() }; });
      await c.close(); return e; })();
    console.log('\n=== ' + d.name + '  ' + path);
    for (const vp of [{ n: 'desktop', w: 1440, h: 900 }, { n: 'tablet', w: 768, h: 1024 }, { n: 'phone375', w: 375, h: 812, phone: true }, { n: 'phone320', w: 320, h: 640, phone: true }]) {
      const { c, p, errs } = await open(b, path, vp);
      const s = await inspect(p); const bs = await bulletStyle(p);
      report[post.key + '-' + vp.n] = s;
      const tag = `[${vp.n}] `;
      ok(errs.length === 0, tag + 'no JS errors ' + errs.join(' | '));
      ok(s.overflowX <= 0 && s.wide.length === 0, tag + `no horizontal overflow (${s.overflowX}px) ${s.wide.join(', ')}`);
      if (vp.n === 'desktop') {
        ok(s.h1 === d.name, 'H1 = name');
        ok(s.title === d.name + ' | Nues', 'title: ' + s.title);
        ok(s.metaDesc === d['meta-description'], 'meta description');
        ok(s.heroMeta.includes(post.author) && /December 30, 2026/.test(s.heroMeta) && new RegExp(d['_rt'] + ' ?min read').test(s.heroMeta), 'hero meta: ' + s.heroMeta);
        ok(s.heroCat === 'Webflow', 'category pill: ' + s.heroCat);
        ok(norm(s.author).includes(post.author), 'author box: ' + s.author.slice(0, 120));
        ok(JSON.stringify(s.tk) === JSON.stringify(d['tl-dr']), `Key takeaways = ${s.tk.length} items, same text as the doc`);
        ok(JSON.stringify(s.toc) === JSON.stringify(exp.h2t), `table of contents = ${s.toc.length} H2 links`);
        const cn = s.counts;
        ok(cn.h2 === exp.h2 && cn.h3 === exp.h3 && cn.ul === exp.ul && cn.li === exp.li && cn.a === exp.a && cn.strong === exp.strong,
          `content counts h2 ${cn.h2}/${exp.h2}, h3 ${cn.h3}/${exp.h3}, ul ${cn.ul}/${exp.ul}, li ${cn.li}/${exp.li}, a ${cn.a}/${exp.a}, strong ${cn.strong}/${exp.strong}`);
        ok(cn.blockquote === 0 && cn.u === 0 && cn.emptyP === 0, `no blockquote/u/empty paragraphs (${cn.blockquote}/${cn.u}/${cn.emptyP})`);
        const txt = norm(await p.$eval('.bp-rich', e => e.textContent));
        const expTxt = exp.text;
        ok(txt === expTxt, 'content text identical to the doc' + (txt === expTxt ? '' : ` (len ${txt.length} vs ${expTxt.length})`));
        ok(s.faqQ.length === 5 && JSON.stringify(s.faqQ) === JSON.stringify(d.faq.map(f => f.name)), 'FAQ 5 questions in doc order');
        ok(JSON.stringify(s.faqA) === JSON.stringify(d.faq.map(f => f.answer)), 'FAQ answers identical');
        ok(s.faqSchema === 5, 'FAQPage schema with 5 questions');
        ok(s.related.length === 3, 'related posts: ' + s.related.length);
        ok(s.links.every(l => l.href.startsWith('/') ? l.target !== '_blank' : l.target === '_blank'), 'internal links same tab, external new tab');
        ok(s.links.every(l => /underline/.test(l.deco)), 'all links underlined');
        ok((s.ogImage || '').includes(post.thumb), 'og:image is the thumbnail: "' + s.ogImage + '"');
        const hm = s.heroMedia;
        ok(hm && hm.img && hm.img.src.includes(post.thumb) && hm.img.w > 0 && hm.img.display !== 'none', 'hero shows the thumbnail' + (hm && hm.img ? ` (${hm.img.w}px wide, box ${hm.box.w}x${hm.box.h})` : ''));
        const sch = await p.$$eval('script[type="application/ld+json"]', ss => ss.map(x => x.textContent).join(' '));
        ok(sch.includes(post.thumb), 'BlogPosting schema image is the thumbnail');
      }
      // bullets must look like the reference post
      const rb = vp.phone ? refBPh : refB;
      const keys = ['pad', 'fs', 'lh', 'color', 'mb', 'bContent', 'bW', 'bH', 'bBg', 'bRad', 'bTop', 'bLeft', 'bPos', 'listStyle', 'ulMb'];
      const diff = keys.filter(k => vp.n === 'tablet' ? false : bs[k] !== rb[k]);
      ok(diff.length === 0, tag + `bullets same as existing post (${bs.bW} dot ${bs.bBg}, padding ${bs.pad})` + (diff.length ? ' DIFF ' + diff.map(k => `${k}: ${bs[k]} vs ${rb[k]}`).join('; ') : ''));
      const badAlign = s.align.filter(x => Math.abs(x) > 3);
      ok(badAlign.length === 0, tag + `bullet dot centred on first line (max offset ${Math.max(...s.align.map(Math.abs))}px)`);
      if (s.table) {
        if (vp.n === 'desktop') ok(s.table.scrollW <= s.table.clientW + 2, tag + `table fits the text column without sideways scroll (${s.table.scrollW}/${s.table.clientW})`);
        ok(s.table.inShell && s.table.cols === post.cols, tag + `table: ${s.table.cols} columns, ${s.table.rows} rows, bg ${s.table.bg}`);
        if (vp.phone || vp.n === 'tablet') ok(s.table.scrollW <= s.table.clientW + 2 || (s.table.role === 'region' && s.table.tabindex === '0' && s.table.more), tag + `table scrolls sideways (${s.table.scrollW}/${s.table.clientW}), focusable, fade on the right`);
      } else ok(false, tag + 'table missing');
      // screenshots
      const pre = `${DIR}/${post.key}-${vp.n}`;
      if (vp.n === 'desktop' || vp.n === 'phone375') {
        // full-page shots are large: keep them out of the repo
        await p.screenshot({ path: '/tmp/' + post.key + '-' + vp.n + '-full.png', fullPage: true });
        const shot = async (sel, name, pad = 24) => { const el = await p.$(sel); if (!el) return; await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); const bb = await el.boundingBox();
          await p.screenshot({ path: `${pre}-${name}.png`, clip: { x: 0, y: Math.max(0, bb.y - pad), width: vp.w, height: Math.min(bb.height + pad * 2, 1600) } }); };
        await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: pre + '-hero.png' });
        await shot('[data-bp-tldr]', 'takeaways');
        await shot('.bp-rich ul:nth-of-type(1)', 'bullets', 120);
        await shot('.bp-table-shell', 'table');
        await shot('[data-bp-faq]', 'faq');
      }
      await c.close();
    }
  }
  // blog listing: new posts show up with their thumbnails
  { const { c, p, errs } = await open(b, '/blog');
    const cards = await p.$$eval('a.blog-card_component, .blog-card_component', as => as.map(a => ({ t: a.textContent.replace(/\s+/g, ' ').trim(), href: a.getAttribute('href'), img: (a.querySelector('img') || {}).src || '' })));
    for (const post of POSTS) { const d = JSON.parse(fs.readFileSync(DIR + '/' + post.file, 'utf8')); const card = cards.find(x => x.t.includes(d.name));
      ok(!!card && card.img.includes(post.thumb), '/blog card shows the thumbnail: ' + d.name + (card ? ` (img "${card.img}")` : '')); }
    const el = await p.$('text=' + JSON.parse(fs.readFileSync(DIR + '/' + POSTS[0].file, 'utf8')).name);
    if (el) { await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await p.screenshot({ path: DIR + '/blog-listing.png' }); }
    ok(errs.length === 0, '/blog no JS errors'); await c.close(); }
  fs.writeFileSync('/tmp/claude-0/s/726143494509/scratchpad/blog-check.json', JSON.stringify(report, null, 1));
  await b.close();
  console.log(fails ? `\n${fails} FAIL` : '\nALL OK');
})();
