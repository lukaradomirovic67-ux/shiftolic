"""Reading-order check for tagged PDFs (WCAG 1.3.2 Meaningful Sequence).

Walks the structure tree in order (that is the order screen readers, Read Out Loud and Reflow use)
and reports every place where the next block of text jumps back UP the page into the same column:
text that is drawn near the top but tagged later, e.g. a Word text box tagged at the end of the page.
A jump to the top of a column to the right is normal (two-column layout) and is not reported, unless
something already read lies below it in that same column ("late").

Usage: python3 order.py <file.pdf> [...]        (one line per jump; exit code 1 if any)
"""
import sys, os, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pikepdf, pymupdf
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


def _mul(m, n):
    a, b, c, d, e, f = m
    A, B, C, D, E, F = n
    return [a * A + b * C, a * B + b * D, c * A + d * C, c * B + d * D, e * A + f * C + E, e * B + f * D + F]


def graphic_boxes(pdf):
    """{page: {mcid: bbox}} of images and painted paths inside marked content (same coordinates as the text
    boxes: MuPDF page space, top-left origin). Lets figures take part in the order check."""
    buf = io.BytesIO()
    pdf.save(buf)
    doc = pymupdf.open(stream=buf.getvalue())
    out = []
    for pn, page in enumerate(pdf.pages):
        tm = doc[pn].transformation_matrix
        res = page.get('/Resources') or Dictionary()
        props = res.get('/Properties') or Dictionary()
        xobj = res.get('/XObject') or Dictionary()
        ctm, saved, stack, path, cur = [1, 0, 0, 1, 0, 0], [], [], [], {}

        def put(pts):
            m = next((x for x in reversed(stack) if x is not None), None)
            if m is None or not pts:
                return
            q = [pymupdf.Point(x, y) * tm for x, y in pts]
            b = (min(p.x for p in q), min(p.y for p in q), max(p.x for p in q), max(p.y for p in q))
            o = cur.get(m)
            cur[m] = b if o is None else (min(o[0], b[0]), min(o[1], b[1]), max(o[2], b[2]), max(o[3], b[3]))

        def tp(x, y, m=None):
            m = m or ctm
            return (m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5])

        for ins in pikepdf.parse_content_stream(page):
            if isinstance(ins, pikepdf.ContentStreamInlineImage):
                put([tp(0, 0), tp(1, 0), tp(0, 1), tp(1, 1)])
                continue
            op, o = str(ins.operator), ins.operands
            try:
                if op == 'q':
                    saved.append(list(ctm))
                elif op == 'Q':
                    ctm = saved.pop() if saved else ctm
                elif op == 'cm':
                    ctm = _mul([float(x) for x in o], ctm)
                elif op in ('BDC', 'BMC'):
                    mc = None
                    if op == 'BDC':
                        d = o[1] if isinstance(o[1], Dictionary) else props.get(o[1])
                        if d is not None and '/MCID' in d:
                            mc = int(d.MCID)
                    stack.append(mc)
                elif op == 'EMC':
                    if stack:
                        stack.pop()
                elif op in ('m', 'l'):
                    path.append(tp(float(o[0]), float(o[1])))
                elif op in ('c', 'v', 'y'):
                    v = [float(x) for x in o]
                    path += [tp(v[i], v[i + 1]) for i in range(0, len(v), 2)]
                elif op == 're':
                    x, y, w, h = [float(v) for v in o]
                    path += [tp(x, y), tp(x + w, y), tp(x, y + h), tp(x + w, y + h)]
                elif op in ('S', 's', 'f', 'F', 'f*', 'B', 'B*', 'b', 'b*'):
                    put(path)
                    path = []
                elif op == 'n':
                    path = []
                elif op == 'Do':
                    x = xobj.get(o[0])
                    if x is not None and x.get('/Subtype') == '/Image':
                        put([tp(0, 0), tp(1, 0), tp(0, 1), tp(1, 1)])
                    elif x is not None and '/BBox' in x:
                        m = _mul([float(v) for v in x.get('/Matrix', [1, 0, 0, 1, 0, 0])], ctm)
                        b = [float(v) for v in x.BBox]
                        put([tp(b[0], b[1], m), tp(b[2], b[1], m), tp(b[0], b[3], m), tp(b[2], b[3], m)])
            except (ValueError, TypeError, IndexError):
                continue
        out.append(cur)
    return out


def blocks(pdf):
    """Leaf blocks in tree order: dict(page, top, bottom, x0, x1, text, S, elem).
    A Figure without text is a block too: its text is "[Alt]" and its box is the drawn image or paths."""
    texts = mcid_text(pdf)
    gfx = graphic_boxes(pdf)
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
                g = gfx[p].get(m) if p is not None and p < len(gfx) else None
                if e.get('/S') != '/Figure' or g is None or g[2] - g[0] < 2 or g[3] - g[1] < 2:
                    continue
                t = {'bbox': g, 'text': '' if cur is not None and cur['elem'] is e else
                     '[%s]' % ' '.join(str(e.get('/Alt', 'figure')).split())}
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
    grid (label/value grid read column by column: short jump up into the column right next to it),
    late (b is drawn above a block of the same column that was already read, e.g. a page title tagged last;
          reported with that earlier block)."""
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
            if a['bottom'] - a['top'] <= 2.5 * (b['bottom'] - b['top']):
                res.append(('left', a, b))
            continue        # a is a tall picture or box beside several lines: the lines to its left go on in order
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
        if res and res[-1][2] is b:
            continue
        # late: b sits above a block already read in the same column (e.g. a title read after its page)
        for c in bl[:i + 1]:
            if c['page'] != b['page'] or c['top'] < b['bottom'] - 2 or c['top'] <= b['top'] + TOL:
                continue
            if b['tr'] is not None and c['tr'] == b['tr']:
                continue
            cov = min(c['x1'], b['x1']) - max(c['x0'], b['x0'])
            if cov / max(1, min(c['x1'] - c['x0'], b['x1'] - b['x0'])) >= 0.5:
                res.append(('late', c, b))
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
