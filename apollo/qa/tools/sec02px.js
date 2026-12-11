const { chromium } = require('playwright');
const { execSync } = require('child_process');
(async()=>{
  const b = await chromium.launch();
  for (const W of [1440,768,375]) {
    const shots={};
    for (const [k,url,sec,hide] of [['o','https://www.apollocorp.com/','#sec-02','.parallax-mirror{display:none!important}'],['s','https://apollo-corp-v2.webflow.io/','.home-sec-02','.px-clip{display:none!important}.js-fade{opacity:1!important;transform:none!important}']]) {
      const p = await b.newPage({ viewport: { width: W, height: 900 } }); await require('./fontroute.js')(p);
      await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
      await p.addStyleTag({content: hide + ` ${sec}{background:#123c6b!important}`});
      const el=p.locator(sec).first(); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
      await p.mouse.move(W/2, 5);
      const f=`q-${k}-${W}.png`; await el.screenshot({ path: f }); shots[k]=f; await p.close();
    }
    const out = execSync(`python3 -c "
from PIL import Image, ImageChops
a=Image.open('${shots.o}').convert('RGB'); b=Image.open('${shots.s}').convert('RGB')
print('sizes',a.size,b.size)
w=min(a.size[0],b.size[0]); h=min(a.size[1],b.size[1]); a=a.crop((0,0,w,h)); b=b.crop((0,0,w,h))
d=ImageChops.difference(a,b).convert('L'); px=sum(1 for v in d.getdata() if v>40); print('diff px >40:',px,'bbox',d.point(lambda v:255 if v>40 else 0).getbbox())
"`).toString();
    console.log(W, out.trim());
  }
  await b.close();
})();
