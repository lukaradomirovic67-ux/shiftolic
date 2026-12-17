#!/usr/bin/env python3
"""Compare mac-banners.js screenshots: original (www.apollocorp.com) vs staging.
For every text block (.ban-t box) finds the x/y shift that best aligns staging to the
original (edge images, search +-24 CSS px) and reports it with the pixel diff.
Usage: python3 -I mac-cmp.py <dir> [out.json]"""
import json, sys, os
import numpy as np
from PIL import Image

D = sys.argv[1]; meta = json.load(open(os.path.join(D, 'meta.json'))); S = 2  # deviceScaleFactor


def edges(a):
    g = a.astype(float).mean(axis=2)
    gx = np.zeros_like(g); gy = np.zeros_like(g)
    gx[:, 1:-1] = g[:, 2:] - g[:, :-2]; gy[1:-1, :] = g[2:, :] - g[:-2, :]
    return np.hypot(gx, gy)


rows = []
for key, m in meta.items():
    o = np.asarray(Image.open(os.path.join(D, key + '-orig.png')).convert('RGB'))
    s = np.asarray(Image.open(os.path.join(D, key + '-stg.png')).convert('RGB'))
    if abs(o.shape[1] - s.shape[1]) > 4:  # original Animal Testing is not scaled below 1920 (old-site bug): scale it like the others
        o = np.asarray(Image.fromarray(o).resize((s.shape[1], round(o.shape[0] * s.shape[1] / o.shape[1])), Image.LANCZOS)); rescaled = True
    else: rescaled = False
    h, w = min(o.shape[0], s.shape[0]), min(o.shape[1], s.shape[1]); o, s = o[:h, :w], s[:h, :w]
    eo, es = edges(o), edges(s)
    full = (np.abs(o.astype(int) - s.astype(int)).max(axis=2) > 20).mean() * 100
    R = 24 * S  # search +-24 CSS px: coarse at half resolution, then +-2 device px fine
    po, ps = np.pad(eo, R + 4), np.pad(es, R + 4); P = R + 4
    for cls, x, y, bw, bh in m['boxes']:
        x0, y0 = max(int(x * S) - 8 * S, 0), max(int(y * S) - 8 * S, 0)
        x1, y1 = min(int((x + bw) * S) + 8 * S, w), min(int((y + bh) * S) + 8 * S, h)
        if x1 <= x0 or y1 <= y0: continue
        ref = ps[P + y0:P + y1, P + x0:P + x1]
        def err(dx, dy, step=1):
            return np.abs(po[P + y0 + dy:P + y1 + dy:step, P + x0 + dx:P + x1 + dx:step] - ref[::step, ::step]).mean()
        best = min((err(dx, dy, 2), dx, dy) for dy in range(-R, R + 1, 2) for dx in range(-R, R + 1, 2))
        best = min((err(dx, dy), dx, dy) for dy in range(best[2] - 2, best[2] + 3) for dx in range(best[1] - 2, best[1] + 3))
        zero = err(0, 0)
        rows.append({'key': key, 'block': cls.split()[-1], 'dx_css': best[1] / S, 'dy_css': best[2] / S,
                     'edge_err_zero': round(float(zero), 2), 'edge_err_best': round(float(best[0]), 2), 'full_diff_pct': round(float(full), 2), 'orig_rescaled': rescaled})
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(D, 'mac-cmp.json')
json.dump(rows, open(out, 'w'), indent=1)
worst = max(rows, key=lambda r: abs(r['dx_css']) + abs(r['dy_css']))
print(len(rows), 'blocks;', 'max |shift| css px:', max(abs(r['dx_css']) for r in rows), max(abs(r['dy_css']) for r in rows), 'worst', worst)
for r in rows:
    if abs(r['dx_css']) > 1 or abs(r['dy_css']) > 1: print('SHIFT', r)
