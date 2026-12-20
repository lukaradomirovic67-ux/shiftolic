#!/usr/bin/env python3
"""Side-by-side sheet (original | staging) of whole pages stitched from fullcmp.js shots, cut at the footer.
Usage: python3 -I fullcmp-sheet.py <dir> <outdir> <pages> <widths> [scale]"""
import json, sys, os
from PIL import Image
D, OUT = sys.argv[1], sys.argv[2]; pages = sys.argv[3].split(','); widths = [int(x) for x in sys.argv[4].split(',')]
scale = float(sys.argv[5]) if len(sys.argv) > 5 else 0.5
for w in widths:
    meta = json.load(open(f'{D}/meta-{w}.json'))
    for tag in pages:
        ims = []
        for side in 'os':
            m = meta[tag][side]; sh = m['sh']; cut = min((m['footerTop'] or sh) + 40, sh)
            c = Image.new('RGB', (w, sh), 'white')
            for k in range(m['steps']):
                f = f'{D}/{tag}-{w}-{k:02d}-{side}.png'
                if os.path.exists(f): c.paste(Image.open(f).convert('RGB'), (0, min(k * 800, max(sh - 900, 0))))
            ims.append(c.crop((0, 0, w, cut)))
        H = max(i.height for i in ims); out = Image.new('RGB', (w * 2 + 16, H), (255, 0, 255))
        out.paste(ims[0], (0, 0)); out.paste(ims[1], (w + 16, 0))
        out = out.resize((int(out.width * scale), int(H * scale)))
        out.save(f'{OUT}/{tag}-{w}.jpg', quality=82); print(tag, w, ims[0].height, ims[1].height)
