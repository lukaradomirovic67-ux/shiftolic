#!/usr/bin/env python3
"""Compare fullcmp.js screenshots (original vs staging), step by step.
For every page and width: page height / width, footer position, and for every viewport step the
share of pixels that differ (max channel difference > 40) plus the box around them.
Steps above LIMIT get a side-by-side image (original | staging | difference) in <dir>/flag/.
Usage: python3 -I fullcmp.py <dir> [out.json]"""
import json, sys, os, glob
import numpy as np
from PIL import Image

D = sys.argv[1]; OUTJ = sys.argv[2] if len(sys.argv) > 2 else os.path.join(D, 'fullcmp.json')
LIMIT = 0.05  # percent of 4x4 blocks
os.makedirs(os.path.join(D, 'flag'), exist_ok=True)
res = []
for mf in sorted(glob.glob(os.path.join(D, 'meta-*.json'))):
    w = int(mf.split('-')[-1].split('.')[0]); meta = json.load(open(mf))
    for tag, m in meta.items():
        row = {'page': tag, 'w': w, 'h_o': m['o']['sh'], 'h_s': m['s']['sh'], 'sw_o': m['o']['sw'], 'sw_s': m['s']['sw'],
               'footer_o': m['o']['footerTop'], 'footer_s': m['s']['footerTop'], 'steps': []}
        for k in range(max(m['o']['steps'], m['s']['steps'])):
            fo = os.path.join(D, f'{tag}-{w}-{k:02d}-o.png'); fs = os.path.join(D, f'{tag}-{w}-{k:02d}-s.png')
            if not (os.path.exists(fo) and os.path.exists(fs)):
                side = 'o' if os.path.exists(fo) else 's'; yy = min(k * 800, max(m[side]['sh'] - 900, 0))
                row['steps'].append({'k': k, 'footer_only': True} if (m[side]['footerTop'] or 10**6) - yy < 8 else {'k': k, 'missing': True}); continue
            o = np.asarray(Image.open(fo).convert('RGB')).astype(int); s = np.asarray(Image.open(fs).convert('RGB')).astype(int)
            # content only: rows above the footer on both sites (footer differences are approved: Accessibility column, year, Site Map)
            yo = min(k * 800, max(m['o']['sh'] - 900, 0)); ys_ = min(k * 800, max(m['s']['sh'] - 900, 0))
            co = (m['o']['footerTop'] or 10**6) - yo; cs = (m['s']['footerTop'] or 10**6) - ys_
            if yo != ys_ and min(co, cs) > 0: row.setdefault('scroll_mismatch', []).append(k)
            h, ww = min(o.shape[0], s.shape[0], max(min(co, cs), 0)), min(o.shape[1], s.shape[1])
            if h < 8:
                row['steps'].append({'k': k, 'footer_only': True}); continue
            d = np.abs(o[:h, :ww] - s[:h, :ww]).max(axis=2) > 40
            raw = round(float(d.mean() * 100), 3)
            # 4x4 block averages: anti-aliasing and JPEG/WebP edge noise averages out, moved or missing content does not
            hb, wb = h // 4 * 4, ww // 4 * 4
            ob = o[:hb, :wb].reshape(hb // 4, 4, wb // 4, 4, 3).mean(axis=(1, 3)); sb = s[:hb, :wb].reshape(hb // 4, 4, wb // 4, 4, 3).mean(axis=(1, 3))
            db = np.abs(ob - sb).max(axis=2) > 32
            pct = round(float(db.mean() * 100), 3)
            st = {'k': k, 'pct': pct, 'raw': raw}
            d = np.kron(db, np.ones((4, 4), bool)); d = np.pad(d, ((0, h - hb), (0, ww - wb)))
            if d.any():
                ys, xs = np.where(d); st['box'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            if pct > LIMIT:
                diff = np.zeros((h, ww, 3), np.uint8); diff[d] = (255, 0, 0)
                gap = np.full((h, 12, 3), 255, np.uint8)
                Image.fromarray(np.concatenate([o[:h, :ww].astype(np.uint8), gap, s[:h, :ww].astype(np.uint8), gap, diff], axis=1)).save(
                    os.path.join(D, 'flag', f'{tag}-{w}-{k:02d}.png'))
            row['steps'].append(st)
        row['max_pct'] = max([0 if s.get('footer_only') else s.get('pct', 100) for s in row['steps']] or [0])
        res.append(row)
json.dump(res, open(OUTJ, 'w'), indent=1)
for r in sorted(res, key=lambda r: (r['page'], -r['w'])):
    flag = [f"{s['k']}:{s.get('pct')}" for s in r['steps'] if s.get('missing') or s.get('pct', 0) > LIMIT]
    print(f"{r['page']:15} {r['w']:5} h {r['h_o']}/{r['h_s']} ({r['h_s'] - r['h_o']:+d}) sw {r['sw_o']}/{r['sw_s']} footer {r['footer_o']}/{r['footer_s']} max {r['max_pct']}% {' '.join(flag)}")
