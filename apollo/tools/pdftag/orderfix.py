"""Fix the reading order of tagged PDFs (WCAG 1.3.2) by moving structure elements only.

The page content is not touched, so the file looks exactly the same; only the order of the
structure tree changes (the order screen readers, Read Out Loud and Reflow follow).

Operations (per file, in orderfix-config.json; regexes match the element's text, or its Alt):
  move     {"move": rx, "level": "/TextBox", "after"|"before": rx, "target_level": "/H1"}
           take the element (climbed up to `level`) and put it right after/before the target
  rows     {"rows": {"from": rx, "to": rx}}
           the siblings from..to (under their common parent) are put in visual row order:
           top to bottom, and left to right within a row (label before its value)
  flatten  {"flatten": {"from": rx, "to": rx}}
           every element that holds text between heading `from` and element `to` is taken out of
           its grouping (Textbox, L/LI/LBody, Div), retagged P where it was a list part, and put
           after `from` in visual row order; emptied groups are removed
  rows_in  {"rows_in": rx}
           the parts of one element (e.g. Spans of a P) are put in visual row order
  table    {"table": {"from": rx, "to": rx, "cols": 2}}
           sibling cells from..to (a visual table tagged as loose P) become a Table: first row TH
           Column, first cell of every other row TH Row, rest TD

Usage: python3 orderfix.py <config.json> <key> <src.pdf> <dst.pdf>
"""
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pikepdf
from pikepdf import Name, Dictionary, Array, String
from analyze import load
from pdffix import kids_of, struct_kids, set_kids
from order import blocks


class Tree:
    def __init__(self, pdf):
        self.pdf = pdf
        self.root = pdf.Root.StructTreeRoot
        self.refresh()

    def refresh(self):
        bl = blocks(self.pdf)
        self.own = {}
        for b in bl:
            self.own.setdefault(b['elem'].objgen, []).append(b)

    def order(self):
        out = []
        def walk(e):
            for c in struct_kids(e):
                out.append(c)
                walk(c)
        walk(self.root)
        return out

    def blocks_of(self, e):
        res = list(self.own.get(e.objgen, []))
        for c in struct_kids(e):
            res += self.blocks_of(c)
        return res

    def text(self, e):
        return ' '.join(''.join(b['text'] for b in self.blocks_of(e)).split())

    def bbox(self, e):
        bl = self.blocks_of(e)
        if not bl:
            return None
        return (bl[0]['page'], min(b['x0'] for b in bl), min(b['top'] for b in bl),
                max(b['x1'] for b in bl), max(b['bottom'] for b in bl))

    def find(self, rx, alt=False, start=None):
        """deepest element whose text (or Alt) matches rx; the first in tree order"""
        r = re.compile(rx)
        hits = []
        for e in self.order():
            t = str(e.get('/Alt', '')) if alt else self.text(e)
            if r.search(t):
                hits.append(e)
        hits = [e for e in hits if not any(self.is_anc(e, h) and h.objgen != e.objgen for h in hits)]
        assert hits, 'no element matches %r' % rx
        return hits[0]

    @staticmethod
    def is_anc(a, e):
        x = e.get('/P')
        while x is not None:
            if x.objgen == a.objgen:
                return True
            x = x.get('/P')
        return False

    @staticmethod
    def climb(e, level):
        if not level:
            return e
        x = e
        while x is not None and str(x.get('/S', '')).lower() != level.lower():
            x = x.get('/P')
        assert x is not None, 'no %s above element' % level
        return x

    @staticmethod
    def detach(e):
        par = e.P
        set_kids(par, [k for k in kids_of(par) if not (isinstance(k, Dictionary) and k.objgen == e.objgen)])
        return par

    @staticmethod
    def insert(par, pos, items):
        ks = kids_of(par)
        set_kids(par, ks[:pos] + items + ks[pos:])
        for it in items:
            it.P = par

    @staticmethod
    def index(par, e):
        return next(i for i, k in enumerate(kids_of(par)) if isinstance(k, Dictionary) and k.objgen == e.objgen)


def row_sort(items, bbox):
    """top to bottom; items that share a line (>= half the smaller height) left to right"""
    boxes = [(it, bbox(it)) for it in items]
    rows = []
    for it, b in sorted(boxes, key=lambda x: (x[1][0], x[1][2])):
        h = b[4] - b[2]
        for r in rows[-3:]:
            rb = r['box']
            if rb[0] != b[0]:
                continue
            ov = min(rb[4], b[4]) - max(rb[2], b[2])
            if ov >= 0.5 * max(1, min(h, r['h'])):
                r['items'].append((it, b)); r['box'] = (rb[0], 0, min(rb[2], b[2]), 0, max(rb[4], b[4]))
                r['h'] = min(r['h'], h)
                break
        else:
            rows.append({'items': [(it, b)], 'box': b, 'h': h})
    out = []
    for r in rows:
        out += [it for it, b in sorted(r['items'], key=lambda x: x[1][1])]
    return out


def sibling_range(t, a, b):
    """common parent of a and b and the slice of its children from a's branch to b's branch"""
    chain = []
    x = a
    while x is not None:
        chain.append(x); x = x.get('/P')
    ids = {c.objgen: i for i, c in enumerate(chain)}
    y, prev = b, None
    while y.objgen not in ids:
        prev, y = y, y.P
    par = y
    ca = chain[ids[par.objgen] - 1] if ids[par.objgen] > 0 else a
    cb = prev if prev is not None else b
    ia, ib = t.index(par, ca), t.index(par, cb)
    return par, min(ia, ib), max(ia, ib)


def op_move(t, o, log):
    m = t.climb(t.find(o['move'], alt=o.get('alt', False)), o.get('level'))
    key = 'after' if 'after' in o else 'before'
    tg = t.climb(t.find(o[key]), o.get('target_level'))
    assert not t.is_anc(m, tg), 'move: target inside the moved element'
    t.detach(m)
    par = tg.P
    pos = t.index(par, tg) + (1 if key == 'after' else 0)
    t.insert(par, pos, [m])
    log.append('move %r %s %r' % (t.text(m)[:30] or str(m.get('/Alt', ''))[:30], key, t.text(tg)[:30]))


def op_rows(t, o, log):
    a, b = t.find(o['from']), t.find(o['to'])
    par, i, j = sibling_range(t, a, b)
    ks = kids_of(par)
    seg = ks[i:j + 1]
    assert all(isinstance(k, Dictionary) for k in seg), 'rows: loose MCIDs in range'
    movable = [k for k in seg if t.bbox(k) is not None]
    fixed = [k for k in seg if t.bbox(k) is None]
    srt = row_sort(movable, t.bbox)
    set_kids(par, ks[:i] + srt + fixed + ks[j + 1:])
    log.append('rows %d items under %s' % (len(srt), par.S))


def op_rows_in(t, o, log):
    e = t.find(o)
    ks = kids_of(e)
    assert all(isinstance(k, Dictionary) for k in ks), 'rows_in: loose MCIDs'
    set_kids(e, row_sort(ks, t.bbox))
    log.append('rows_in %r' % t.text(e)[:40])


LISTPART = {Name('/LBody'), Name('/LI'), Name('/Lbl'), Name('/Span')}
GROUP = {Name('/Textbox'), Name('/TextBox'), Name('/L'), Name('/LI'), Name('/LBody'), Name('/Div')}


def op_flatten(t, o, log):
    h = t.find(o['from'])
    end = t.find(o['to'])
    seq = t.order()
    i0 = next(i for i, e in enumerate(seq) if e.objgen == h.objgen)
    i1 = next(i for i, e in enumerate(seq) if e.objgen == end.objgen)
    lo, hi = min(i0, i1), max(i0, i1)
    span = [e for e in seq[lo:hi + 1] if e.objgen != h.objgen and e.objgen != end.objgen]
    take, seen = [], set()
    for e in span:
        if any(t.is_anc(x, e) for x in take):
            continue                      # moves with its parent
        if e.S in GROUP and not t.own.get(e.objgen):
            continue                      # pure grouping: open it up
        if e.S in (Name('/Table'), Name('/Figure')) or t.bbox(e) is not None:
            take.append(e)
    take = [e for e in take if t.bbox(e) is not None] + [e for e in take if t.bbox(e) is None]
    groups = set()
    for e in take:
        groups.add(e.P.objgen)
        t.detach(e)
        if e.S in LISTPART:
            e.S = Name.P
    srt = row_sort([e for e in take if t.bbox(e) is not None], t.bbox) + [e for e in take if t.bbox(e) is None]
    par = h.P
    t.insert(par, t.index(par, h) + 1, srt)
    # drop groups left without content
    removed = 0
    changed = True
    while changed:
        changed = False
        for e in t.order():
            if e.S in GROUP and not kids_of(e) and e.get('/P') is not None:
                t.detach(e); removed += 1; changed = True
                break
    log.append('flatten %d items after %r, %d empty groups removed' % (len(srt), t.text(h)[:30], removed))


def op_table(t, o, log):
    a, b = t.find(o['from']), t.find(o['to'])
    par, i, j = sibling_range(t, a, b)
    ks = kids_of(par)
    cells = row_sort(ks[i:j + 1], t.bbox)
    n = int(o['cols'])
    assert len(cells) % n == 0, 'table: %d cells for %d columns' % (len(cells), n)
    pdf = t.pdf
    def se(S, kids, P):
        e = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=Name(S)))
        if P is not None:
            e.P = P
        if kids:
            set_kids(e, kids)
        for k in kids:
            k.P = e
        return e
    tbl = se('/Table', [], par)
    rows = []
    for r in range(len(cells) // n):
        tr = se('/TR', [], None)
        cl = []
        for c in range(n):
            x = cells[r * n + c]
            S = '/TH' if r == 0 or c == 0 else '/TD'
            cell = se(S, [x], tr)
            if S == '/TH':
                cell.A = Dictionary(O=Name.Table, Scope=Name.Column if r == 0 else Name.Row)
            cl.append(cell)
        set_kids(tr, cl)
        for cell in cl:
            cell.P = tr
        rows.append(tr)
    thead = se('/THead', [rows[0]], tbl)
    tbody = se('/TBody', rows[1:], tbl)
    set_kids(tbl, [thead, tbody])
    if i == 0 and j == len(ks) - 1 and par.S == Name.P and par.get('/P') is not None:
        # the whole P was the table: put the Table in its place
        gp = par.P
        pos = t.index(gp, par)
        t.detach(par)
        t.insert(gp, pos, [tbl])
    else:
        set_kids(par, ks[:i] + [tbl] + ks[j + 1:])
    log.append('table %dx%d' % (len(cells) // n, n))


OPS = {'move': op_move, 'rows': op_rows, 'rows_in': op_rows_in, 'flatten': op_flatten, 'table': op_table}


def fix(ops, src, dst):
    pdf = load(src)
    t = Tree(pdf)
    log = []
    for o in ops:
        kind = next(k for k in OPS if k in o)
        OPS[kind](t, o if kind == 'move' else o[kind], log)
        t.refresh()
    pdf.save(dst)
    return log


if __name__ == '__main__':
    cfg = json.load(open(sys.argv[1]))
    print('\n'.join(fix(cfg[sys.argv[2]], sys.argv[3], sys.argv[4])))
