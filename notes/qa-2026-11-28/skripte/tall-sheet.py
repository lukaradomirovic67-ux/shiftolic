# Review image: the tallest sections on a 390x844 phone (no site changes).
import json, sys
sys.path.insert(0, '.')
from compose import font, wrap, rounded, BG, INK, MUTED
from PIL import Image, ImageDraw
d = json.load(open('qa-full.json'))['out']

def crop(page, prefix, extra=None):
    s = [x for x in d[page]['p390']['sections'] if x['sel'].startswith(prefix)][0]
    im = Image.open('shots/' + ((page.replace('/', '_') or '_home')[:60]) + '.png')
    return im.crop((0, s['top'], 390, s['top'] + (extra or s['h'])))

def stack(files):
    ims = [Image.open(f) for f in files]
    out = Image.new('RGB', (390, sum(i.height for i in ims) + 6 * (len(ims) - 1)), 'white'); y = 0
    for i in ims: out.paste(i, (0, y)); y += i.height + 6
    return out

cols = [
    ('Brojke', '„Measured after launch“: Services, 4 servisne, Our Work', '3.796 px = 4,5 ekrana. Krugovi i brojke stoje na ekranu dok se skroluje 4,5 ekrana (4 trenutka iz tog skrola).', stack(['live/nr-0.png', 'live/nr-1.png', 'live/nr-3.png', 'live/nr-5.png'])),
    ('Tim', 'About i Careers', '3.237 px = 3,8 ekrana. 7 osoba, jedna ispod druge, velike fotografije (desktop 1.198 px).', crop('/about', 'section.section_team')),
    ('Footer sa CTA', 'svaka stranica', '2.099 px = 2,5 ekrana (desktop 1.529). Dve kancelarije sa fotografijama jedna ispod druge i veliki znak N.', crop('/', 'section.section_cta-v2', 2099)),
    ('Vrednosti', 'Careers', '1.941 px = 2,3 ekrana. 5 kartica sa ilustracijama, jedna ispod druge (početak i kraj sekcije).', stack(['live/cv-0.png', 'live/cv-2.png'])),
]
M, G, colw, S = 60, 44, 260, 0.4
ims = [c[3].resize((int(390 * S), int(c[3].height * S))) for c in cols]
W = M * 2 + len(cols) * colw + (len(cols) - 1) * G
tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
subs = [wrap(tmp, c[1], font('m', 18), colw) for c in cols]
caps = [wrap(tmp, c[2], font('r', 20), colw) for c in cols]
ns, nc = max(len(x) for x in subs), max(len(x) for x in caps)
H = M + 110 + 32 + ns * 24 + 10 + nc * 28 + 16 + max(i.height for i in ims) + M
s = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(s)
dr.text((M, M), 'Najviše sekcije na telefonu (390 × 844)', font=font('b', 40), fill=INK)
dr.text((M, M + 52), 'Visina u ekranima telefona. Ništa nije menjano, ovo je samo pregled.', font=font('r', 24), fill=MUTED)
y0 = M + 110
for i, (c, im, sb, cp) in enumerate(zip(cols, ims, subs, caps)):
    x = M + i * (colw + G); dr.text((x, y0), c[0], font=font('s', 24), fill=INK); y = y0 + 34
    for l in sb: dr.text((x, y), l, font=font('m', 18), fill=MUTED); y += 24
    y = y0 + 34 + ns * 24 + 10
    for l in cp: dr.text((x, y), l, font=font('r', 20), fill=INK); y += 28
    yy = y0 + 34 + ns * 24 + 10 + nc * 28 + 16
    dr.rounded_rectangle([x - 2, yy - 2, x + im.width + 1, yy + im.height + 1], 14, fill=(200, 200, 196)); r = rounded(im, 12); s.paste(r, (x, yy), r)
s.save('telefon-visoke-sekcije.png', optimize=True); print(s.size)
