"""Draw the tagged reading order on a page: every text block gets a box and its number in tree order.

Usage: python3 orderviz.py <file.pdf> <page 1-based> <out.png> [zoom] [y0 y1]   (optional crop, points)
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pymupdf
from order import blocks
from analyze import load

f, pn, out = sys.argv[1], int(sys.argv[2]) - 1, sys.argv[3]
zoom = float(sys.argv[4]) if len(sys.argv) > 4 else 1.5
bl = [b for b in blocks(load(f)) if b['page'] == pn]
d = pymupdf.open(f)
pg = d[pn]
for i, b in enumerate(bl, 1):
    r = pymupdf.Rect(b['x0'], b['top'], b['x1'], b['bottom'])
    pg.draw_rect(r, color=(0.85, 0, 0), width=0.6)
    lab = pymupdf.Rect(b['x0'] - 1, b['top'] - 1, b['x0'] + 4.5 * len(str(i)) + 2, b['top'] + 7)
    pg.draw_rect(lab, color=None, fill=(1, 1, 0.6), fill_opacity=0.95)
    pg.insert_text((lab.x0 + 1, lab.y1 - 1.5), str(i), fontsize=7, color=(0.8, 0, 0))
clip = None
if len(sys.argv) > 6:
    clip = pymupdf.Rect(0, float(sys.argv[5]), pg.rect.width, float(sys.argv[6]))
pg.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip).save(out)
print(out, len(bl), 'blocks')
