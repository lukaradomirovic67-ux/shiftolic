# Preview sheet: for 1440 and 1100, row "SADA" and row "NOVO", frames at rest and 120/300/800 ms of hover.
import sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26); fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
T = ['0000', '0120', '0300', '0800']; TL = ['miruje', 'hover 0,12 s', 'hover 0,3 s', 'hover 0,8 s']
rows = []
for w in ['1440', '1100']:
    for v, lab in [('sada', 'SADA'), ('novo', 'NOVO')]:
        rows.append((f'{w} px · {lab}', [Image.open(f'{src}/{w}-{v}-{t}.png') for t in T]))
cw = max(i.width for _, r in rows for i in r); lw = 260; gap = 24; head = 50
H = head + sum(max(i.height for i in r) + gap for _, r in rows)
im = Image.new('RGB', (lw + 4 * (cw + gap), H), (250, 249, 246)); d = ImageDraw.Draw(im)
for c, t in enumerate(TL): d.text((lw + c * (cw + gap) + 8, 14), t, fill=(13, 25, 40), font=fs)
y = head
for lab, r in rows:
    d.text((10, y + 20), lab, fill=(13, 25, 40), font=f)
    for c, i in enumerate(r): im.paste(i, (lw + c * (cw + gap), y))
    y += max(i.height for i in r) + gap
im.save(out, quality=90); print(im.size)
