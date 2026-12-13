"""Repair the accessibility of PDFs that are already tagged, without changing how they look.

What it fixes (veraPDF PDF/UA-1 rule in brackets):
  - document title in Info + XMP dc:title, DisplayDocTitle, MarkInfo        [7.1-8, 7.1-9, 7.1-10]
  - document language when missing                                          [7.2-2/22/33/34]
  - Figure elements: decorative ones become Artifacts (content + tree),
    meaningful ones get Alt, Figures that really hold text are retagged      [7.3-1]
  - tables: stray Span/P directly in TR moved into the last cell,
    missing ColSpan so every row has the same width, RowSpan clamped,
    TH Scope (Column in the first row, Row elsewhere)                        [7.2-10, 7.2-42/43, 7.5-1]
  - heading order: the first heading is promoted to H1 if it is not          [7.4.2-1]
  - links: Contents on every Link annotation; untagged links get a Link
    element (with the link text and an OBJR); Tabs /S on pages with links    [7.18.1-2, 7.18.3-1, 7.18.5-1/2]
  - CIDSet streams removed from embedded CID fonts                          [7.21.4.2-2]
  - headings (WCAG 1.3.1): config text rules turn visual titles into H1-H3 (bare table cells get an
    H child), empty headings become P, per-index overrides, one-off reorder
  - figures "deep" mode for designed reports: nested text-box Figures become Div (real text kept),
    vector decoration becomes Artifact, every image (also images tagged as Span) gets Alt or Artifact,
    decided once per image content hash in the config
  - sort_pages: document children sorted by page (Word-anchored text boxes tagged on the wrong page)
Not fixable here: fonts that are not embedded in the original (7.21.4.1-1); no PDF/UA claim is added.

Usage: python3 pdffix.py <config.json> <index> <src.pdf> <dst.pdf>
       python3 pdffix.py --report <src.pdf>     (figures with their text, headings, links)
       python3 pdffix.py --missing <config.json> <index> <src.pdf> <outdir>   (deep mode: crops of undecided images)
"""
import sys, re, os, hashlib, io, json, pikepdf
from pikepdf import Name, String, Dictionary, Array
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze import load, analyze, TEXTOPS
import figinv


def kids_of(e):
    k = e.get('/K')
    if k is None:
        return []
    return list(k) if isinstance(k, Array) else [k]


def struct_kids(e):
    return [x for x in kids_of(e) if isinstance(x, Dictionary) and '/S' in x]


def set_kids(e, items):
    if not items:
        del e['/K']
    elif len(items) == 1 and not isinstance(items[0], Dictionary):
        e.K = items[0]
    else:
        e.K = Array(items)


# ---------- parent tree ----------
def read_parent_tree(root):
    nums = {}
    def walk(n):
        if '/Nums' in n:
            a = n.Nums
            for i in range(0, len(a), 2):
                nums[int(a[i])] = a[i + 1]
        for kid in n.get('/Kids', []):
            walk(kid)
    if '/ParentTree' in root:
        walk(root.ParentTree)
    return nums


def write_parent_tree(pdf, root, nums):
    arr = Array()
    for k in sorted(nums):
        arr.append(k)
        arr.append(nums[k])
    root.ParentTree = pdf.make_indirect(Dictionary(Nums=arr))
    root.ParentTreeNextKey = (max(nums) + 1) if nums else 0


# ---------- text per MCID ----------
def mcid_text(pdf):
    """{page: {mcid: {'text', 'bbox'(top-left coords)}}} using the op->glyph analyzer."""
    res, opsets, d = analyze(pdf)
    out = []
    for pn, ops in enumerate(opsets):
        page_props = pdf.pages[pn].Resources.get('/Properties', {}) if '/Resources' in pdf.pages[pn] else {}
        stack, cur = [], {}
        for i, ins in enumerate(ops):
            op = str(ins.operator)
            if op in ('BDC', 'BMC'):
                m = None
                if op == 'BDC':
                    p = ins.operands[1]
                    dct = p if isinstance(p, Dictionary) else (page_props.get(p) if page_props else None)
                    if dct is not None and '/MCID' in dct:
                        m = int(dct.MCID)
                stack.append(m)
            elif op == 'EMC':
                if stack:
                    stack.pop()
            elif op in TEXTOPS:
                m = next((x for x in reversed(stack) if x is not None), None)
                info = res[pn].get(i)
                if m is None or not info:
                    continue
                e = cur.setdefault(m, {'text': '', 'bbox': None})
                e['text'] += info['text']
                if info.get('bbox'):
                    b = info['bbox']
                    e['bbox'] = b if e['bbox'] is None else (min(e['bbox'][0], b[0]), min(e['bbox'][1], b[1]),
                                                             max(e['bbox'][2], b[2]), max(e['bbox'][3], b[3]))
        out.append(cur)
    return out


# ---------- content stream: MCIDs -> Artifact ----------
def artifact_mcids(pdf, page, mcids):
    if not mcids:
        return 0
    props = page.Resources.get('/Properties', {}) if '/Resources' in page else {}
    new, n = [], 0
    for ins in pikepdf.parse_content_stream(page):
        if isinstance(ins, pikepdf.ContentStreamInstruction) and str(ins.operator) == 'BDC':
            p = ins.operands[1]
            dct = p if isinstance(p, Dictionary) else (props.get(p) if props else None)
            if dct is not None and '/MCID' in dct and int(dct.MCID) in mcids:
                new.append(pikepdf.ContentStreamInstruction([Name.Artifact], pikepdf.Operator('BMC')))
                n += 1
                continue
        new.append(ins)
    page.Contents = pdf.make_stream(pikepdf.unparse_content_stream(new))
    return n


def remove_elem(e):
    par = e.get('/P')
    if par is None:
        return
    items = [x for x in kids_of(par) if not (isinstance(x, Dictionary) and x.objgen == e.objgen and x.objgen != (0, 0))]
    set_kids(par, items)


# ---------- tables ----------
def table_attr(cell, key, value=None):
    """get (value None) or set a Table attribute (ColSpan/RowSpan/Scope) on a cell."""
    a = cell.get('/A')
    objs = list(a) if isinstance(a, Array) else ([a] if a is not None else [])
    for o in objs:
        if isinstance(o, Dictionary) and o.get('/O') == Name.Table:
            if value is None:
                return o.get(key)
            o[key] = value
            return value
    if value is None:
        return None
    o = Dictionary(O=Name.Table)
    o[key] = value
    if a is None:
        cell.A = o
    elif isinstance(a, Array):
        a.append(o)
    else:
        cell.A = Array([a, o])
    return value


def fix_tables(pdf, root, log):
    tables = []
    def walk(e):
        if e.get('/S') == Name.Table:
            tables.append(e)
        for c in struct_kids(e):
            walk(c)
    walk(root)
    for t in tables:
        rows = []
        def collect(x):
            for c in struct_kids(x):
                if c.S == Name.TR:
                    rows.append(c)
                elif c.S in (Name.THead, Name.TBody, Name.TFoot):
                    collect(c)
        collect(t)
        if not rows:
            continue
        # stray children of TR -> into last cell (or a new TD)
        for r in rows:
            items = kids_of(r)
            cells = [x for x in items if isinstance(x, Dictionary) and x.get('/S') in (Name.TH, Name.TD)]
            stray = [x for x in items if not (isinstance(x, Dictionary) and x.get('/S') in (Name.TH, Name.TD))]
            if not stray:
                continue
            if not cells:
                td = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=Name.TD, P=r))
                if '/Pg' in r:
                    td.Pg = r.Pg
                cells = [td]
            last = cells[-1]
            lk = kids_of(last)
            for s in stray:
                if isinstance(s, Dictionary) and '/S' in s:
                    s.P = last
                elif isinstance(s, int) and '/Pg' not in last and '/Pg' in r:
                    last.Pg = r.Pg
                lk.append(s)
            set_kids(last, lk)
            set_kids(r, cells)
            log['tr_stray'] = log.get('tr_stray', 0) + len(stray)
        # grid width with row spans
        n = len(rows)
        carry = {}          # row index -> columns occupied by row spans from above
        widths = []
        for i, r in enumerate(rows):
            cells = [x for x in struct_kids(r) if x.S in (Name.TH, Name.TD)]
            w = carry.get(i, 0)
            for c in cells:
                cs = int(table_attr(c, '/ColSpan') or 1)
                rs = int(table_attr(c, '/RowSpan') or 1)
                if rs > n - i:
                    table_attr(c, '/RowSpan', n - i)
                    rs = n - i
                    log['rowspan_clamped'] = log.get('rowspan_clamped', 0) + 1
                w += cs
                for k in range(1, rs):
                    carry[i + k] = carry.get(i + k, 0) + cs
            widths.append((r, cells, w))
        maxw = max(w for _, _, w in widths)
        for r, cells, w in widths:
            if w < maxw and cells:
                c = cells[-1]
                table_attr(c, '/ColSpan', int(table_attr(c, '/ColSpan') or 1) + (maxw - w))
                log['colspan_added'] = log.get('colspan_added', 0) + 1
        # TH scope
        for i, (r, cells, _) in enumerate(widths):
            for c in cells:
                if c.S == Name.TH and table_attr(c, '/Scope') is None and table_attr(c, '/Headers') is None:
                    table_attr(c, '/Scope', Name.Column if i == 0 else Name.Row)
                    log['th_scope'] = log.get('th_scope', 0) + 1


# ---------- headings ----------
def fix_heading_order(root, log):
    seq = []
    def walk(e):
        s = str(e.get('/S', ''))
        if len(s) == 3 and s.startswith('/H') and s[2].isdigit():
            seq.append(e)
        for c in struct_kids(e):
            walk(c)
    walk(root)
    if not seq:
        return
    prev = 0
    for e in seq:
        lvl = int(str(e.S)[2])
        if lvl > prev + 1:
            new = prev + 1
            e.S = Name('/H%d' % new)
            log['heading_relevel'] = log.get('heading_relevel', 0) + 1
            lvl = new
        prev = lvl


# ---------- links ----------
def link_text_from_uri(uri):
    u = str(uri)
    if u.lower().startswith('mailto:'):
        return 'Email ' + u[7:]
    return u


def fix_links(pdf, root, nums, texts, log):
    doc_elem = struct_kids(root)[0] if struct_kids(root) else root
    for pn, page in enumerate(pdf.pages):
        annots = page.get('/Annots')
        if not annots:
            continue
        H = float(page.MediaBox[3])
        sp = page.get('/StructParents')
        arr = nums.get(int(sp)) if sp is not None else None
        for a in annots:
            if a.get('/Subtype') != Name.Link:
                continue
            uri = a.get('/A', Dictionary()).get('/URI')
            x0, y0, x1, y1 = [float(v) for v in a.Rect]
            box = (min(x0, x1), H - max(y0, y1), max(x0, x1), H - min(y0, y1))
            hits = []
            for m, t in texts[pn].items():
                b = t['bbox']
                if b and b[0] < box[2] + 1 and b[2] > box[0] - 1 and b[1] < box[3] + 1 and b[3] > box[1] - 1:
                    hits.append(m)
            vis = ''.join(texts[pn][m]['text'] for m in sorted(hits)).strip()
            if '/Contents' not in a or not str(a.Contents).strip():
                a.Contents = String(vis if vis else link_text_from_uri(uri) if uri is not None else 'Link')
                log['link_contents'] = log.get('link_contents', 0) + 1
            k = a.get('/StructParent')
            if k is not None and int(k) in nums and isinstance(nums[int(k)], Dictionary):
                continue
            # untagged link: wrap its text MCID(s) and the annotation in a Link element
            objr = Dictionary(Type=Name.OBJR, Obj=a, Pg=page.obj)
            owner = None
            if arr is not None and hits:
                owners = {arr[m].objgen for m in hits if m < len(arr) and isinstance(arr[m], Dictionary)}
                if len(owners) == 1:
                    owner = arr[hits[0]]
            link = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=Name.Link, Pg=page.obj))
            if owner is not None:
                items = kids_of(owner)
                pos = None
                keep = []
                for idx, x in enumerate(items):
                    mc = int(x) if isinstance(x, int) else (int(x.MCID) if isinstance(x, Dictionary) and x.get('/Type') == Name.MCR else None)
                    if mc is not None and mc in hits:
                        pos = len(keep) if pos is None else pos
                        continue
                    keep.append(x)
                if pos is None:
                    pos = len(keep)
                link.P = owner
                link.K = Array([*sorted(hits), objr])
                keep.insert(pos, link)
                set_kids(owner, keep)
                for m in hits:
                    arr[m] = link
            else:
                link.P = doc_elem
                link.K = Array([objr])
                items = kids_of(doc_elem)
                items.append(link)
                set_kids(doc_elem, items)
            newkey = (max(nums) + 1) if nums else 0
            nums[newkey] = link
            a.StructParent = newkey
            log['link_tagged'] = log.get('link_tagged', 0) + 1
        page.Tabs = Name.S


# ---------- generic element helpers ----------
def elem_mcids(e, pg=None):
    """[(page_objgen, mcid)] of every marked-content item under a structure element."""
    p = e.get('/Pg')
    pg = p.objgen if p is not None else pg
    res = []
    for x in kids_of(e):
        if isinstance(x, int):
            res.append((pg, int(x)))
        elif isinstance(x, Dictionary) and x.get('/Type') == Name.MCR:
            q = x.get('/Pg')
            res.append((q.objgen if q is not None else pg, int(x.MCID)))
        elif isinstance(x, Dictionary) and '/S' in x:
            res += elem_mcids(x, pg)
    return res


def heading_list(root):
    seq = []
    def walk(e):
        s = str(e.get('/S', ''))
        if len(s) == 3 and s.startswith('/H') and s[2].isdigit():
            seq.append(e)
        for c in struct_kids(e):
            walk(c)
    walk(root)
    return seq


def queue_artifact(pdf, e, pages, nums, to_art):
    """Mark an element's content as Artifact (applied later per page) and drop it from the tree."""
    for p, m in elem_mcids(e):
        if p in pages:
            to_art.setdefault(pages[p], set()).add(m)
            sp = pdf.pages[pages[p]].get('/StructParents')
            if sp is not None and int(sp) in nums and m < len(nums[int(sp)]):
                nums[int(sp)][m] = None
    remove_elem(e)



# ---------- deep figure mode (designed reports: nested figures used as text boxes) ----------
def img_key(pdf, og):
    return hashlib.md5(pdf.get_object(og).read_raw_bytes()).hexdigest()[:12]


def deep_figures(pdf, nums, pages, to_art, texts0, dec, log, dry=False):
    """Children first. Per figure: real text stays (element -> Div), vector decoration -> Artifact,
    each image/form XObject -> Figure with Alt or Artifact, decided once per image (content hash) in `dec`.
    Returns {key: (page, bbox, w, h)} for images without a decision."""
    figs = figinv.struct_figures(pdf)
    boxes, keycache, missing = {}, {}, {}
    def info_all(pn):
        if pn not in boxes:
            boxes[pn] = figinv.page_mcid_boxes(pdf, pdf.pages[pn])
        return boxes[pn]
    def info(pn, m):
        return info_all(pn).get(m) or {'kinds': set(), 'refs': []}
    def keyof(og):
        if og not in keycache:
            keycache[og] = img_key(pdf, og)
        return keycache[og]
    def art(pp, m):
        to_art.setdefault(pages[pp], set()).add(m)
        sp = pdf.pages[pages[pp]].get('/StructParents')
        if sp is not None and int(sp) in nums and m < len(nums[int(sp)]):
            nums[int(sp)][m] = None
    for e, pg, _ in reversed(figs):
        items = kids_of(e)
        p = e.get('/Pg')
        epg = p.objgen if p is not None else pg
        txt, img, deco = [], [], []
        for idx, x in enumerate(items):
            if isinstance(x, int):
                pp, m = epg, int(x)
            elif isinstance(x, Dictionary) and x.get('/Type') == Name.MCR:
                q = x.get('/Pg')
                pp, m = (q.objgen if q is not None else epg), int(x.MCID)
            else:
                continue
            if pp not in pages:
                continue
            pn = pages[pp]
            r = info(pn, m)
            if texts0[pn].get(m, {}).get('text', '').strip():
                txt.append((idx, pp, m))
            elif r['kinds'] & {'image', 'form'}:
                img.append((idx, pp, m, r['refs']))
            else:
                deco.append((idx, pp, m))
        alts, art_img = {}, []
        for it in img:
            ds = []
            for og, bb in it[3]:
                k = keyof(og)
                if k not in dec:
                    o = pdf.get_object(og)
                    missing.setdefault(k, (pages[it[1]], bb, int(o.get('/Width', 0)), int(o.get('/Height', 0))))
                else:
                    ds.append(dec[k])
            a = '; '.join(dict.fromkeys(d for d in ds if d))
            if a:
                alts[it[0]] = (it, a)
            else:
                art_img.append(it)
        if missing or dry:
            continue
        has_text = bool(txt) or any(isinstance(x, Dictionary) and '/S' in x for x in items)
        drop = set()
        if not has_text:
            if alts:
                e.Alt = String('; '.join(dict.fromkeys(a for _, a in alts.values())))
                for it in art_img:
                    art(it[1], it[2]); drop.add(it[0])
                set_kids(e, [x for i, x in enumerate(items) if i not in drop])
                log['fig_alt'] = log.get('fig_alt', 0) + 1
            else:
                for it in img + deco:
                    art(it[1], it[2])
                remove_elem(e)
                log['fig_artifact'] = log.get('fig_artifact', 0) + 1
            continue
        e.S = Name.Div
        if '/Alt' in e:
            del e['/Alt']
        for it in deco + art_img:
            art(it[1], it[2]); drop.add(it[0])
        new = []
        for i, x in enumerate(items):
            if i in drop:
                continue
            if i in alts:
                it, a = alts[i]
                f = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=Name.Figure, P=e,
                                                 Pg=pdf.get_object(it[1]), K=Array([it[2]]), Alt=String(a)))
                sp = pdf.pages[pages[it[1]]].get('/StructParents')
                if sp is not None and int(sp) in nums and it[2] < len(nums[int(sp)]):
                    nums[int(sp)][it[2]] = f
                new.append(f)
                log['fig_split_alt'] = log.get('fig_split_alt', 0) + 1
            else:
                new.append(x)
        set_kids(e, new)
        log['fig_to_div'] = log.get('fig_to_div', 0) + 1
    # images tagged under non-Figure elements (e.g. Span): Figure child with Alt, or Artifact
    for pn, page in enumerate(pdf.pages):
        sp = page.get('/StructParents')
        arr = nums.get(int(sp)) if sp is not None else None
        if arr is None:
            continue
        for m, r in sorted(info_all(pn).items()):
            if not (r['kinds'] & {'image', 'form'}) or texts0[pn].get(m, {}).get('text', '').strip():
                continue
            if m in to_art.get(pn, ()) or m >= len(arr):
                continue
            own = arr[m]
            if not isinstance(own, Dictionary) or own.get('/S') == Name.Figure:
                continue
            ds = []
            for og, bb in r['refs']:
                k = keyof(og)
                if k not in dec:
                    o = pdf.get_object(og)
                    missing.setdefault(k, (pn, bb, int(o.get('/Width', 0)), int(o.get('/Height', 0))))
                else:
                    ds.append(dec[k])
            if missing or dry:
                continue
            a = '; '.join(dict.fromkeys(d for d in ds if d))
            items = kids_of(own)
            opg = own.get('/Pg')
            idx = next((i for i, x in enumerate(items)
                        if (isinstance(x, int) and int(x) == m and opg is not None and opg.objgen == page.obj.objgen)
                        or (isinstance(x, Dictionary) and x.get('/Type') == Name.MCR and int(x.MCID) == m
                            and x.get('/Pg', opg) is not None and x.get('/Pg', opg).objgen == page.obj.objgen)), None)
            if idx is None:
                continue
            if a:
                f = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=Name.Figure, P=own, Pg=page.obj,
                                                 K=Array([m]), Alt=String(a)))
                items[idx] = f
                arr[m] = f
                log['stray_img_alt'] = log.get('stray_img_alt', 0) + 1
            else:
                del items[idx]
                art(page.obj.objgen, m)
                log['stray_img_artifact'] = log.get('stray_img_artifact', 0) + 1
            set_kids(own, items)
    return missing


def sort_by_page(pdf, root, pages, front, log):
    """Stable sort of the document element's children by first page (Word-anchored text boxes are tagged
    far from their page). Within a page, children holding a `front` heading (e.g. H1/H2) go first."""
    top = struct_kids(root)
    doc = top[0] if len(top) == 1 else root
    items = kids_of(doc)
    keyed, last = [], 0
    for n, x in enumerate(items):
        pg, lead = last, 1
        if isinstance(x, Dictionary) and '/S' in x:
            ps = [pages[p] for p, m in elem_mcids(x) if p in pages]
            if ps:
                pg = min(ps)
            hs = heading_list(x) if not str(x.get('/S')).startswith('/H') else [x]
            if hs and str(hs[0].S) in front:
                lead = 0
        last = pg
        keyed.append(((pg, lead, n), x))
    new = [x for _, x in sorted(keyed, key=lambda kv: kv[0])]
    moved = sum(1 for a, b in zip(items, new) if a is not b)
    set_kids(doc, new)
    log['reading_order_moved'] = moved

# ---------- main fix ----------
def fix(cfg, src, dst):
    pdf = load(src)
    log = {}
    root = pdf.Root.StructTreeRoot
    nums = read_parent_tree(root)
    pages = {p.objgen: i for i, p in enumerate(pdf.pages)}
    to_art = {}

    # headings: config overrides (indices as printed by --report), then empty headings -> P
    hs = heading_list(root)
    hc = cfg.get('headings', {})
    for k in hc.get('artifact', []):
        queue_artifact(pdf, hs[int(k)], pages, nums, to_art)
        log['heading_artifact'] = log.get('heading_artifact', 0) + 1
    for k, v in hc.get('retag', {}).items():
        hs[int(k)].S = Name(v)
        log['heading_retag'] = log.get('heading_retag', 0) + 1
    texts0 = mcid_text(pdf)
    def etext(e):
        return ''.join(texts0[pages[p]].get(m, {}).get('text', '') for p, m in elem_mcids(e) if p in pages)
    # figures
    fc = cfg.get('figures', {})
    if fc.get('mode') == 'deep':
        missing = deep_figures(pdf, nums, pages, to_art, texts0, fc.get('images', {}), log, dry=cfg.get('_dry', False))
        if cfg.get('_dry'):
            return {'missing': missing}
        if missing:
            raise SystemExit(f'{len(missing)} images have no decision (run --missing)')
    figs = [] if fc.get('mode') == 'deep' else figinv.struct_figures(pdf)
    inv = figinv.inventory(src) if len(figs) else []
    assert len(inv) == len(figs), 'figure inventory mismatch'
    alt = {int(k): v for k, v in fc.get('alt', {}).items()}
    art = set(int(k) for k in fc.get('artifact', []))
    retag = {int(k): v for k, v in fc.get('retag', {}).items()}
    for j, ((e, pg, mc), g) in enumerate(zip(figs, inv)):
        kinds = set(g['kinds'])
        if j in alt:
            e.Alt = String(alt[j]); log['fig_alt'] = log.get('fig_alt', 0) + 1
        elif j in retag:
            e.S = Name(retag[j])
            if '/Alt' in e:
                del e['/Alt']
            log['fig_retag'] = log.get('fig_retag', 0) + 1
        elif j in art or (kinds and kinds <= {'path', 'shading'}) or (not kinds and fc.get('empty') == 'artifact'):
            queue_artifact(pdf, e, pages, nums, to_art)
            log['fig_artifact'] = log.get('fig_artifact', 0) + 1
        else:
            raise SystemExit(f'figure {j} ({sorted(kinds)}, page {g["page"]}) has no decision in the config')
    # heading rules run after the figure pass (text boxes are Div by now)
    rules = ([hc['sections']] if 'sections' in hc else []) + hc.get('rules', [])
    others = hc.get('others') or (hc.get('sections') or {}).get('others')
    if rules:
        # text rules: numbered section titles etc. -> heading tags (P/H retagged, bare table cells wrapped)
        rules = [(re.compile(r['match']), Name(r.get('tag', '/H1')), set(r.get('pages', []))) for r in rules]
        def tag_for(e):
            mc = elem_mcids(e)
            t = ' '.join(etext(e).split())
            pn = pages.get(mc[0][0], -1) + 1 if mc else 0
            return next((tg for rx, tg, pgs in rules if rx.match(t) and (not pgs or pn in pgs)), None)
        matched = set()
        def walk(e):
            for c in struct_kids(e):
                s = c.get('/S')
                leaf = not struct_kids(c)
                ok = s == Name.P or str(s).startswith('/H') or s in (Name.TD, Name.TH) or (s in (Name.Div, Name.Span) and leaf)
                tg = tag_for(c) if ok else None
                if tg is not None and s not in (Name.TD, Name.TH):
                    c.S = tg
                    matched.add(c.objgen)
                elif tg is not None and leaf:
                    h = pdf.make_indirect(Dictionary(Type=Name.StructElem, S=tg, P=c, K=c.K))
                    if '/Pg' in c:
                        h.Pg = c.Pg
                    for pg, m in elem_mcids(h, c.Pg.objgen if '/Pg' in c else None):
                        sp = pdf.pages[pages[pg]].get('/StructParents') if pg in pages else None
                        if sp is not None and int(sp) in nums and m < len(nums[int(sp)]):
                            nums[int(sp)][m] = h
                    c.K = Array([h])
                    matched.add(h.objgen)
                else:
                    walk(c)
        walk(root)
        log['rule_headings'] = len(matched)
        if others:
            for e in heading_list(root):
                if e.objgen not in matched and e.S != Name(others):
                    e.S = Name(others)
                    log['subheading_relevel'] = log.get('subheading_relevel', 0) + 1
    for mv in hc.get('reorder', []):
        # move the sibling that holds heading `move` to just before the heading `before` (same parent)
        a = next(e for e in heading_list(root) if re.match(mv['move'], etext(e)))
        b = next(e for e in heading_list(root) if re.match(mv['before'], etext(e)))
        par = b.P
        x = a
        while x.get('/P') is not None and x.P.objgen != par.objgen:
            x = x.P
        assert x.get('/P') is not None, 'reorder: no common parent'
        items = [k for k in kids_of(par) if not (isinstance(k, Dictionary) and k.objgen == x.objgen)]
        pos = next(i for i, k in enumerate(items) if isinstance(k, Dictionary) and k.objgen == b.objgen)
        items.insert(pos, x)
        set_kids(par, items)
        log['reorder'] = log.get('reorder', 0) + 1
    for e in heading_list(root):
        if not etext(e).strip():
            e.S = Name.P
            log['heading_empty_to_p'] = log.get('heading_empty_to_p', 0) + 1
    if cfg.get('sort_pages'):
        sort_by_page(pdf, root, pages, set(cfg.get('page_front', ['/H1', '/H2'])), log)
    for pn, ms in to_art.items():
        artifact_mcids(pdf, pdf.pages[pn], ms)

    fix_tables(pdf, root, log)
    fix_heading_order(root, log)

    has_links = any(a.get('/Subtype') == Name.Link for p in pdf.pages for a in p.get('/Annots', []))
    if has_links:
        texts = mcid_text(pdf)
        fix_links(pdf, root, nums, texts, log)
    write_parent_tree(pdf, root, nums)

    # document level
    title = cfg['title']
    pdf.Root.MarkInfo = Dictionary(Marked=True)
    vp = pdf.Root.get('/ViewerPreferences', Dictionary())
    vp.DisplayDocTitle = True
    pdf.Root.ViewerPreferences = vp
    if '/Lang' not in pdf.Root or not str(pdf.Root.Lang).strip():
        pdf.Root.Lang = String(cfg.get('lang', 'en-CA'))
        log['lang'] = str(pdf.Root.Lang)
    with pdf.open_metadata(set_pikepdf_as_editor=False) as m:
        m['dc:title'] = title
    pdf.docinfo['/Title'] = String(title)
    n = 0
    for obj in pdf.objects:
        if isinstance(obj, Dictionary) and obj.get('/Type') == Name.FontDescriptor and '/CIDSet' in obj:
            del obj['/CIDSet']; n += 1
    if n:
        log['cidset_removed'] = n
    pdf.save(dst)
    return log


def report(src):
    pdf = load(src)
    texts = mcid_text(pdf)
    pages = {p.objgen: i for i, p in enumerate(pdf.pages)}
    inv = figinv.inventory(src)
    for j, ((e, pg, mc), g) in enumerate(zip(figinv.struct_figures(pdf), inv)):
        t = ' '.join(texts[pages[p]].get(m, {}).get('text', '') for p, m in mc if p in pages).strip()
        b = g['bbox']
        print(f"fig {j:3d} p{g['page']} {','.join(g['kinds']) or '-':18s} "
              f"{(f'{b[2]-b[0]:.0f}x{b[3]-b[1]:.0f}@{b[0]:.0f},{b[1]:.0f}' if b else '-'):20s} text={t[:90]!r}")
    root = pdf.Root.StructTreeRoot
    nums = read_parent_tree(root)
    def walk(e):
        s = str(e.get('/S', ''))
        if len(s) == 3 and s.startswith('/H') and s[2].isdigit():
            ts = []
            def txt(x, pg):
                p = x.get('/Pg', pg)
                for k in kids_of(x):
                    if isinstance(k, int) and p is not None and p.objgen in pages:
                        ts.append(texts[pages[p.objgen]].get(int(k), {}).get('text', ''))
                    elif isinstance(k, Dictionary) and '/S' in k:
                        txt(k, p)
                    elif isinstance(k, Dictionary) and k.get('/Type') == Name.MCR:
                        pp = k.get('/Pg', p)
                        ts.append(texts[pages[pp.objgen]].get(int(k.MCID), {}).get('text', ''))
            txt(e, e.get('/Pg'))
            print('heading', s, ''.join(ts)[:80])
        for c in struct_kids(e):
            walk(c)
    walk(root)


if __name__ == '__main__':
    if sys.argv[1] == '--report':
        report(sys.argv[2])
    elif sys.argv[1] == '--missing':
        # --missing <config> <index> <src> <outdir>: crops + list of images still needing a decision
        import pymupdf
        cfg = dict(json.load(open(sys.argv[2]))[int(sys.argv[3])], _dry=True)
        res = fix(cfg, sys.argv[4], os.devnull)
        out = sys.argv[5]
        os.makedirs(out, exist_ok=True)
        d = pymupdf.open(sys.argv[4])
        lst = []
        for k, (pn, bb, w, h) in sorted(res.get('missing', {}).items(), key=lambda kv: (kv[1][0], -kv[1][1][3])):
            pg = d[pn]
            H = pg.mediabox.height
            r = pymupdf.Rect(bb[0], H - bb[3], bb[2], H - bb[1]) & pg.rect
            if r.is_empty:
                r = pg.rect
            pg.get_pixmap(dpi=max(40, min(150, int(72 * 220 / max(r.width, r.height, 1)))), clip=r).save(f'{out}/{k}.png')
            lst.append({'key': k, 'page': pn + 1, 'size': [round(r.width), round(r.height)], 'px': [w, h]})
        json.dump(lst, open(f'{out}/missing.json', 'w'), indent=1)
        print(len(lst), 'images need a decision')
    else:
        cfgs = json.load(open(sys.argv[1]))
        cfg = cfgs[int(sys.argv[2])]
        print(json.dumps(fix(cfg, sys.argv[3], sys.argv[4])))
