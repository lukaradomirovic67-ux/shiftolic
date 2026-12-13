"""Check a tagged PDF: pixel-identical to the original, every painted op marked, and print the
reading order a screen reader would follow (struct tree walk, ActualText applied).
Usage: check.py <original> <tagged> [--dump N]"""
import sys, io, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import pikepdf, pymupdf
from analyze import load, TEXTOPS

orig, tagged = sys.argv[1], sys.argv[2]
dump = int(sys.argv[sys.argv.index('--dump') + 1]) if '--dump' in sys.argv else 0

# 1. pixels
a = pymupdf.open(stream=io.BytesIO(load(orig).save(io.BytesIO()) or b'') if False else None) if False else None
po = load(orig); bo = io.BytesIO(); po.save(bo)
da = pymupdf.open(stream=bo.getvalue()); db = pymupdf.open(tagged)
diffpages = []
for i in range(da.page_count):
    pa = da[i].get_pixmap(dpi=72); pb = db[i].get_pixmap(dpi=72)
    if pa.samples != pb.samples:
        n = sum(1 for x, y in zip(pa.samples, pb.samples) if x != y)
        diffpages.append((i, n))
print('pixel-identical:', not diffpages, diffpages[:5])

# 2. marked content coverage + MCID text
pdf = pikepdf.open(tagged)
PAINT = {'S', 's', 'f', 'F', 'f*', 'B', 'B*', 'b', 'b*', 'Do', 'sh', 'INLINE IMAGE'} | TEXTOPS
unmarked = 0
mtext = []
for pn, page in enumerate(pdf.pages):
    stack = []
    texts = {}
    for op in pikepdf.parse_content_stream(page):
        o = str(op.operator)
        if o == 'BDC':
            props = op.operands[1]
            mc = props.get('/MCID') if isinstance(props, pikepdf.Dictionary) else None
            stack.append((str(op.operands[0]), int(mc) if mc is not None else None))
        elif o == 'BMC':
            stack.append((str(op.operands[0]), None))
        elif o == 'EMC':
            stack.pop()
        elif o in PAINT:
            if not stack:
                unmarked += 1
            if o in TEXTOPS:
                mc = next((m for t, m in reversed(stack) if m is not None), None)
                if mc is not None:
                    a = op.operands
                    if o == 'TJ':
                        s = ''.join(bytes(x).decode('cp1252', 'replace') for x in a[0] if isinstance(x, pikepdf.String))
                    elif o == '"':
                        s = bytes(a[2]).decode('cp1252', 'replace')
                    else:
                        s = bytes(a[0]).decode('cp1252', 'replace')
                    texts[mc] = texts.get(mc, '') + s
    mtext.append(texts)
print('unmarked painting ops:', unmarked)

pagenum = {page.obj.objgen: i for i, page in enumerate(pdf.pages)}


def walk(e, pn, depth, out):
    S = str(e.get('/S'))[1:]
    if '/Pg' in e:
        pn = pagenum.get(e.Pg.objgen, pn)
    if '/ActualText' in e:
        out.append((depth, S, str(e.ActualText), e))
        return
    if '/Alt' in e:
        out.append((depth, S, '[alt] ' + str(e.Alt), e))
        return
    K = e.get('/K')
    kids = list(K) if isinstance(K, pikepdf.Array) else ([K] if K is not None else [])
    buf = ''
    sub = []
    for k in kids:
        if isinstance(k, int) or (hasattr(k, 'is_integer') and k.is_integer):
            buf += mtext[pn].get(int(k), '')
        elif isinstance(k, pikepdf.Dictionary) and k.get('/Type') == '/MCR':
            buf += mtext[pagenum[k.Pg.objgen]].get(int(k.MCID), '')
        elif isinstance(k, pikepdf.Dictionary):
            if str(k.get('/S')) == '/Span':
                o2 = []
                walk(k, pn, depth + 1, o2)
                buf += ''.join(x[2] for x in o2)
            else:
                if buf:
                    sub.append((depth + 1, '#text', buf, None)); buf = ''
                walk(k, pn, depth + 1, sub)
    if S in ('Table', 'TR', 'Document'):
        out.append((depth, S, '', e))
        out.extend(sub)
    else:
        out.append((depth, S, buf + ''.join(x[2] for x in sub if x[1] == 'Span'), e))
        out.extend(x for x in sub if x[1] != 'Span')


root = pdf.Root.StructTreeRoot
out = []
for top in (list(root.K) if isinstance(root.K, pikepdf.Array) else [root.K]):
    walk(top, 0, 0, out)
words_tree = re.findall(r'\w+', ' '.join(x[2] for x in out if not x[2].startswith('[alt]')))
print('struct elements:', len(out), 'words in tree:', len(words_tree))
from collections import Counter
print('types:', Counter(x[1] for x in out))
langs = Counter(str(x[3].get('/Lang')) for x in out if x[3] is not None and '/Lang' in x[3])
print('lang parts:', dict(langs), 'doc lang:', pdf.Root.get('/Lang'), 'title:', pdf.docinfo.get('/Title'))
if dump:
    for dep, S, t, _ in out[:dump]:
        print('  ' * dep + f'{S}: {t[:110]}')
