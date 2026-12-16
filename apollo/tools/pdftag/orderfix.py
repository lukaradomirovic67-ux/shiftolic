"""Fix the reading order of tagged PDFs (WCAG 1.3.2) by moving structure elements only.

The page content is not touched (except marked-content tags in artifact, split_inline and split_lines), so the file
looks exactly the same; only the structure tree changes (the order screen readers, Read Out Loud and
Reflow follow).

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
  inline   {"inline": {"fig": alt-rx, "after": rx, "page": n}}
           a Figure drawn inside a sentence goes into that paragraph, right after the text `after`
  split_inline {"split_inline": {"fig": alt-rx, "page": n, "nth": k, "after": rx}}
           like inline, for a paragraph that is ONE marked-content sequence: the sequence is split in two
           where the figure sits (an EMC/BDC pair between two text pieces; drawing unchanged) and the figure
           goes between the parts; `after` must match the end of the first part
  artifact {"artifact": {"text": rx, "page": n}}  or  {"artifact": {"fig": alt-rx, "page": n, "nth": k}}
           tagged text that cannot be seen (white text drawn over other text), or a decorative picture
           tagged as a Figure, becomes an Artifact (only the marked-content tag changes)
  split_lines {"split_lines": {"page": n, "from": rx, "to": rx}}
           paragraphs from..to that are ONE marked-content sequence over several lines (a label/value list
           merged by the original tagging) are split at every new line (EMC/BDC pairs, drawing unchanged);
           each line after the first becomes its own paragraph right after the original
  alt      {"alt": {"fig": alt-rx, "page": n, "nth": k, "text": "new Alt"}}
           correct the Alt text of one Figure
  sort_page {"sort_page": {"page": n}}
           every group (Part, Div, Sect, Textbox) on that page in visual row order; one-column pages only
  "page": n (1-based) in move/rows/inline limits the search to elements drawn on that page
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
from pdffix import (kids_of, struct_kids, set_kids, mcid_text, read_parent_tree, write_parent_tree,
                    queue_artifact, artifact_mcids)
from order import blocks
from analyze import analyze, TEXTOPS


INLINE = {Name('/Span'), Name('/Link'), Name('/Lbl'), Name('/Note'), Name('/Quote'), Name('/Code'), Name('/Reference')}


class Tree:
    def __init__(self, pdf):
        self.pdf = pdf
        self.root = pdf.Root.StructTreeRoot
        self.refresh()

    def refresh(self):
        self.mcid_texts = mcid_text(self.pdf)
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

    def find(self, rx, alt=False, page=None, nth=1):
        """deepest element whose text (or Alt) matches rx; the first in tree order.
        page (1-based): only elements drawn on that page"""
        r = re.compile(rx)
        hits = []
        for e in self.order():
            if page is not None and not any(b['page'] == page - 1 for b in self.blocks_of(e)):
                continue
            t = str(e.get('/Alt', '')) if alt else self.text(e)
            if r.search(t):
                hits.append(e)
        hits = [e for e in hits if not any(self.is_anc(e, h) and h.objgen != e.objgen for h in hits)]
        assert len(hits) >= nth, 'no element matches %r' % rx
        return hits[nth - 1]

    @staticmethod
    def is_anc(a, e):
        x = e.get('/P')
        while x is not None:
            if x.objgen == a.objgen:
                return True
            x = x.get('/P')
        return False

    @staticmethod
    def block(e):
        """the element itself, or the paragraph/heading it is part of when it is an inline part (Span, Link...):
        a match on a heading's Span must not put things inside the heading"""
        while e.get('/S') in INLINE and e.get('/P') is not None and e.P.get('/S') != '/StructTreeRoot':
            e = e.P
        return e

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
    """top to bottom; items that share a line (>= half the smaller height) left to right.
    A tall item (a picture, a block of several lines) joins the row its top lines up with and does not
    stretch that row, so it cannot pull the lines beside it into one row."""
    boxes = [(it, bbox(it)) for it in items]
    rows = []
    for it, b in sorted(boxes, key=lambda x: (x[1][0], x[1][2])):
        h = b[4] - b[2]
        for r in rows[-3:]:
            if r['page'] != b[0]:
                continue
            lh = min(h, r['h'])
            if h > 2.5 * r['h'] or r['h'] > 2.5 * h:
                ok = abs(b[2] - r['top']) <= 0.5 * max(1, lh)
            else:
                ok = min(r['bottom'], b[4]) - max(r['top'], b[2]) >= 0.5 * max(1, lh)
            if ok:
                r['items'].append((it, b))
                if h <= 2.5 * r['h']:
                    r['top'], r['bottom'] = min(r['top'], b[2]), max(r['bottom'], b[4])
                    r['h'] = min(r['h'], h)
                break
        else:
            rows.append({'items': [(it, b)], 'page': b[0], 'top': b[2], 'bottom': b[4], 'h': h})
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
    pg = o.get('page')
    m = t.climb(t.block(t.find(o['move'], alt=o.get('alt', False), page=pg, nth=o.get('nth', 1))), o.get('level'))
    key = 'after' if 'after' in o else 'before'
    tg = t.climb(t.block(t.find(o[key], alt=o.get('target_alt', False), page=pg)), o.get('target_level'))
    assert not t.is_anc(m, tg), 'move: target inside the moved element'
    t.detach(m)
    par = tg.P
    pos = t.index(par, tg) + (1 if key == 'after' else 0)
    t.insert(par, pos, [m])
    log.append('move %r %s %r' % (t.text(m)[:30] or str(m.get('/Alt', ''))[:30], key, t.text(tg)[:30]))


def op_rows(t, o, log):
    a, b = t.find(o['from'], page=o.get('page')), t.find(o['to'], page=o.get('page'))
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
    h = t.block(t.find(o['from'], page=o.get('page')))
    end = t.block(t.find(o['to'], page=o.get('page')))
    seq = t.order()
    i0 = next(i for i, e in enumerate(seq) if e.objgen == h.objgen)
    i1 = next(i for i, e in enumerate(seq) if e.objgen == end.objgen)
    lo, hi = min(i0, i1), max(i0, i1)
    span = [e for e in seq[lo:hi + 1] if e.objgen != h.objgen and e.objgen != end.objgen
            and not t.is_anc(h, e) and not t.is_anc(end, e)]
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
    # a P must not hold a Table: while the Table is the only element with text in its P, it takes that P's
    # place (anything else the P holds, e.g. empty Spans or blank marked content, stays in the P after it)
    while (tbl.P.get('/S') == Name.P and tbl.P.get('/P') is not None
           and all(k.objgen == tbl.objgen or t.bbox(k) is None for k in struct_kids(tbl.P))):
        p = tbl.P
        gp = p.P
        pos = t.index(gp, p)
        others = [k for k in kids_of(p) if not (isinstance(k, Dictionary) and k.objgen == tbl.objgen)]
        if others:
            set_kids(p, others)
        else:
            t.detach(p)
        t.insert(gp, pos, [tbl])
    log.append('table %dx%d' % (len(cells) // n, n))


def op_inline(t, o, log):
    """put a Figure (found by Alt) inside the paragraph that holds the text `after`, right after that text:
    a small logo drawn in the middle of a sentence"""
    pg = o.get('page')
    fig = t.find(o['fig'], alt=True, page=pg)
    tx = re.compile(o['after'])
    for e in t.order():
        hit = None
        if pg and not any(bl['page'] == pg - 1 for bl in t.own.get(e.objgen, [])):
            continue                     # MCIDs are numbered per page: only elements with text on that page
        for i, k in enumerate(kids_of(e)):
            if isinstance(k, Dictionary) and '/S' in k:
                continue
            m = int(k) if not isinstance(k, Dictionary) else int(k.MCID)
            p = pg - 1 if pg else None
            txt = t.mcid_texts[p].get(m, {}).get('text', '') if p is not None else ''
            if tx.search(txt):
                hit = i
                break
        if hit is not None:
            t.detach(fig)
            if e.S in INLINE:        # the text is a Span of the paragraph: the figure goes right after that Span
                hit, e = t.index(e.P, e), e.P
            t.insert(e, hit + 1, [fig])
            log.append('inline %r into %s after %r' % (str(fig.get('/Alt', ''))[:20], e.S, o['after']))
            return
    raise AssertionError('inline: no text %r' % o['after'])


def op_split_inline(t, o, log):
    """a Figure drawn inside a sentence whose whole paragraph is ONE marked-content sequence (so op_inline has
    no place to put it): that sequence is split in two right where the figure sits (a new EMC/BDC pair between
    two text pieces; no drawing operator changes, the page looks the same) and the figure goes between the two
    parts. `after` must match the end of the first part, as a check."""
    pdf, pg = t.pdf, o['page']
    p = pg - 1
    fig = t.find(o['fig'], alt=True, page=pg, nth=o.get('nth', 1))
    fb = t.bbox(fig)
    assert fb and fb[0] == p, 'split_inline: figure has no box on page %d' % pg
    _, fx0, ftop, fx1, fbot = fb
    cands = []
    for m, v in t.mcid_texts[p].items():
        b = v.get('bbox')
        if b and b[0] - 1 <= fx0 and fx1 <= b[2] + 1 and b[1] - 1 <= ftop and fbot <= b[3] + 1 and v['text'].strip():
            cands.append(((b[2] - b[0]) * (b[3] - b[1]), m))
    assert cands, 'split_inline: no text around the figure'
    m = min(cands)[1]
    res, opsets, _ = analyze(pdf)
    ops = opsets[p]
    page = pdf.pages[p]
    props = page.Resources.get('/Properties', {}) if '/Resources' in page else {}
    start = end = None
    depth = 0
    for i, ins in enumerate(ops):
        op = str(ins.operator)
        if start is None:
            if op == 'BDC':
                d = ins.operands[1]
                d = d if isinstance(d, Dictionary) else (props.get(d) if props else None)
                if d is not None and int(d.get('/MCID', -1)) == m:
                    start = i
            continue
        if op in ('BDC', 'BMC'):
            depth += 1
        elif op == 'EMC':
            if depth == 0:
                end = i
                break
            depth -= 1
    assert start is not None and end is not None, 'split_inline: MCID %d not found in the page stream' % m
    # first text piece to the right of the figure, on its line
    hit = None
    for i in range(start + 1, end):
        info = res[p].get(i)
        if str(ops[i].operator) in TEXTOPS and info and info.get('bbox') and info.get('text', '').strip():
            b = info['bbox']
            ov = min(b[3], fbot) - max(b[1], ftop)
            if ov > 0.5 * min(b[3] - b[1], fbot - ftop) and b[0] >= fx1 - 2:
                hit = i
                break
    assert hit is not None, 'split_inline: no text after the figure'
    # back up to the start of the piece that holds it (a q or BT at the sequence's own level)
    qd, inbt, piece = 0, False, None
    for i in range(start + 1, hit + 1):
        op = str(ops[i].operator)
        if op == 'q':
            if qd == 0 and not inbt:
                piece = i
            qd += 1
        elif op == 'Q':
            qd -= 1
        elif op == 'BT':
            if qd == 0:
                piece = i
            inbt = True
        elif op == 'ET':
            inbt = False
        elif op in ('BDC', 'BMC', 'EMC'):
            piece = None if op != 'EMC' else piece
    assert piece is not None, 'split_inline: no clean place to split'
    nums = read_parent_tree(t.root)
    sp = int(page.StructParents)
    arr = nums[sp]
    used = set(range(len(arr)))
    for ins in ops:
        if str(ins.operator) == 'BDC':
            d = ins.operands[1]
            d = d if isinstance(d, Dictionary) else (props.get(d) if props else None)
            if d is not None and '/MCID' in d:
                used.add(int(d.MCID))
    new = max(used) + 1
    d0 = ops[start].operands[1]
    d0 = d0 if isinstance(d0, Dictionary) else props.get(d0)
    nd = Dictionary({k: v for k, v in d0.items()})
    nd.MCID = new
    ops = ops[:piece] + [pikepdf.ContentStreamInstruction([], pikepdf.Operator('EMC')),
                         pikepdf.ContentStreamInstruction([ops[start].operands[0], nd], pikepdf.Operator('BDC'))] + ops[piece:]
    page.Contents = pdf.make_stream(pikepdf.unparse_content_stream(ops))
    # structure: the owner of MCID m gets [.., m, figure, new, ..]
    owner = arr[m]
    ks = kids_of(owner)
    pos = None
    for i, k in enumerate(ks):
        km = int(k) if isinstance(k, int) else (int(k.MCID) if isinstance(k, Dictionary) and k.get('/Type') == '/MCR' else None)
        if km == m and (isinstance(k, int) or '/Pg' not in k or k.Pg.objgen == page.objgen):
            pos = i
    assert pos is not None, 'split_inline: MCID %d not a kid of its parent-tree element' % m
    same = '/Pg' in owner and owner.Pg.objgen == page.objgen
    nk = new if same else Dictionary(Type=Name.MCR, Pg=page.obj, MCID=new)
    t.detach(fig)
    ks = kids_of(owner)
    set_kids(owner, ks[:pos + 1] + [fig, nk] + ks[pos + 1:])
    fig.P = owner
    while len(arr) <= new:
        arr.append(None)
    arr[new] = owner
    write_parent_tree(pdf, t.root, nums)
    t.refresh()
    first = t.mcid_texts[p].get(m, {}).get('text', '')
    assert re.search(o['after'], first), 'split_inline: first part ends %r' % first[-40:]
    log.append('split_inline %r into %s after %r' % (str(fig.get('/Alt', ''))[:20], owner.S, first[-20:]))


def op_split_lines(t, o, log):
    """paragraphs between `from` and `to` on page `page` whose ONE marked-content sequence covers several
    lines of a label/value list (the original tagging merged "Physical state / Appearance / Odor" into one
    P): each such sequence is split at the start of every new line (an EMC/BDC pair between two text pieces;
    no drawing operator changes) and every line after the first becomes a paragraph of its own, right after
    the original, so a later rows/flatten op can pair each label with its value."""
    pdf, pg = t.pdf, o['page']
    p = pg - 1
    a, b = t.find(o['from'], page=pg), t.find(o['to'], page=pg)
    seq = t.order()
    i0 = next(i for i, e in enumerate(seq) if e.objgen == a.objgen)
    i1 = next(i for i, e in enumerate(seq) if e.objgen == b.objgen)
    page = pdf.pages[p]
    props = page.Resources.get('/Properties', {}) if '/Resources' in page else {}
    nums = read_parent_tree(t.root)
    arr = nums[int(page.StructParents)]
    res, opsets, _ = analyze(pdf)
    ops = opsets[p]

    def bdc_mcid(ins):
        d = ins.operands[1]
        d = d if isinstance(d, Dictionary) else (props.get(d) if props else None)
        return (int(d.MCID) if d is not None and '/MCID' in d else None), d

    starts = {}
    for i, ins in enumerate(ops):
        if str(ins.operator) == 'BDC':
            m, _ = bdc_mcid(ins)
            if m is not None:
                starts[m] = i
    used = set(range(len(arr))) | set(starts)
    nxt = max(used) + 1
    cuts = []                                   # (op index, mcid, props dict, owner)
    for e in seq[min(i0, i1):max(i0, i1) + 1]:
        ks = kids_of(e)
        ms = [int(k) for k in ks if isinstance(k, int)]
        if len(ms) != 1 or len(ks) != 1:
            continue                            # only a paragraph that is exactly one sequence
        m = ms[0]
        if m not in starts:
            continue
        start = starts[m]
        depth, end = 0, None
        for i in range(start + 1, len(ops)):
            op = str(ops[i].operator)
            if op in ('BDC', 'BMC'):
                depth += 1
            elif op == 'EMC':
                if depth == 0:
                    end = i
                    break
                depth -= 1
        lines = []                              # (first text op index, top)
        for i in range(start + 1, end):
            info = res[p].get(i)
            if str(ops[i].operator) in TEXTOPS and info and info.get('bbox') and info.get('text', '').strip():
                top, bot = info['bbox'][1], info['bbox'][3]
                if not lines or top >= lines[-1][2] - 1:      # below the line before: a new line
                    lines.append([i, top, bot])
                else:
                    lines[-1][2] = max(lines[-1][2], bot)
        if len(lines) < 2:
            continue
        for hit, _, _ in lines[1:]:
            qd, inbt, piece = 0, False, None
            for i in range(start + 1, hit + 1):
                op = str(ops[i].operator)
                if op == 'q':
                    if qd == 0 and not inbt:
                        piece = i
                    qd += 1
                elif op == 'Q':
                    qd -= 1
                elif op == 'BT':
                    if qd == 0:
                        piece = i
                    inbt = True
                elif op == 'ET':
                    inbt = False
                elif op in ('BDC', 'BMC'):
                    piece = None
            assert piece is not None, 'split_lines: no clean place to split MCID %d' % m
            for i in range(piece, hit):         # the new part must not take text of the line before
                info = res[p].get(i)
                assert not (str(ops[i].operator) in TEXTOPS and info and info.get('text', '').strip()), \
                    'split_lines: line %r shares a text piece with the line before' % res[p][hit]['text']
            cuts.append((piece, m, bdc_mcid(ops[start])[1], e, ops[start].operands[0]))
    if not cuts:
        log.append('split_lines: nothing to split')
        return
    cuts.sort(key=lambda c: c[0])
    assert len({c[0] for c in cuts}) == len(cuts), 'split_lines: two cuts at one place'
    new_ops, last, made = [], 0, {}
    for piece, m, d0, owner, tag in cuts:
        nd = Dictionary({k: v for k, v in d0.items()})
        nd.MCID = nxt
        new_ops += ops[last:piece] + [pikepdf.ContentStreamInstruction([], pikepdf.Operator('EMC')),
                                      pikepdf.ContentStreamInstruction([tag, nd], pikepdf.Operator('BDC'))]
        last = piece
        made.setdefault(owner.objgen, (owner, []))[1].append(nxt)
        nxt += 1
    new_ops += ops[last:]
    page.Contents = pdf.make_stream(pikepdf.unparse_content_stream(new_ops))
    n = 0
    for owner, mids in made.values():
        par = owner.P
        pos = t.index(par, owner) + 1
        items = []
        for mid in mids:
            ne = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=owner.S, P=par, K=mid))
            if '/Pg' in owner:
                ne.Pg = owner.Pg
            else:
                ne.Pg = page.obj
            while len(arr) <= mid:
                arr.append(None)
            arr[mid] = ne
            items.append(ne)
            n += 1
        t.insert(par, pos, items)
    write_parent_tree(pdf, t.root, nums)
    log.append('split_lines page %d: %d sequences, %d new lines' % (pg, len(made), n))


CONTAINER = {Name('/Part'), Name('/Div'), Name('/Sect'), Name('/Textbox'), Name('/TextBox'), Name('/Art'),
             Name('/NonStruct')}


def op_sort_page(t, o, log):
    """in every grouping element (Part, Div, Sect, Textbox), the children drawn only on page n are put in
    visual row order (top to bottom, left to right on a line), in the places those children held; children
    on other pages and loose marked content stay where they are. For one-column pages and loose layouts
    (headings beside their text, pictures, callouts); not for pages with two columns of running text."""
    p = o['page'] - 1
    n = 0
    for e in t.order():
        if e.S not in CONTAINER:
            continue
        ks = kids_of(e)
        idx = []
        for i, k in enumerate(ks):
            if isinstance(k, Dictionary) and '/S' in k:
                bl = t.blocks_of(k)
                if bl and all(b['page'] == p for b in bl):
                    idx.append(i)
        if len(idx) < 2:
            continue
        srt = row_sort([ks[i] for i in idx], t.bbox)
        new = list(ks)
        for i, k in zip(idx, srt):
            new[i] = k
        if [getattr(k, 'objgen', k) for k in new] != [getattr(k, 'objgen', k) for k in ks]:
            set_kids(e, new)
            n += 1
    log.append('sort_page %d: %d groups reordered' % (o['page'], n))


def op_artifact(t, o, log):
    """text that is tagged but cannot be seen (e.g. white text left over from a template, drawn on top of other
    text) becomes an Artifact, so screen readers do not read it. Every element on that page whose own text
    matches rx. The content stream changes only in the marked-content tag; the page looks the same."""
    pdf, root = t.pdf, t.root
    p = o['page'] - 1
    if 'fig' in o:                  # a decorative picture (found by its Alt), e.g. a panel behind a logo
        hits = [t.find(o['fig'], alt=True, page=o['page'], nth=o.get('nth', 1))]
    else:
        r = re.compile(o['text'])
        hits = []
        for e in t.order():
            bl = t.blocks_of(e)
            if bl and all(b['page'] == p for b in bl) and r.search(t.text(e)):
                hits.append(e)
        hits = [e for e in hits if not any(h.objgen != e.objgen and t.is_anc(e, h) for h in hits)]
    assert hits, 'artifact: no element matches %r on page %d' % (o.get('text', o.get('fig')), o['page'])
    nums = read_parent_tree(root)
    pages = {pg.objgen: i for i, pg in enumerate(pdf.pages)}
    to_art = {}
    for e in hits:
        queue_artifact(pdf, e, pages, nums, to_art)
    for pn, ms in to_art.items():
        artifact_mcids(pdf, pdf.pages[pn], ms)
    write_parent_tree(pdf, root, nums)
    log.append('artifact %d x %r on p%d' % (len(hits), o.get('text', o.get('fig')), o['page']))


def op_alt(t, o, log):
    """correct the Alt text of one Figure (found by its current Alt, page and nth)"""
    fig = t.find(o['fig'], alt=True, page=o.get('page'), nth=o.get('nth', 1))
    assert fig.get('/S') == '/Figure', 'alt: not a Figure'
    old = str(fig.get('/Alt', ''))
    fig.Alt = String(o['text'])
    log.append('alt p%s %r -> %r' % (o.get('page'), old[:25], o['text']))


OPS = {'alt': op_alt, 'split_inline': op_split_inline, 'split_lines': op_split_lines, 'artifact': op_artifact, 'sort_page': op_sort_page, 'inline': op_inline, 'move': op_move, 'rows': op_rows, 'rows_in': op_rows_in, 'flatten': op_flatten, 'table': op_table}


def fix(ops, src, dst):
    pdf = load(src)
    t = Tree(pdf)
    log = []
    for o in ops:
        kind = 'move' if 'move' in o else next(k for k in OPS if k in o)
        OPS[kind](t, o if kind in ('move',) else o[kind], log)
        t.refresh()
    pdf.save(dst)
    return log


if __name__ == '__main__':
    cfg = json.load(open(sys.argv[1]))
    print('\n'.join(fix(cfg[sys.argv[2]], sys.argv[3], sys.argv[4])))
