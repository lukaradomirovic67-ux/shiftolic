"""Reading-order check for tagged PDFs (WCAG 1.3.2 Meaningful Sequence).

Walks the structure tree in order (that is the order screen readers, Read Out Loud and Reflow use)
and reports every place where the next block of text jumps back UP the page into the same column:
text that is drawn near the top but tagged later, e.g. a Word text box tagged at the end of the page.
A jump to the top of a column to the right is normal (two-column layout) and is not reported.

Usage: python3 order.py <file.pdf> [...]        (one line per jump; exit code 1 if any)
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pikepdf
from pikepdf import Dictionary, Array
from pdffix import mcid_text, kids_of
from analyze import load

TOL = 12      # points upward before a jump counts
OVERLAP = 0.3  # share of the narrower block's width that must overlap to call it "same column"


def row_of(e):
    """objgen of the nearest TR ancestor (cells of one table row are read left to right, tops may differ)"""
    x, n = e, 0
    while x is not None and n < 30:
        if x.get('/S') == '/TR':
            return x.objgen
        x = x.get('/P'); n += 1
    return None


def blocks(pdf):
    """Leaf blocks in tree order: dict(page, top, bottom, x0, x1, text, S, elem)."""
    texts = mcid_text(pdf)
    pages = {p.objgen: i for i, p in enumerate(pdf.pages)}
    out = []

    def walk(e, pg):
        if '/Pg' in e:
            pg = pages.get(e.Pg.objgen, pg)
        cur = None
        for k in kids_of(e):
            if isinstance(k, Dictionary) and '/S' in k:
                walk(k, pg)
                cur = None
                continue
            if isinstance(k, int):
                p, m = pg, int(k)
            elif isinstance(k, Dictionary) and k.get('/Type') == '/MCR' and '/Stm' not in k:
                p, m = (pages.get(k.Pg.objgen, pg) if '/Pg' in k else pg), int(k.MCID)
            else:
                continue
            t = texts[p].get(m) if p is not None and p < len(texts) else None
            if not t or not t['bbox'] or not t['text'].strip():
                continue
            b = t['bbox']
            if cur is not None and cur['page'] == p:
                cur['top'] = min(cur['top'], b[1]); cur['bottom'] = max(cur['bottom'], b[3])
                cur['x0'] = min(cur['x0'], b[0]); cur['x1'] = max(cur['x1'], b[2])
                cur['text'] += t['text']
            else:
                cur = dict(page=p, top=b[1], bottom=b[3], x0=b[0], x1=b[2], text=t['text'], S=str(e.S), elem=e,
                           tr=row_of(e))
                out.append(cur)

    r = pdf.Root.StructTreeRoot.get('/K')
    for c in (list(r) if isinstance(r, Array) else [r]):
        if isinstance(c, Dictionary):
            walk(c, None)
    return out


def jumps(bl):
    """kinds: page (back to an earlier page), up (back up the same column or to the left),
    left (next block on the same line but to the left: value before its label),
    grid (label/value grid read column by column: short jump up into the column right next to it)."""
    res = []
    for i, (a, b) in enumerate(zip(bl, bl[1:])):
        if b['page'] is None or a['page'] is None:
            continue
        if b['page'] < a['page']:
            res.append(('page', a, b))
            continue
        if b['page'] != a['page']:
            continue
        vo = min(a['bottom'], b['bottom']) - max(a['top'], b['top'])
        h = max(1, min(a['bottom'] - a['top'], b['bottom'] - b['top']))
        if vo / h >= 0.5 and b['x1'] <= a['x0'] + 2:
            res.append(('left', a, b))
            continue
        if b['top'] >= a['top'] - TOL or (a['tr'] is not None and a['tr'] == b['tr']):
            continue
        ov = min(a['x1'], b['x1']) - max(a['x0'], b['x0'])
        w = max(1, min(a['x1'] - a['x0'], b['x1'] - b['x0']))
        if ov / w >= OVERLAP or b['x0'] < a['x0'] - 5:
            res.append(('up', a, b))
        elif b['x0'] - a['x1'] < 40 and a['top'] - b['top'] < 120 and vo <= 0:
            # b belongs on the line of an earlier block left of it, not next to a
            for c in bl[max(0, i - 8):i]:
                if c['page'] != b['page'] or c['x1'] > b['x0'] + 2:
                    continue
                co = min(c['bottom'], b['bottom']) - max(c['top'], b['top'])
                if co / max(1, min(c['bottom'] - c['top'], b['bottom'] - b['top'])) >= 0.5:
                    res.append(('grid', a, b))
                    break
    return res


def short(t, n=60):
    return ' '.join(t.split())[:n]


if __name__ == '__main__':
    bad = 0
    for f in sys.argv[1:]:
        pdf = load(f)
        if '/StructTreeRoot' not in pdf.Root:
            print(os.path.basename(f), 'UNTAGGED'); continue
        j = jumps(blocks(pdf))
        bad += bool(j)
        print('%-70s %d' % (os.path.basename(f)[:70], len(j)))
        for kind, a, b in j:
            print('   %s p%d: after "%s" (y %d) comes "%s" (y %d)' % (
                kind, b['page'] + 1, short(a['text']), a['top'], short(b['text']), b['top']))
    sys.exit(1 if bad else 0)
