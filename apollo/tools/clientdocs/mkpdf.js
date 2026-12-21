const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [src, dst, footer] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.resolve(src));
  await p.evaluate(() => document.fonts.ready);
  const opt = { path: dst, format: 'Letter', printBackground: true, tagged: true, outline: true, preferCSSPageSize: true };
  if (footer === '1') {
    opt.displayHeaderFooter = true;
    opt.headerTemplate = '<span></span>';
    opt.footerTemplate = '<div style="font-family:Carlito,sans-serif;font-size:9pt;color:#444;width:100%;text-align:center;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>';
  }
  await p.pdf(opt);
  await b.close();
})();
