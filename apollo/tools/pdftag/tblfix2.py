"""Second table pass: repair tables whose header cells are wrong (WCAG 1.3.1), found with tblread.py.

tblfix.py left tables that already had TH cells alone ('keep'). In some SDS templates the original
tagging marked the first row and first column TH, and pdffix gave them Column/Row scopes by
position, so a label/value table ("Eye Contact: | Rinse...") announced its first pair as a column
header for every row. Only the structure tree changes; the pages are not touched.

Per table (1-based numbers, as tblread.py prints them), one action:
  keep     leave the table as it is
  row      label/value table: every TH becomes TD, THead/TBody go; leading rows with one filled
           cell (an intro sentence or caption) move out, before the table, as paragraphs; then the
           first cell of every row with two or more filled cells becomes TH Scope=Row
  text     not a data table: tblfix.to_text (Table/TR -> Div, cells -> P)
  layout   tblfix.layout after a reset: text, except runs that start with a "Chemical name" row,
           which become real tables (header row TH Column, first column TH Row)
  rebuild  {"lift": [[r, c], ...], "drop": [[r, c], ...], "header": [[r, c], ...]}
           cells by original row/cell index: `lift` cells move out before the table as paragraphs,
           `drop` cells (empty) are removed, `header` cells form the header row (TH Column, in this
           order, spans removed) in a THead; the rows after the header row form the TBody with the
           first cell TH Row; rows left without cells are removed
  split    {"split": n}: rows n.. (0-based) become a table of their own right after this one,
           with row n as its header row (TH Column)
A file's entry may also hold "order": a list of orderfix.py operations run after the table actions
(e.g. split_lines + flatten where a table became text whose lines the original tagging had merged).

Usage: python3 tblfix2.py <config.json> <key> <src.pdf> <dst.pdf>
"""
import sys, os, json
from pikepdf import Name, Dictionary, Array
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tblfix import Doc, tables_of, rows_of, cells_of, to_text, layout, new_elem, make_th, SECT
from pdffix import kids_of, struct_kids, set_kids, fix_tables


def tattrs(c):
    a = c.get('/A')
    objs = list(a) if isinstance(a, Array) else ([a] if a is not None else [])
    return [o for o in objs if isinstance(o, Dictionary) and o.get('/O') == Name.Table]


def drop_attr(c, *keys):
    for o in tattrs(c):
        for k in keys:
            if k in o:
                del o[k]


def to_td(c):
    if c.S == Name.TH:
        c.S = Name.TD
    drop_attr(c, '/Scope', '/Headers')


def index_in(par, e):
    return next(i for i, k in enumerate(kids_of(par)) if isinstance(k, Dictionary) and k.objgen == e.objgen)


def remove(e):
    par = e.P
    set_kids(par, [k for k in kids_of(par) if not (isinstance(k, Dictionary) and k.objgen == e.objgen)])


def insert_before(t, items):
    par = t.P
    i = index_in(par, t)
    ks = kids_of(par)
    set_kids(par, ks[:i] + items + ks[i:])
    for x in items:
        x.P = par


def lift_items(cell):
    """what a lifted cell becomes outside the table: its own paragraphs when it only wraps them,
    else the cell itself as a P (Div when it holds structure)"""
    ks = kids_of(cell)
    if ks and all(isinstance(k, Dictionary) and '/S' in k for k in ks):
        return ks
    cell.S = Name.Div if struct_kids(cell) else Name.P
    if '/A' in cell:
        del cell['/A']
    return [cell]


def flat_rows(t):
    """rows directly under the Table (THead/TBody/TFoot removed)"""
    rows = rows_of(t)
    for s in struct_kids(t):
        if s.S in SECT:
            assert all(isinstance(k, Dictionary) for k in kids_of(s)), 'section holds content of its own'
    for r in rows:
        r.P = t
    t.K = Array(rows)
    return rows


def filled(doc, cells):
    return [c for c in cells if doc.text(c)]


def act_row(doc, t, log):
    rows = flat_rows(t)
    for r in rows:
        for c in cells_of(r):
            to_td(c)
    lifted = []
    while rows and len(filled(doc, cells_of(rows[0]))) == 1 and len(rows) > 1:
        r = rows.pop(0)
        for c in cells_of(r):
            if doc.text(c):
                lifted += lift_items(c)
        remove(r)
    if lifted:
        insert_before(t, lifted)
        log['lifted'] = log.get('lifted', 0) + len(lifted)
    for r in rows:
        cs = cells_of(r)
        if len(filled(doc, cs)) >= 2 and doc.text(cs[0]):
            make_th(cs[0], Name.Row, log)


def act_rebuild(doc, t, spec, log):
    rows = flat_rows(t)
    grid = [cells_of(r) for r in rows]
    cell = lambda rc: grid[rc[0]][rc[1]]
    lifted = []
    for rc in spec.get('lift', []):
        c = cell(rc)
        remove(c)
        lifted += lift_items(c)
    for rc in spec.get('drop', []):
        c = cell(rc)
        assert not doc.text(c) and not struct_kids(c), 'rebuild: drop cell is not empty'
        remove(c)
    head = [cell(rc) for rc in spec['header']]
    hrow_i = max(rc[0] for rc in spec['header'])
    hrow = rows[hrow_i]
    for c in head:
        if c.P.objgen != hrow.objgen:
            remove(c)
        c.P = hrow
        drop_attr(c, '/ColSpan', '/RowSpan')
        to_td(c)
        make_th(c, Name.Column, log)
    hrow.K = Array(head)
    body = rows[hrow_i + 1:]
    for r in rows[:hrow_i]:
        assert not cells_of(r), 'rebuild: a row above the header still has cells'
    if lifted:
        insert_before(t, lifted)
        log['lifted'] = log.get('lifted', 0) + len(lifted)
    th = new_elem(doc.pdf, Name.THead, t, hrow)
    tb = new_elem(doc.pdf, Name.TBody, t, body[0])
    hrow.P = th
    th.K = Array([hrow])
    for r in body:
        r.P = tb
        cs = cells_of(r)
        for c in cs:
            to_td(c)
        if len(filled(doc, cs)) >= 2 and doc.text(cs[0]):
            make_th(cs[0], Name.Row, log)
    tb.K = Array(body)
    t.K = Array([th, tb])
    log['rebuilt'] = log.get('rebuilt', 0) + 1


def act_split(doc, t, n, log):
    rows = flat_rows(t)
    a, b = rows[:n], rows[n:]
    assert a and len(b) >= 2, 'split: both parts need rows'
    nt = new_elem(doc.pdf, Name.Table, t.P, b[0])
    for x in ('/A',):
        if x in t:
            nt[x] = t[x]
    par = t.P
    i = index_in(par, t)
    ks = kids_of(par)
    set_kids(par, ks[:i + 1] + [nt] + ks[i + 1:])
    for part, tab in ((a, t), (b, nt)):
        for r in part:
            for c in cells_of(r):
                to_td(c)
        h, body = part[0], part[1:]
        th = new_elem(doc.pdf, Name.THead, tab, h)
        tb = new_elem(doc.pdf, Name.TBody, tab, body[0])
        h.P = th
        th.K = Array([h])
        for r in body:
            r.P = tb
        tb.K = Array(body)
        tab.K = Array([th, tb])
        for c in cells_of(h):
            make_th(c, Name.Column, log)
    log['split'] = log.get('split', 0) + 1


def fix(cfg, src, dst):
    doc = Doc(src)
    tabs = tables_of(doc.root)
    log, plan = {}, []
    for k, act in sorted(((k, v) for k, v in cfg.items() if k != 'order'), key=lambda kv: int(kv[0])):
        t = tabs[int(k) - 1]
        name = act if isinstance(act, str) else next(iter(act))
        plan.append('T%s:%s' % (k, name))
        if act == 'keep':
            continue
        if act == 'row':
            act_row(doc, t, log)
        elif act == 'text':
            to_text(doc.pdf, t, log)
        elif act == 'layout':
            rows = flat_rows(t)
            for r in rows:
                for c in cells_of(r):
                    to_td(c)
            layout(doc, t, rows, log)
        elif 'rebuild' in act:
            act_rebuild(doc, t, act['rebuild'], log)
        elif 'split' in act:
            act_split(doc, t, act['split'], log)
        else:
            raise SystemExit('unknown action %r' % (act,))
    fix_tables(doc.pdf, doc.root, log)
    doc.pdf.save(dst)
    log['plan'] = ' '.join(plan)
    if cfg.get('order'):
        import orderfix
        tmp = dst + '.tables.pdf'
        os.replace(dst, tmp)
        log['order'] = orderfix.fix(cfg['order'], tmp, dst)
        os.remove(tmp)
    return log


if __name__ == '__main__':
    cfg = json.load(open(sys.argv[1]))
    print(json.dumps(fix(cfg[sys.argv[2]], sys.argv[3], sys.argv[4])))
