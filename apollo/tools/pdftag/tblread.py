"""Print what a screen reader announces in each table of a tagged PDF (WCAG 1.3.1 check).

A screen reader that uses the PDF tags (NVDA or JAWS with Acrobat Reader) announces a data cell
together with the header cells that belong to it: TH cells in the same column with Scope Column
(or Both), and TH cells in the same row with Scope Row (or Both), or the cells named in the
cell's Headers attribute. This script builds the grid from the tag tree (ColSpan/RowSpan
included) and prints, for every cell, "row header, column header, value". A real reader says only
the header that changed since the last cell, so moving along a row you hear the column header,
moving down a column you hear the row header.

It also reports what makes a table hard to use: a data cell with no header at all, rows whose
width differs from the rest, and rows whose cells are all empty.

Usage: python3 tblread.py <file.pdf> [page,...]
"""
import sys, os, re
from pikepdf import Name, Array, Dictionary
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tblfix import Doc, tables_of, rows_of, cells_of
from pdffix import table_attr


def scope_of(c):
    s = table_attr(c, '/Scope')
    return str(s)[1:] if s is not None else None


def build_grid(doc, t):
    """returns (rows, {(row, col): cell}, nrows, ncols); a spanning cell fills all its slots."""
    rows = rows_of(t)
    taken = {}
    for ri, r in enumerate(rows):
        ci = 0
        for c in cells_of(r):
            while (ri, ci) in taken:
                ci += 1
            cs = int(table_attr(c, '/ColSpan') or 1)
            rs = int(table_attr(c, '/RowSpan') or 1)
            cell = {'el': c, 'th': c.S == Name.TH, 'scope': scope_of(c), 'text': doc.text(c),
                    'row': ri, 'col': ci, 'cs': cs, 'rs': rs, 'sect': None,
                    'id': str(c.get('/ID')) if c.get('/ID') is not None else None,
                    'headers': [str(h) for h in (table_attr(c, '/Headers') or [])]}
            for dr in range(rs):
                for dc in range(cs):
                    taken[(ri + dr, ci + dc)] = cell
            ci += cs
    nrows = len(rows)
    ncols = max((k[1] for k in taken), default=-1) + 1
    return rows, taken, nrows, ncols


def headers_for(cell, taken, nrows, ncols, by_id):
    if cell['headers']:
        return [by_id[h]['text'] for h in cell['headers'] if h in by_id], []
    col_h, row_h = [], []
    for c in range(cell['col'], cell['col'] + cell['cs']):
        for r in range(0, cell['row']):
            h = taken.get((r, c))
            if h and h['th'] and h['scope'] in ('Column', 'Both') and h['text'] and h['text'] not in col_h:
                col_h.append(h['text'])
    for r in range(cell['row'], cell['row'] + cell['rs']):
        for c in range(0, cell['col']):
            h = taken.get((r, c))
            if h and h['th'] and h['scope'] in ('Row', 'Both') and h['text'] and h['text'] not in row_h:
                row_h.append(h['text'])
    return row_h, col_h


def short(s, n=48):
    s = re.sub(r'\s+', ' ', s).strip()
    return s if len(s) <= n else s[:n - 1] + '…'


def main(path, pages=None):
    doc = Doc(path)
    title = str(doc.pdf.docinfo.get('/Title', ''))
    print(f'# {title}')
    problems = 0
    for ti, t in enumerate(tables_of(doc.root)):
        pg = doc.page(t)
        if pages and pg not in pages:
            continue
        rows, taken, nrows, ncols = build_grid(doc, t)
        by_id = {c['id']: c for c in taken.values() if c['id']}
        widths = [sum(1 for k in taken if k[0] == r) for r in range(nrows)]
        print(f'\n## Table {ti + 1}, page {pg}: "table with {nrows} rows and {ncols} columns"')
        seen = set()
        for r in range(nrows):
            row_cells = []
            for c in range(ncols):
                cell = taken.get((r, c))
                if cell is None or id(cell) in seen:
                    continue
                seen.add(id(cell))
                row_cells.append(cell)
            if not any(x['text'] for x in row_cells):
                print(f'  row {r + 1}: (all cells empty)  <-- PROBLEM')
                problems += 1
                continue
            out = []
            for cell in row_cells:
                if cell['th']:
                    out.append(f"[{cell['scope'] or 'no scope'} header] {short(cell['text'])}")
                    continue
                rh, ch = headers_for(cell, taken, nrows, ncols, by_id)
                val = short(cell['text']) or '(empty)'
                if not rh and not ch:
                    out.append(f'{val}  <-- no header')
                    if cell['text']:
                        problems += 1
                else:
                    out.append(', '.join([short(h, 30) for h in rh + ch] + [val]))
            print(f'  row {r + 1}: ' + '  |  '.join(out))
        if len(set(widths)) > 1:
            print(f'  row widths differ: {widths}  <-- PROBLEM')
            problems += 1
    print(f'\nproblems: {problems}')
    return problems


if __name__ == '__main__':
    pages = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else None
    main(sys.argv[1], pages)
