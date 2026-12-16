"""Content-stream order vs tag order, per page. Readers that ignore tags (iPhone/iPad PDF view, macOS Preview)
read in content-stream order; this lists the text that such a reader hears in a different place than the tags say.
Usage: python3 corder.py <pdf>... [--json out.json]"""
import sys, os, json, bisect
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pikepdf
from pikepdf import Dictionary, Array, Name
from pdffix import mcid_text, kids_of

def tag_order(pdf):
    pages = {p.objgen: i for i, p in enumerate(pdf.pages)}
    out = []
    def walk(e, pg):
        if '/Pg' in e and e.Pg.objgen in pages: pg = pages[e.Pg.objgen]
        for k in kids_of(e):
            if isinstance(k, Dictionary):
                if '/S' in k: walk(k, pg)
                elif '/MCID' in k:
                    p2 = pages.get(k.Pg.objgen, pg) if '/Pg' in k else pg
                    out.append((p2, int(k.MCID)))
            else:
                try: out.append((pg, int(k)))
                except Exception: pass
    walk(pdf.Root.StructTreeRoot, None)
    return out

def lis_keep(seq):
    # indices of a longest increasing subsequence
    tails, tails_i, prev = [], [], [-1] * len(seq)
    for i, v in enumerate(seq):
        j = bisect.bisect_left(tails, v)
        if j == len(tails): tails.append(v); tails_i.append(i)
        else: tails[j] = v; tails_i[j] = i
        prev[i] = tails_i[j - 1] if j else -1
    keep, i = set(), tails_i[-1] if tails_i else -1
    while i != -1: keep.add(i); i = prev[i]
    return keep

def check(path):
    pdf = pikepdf.open(path)
    mt = mcid_text(pdf)
    to = tag_order(pdf)
    rank = {}
    for i, key in enumerate(to):
        rank.setdefault(key, i)
    res = {'file': os.path.basename(path), 'title': str(pdf.open_metadata().get('dc:title', '') or ''), 'pages': len(pdf.pages), 'moved': []}
    for pn in range(len(pdf.pages)):
        items = [(m, d['text'].strip()) for m, d in mt[pn].items() if d.get('text', '').strip() and (pn, m) in rank]
        seq = [rank[(pn, m)] for m, _ in items]
        keep = lis_keep(seq)
        for i, (m, t) in enumerate(items):
            if i not in keep: res['moved'].append({'page': pn + 1, 'mcid': m, 'text': t[:80]})
    return res

if __name__ == '__main__':
    args = sys.argv[1:]; out = None
    if '--json' in args: k = args.index('--json'); out = args[k + 1]; args = args[:k] + args[k + 2:]
    allres = []
    for p in args:
        r = check(p); allres.append(r)
        print(f"{r['file']:10} {len(r['moved']):4} moved  {r['title'][:60]}")
    if out: json.dump(allres, open(out, 'w'), indent=1, ensure_ascii=False)
