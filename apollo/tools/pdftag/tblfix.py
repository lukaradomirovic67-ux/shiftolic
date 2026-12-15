"""Give the tables of an already tagged PDF real headers, without changing how it looks (WCAG 1.3.1).

veraPDF does not flag a table whose cells are all TD, but a screen reader then reads bare values
("64-17-5") without the column or row they belong to. Per table one action, from the config or the
automatic choice printed by --dump:
  col    first row becomes TH Scope=Column (and is wrapped in THead, the rest in TBody)
  row    first column becomes TH Scope=Row (label/value tables such as SDS sections)
  both   first row TH Column and, in the other rows, first column TH Row
  text   not a data table (a frame of one cell, one column, or a header with no data):
         Table/TR become Div, cells become P (or Div when they hold structure)
  layout a whole page section laid out as a table (newer SDS template): read as text like 'text',
         but every run of rows that starts with a "Chemical name | ..." header row becomes its own
         real table ('both')
  merge  a table continued on the next page: its rows join the body of the table before it
  keep   leave as it is (default for tables that already have TH cells)
A file's config is one {table index or "*": action} map, or a list of them run as passes: tables
nested in a 'layout' or 'text' table only show up as tables of their own in the next pass. After
the listed passes, automatic passes run until every table has TH cells.
Rows whose cells are all empty are taken out of the tree in every table; their marked content
becomes Artifact, so every painted item stays either tagged or artifact.

Usage: python3 tblfix.py --dump <src.pdf>
       python3 tblfix.py <config.json> <key> <src.pdf> <dst.pdf>
"""
import sys, os, re, json
import pikepdf
from pikepdf import Name, Dictionary, Array
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze import load
from pdffix import (remove_elem, kids_of, struct_kids, set_kids, read_parent_tree, write_parent_tree, mcid_text,
                    artifact_mcids, elem_mcids, queue_artifact, table_attr, fix_tables)

SECT = (Name.THead, Name.TBody, Name.TFoot)


def tables_of(root):
    out = []
    def walk(e):
        if e.get('/S') == Name.Table:
            out.append(e)
            return
        for c in struct_kids(e):
            walk(c)
    walk(root)
    return out


def rows_of(t):
    rows = []
    def collect(x):
        for c in struct_kids(x):
            if c.S == Name.TR:
                rows.append(c)
            elif c.S in SECT:
                collect(c)
    collect(t)
    return rows


def cells_of(r):
    return [c for c in struct_kids(r) if c.S in (Name.TH, Name.TD)]


class Doc:
    def __init__(self, path):
        self.pdf = load(path)
        self.root = self.pdf.Root.StructTreeRoot
        self.pages = {p.objgen: i for i, p in enumerate(self.pdf.pages)}
        self.texts = mcid_text(self.pdf)

    def text(self, e):
        s = ''.join(self.texts[self.pages[p]].get(m, {}).get('text', '') for p, m in elem_mcids(e) if p in self.pages)
        return re.sub(r'\s+', ' ', s).strip()

    def page(self, e):
        ms = elem_mcids(e)
        return self.pages.get(ms[0][0], -1) + 1 if ms else 0


CHEM = re.compile(r'^chemical\s*name\b', re.I)


def is_num(s):
    return bool(re.fullmatch(r'[<>≤≥~]?\s*[\d.,\-–%\s]+(%|ppm|mg|°C|°F)?', s))


def auto_action(grid):
    """grid: list of rows, each a list of cell texts (empty rows already removed)."""
    if not grid:
        return 'empty'
    nr, nc = len(grid), max(len(r) for r in grid)
    if nr == 1 or nc == 1:
        return 'text'
    first = grid[0]
    head_like = all(c and not is_num(c) and len(c) <= 60 for c in first) and len(first) == nc
    body_num = any(is_num(c) for r in grid[1:] for c in r[1:] if c)
    label_col = all(r and r[0] and len(r[0]) <= 60 for r in grid) and nc == 2
    if CHEM.match(first[0]) and nc >= 2:
        return 'both'
    if head_like and (body_num or nc >= 3):
        return 'col'
    if label_col:
        return 'row'
    if head_like:
        return 'col'
    return '?'


def analyse(doc):
    res = []
    for ti, t in enumerate(tables_of(doc.root)):
        rows = rows_of(t)
        grid, empty = [], []
        for r in rows:
            tx = [doc.text(c) for c in cells_of(r)]
            if any(tx):
                grid.append(tx)
            else:
                empty.append(r)
        res.append({'i': ti, 't': t, 'rows': rows, 'empty': empty, 'grid': grid, 'page': doc.page(t),
                    'has_th': any(c.S == Name.TH for r in rows for c in cells_of(r))})
        res[-1]['auto'] = 'keep' if res[-1]['has_th'] else auto_action(grid)
    return res


def dump(path):
    doc = Doc(path)
    for a in analyse(doc):
        nc = max((len(r) for r in a['grid']), default=0)
        print(f"T{a['i']} p{a['page']} {len(a['grid'])}x{nc} empty_rows={len(a['empty'])} th={a['has_th']} auto={a['auto']}")
        for r in a['grid'][:6]:
            print('   | ' + ' | '.join(c[:38] for c in r))
        if len(a['grid']) > 6:
            print(f'   ... {len(a["grid"]) - 6} more rows')


def new_elem(pdf, s, parent, like=None):
    e = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=s, P=parent))
    if like is not None and '/Pg' in like:
        e.Pg = like.Pg
    return e


def to_text(pdf, t, log):
    """Table -> Div; sections/rows -> Div; cells -> P when they hold only content, else Div."""
    def conv(e):
        s = e.get('/S')
        if s in (Name.Table, Name.TR) or s in SECT:
            e.S = Name.Div
        elif s in (Name.TH, Name.TD):
            e.S = Name.Div if struct_kids(e) else Name.P
            if '/A' in e:
                del e['/A']
            return
        for c in struct_kids(e):
            conv(c)
    conv(t)
    log['table_to_text'] = log.get('table_to_text', 0) + 1


def make_th(c, scope, log):
    c.S = Name.TH
    table_attr(c, '/Scope', scope)
    log['th'] = log.get('th', 0) + 1


def wrap_sections(pdf, t, rows, log):
    """First row into THead, the others into TBody (only when the rows sit directly under Table)."""
    if any(c.S in SECT for c in struct_kids(t)) or len(rows) < 2:
        return
    items = kids_of(t)
    if any(not (isinstance(x, Dictionary) and x.get('/S') == Name.TR) for x in items):
        return
    head = new_elem(pdf, Name.THead, t, rows[0])
    body = new_elem(pdf, Name.TBody, t, rows[1])
    rows[0].P = head
    head.K = Array([rows[0]])
    for r in rows[1:]:
        r.P = body
    body.K = Array(rows[1:])
    t.K = Array([head, body])
    log['thead'] = log.get('thead', 0) + 1


def row_headers(doc, rows, log):
    for r in rows:
        cs = cells_of(r)
        if len(cs) >= 2 and doc.text(cs[0]) and sum(1 for c in cs if doc.text(c)) >= 2:
            make_th(cs[0], Name.Row, log)


def cell_to_text(c):
    c.S = Name.Div if struct_kids(c) else Name.P
    if '/A' in c:
        del c['/A']


def layout(doc, t, rows, log):
    """Layout table -> Div of row Divs; runs that start with a 'Chemical name' header row -> real tables."""
    pdf = doc.pdf
    blocks, i = [], 0
    while i < len(rows):
        cs = cells_of(rows[i])
        tx = [doc.text(c) for c in cs]
        if len(cs) >= 2 and tx and CHEM.match(tx[0]) and sum(1 for x in tx if x) >= 2:
            hw, j = len(cs), i + 1
            while j < len(rows):
                n = len(cells_of(rows[j]))
                if n == hw or (n == 1 and j + 1 < len(rows) and len(cells_of(rows[j + 1])) == hw):
                    j += 1
                else:
                    break
            while j > i + 1 and len(cells_of(rows[j - 1])) != hw:   # no trailing group label
                j -= 1
            if j > i + 1:
                blocks.append(('table', rows[i:j]))
                i = j
                continue
        blocks.append(('row', rows[i]))
        i += 1
    kids = []
    for kind, b in blocks:
        if kind == 'row':
            b.S = Name.Div
            b.P = t
            for c in cells_of(b):
                cell_to_text(c)
            kids.append(b)
            log['layout_rows'] = log.get('layout_rows', 0) + 1
        else:
            nt = new_elem(pdf, Name.Table, t, b[0])
            head = new_elem(pdf, Name.THead, nt, b[0])
            body = new_elem(pdf, Name.TBody, nt, b[1])
            b[0].P = head
            head.K = Array([b[0]])
            for r in b[1:]:
                r.P = body
            body.K = Array(b[1:])
            nt.K = Array([head, body])
            for c in cells_of(b[0]):
                make_th(c, Name.Column, log)
            row_headers(doc, b[1:], log)
            kids.append(nt)
            log['sub_tables'] = log.get('sub_tables', 0) + 1
    # rows may have sat in THead/TBody: the Table itself becomes the Div that holds the blocks
    t.S = Name.Div
    if '/A' in t:
        del t['/A']
    t.K = Array(kids)
    log['table_to_layout'] = log.get('table_to_layout', 0) + 1


def merge_into(pdf, prev, t, rows, log):
    """Rows of t join prev's TBody; t must follow prev directly in the same parent."""
    if prev is None:
        raise SystemExit('merge: no table before this one')
    par = t.get('/P')
    sib = [x for x in kids_of(par) if isinstance(x, Dictionary) and '/S' in x]
    ia = next(k for k, x in enumerate(sib) if x.objgen == prev.objgen)
    ib = next(k for k, x in enumerate(sib) if x.objgen == t.objgen)
    if ib != ia + 1 or kids_of(par).__len__() != len(sib):
        raise SystemExit('merge: tables are not adjacent siblings')
    body = next((c for c in struct_kids(prev) if c.S == Name.TBody), None)
    if body is None:
        raise SystemExit('merge: table before has no TBody')
    bk = kids_of(body)
    for r in rows:
        r.P = body
        bk.append(r)
    body.K = Array(bk)
    remove_elem(t)
    log['tables_merged'] = log.get('tables_merged', 0) + 1


def fix(cfg, key, src, dst):
    doc = Doc(src)
    pdf, root, pages = doc.pdf, doc.root, doc.pages
    nums = read_parent_tree(root)
    to_art, log, plan = {}, {}, {}
    fc = cfg.get(key, {})
    over = {int(k): v for k, v in fc.items() if k != '*'}
    prev, prev_i = None, None
    for a in analyse(doc):
        act = over.get(a['i'], a['auto'])
        if a['i'] not in over and '*' in fc and act != 'keep':
            act = 'both' if act == 'both' else fc['*']
        if act == '?':
            raise SystemExit(f"{key}: table T{a['i']} (page {a['page']}) needs a decision in the config")
        plan[a['i']] = act
        if act == 'keep':
            continue
        t = a['t']
        if act == 'empty':
            queue_artifact(pdf, t, pages, nums, to_art)
            log['table_artifact'] = log.get('table_artifact', 0) + 1
            continue
        for r in a['empty']:
            queue_artifact(pdf, r, pages, nums, to_art)
            log['empty_rows'] = log.get('empty_rows', 0) + 1
        rows = rows_of(t)
        if act == 'text':
            to_text(pdf, t, log)
            continue
        if act == 'layout':
            layout(doc, t, rows, log)
            continue
        if act == 'merge':
            merge_into(pdf, prev, t, rows, log)
            if plan.get(prev_i) in ('row', 'both'):
                row_headers(doc, rows, log)
            continue
        if act in ('col', 'both'):
            for c in cells_of(rows[0]):
                make_th(c, Name.Column, log)
            wrap_sections(pdf, t, rows, log)
        if act in ('row', 'both'):
            row_headers(doc, rows[1:] if act == 'both' else rows, log)
        if act in ('col', 'both', 'row'):
            prev, prev_i = t, a['i']
    for pn, ms in to_art.items():
        artifact_mcids(pdf, pdf.pages[pn], ms)
    fix_tables(pdf, root, log)          # ColSpan so every row has the table's width, TH scope
    write_parent_tree(pdf, root, nums)
    pdf.save(dst)
    log['plan'] = ''.join(f"T{k}:{v} " for k, v in plan.items()).strip()
    return log


if __name__ == '__main__':
    if sys.argv[1] == '--dump':
        dump(sys.argv[2])
    else:
        cfg = json.load(open(sys.argv[1]))
        key, src, dst = sys.argv[2], sys.argv[3], sys.argv[4]
        passes = cfg.get(key, {})
        if not isinstance(passes, list):
            passes = [passes]
        # after the configured passes, automatic ones until no table without TH is left
        # (each 'text' or 'layout' table can uncover tables nested in its cells)
        n = 0
        while True:
            n += 1
            pc = passes[n - 1] if n <= len(passes) else {}
            if n > len(passes) and all(a['auto'] in ('keep',) for a in analyse(Doc(src))):
                break
            if n > len(passes) + 3:
                raise SystemExit(f'{key}: tables still change after {n - 1} passes')
            out = f'{dst}.pass{n}'
            log = fix({key: pc}, key, src, out)
            if src != sys.argv[3]:
                os.remove(src)
            src = out
            print(json.dumps({'pass': n, **log}))
        os.replace(src, dst)
