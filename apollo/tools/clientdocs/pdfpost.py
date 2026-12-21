# Post-process a Chromium tagged PDF for PDF/UA: page-number footer -> Artifact, XMP + pdfuaid, DisplayDocTitle.
import sys, pikepdf
from pikepdf import Name, Operator, ContentStreamInstruction as CSI
PAINT = {'S','s','f','F','f*','B','B*','b','b*','sh','Do','BI'}
PATH = {'m','l','c','v','y','h','re'}
def wrap_page(pdf, pg):
    ops = list(pikepdf.parse_content_stream(pg))
    out = []; depth = 0; i = 0; n = len(ops); wrapped = 0
    while i < n:
        operands, op = ops[i]; o = str(op)
        if depth == 0 and o == 'BT':
            j = i
            while str(ops[j][1]) != 'ET': j += 1
            seg = ops[i:j+1]
            if any(str(x[1]) in ('Tj','TJ',"'",'"') for x in seg):
                out.append(([Name('/Artifact')], Operator('BMC'))); out += seg; out.append(([], Operator('EMC'))); wrapped += 1
            else: out += seg
            i = j + 1; continue
        if depth == 0 and (o in PATH or o in ('Do','sh','BI')):
            j = i
            while str(ops[j][1]) not in PAINT and str(ops[j][1]) not in ('n',): j += 1
            seg = ops[i:j+1]
            if str(ops[j][1]) in PAINT:
                out.append(([Name('/Artifact')], Operator('BMC'))); out += seg; out.append(([], Operator('EMC'))); wrapped += 1
            else: out += seg
            i = j + 1; continue
        if o in ('BDC','BMC'): depth += 1
        if o == 'EMC': depth -= 1
        out.append((operands, op)); i += 1
    pg.Contents = pdf.make_stream(pikepdf.unparse_content_stream(out))
    return wrapped
src, dst, title = sys.argv[1], sys.argv[2], sys.argv[3]
pdf = pikepdf.open(src)
tot = sum(wrap_page(pdf, pg) for pg in pdf.pages)
STD = set('Document Part Art Sect Div BlockQuote Caption TOC TOCI Index NonStruct Private P H H1 H2 H3 H4 H5 H6 L LI Lbl LBody Table TR TH TD THead TBody TFoot Span Quote Note Reference BibEntry Code Link Annot Ruby RB RT RP Warichu WT WP Figure Formula Form'.split())
seen = set()
def walk(el):
    if isinstance(el, pikepdf.Dictionary):
        if '/S' in el: seen.add(str(el.S)[1:])
        k = el.get('/K')
        if isinstance(k, pikepdf.Array):
            for c in k: walk(c)
        elif isinstance(k, pikepdf.Dictionary): walk(k)
walk(pdf.Root.StructTreeRoot)
rm = pdf.Root.StructTreeRoot.get('/RoleMap', pikepdf.Dictionary())
MAP = {'Strong': 'Span', 'Em': 'Span', 'Title': 'H1', 'Aside': 'Div', 'FENote': 'Note', 'Sub': 'Span', 'DocumentFragment': 'Div'}
for t in seen - STD:
    rm[Name('/' + t)] = Name('/' + MAP.get(t, 'Span'))
pdf.Root.StructTreeRoot.RoleMap = rm
print('types', sorted(seen), 'mapped', sorted(seen - STD))
pdf.Root.ViewerPreferences = pikepdf.Dictionary(DisplayDocTitle=True)
pdf.Root.Lang = pikepdf.String('en')
pdf.docinfo['/Title'] = title
pdf.docinfo['/Author'] = 'Apollo Health and Beauty Care'
with pdf.open_metadata(set_pikepdf_as_editor=False) as m:
    m['dc:title'] = title
    m['dc:creator'] = ['Apollo Health and Beauty Care']
    m['dc:language'] = ['en']
    m['pdfuaid:part'] = '1'
pdf.save(dst)
print('wrapped', tot)
