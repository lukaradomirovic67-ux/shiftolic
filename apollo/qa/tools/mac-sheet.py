#!/usr/bin/env python3
"""Sheets for the Mac banner test.
  mac-sheet.py all <dir> <width> <out.jpg>            original | staging for all 15 banners
  mac-sheet.py fix <origpng> <beforepng> <nowpng> <out.jpg>   original / Mac before fix / Mac now"""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
NAMES = ['home-s1', 'home-s2', 'home-s3', 'products', 'research-development', 'about', 'compliance', 'services',
         'distribution', 'mission', 'animal-testing', 'green-initiative', 'offices-locations', 'privacy', 'careers']


def label(im, text):
    d = ImageDraw.Draw(im); d.rectangle((0, 0, d.textlength(text, font=F) + 20, 40), fill=(0, 0, 0)); d.text((10, 5), text, font=F, fill=(255, 255, 0))
    return im


if sys.argv[1] == 'all':
    D, w, out = sys.argv[2], sys.argv[3], sys.argv[4]; rows = []
    import json; meta = json.load(open(f'{D}/meta.json'))
    for n in NAMES:
        o = Image.open(f'{D}/{n}-{w}-orig.png').convert('RGB'); s = Image.open(f'{D}/{n}-{w}-stg.png').convert('RGB')
        tag = 'apollocorp.com'
        if abs(o.width - s.width) > 4:  # old Animal Testing banner is not scaled below 1920: scale it like the others
            o = o.resize((s.width, round(o.height * s.width / o.width)), Image.LANCZOS); tag = 'apollocorp.com (smanjen)'
        x0 = max(0, min(int(o.width * 0.36), int(min(b[1] for b in meta[f'{n}-{w}']['boxes']) * 2) - 60))
        x1 = x0 + int(o.width * 0.64); o, s = o.crop((x0, 0, x1, o.height)), s.crop((x0, 0, x1, o.height))
        k = 0.5; o, s = o.resize((int(o.width * k), int(o.height * k)), Image.LANCZOS), s.resize((int(s.width * k), int(s.height * k)), Image.LANCZOS)
        label(o, f'{n}  {tag}'); label(s, f'{n}  staging (Mac)')
        r = Image.new('RGB', (o.width * 2 + 12, o.height), (220, 0, 0)); r.paste(o, (0, 0)); r.paste(s, (o.width + 12, 0)); rows.append(r)
    H = sum(r.height for r in rows) + 8 * (len(rows) - 1); sheet = Image.new('RGB', (rows[0].width, H), (220, 0, 0)); y = 0
    for r in rows: sheet.paste(r, (0, y)); y += r.height + 8
    sheet.save(out, quality=82)
else:
    o, b, n, out = [Image.open(p).convert('RGB') for p in sys.argv[2:5]] + [sys.argv[5]]
    x0 = int(o.width * 0.46); ims = [label(i.crop((x0, 0, i.width, i.height)), t) for i, t in
                                     zip((o, b, n), ('apollocorp.com (original)', 'Mac PRE popravke fonta', 'Mac SADA'))]
    sheet = Image.new('RGB', (ims[0].width, sum(i.height for i in ims) + 24), (220, 0, 0)); y = 0
    for i in ims: sheet.paste(i, (0, y)); y += i.height + 12
    sheet.save(out, quality=85)
print('ok', out)
