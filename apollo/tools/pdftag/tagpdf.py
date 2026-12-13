"""Add a structure tree (tags) to an untagged PDF without changing how it looks.

Every text-showing operator is wrapped in marked content with an MCID (or as an
Artifact); paths, images and shadings become Artifacts unless declared figures.
Usage: tagpdf.py <kind sds|cdft> <src> <dst> <title>
"""
import sys, re, io, bisect
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import pikepdf
from pikepdf import Name, Dictionary, Array, String, Operator, ContentStreamInstruction as CSI
import pymupdf
from analyze import load, analyze, TEXTOPS
from lines import build_lines
from rows import rows_of

PATH_CONS = {'m', 'l', 'c', 'v', 'y', 'h', 're'}
PATH_PAINT = {'S', 's', 'f', 'F', 'f*', 'B', 'B*', 'b', 'b*', 'n'}


def is_bold(font):
    return bool(re.search(r'bold|-bd$|-bd\b|black|heavy', font, re.I))


FR = set("le la les de du des et ou pour avec une un au aux par sur ne pas vous votre si est ce cette dans plus ans "
         "enfants utiliser bien eau usage seulement lorsque tout cas appeler immédiatement obtenir assistance "
         "médicale garder hors portée consultez cessez état agiter appliquer uniformément cuir chevelu laisser "
         "agir plusieurs puis rincer moins fois semaine selon directives docteur pharmacien limite pellicules "
         "démangeaison associés fabriqué composantes domestiques importées satisfaction garantie argent remis "
         "communiquez visitez composez ingrédients inactifs mode emploi mises garde adultes".split())
EN = set("the and of for with use if or to your after by is not are on this contact children years older only "
         "when keep away get help right reach swallowed call poison control centre center medical stop ask "
         "doctor condition worsens does improve regular product shake well apply evenly scalp leave several "
         "minutes then rinse least twice per week directed adults water reduces symptoms itching associated "
         "manufactured made domestic imported components guaranteed money back please visit questions "
         "ingredients inactive directions warnings uses external avoid eyes occurs thoroughly".split())


def lang_of(text):
    words = re.findall(r"[a-zà-ÿ]+", text.lower())
    fr = sum(w in FR for w in words)
    en = sum(w in EN for w in words)
    if fr >= 2 and fr > 2 * en:
        return 'fr'
    if en >= 2 and en > 2 * fr:
        return 'en'
    return None


def normalize(t):
    t = re.sub(r'\.{3,}', ' ', t)                          # dot leaders
    t = re.sub(r'([a-z\)])([.,?])([A-Z])', r'\1\2 \3', t)  # 'children.If', 'back.Please'
    t = re.sub(r'([A-Z]{2,}\.)([A-Z]{2,})', r'\1 \2', t)    # 'INC.TORONTO'
    t = re.sub(r'([a-z]),([a-z])', r'\1, \2', t)             # 'swallowed,call'
    t = re.sub(r'\?(\d)', r'? \1', t)                        # 'Questions?1-888'
    t = re.sub(r'\s+', ' ', t)
    return t


class Elem:
    def __init__(self, S, lines=None, lang=None, alt=None, children=None, attrs=None, op=None, page=None):
        self.S = S
        self.lines = lines or []
        self.lang = lang
        self.alt = alt
        self.children = children or []
        self.attrs = attrs
        self.op = op        # for figures: Do op index
        self.page = page

    def top(self):
        if self.lines:
            return min(l['bbox'][1] for l in self.lines)
        if self.children:
            return min(c.top() for c in self.children)
        return 0


# ---------------------------------------------------------------- SDS layout
def sds_elements(pn, lines, figures, open_table):
    def lh(l):
        return max(l['bbox'][3] - l['bbox'][1], 1)

    rows = rows_of(lines)
    els = []
    table = open_table  # continuing table from previous page
    cols = table.attrs['cols'] if table else None

    def col_of(l):
        best, bi = -1, 0
        for i, (a, b) in enumerate(cols):
            ov = min(l['bbox'][2], b + 4) - max(l['bbox'][0], a - 4)
            if ov > best:
                best, bi = ov, i
        if best <= 0:
            cx = (l['bbox'][0] + l['bbox'][2]) / 2
            bi = min(range(len(cols)), key=lambda i: abs((cols[i][0] + cols[i][1]) / 2 - cx))
        return bi

    def new_tr(cells_lines, head=False):
        cells = [Elem('TH' if head else 'TD') for _ in cols]
        for c in cells:
            c._pn = pn
        if head:
            for c in cells:
                c.attrs = {'Scope': 'Column'}
        for l in cells_lines:
            cells[col_of(l)].lines.append(l)
        tr = Elem('TR', children=cells)
        tr._pn = pn
        return tr

    prev_bottom = None
    header_phase = False
    for r in rows:
        cells = r['cells']
        c0 = cells[0]
        txt = c0['text'].strip()
        size = max(c['size'] for c in cells)
        bold = all(c.get('allbold', is_bold(c['font'])) for c in cells)
        h = max(lh(c) for c in cells)
        gap = (r['y0'] - prev_bottom) if prev_bottom is not None else 0
        prev_bottom = r['y1']
        # --- inside a table?
        if table is not None:
            in_col0 = c0['bbox'][0] < cols[0][1] + 4 and c0['bbox'][0] > cols[0][0] - 15
            ends = (size >= 11.5 or gap > 2.6 * h or c0['bbox'][0] < cols[0][0] - 15
                    or (bold and not header_phase and len(cells) == 1 and c0['bbox'][0] < 70)
                    or (len(cells) == 1 and len(c0['text']) > 70))
            if not ends:
                if header_phase and not in_col0 and table.children[0]._pn == pn:
                    tr = table.children[0]
                    for l in cells:
                        tr.children[col_of(l)].lines.append(l)
                    continue
                header_phase = False
                if in_col0 or not table.children[1:] or table.children[-1]._pn != pn:
                    table.children.append(new_tr(cells))
                else:
                    tr = table.children[-1]
                    for l in cells:
                        tr.children[col_of(l)].lines.append(l)
                continue
            table = None
            cols = None
        # --- start a table
        if len(cells) >= 3 and re.match(r'(Chemical name|Property)\b', txt):
            cols = [(c['bbox'][0], c['bbox'][2]) for c in cells]
            table = Elem('Table', attrs={'cols': cols})
            table.children.append(new_tr(cells, head=True))
            header_phase = True
            els.append(table)
            continue
        last = els[-1] if els else None
        if size >= 18:
            els.append(Elem('H1', list(cells)))
        elif size >= 11.5 and bold:
            els.append(Elem('H2', list(cells)))
        elif (last is not None and last.S == 'P' and getattr(last, 'labelrow', False)
              and c0['bbox'][0] > 150 and gap < 1.2 * h):
            last.lines.extend(cells)                        # value continues on next line
        elif (last is not None and last.S == 'P' and getattr(last, 'labelrow', False)
              and c0.get('allbold') and c0['bbox'][0] < 70 and gap < 0.5 * h
              and all(c['bbox'][0] > 150 for c in cells[1:])):
            nb = max((i for i, l in enumerate(last.lines) if l.get('allbold')), default=0)
            last.lines.insert(nb + 1, c0)                    # label wraps to a second line
            last.lines.extend(cells[1:])                     # value continues too
        elif (last is not None and last.S == 'P' and len(cells) == 1 and gap < 0.5 * h
              and abs(c0['bbox'][0] - last.lines[-1]['bbox'][0]) < 20
              and is_bold(c0['font']) == is_bold(last.lines[-1]['font'])):
            last.lines.append(c0)                            # wrapped paragraph
        elif len(cells) == 1 and bold and c0['bbox'][0] < 70 and len(txt) < 90:
            els.append(Elem('H3', [c0]))
        else:
            e = Elem('P', list(cells))
            e.labelrow = len(cells) >= 2 and is_bold(c0['font']) and c0['bbox'][0] < 70
            els.append(e)
    # figures by position
    for f in figures:
        y = f.top_y
        idx = next((i for i, e in enumerate(els) if e.top() > y), len(els))
        els.insert(idx, f)
    return els, table


def sds_artifact(pn, l, page_h):
    t = l['text'].strip()
    if not t or set(t) <= {'_'}:
        return True
    if re.fullmatch(r'Page\s*\d+\s*/\s*\d+', t):
        return True
    if pn > 0 and l['bbox'][3] < 62:
        return True
    if l['bbox'][1] > 715:
        return True
    return False


# --------------------------------------------------------------- CDFT layout
HEAD_RE = re.compile(r"^(Drug Facts|Active ingre|Uses\b|Warnings\b|Directions\b|Inactive ingredients|"
                     r"Other information|Questions\?)", re.I)


def cdft_artifact(pn, l, page_h):
    t = l['text'].strip()
    tt = re.sub(r'\s', '', t)
    if not tt:
        return True
    if l['size'] <= 5.2:
        return True
    if l['size'] >= 10 and len(tt) < 15:          # printer marks (TOP RELEASE / BASE)
        return True
    if re.match(r'^(Lot:|Peelhere|Peel here|lapellicule|Baseofbottle|Base of bottle)', tt if tt.startswith(('Lot', 'Peel', 'lap', 'Base')) else t, re.I):
        return True
    if re.match(r'^(Lot:|Peel ?here|la ?pellicule|Base of bottle)', t, re.I):
        return True
    return False


def cdft_elements(pn, lines, page_w):
    title = [l for l in lines if l['size'] >= 10]
    rest = [l for l in lines if l['size'] < 10]
    els = []
    if title:
        els.append(Elem('H1', sorted(title, key=lambda l: (l['bbox'][1], l['bbox'][0]))))
    # columns = groups of lines whose x-ranges overlap (panels are separated by white space)
    iv = sorted([l['bbox'][0], l['bbox'][2]] for l in rest)
    groups = []
    for a, b in iv:
        if groups and a <= groups[-1][1] + 6:
            groups[-1][1] = max(groups[-1][1], b)
        else:
            groups.append([a, b])
    colsets = [[l for l in rest if g[0] - 0.1 <= l['bbox'][0] <= g[1]] for g in groups]
    for colset in colsets:
        colset.sort(key=lambda l: (round(l['bbox'][1] / 2), l['bbox'][0]))
        cur = None
        prev = None
        for l in colset:
            t = l['text'].strip()
            lg = lang_of(t)
            head = bool(HEAD_RE.match(t)) and (is_bold(l['font']) or l['size'] >= 6.9)
            if prev is not None:
                gap = l['bbox'][1] - prev['bbox'][3]
            else:
                gap = 99
            if cur is not None and cur.S == 'H2' and not head and is_bold(l['font']) and gap < 2 and \
                    re.match(r"^(Ingrédient|Info-? ?médicament|Purpose)", t):
                cur.lines.append(l)                                  # French half of a heading
            elif head:
                cur = Elem('H2', [l])
                els.append(cur)
            elif (cur is not None and cur.S == 'P' and gap < 0.9 * l['size']
                  and abs(l['bbox'][0] - cur.lines[0]['bbox'][0]) < 12
                  and (lg is None or cur.lang is None or lg == cur.lang)):
                cur.lines.append(l)
                if cur.lang is None and lg:
                    cur.lang = lg
            else:
                cur = Elem('P', [l], lang=lg)
                els.append(cur)
            prev = l
    for e in els:
        if e.S == 'P' and e.lang == 'en':
            e.lang = None
    return els


# ------------------------------------------------------------------- writer
def tag(kind, src, dst, title, doc_lang='en-CA', figure_alt=None):
    pdf = load(src)
    res, opsets, d = analyze(pdf)
    root_elems = []
    page_mcid_owner = []      # per page: list of struct elem dict by MCID
    page_plan = []            # per page: {op_idx: (tag, mcid)} , figure ops, artifact ops
    open_table = None
    doc_elem = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=Name.Document))
    pending = []              # (Elem, pn)
    for pn, info in enumerate(res):
        page = pdf.pages[pn]
        ops = opsets[pn]
        # ops inside existing artifacts
        inside_art = set()
        stack = []
        for i, op in enumerate(ops):
            o = str(op.operator)
            if o in ('BDC', 'BMC'):
                stack.append(str(op.operands[0]) == '/Artifact')
            elif o == 'EMC':
                stack and stack.pop()
            elif any(stack):
                inside_art.add(i)
        lines = build_lines(info)
        pw, ph = float(d[pn].rect.width), float(d[pn].rect.height)
        content = []
        for l in lines:
            if all(o in inside_art for o in l['ops']):
                continue
            if (sds_artifact if kind == 'sds' else cdft_artifact)(pn, l, ph):
                continue
            content.append(l)
        # figures
        figures = []
        if kind == 'sds' and figure_alt:
            imginfo = d[pn].get_image_info(xrefs=True)
            do_ops = [i for i, op in enumerate(ops) if str(op.operator) == 'Do' and i not in inside_art]
            # match Do ops with image infos in order
            xo = page.Resources.get('/XObject', {})
            for i in do_ops:
                nm = ops[i].operands[0]
                xobj = xo.get(nm)
                if xobj is None:
                    continue
                w, hh = int(xobj.get('/Width', 0)), int(xobj.get('/Height', 0))
                if (w, hh) in figure_alt:
                    bb = next((im['bbox'] for im in imginfo if im['width'] == w and im['height'] == hh), None)
                    f = Elem('Figure', alt=figure_alt[(w, hh)], op=i)
                    f.top_y = bb[1] if bb else 0
                    f.bbox = bb
                    figures.append(f)
        if kind == 'sds':
            els, open_table = sds_elements(pn, content, figures, open_table)
            if open_table is not None and open_table in [e for e, _ in pending]:
                pass
        else:
            els = cdft_elements(pn, content, pw)
        for e in els:
            if not any(e is x for x, _ in pending):
                pending.append((e, pn))
        page_plan.append({'els': els, 'inside_art': inside_art})
    # ---------------------------------------------------------- build tree
    mcid_next = [0] * len(pdf.pages)
    parent_arrays = [[] for _ in pdf.pages]
    opmap = [dict() for _ in pdf.pages]      # op idx -> (tag, mcid)

    def mk(S, parent, pn=None, **kw):
        dct = Dictionary(Type=Name.StructElem, S=Name('/' + S), P=parent)
        if pn is not None:
            dct.Pg = pdf.pages[pn].obj
        for k, v in kw.items():
            dct[Name('/' + k)] = v
        return pdf.make_indirect(dct)

    def line_mcids(pn, l, tagname, owner):
        out = []
        for o in sorted(l['ops']):
            m = mcid_next[pn]
            mcid_next[pn] += 1
            opmap[pn][o] = (tagname, m)
            parent_arrays[pn].append(owner)
            out.append(m)
        return out

    def fill_text(elem_obj, e, pn, tagname):
        K = Array()
        n = len(e.lines)
        for li, l in enumerate(e.lines):
            raw = ''.join(res[pn][o]['text'] for o in sorted(l['ops']))
            want = normalize(l['text'])
            last = li == n - 1
            if not last and not re.search(r'[\s\-]$', want):
                want_t = want + ' '
            else:
                want_t = want
            needs = re.sub(r'\s+', ' ', raw).strip() != want.strip() or (not last and not re.search(r'[\s\-]$', raw))
            if needs:
                sp = mk('Span', elem_obj, pn, ActualText=String(want_t))
                kk = line_mcids(pn, l, 'Span', sp)
                sp.K = Array(kk) if len(kk) > 1 else kk[0]
                K.append(sp)
            else:
                for m in line_mcids(pn, l, tagname, elem_obj):
                    K.append(m)
        elem_obj.K = K

    def elem_page(e, default):
        return getattr(e, '_pn', default)

    for e, pn in pending:
        if e.S == 'Table':
            tbl = mk('Table', doc_elem)
            trs = Array()
            for tr in e.children:
                tr_pn = next((pg for pg in [getattr(tr, '_pn', None)] if pg is not None), None)
                trd = mk('TR', tbl)
                tds = Array()
                for c in tr.children:
                    cpn = c._pn if hasattr(c, '_pn') else pn
                    cd = mk(c.S, trd, cpn)
                    if c.attrs:
                        cd.A = Dictionary(O=Name.Table, Scope=Name('/' + c.attrs['Scope']))
                    if c.lines:
                        fill_text(cd, c, cpn, c.S)
                    tds.append(cd)
                trd.K = tds
                trs.append(trd)
            tbl.K = trs
            root_elems.append(tbl)
        elif e.S == 'Figure':
            fd = mk('Figure', doc_elem, pn, Alt=String(e.alt))
            m = mcid_next[pn]
            mcid_next[pn] += 1
            opmap[pn][e.op] = ('Figure', m)
            parent_arrays[pn].append(fd)
            fd.K = m
            root_elems.append(fd)
        else:
            kw = {}
            if e.lang == 'fr':
                kw['Lang'] = String('fr-CA')
            ed = mk(e.S, doc_elem, pn, **kw)
            fill_text(ed, e, pn, e.S)
            root_elems.append(ed)
    doc_elem.K = Array(root_elems)
    # ---------------------------------------------------------- content streams
    for pn, page in enumerate(pdf.pages):
        ops = opsets[pn]
        inside_art = page_plan[pn]['inside_art']
        out = []
        in_path = False
        A = lambda: CSI([Name.Artifact], Operator('BMC'))
        E = lambda: CSI([], Operator('EMC'))
        for i, op in enumerate(ops):
            o = str(op.operator)
            if i in inside_art or o in ('BDC', 'BMC', 'EMC'):
                out.append(op)
                continue
            if o in TEXTOPS:
                if i in opmap[pn]:
                    t, m = opmap[pn][i]
                    out += [CSI([Name('/' + t), Dictionary(MCID=m)], Operator('BDC')), op, E()]
                else:
                    out += [A(), op, E()]
            elif o in PATH_CONS:
                if not in_path:
                    out.append(A())
                    in_path = True
                out.append(op)
            elif o in PATH_PAINT:
                if not in_path:
                    out.append(A())
                out += [op, E()]
                in_path = False
            elif o == 'Do':
                if i in opmap[pn]:
                    t, m = opmap[pn][i]
                    out += [CSI([Name('/' + t), Dictionary(MCID=m)], Operator('BDC')), op, E()]
                else:
                    out += [A(), op, E()]
            elif o in ('sh', 'INLINE IMAGE', 'BI'):
                out += [A(), op, E()]
            else:
                out.append(op)
        page.Contents = pdf.make_stream(pikepdf.unparse_content_stream(out))
        page.obj.StructParents = pn
        page.obj.Tabs = Name.S
    nums = Array()
    for pn in range(len(pdf.pages)):
        nums.append(pn)
        nums.append(Array(parent_arrays[pn]))
    str_root = pdf.make_indirect(Dictionary(Type=Name.StructTreeRoot, K=doc_elem,
                                            ParentTree=pdf.make_indirect(Dictionary(Nums=nums)),
                                            ParentTreeNextKey=len(pdf.pages)))
    doc_elem.P = str_root
    pdf.Root.StructTreeRoot = str_root
    pdf.Root.MarkInfo = Dictionary(Marked=True)
    pdf.Root.Lang = String(doc_lang)
    vp = pdf.Root.get('/ViewerPreferences', Dictionary())
    vp.DisplayDocTitle = True
    pdf.Root.ViewerPreferences = vp
    pdf.docinfo[Name.Title] = String(title)
    with pdf.open_metadata(set_pikepdf_as_editor=False) as meta:
        meta['dc:title'] = title
        meta['dc:language'] = [doc_lang]
    pdf.save(dst, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
    return {'pages': len(pdf.pages), 'mcids': sum(mcid_next), 'elements': len(root_elems)}


_PH = {}


def ph_of(pn):
    return _PH.get(pn, 792)


if __name__ == '__main__':
    kind, src, dst, title = sys.argv[1:5]
    alt = {(100, 100): 'GHS pictogram: flame (flammable)'} if kind == 'sds' else None
    print(tag(kind, src, dst, title, figure_alt=alt))
