# One sheet per page: its sections taller than one phone screen side by side (390 px wide, 1:1), with a dashed line
# at every screen height (844 px) so you can count screens. Usage: python3 tall-sheets.py RAW_DIR OUT_DIR
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
RAW, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
F, FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
ft, fl, fs = ImageFont.truetype(FB, 30), ImageFont.truetype(FB, 17), ImageFont.truetype(F, 15)
meta = json.load(open(os.path.join(RAW, 'meta.json')))
VH, W, GAP, PAD, TOP = 844, 390, 36, 30, 150
NAMES = {'/': 'Home', 'footer': 'Footer (isti na svakoj stranici)'}
def label(cls):
    parts = cls.split('.'); c = [x for x in parts[1:] if not x.startswith('w-variant') and x not in ('is-ready', 'nr-on', 'is-in', 'is-settled', 'is-split')]
    return (c[0] if c else parts[0]).replace('section_', '') + (' ' + ' '.join(c[1:]) if len(c) > 1 else '')
def num(v): return f'{v:,}'.replace(',', '.')
pages = []
for m in meta:
    if not pages or pages[-1][0] != m['page']: pages.append((m['page'], []))
    pages[-1][1].append(m)
ORDER = ['/', '/about', '/services', '/services/design-development', '/services/webflow-development', '/services/seo-aeo', '/services/growth', '/pricing', '/our-work',
         '/our-work/ballerine', '/our-work/shiftolic', '/our-work/sustain-commercial-solar', '/our-work/trak-pro', '/our-work/veyor-digital', '/resources', '/blog',
         '/blog/nues-is-officialy-certified-webflow-partner', '/careers', '/lets-talk', '/privacy-policy', '/terms-of-service', 'footer']
pages.sort(key=lambda x: ORDER.index(x[0]) if x[0] in ORDER else 99)
index = []
for n, (page, items) in enumerate(pages, 1):
    ims = [Image.open(os.path.join(RAW, m['file'])) for m in items]
    ims = [im.resize((W, round(im.height * W / im.width))) for im in ims]
    H = max(im.height for im in ims)
    sheet = Image.new('RGB', (PAD * 2 + len(ims) * W + (len(ims) - 1) * GAP, TOP + H + 40), 'white'); d = ImageDraw.Draw(sheet)
    title = NAMES.get(page, page)
    d.text((PAD, 24), f'{title}: sekcije više od jednog ekrana', font=ft, fill='#111')
    d.text((PAD, 66), 'Telefon 390 × 844 (staging, 29.11.2026). Crvena isprekidana linija = jedan ekran (844 px).', font=fs, fill='#555')
    for k, (m, im) in enumerate(zip(items, ims)):
        x = PAD + k * (W + GAP)
        d.text((x, TOP - 52), f'{k + 1}. {label(m["cls"])[:34]}', font=fl, fill='#111')
        d.text((x, TOP - 28), f'{num(m["now"])} px = {m["now"] / VH:.1f} ekrana'.replace('.', ',', 1) if False else f'{num(m["now"])} px = {str(round(m["now"] / VH, 1)).replace(".", ",")} ekrana', font=fs, fill='#b00')
        sheet.paste(im, (x, TOP)); d.rectangle([x - 1, TOP - 1, x + W, TOP + im.height], outline='#999', width=1)
        y = TOP + VH
        while y < TOP + im.height:
            for xx in range(x, x + W, 14): d.line([(xx, y), (min(xx + 7, x + W), y)], fill='#e00', width=3)
            y += VH
    fn = f'{n:02d}-{(page.strip("/").replace("/", "-") or "home")}.png'
    sheet.save(os.path.join(OUT, fn), optimize=True); index.append((fn, title, [(label(m['cls']), m['now']) for m in items]))
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, indent=0)
print(len(index), 'sheets')
