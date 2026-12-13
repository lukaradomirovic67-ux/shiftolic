"""Inventory of Figure structure elements in a tagged PDF: page, bounding box and what is painted
(image / vector path / text / form). Used to decide decorative (-> Artifact) vs. meaningful (-> Alt).
Usage: python3 figinv.py <file.pdf> [--json out.json]"""
import sys, json, pikepdf
from pikepdf import Name

def mat_mul(a, b):
    return [a[0]*b[0]+a[1]*b[2], a[0]*b[1]+a[1]*b[3], a[2]*b[0]+a[3]*b[2], a[2]*b[1]+a[3]*b[3],
            a[4]*b[0]+a[5]*b[2]+b[4], a[4]*b[1]+a[5]*b[3]+b[5]]

def tp(m, x, y):
    return (m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5])

def struct_figures(pdf):
    """[(elem, page_objgen, [mcid...])] for every Figure element."""
    out, seen = [], set()
    def mcids(e, pg):
        res = []
        k = e.get('/K')
        items = k if isinstance(k, pikepdf.Array) else [k] if k is not None else []
        for x in items:
            if isinstance(x, int):
                res.append((pg, int(x)))
            elif isinstance(x, pikepdf.Dictionary):
                if x.get('/Type') == Name.MCR:
                    p = x.get('/Pg', None)
                    res.append((p.objgen if p is not None else pg, int(x.MCID)))
                elif x.get('/Type') == Name.OBJR:
                    pass
                elif '/S' in x:
                    p = x.get('/Pg', None)
                    res += mcids(x, p.objgen if p is not None else pg)
        return res
    def walk(e, pg):
        if not isinstance(e, pikepdf.Dictionary):
            return
        if e.objgen != (0, 0):
            if e.objgen in seen:
                return
            seen.add(e.objgen)
        p = e.get('/Pg', None)
        if p is not None:
            pg = p.objgen
        s = e.get('/S')
        if s is not None and s != Name.Figure and str(s) in rolemap:
            s = rolemap[str(s)]
        if s == Name.Figure:
            out.append((e, pg, mcids(e, pg)))
        k = e.get('/K')
        items = k if isinstance(k, pikepdf.Array) else [k] if k is not None else []
        for x in items:
            if isinstance(x, pikepdf.Dictionary) and '/S' in x:
                walk(x, pg)
    rm = pdf.Root.StructTreeRoot.get('/RoleMap', {})
    rolemap = {}
    for k in rm.keys():
        v, hops = rm[k], 0
        while str(v) in rm.keys() and hops < 8:  # follow chained mappings
            v, hops = rm[str(v)], hops + 1
        rolemap[k] = v
    walk(pdf.Root.StructTreeRoot, None)
    return out

def page_mcid_boxes(pdf, page):
    """{mcid: {'bbox':[x0,y0,x1,y1], 'kinds':set, 'img':(w,h)}} for one page (CTM tracked, forms not entered)."""
    res = {}
    ctm = [1, 0, 0, 1, 0, 0]; stack = []; mc = []  # mc: stack of mcid or None
    path = []
    def add(mcid, pts, kind, img=None, ref=None):
        if mcid is None or not pts:
            return
        r = res.setdefault(mcid, {'bbox': [1e9, 1e9, -1e9, -1e9], 'kinds': set(), 'img': None, 'refs': []})
        if ref is not None:
            r['refs'].append((ref, [min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)]))
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        b = r['bbox']; r['bbox'] = [min(b[0], min(xs)), min(b[1], min(ys)), max(b[2], max(xs)), max(b[3], max(ys))]
        r['kinds'].add(kind)
        if img: r['img'] = img
    def cur():
        for x in reversed(mc):
            if x is not None:
                return x
        return None
    xobjs = page.Resources.get('/XObject', {}) if '/Resources' in page else {}
    tm_pts = []
    for operands, op in pikepdf.parse_content_stream(page):
        o = str(op)
        if o == 'q': stack.append(ctm[:])
        elif o == 'Q': ctm = stack.pop() if stack else ctm
        elif o == 'cm': ctm = mat_mul([float(v) for v in operands], ctm)
        elif o in ('BDC', 'BMC'):
            m = None
            if o == 'BDC' and isinstance(operands[1], pikepdf.Dictionary) and '/MCID' in operands[1]:
                m = int(operands[1].MCID)
            mc.append(m)
        elif o == 'EMC':
            if mc: mc.pop()
        elif o == 're':
            x, y, w, h = [float(v) for v in operands]
            path += [tp(ctm, x, y), tp(ctm, x+w, y+h)]
        elif o in ('m', 'l'):
            path.append(tp(ctm, float(operands[0]), float(operands[1])))
        elif o in ('c', 'v', 'y'):
            v = [float(x) for x in operands]
            path += [tp(ctm, v[i], v[i+1]) for i in range(0, len(v), 2)]
        elif o in ('S', 's', 'f', 'F', 'f*', 'B', 'B*', 'b', 'b*'):
            add(cur(), path, 'path'); path = []
        elif o == 'n':
            path = []
        elif o == 'Do':
            nm = operands[0]
            xo = xobjs.get(nm) if xobjs else None
            if xo is not None and xo.get('/Subtype') == Name.Image:
                pts = [tp(ctm, 0, 0), tp(ctm, 1, 1), tp(ctm, 0, 1), tp(ctm, 1, 0)]
                add(cur(), pts, 'image', (int(xo.Width), int(xo.Height)), xo.objgen)
            elif xo is not None:
                bb = [float(v) for v in xo.get('/BBox', [0, 0, 0, 0])]
                fm = [float(v) for v in xo.get('/Matrix', [1, 0, 0, 1, 0, 0])]
                m2 = mat_mul(fm, ctm)
                add(cur(), [tp(m2, bb[0], bb[1]), tp(m2, bb[2], bb[3])], 'form', None, xo.objgen)
        elif o == 'INLINE IMAGE':
            add(cur(), [tp(ctm, 0, 0), tp(ctm, 1, 1)], 'image')
        elif o in ('Tj', 'TJ', "'", '"'):
            r = res.setdefault(cur(), {'bbox': [1e9, 1e9, -1e9, -1e9], 'kinds': set(), 'img': None, 'refs': []}) if cur() is not None else None
            if r is not None: r['kinds'].add('text')
        elif o == 'sh':
            add(cur(), [tp(ctm, 0, 0)], 'shading')
    return res

def inventory(path):
    pdf = pikepdf.open(path)
    pages = {p.objgen: i for i, p in enumerate(pdf.pages)}
    boxes = {}
    figs = []
    for e, pg, mc in struct_figures(pdf):
        info = {'page': None, 'bbox': None, 'kinds': set(), 'img': None, 'mcids': [], 'alt': str(e.get('/Alt', '')) if '/Alt' in e else None}
        for p, m in mc:
            if p not in pages: continue
            pn = pages[p]
            if pn not in boxes: boxes[pn] = page_mcid_boxes(pdf, pdf.pages[pn])
            info['page'] = pn; info['mcids'].append(m)
            r = boxes[pn].get(m)
            if r:
                info['kinds'] |= r['kinds']
                if r['img']: info['img'] = r['img']
                if r['bbox'][0] < 1e8:
                    b = info['bbox'] or [1e9, 1e9, -1e9, -1e9]
                    info['bbox'] = [min(b[0], r['bbox'][0]), min(b[1], r['bbox'][1]), max(b[2], r['bbox'][2]), max(b[3], r['bbox'][3])]
        info['kinds'] = sorted(info['kinds'])
        figs.append(info)
    return figs

if __name__ == '__main__':
    figs = inventory(sys.argv[1])
    if '--json' in sys.argv:
        json.dump(figs, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)
    for f in figs:
        b = f['bbox']; wh = f"{b[2]-b[0]:.0f}x{b[3]-b[1]:.0f} at ({b[0]:.0f},{b[1]:.0f})" if b else 'no-bbox'
        print(f"p{f['page']} {','.join(f['kinds']) or '-':14s} {wh:28s} img={f['img']} mcids={f['mcids'][:4]} alt={f['alt']!r}")
