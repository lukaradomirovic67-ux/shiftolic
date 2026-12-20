#!/usr/bin/env python3
"""Whole-page comparison of fullcmp.js shots: the viewport shots are stitched into one page per site and
everything above the footer is compared in 4x4 blocks (diff > 32). The staging content below the header may
be shifted (header 481-600 px is 24.8 px taller): the smallest result of dy = 0, the footer difference and +25 counts.
This avoids the scroll-clamp mismatch of fullcmp.py when page heights differ.
Usage: python3 -I fullcmp-stitch.py <dir> <out.json>"""
import json, sys, os, glob
import numpy as np
from PIL import Image
D = sys.argv[1]; OUT = sys.argv[2]
def stitch(meta, tag, w, side):
    m = meta[tag][side]; sh = m['sh']; c = np.full((sh, w, 3), 255, np.uint8)
    for k in range(m['steps']):
        f = f'{D}/{tag}-{w}-{k:02d}-{side}.png'
        if os.path.exists(f):
            y = min(k * 800, max(sh - 900, 0)); im = np.asarray(Image.open(f).convert('RGB')); c[y:y + im.shape[0], :im.shape[1]] = im[:, :w]
    return c, m['footerTop'] or sh
def blocks(a, b):
    h = min(a.shape[0], b.shape[0]) // 4 * 4; w = min(a.shape[1], b.shape[1]) // 4 * 4
    if h <= 0: return 0.0, None
    A = a[:h, :w].astype(float).reshape(h // 4, 4, w // 4, 4, 3).mean(axis=(1, 3)); B = b[:h, :w].astype(float).reshape(h // 4, 4, w // 4, 4, 3).mean(axis=(1, 3))
    d = np.abs(A - B).max(axis=2) > 32
    rows = np.where(d.any(axis=1))[0]
    return round(float(d.mean() * 100), 3), (int(rows.min() * 4), int(rows.max() * 4)) if len(rows) else None
res = []
for mf in sorted(glob.glob(f'{D}/meta-*.json')):
    w = int(mf.split('-')[-1].split('.')[0]); meta = json.load(open(mf))
    for tag in sorted(meta):
        o, fo = stitch(meta, tag, w, 'o'); s, fs = stitch(meta, tag, w, 's')
        HDR = 0
        best = None
        for dy in sorted({0, fs - fo, 25 if w in (600,) else 0}):
            if dy == 0: p, rr = blocks(o[:fo], s[:fs])
            else:
                hd = 140  # header area compared unshifted, rest shifted by dy
                p1, r1 = blocks(o[:hd], s[:hd]); p2, r2 = blocks(o[hd:fo], s[hd + dy:fs]) if dy > 0 else blocks(o[hd - dy:fo], s[hd:fs])
                p = round((p1 * hd + p2 * (fo - hd)) / max(fo, 1), 3); rr = r2 and (r2[0] + hd, r2[1] + hd)
            if best is None or p < best[1]: best = (dy, p, rr)
        res.append({'page': tag, 'w': w, 'footer_o': fo, 'footer_s': fs, 'dy': best[0], 'pct': best[1], 'rows': best[2]})
json.dump(res, open(OUT, 'w'), indent=1)
for r in sorted(res, key=lambda r: (r['page'], -r['w'])):
    print(f"{r['page']:15} {r['w']:5} footer {r['footer_o']}/{r['footer_s']} ({r['footer_s']-r['footer_o']:+d}) dy {r['dy']:+d} diff {r['pct']}% rows {r['rows']}")
