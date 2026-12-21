import json, html, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content as C

e = html.escape
# Client documents of 21.12.2026 (HRS 014 Rev. 5 and Multi-Year Accessibility Plan 2027-2031): web parts for the
# Webflow pages /accessibility-policy and /multi-year-accessibility-plan, and print HTML for the tagged PDFs
# (print HTML -> mkpdf.js -> pdfpost.py). Output dir: $CLIENTDOCS_OUT (default ./out, not committed).
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get('CLIENTDOCS_OUT') or os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
CFG = json.load(open(os.path.join(HERE, 'urls.json')))  # published PDF asset URLs

def inl(t):
    s = e(t, quote=False)
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)

# ---------- web (Webflow classes) ----------
def web_block(b):
    t = b[0]
    if t == 'h2': return '<h2 class="sec-sub-title">%s</h2>' % inl(b[1])
    if t == 'h3': return '<h3 class="aoda-h3">%s</h3>' % inl(b[1])
    if t == 'p': return '<p class="body-copy">%s</p>' % inl(b[1])
    if t == 'lbl': return '<p class="body-copy"><strong>%s</strong></p>' % inl(b[1])
    if t in ('ul', 'ola', 'oln'):
        tag = 'ul' if t == 'ul' else 'ol'
        cls = {'ul': 'aoda-list', 'ola': 'aoda-list is-alpha', 'oln': 'aoda-list is-decimal'}[t]
        return '<%s class="%s">%s</%s>' % (tag, cls, ''.join('<li class="aoda-item">%s</li>' % inl(i) for i in b[1]), tag)
    if t == 'addr': return '<p class="body-copy">%s</p>' % '<br>'.join(inl(x) for x in b[1])
    if t == 'kv':
        rows = ''.join('<tr><th scope="row" class="aoda-th">%s</th><td class="aoda-td">%s</td></tr>' % (inl(k), inl(v)) for k, v in b[2])
        return ('<div class="aoda-table-wrap" role="region" aria-label="%s" tabindex="0"><table class="aoda-table" aria-label="%s"><tbody>%s</tbody></table></div>'
                % (e(b[1]), e(b[1]), rows))
    if t == 'tbl':
        head = ''.join('<th scope="col" class="aoda-th">%s</th>' % inl(h) for h in b[2])
        body = ''.join('<tr>%s</tr>' % ''.join('<td class="aoda-td">%s</td>' % inl(c) for c in r) for r in b[3])
        # wrapper: scrolls sideways on narrow phones instead of clipping (keyboard focusable, labelled region)
        return ('<div class="aoda-table-wrap" role="region" aria-label="%s" tabindex="0"><table class="aoda-table" aria-label="%s"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>'
                % (e(b[1]), e(b[1]), head, body))
    raise ValueError(t)

def web_parts(d, links, limit=7000):
    top = ('<main class="main-content" id="main-content" tabindex="-1"><section class="page-section"><div class="container"><div class="row"><div class="col-8">'
           '<h1 class="page-title">%s</h1><{t} class="sec-sub-title">%s</{t}>'.format(t=d.get('subtitle_tag', 'p')) % (e(d['title']), e(d['subtitle'])))
    top += '<ul class="aoda-list">%s</ul>' % ''.join('<li class="aoda-item"><a class="text-link" href="%s">%s</a></li>' % (e(h), e(l)) for l, h in links)
    chunks, cur = [], ''
    for b in d['blocks']:
        h = web_block(b)
        # keep a heading with what follows it
        if cur and len(cur) + len(h) > limit:
            chunks.append(cur); cur = ''
        cur += h
    chunks.append(cur)
    # do not end a chunk with a heading
    for i in range(len(chunks) - 1):
        while True:
            m = re.search(r'(<h[23] [^>]*>[^<]*</h[23]>|<p class="body-copy"><strong>[^<]*</strong></p>)$', chunks[i])
            if not m: break
            chunks[i] = chunks[i][:m.start()]; chunks[i + 1] = m.group(1) + chunks[i + 1]
    parts = {'p1': top + chunks[0] + '</div><div class="col-4"></div></div></div></section></main>'}
    for i, c in enumerate(chunks[1:], 2):
        parts['p%d' % i] = '<div class="aoda-part">%s</div>' % c
    return parts

WEB_CSS = ('.aoda-table-wrap{overflow-x:auto;margin-top:16px;margin-bottom:16px;}'
           '.aoda-table{width:100%;margin-top:0px;margin-bottom:0px;border-collapse:collapse;font-family:"Century Gothic",sans-serif;font-size:16px;line-height:22.8px;color:#222222;}'
           '.aoda-th{padding:8px 12px;border:1px solid #c4ccd6;background-color:#eef2f7;text-align:left;vertical-align:top;font-weight:700;}'
           '.aoda-td{padding:8px 12px;border:1px solid #c4ccd6;text-align:left;vertical-align:top;}'
           '.aoda-list.is-decimal{list-style-type:decimal;}')
# Webflow tiny breakpoint (<=479 px), set in the Designer style panel: .aoda-th/.aoda-td padding 6px 8px

# ---------- print (PDF) ----------
def pdf_block(b):
    t = b[0]
    if t == 'h2': return '<h2>%s</h2>' % inl(b[1])
    if t == 'h3': return '<h3>%s</h3>' % inl(b[1])
    if t == 'p': return '<p>%s</p>' % inl(b[1])
    if t == 'lbl': return '<p><strong>%s</strong></p>' % inl(b[1])
    if t == 'ul': return '<ul>%s</ul>' % ''.join('<li>%s</li>' % inl(i) for i in b[1])
    if t == 'ola': return '<ol type="a">%s</ol>' % ''.join('<li>%s</li>' % inl(i) for i in b[1])
    if t == 'oln': return '<ol>%s</ol>' % ''.join('<li>%s</li>' % inl(i) for i in b[1])
    if t == 'addr': return '<p>%s</p>' % '<br>'.join(inl(x) for x in b[1])
    if t == 'kv':
        rows = ''.join('<tr><th scope="row">%s</th><td>%s</td></tr>' % (inl(k), inl(v)) for k, v in b[2])
        return '<table class="kv"><tbody>%s</tbody></table>' % rows
    if t == 'tbl':
        head = ''.join('<th scope="col">%s</th>' % inl(h) for h in b[2])
        nw = [h in ('Revision #', 'Date') for h in b[2]]
        body = ''.join('<tr>%s</tr>' % ''.join('<td%s>%s</td>' % (' class="nw"' if nw[i] else '', inl(c)) for i, c in enumerate(r)) for r in b[3])
        return '<table><thead><tr>%s</tr></thead><tbody>%s</tbody></table>' % (head, body)
    raise ValueError(t)

PRINT_CSS = '''
@page { size: Letter; margin: 0.75in 0.8in 0.8in 0.8in; }
html { font-variant-ligatures: none; font-feature-settings: "liga" 0, "clig" 0, "dlig" 0; font-family: Carlito, "Liberation Sans", sans-serif; font-size: 11.5pt; line-height: 1.38; color: #1a1a1a; }
body { margin: 0; }
h1 { font-size: 20pt; line-height: 1.2; color: #004c8f; font-weight: 700; margin: 6pt 0 12pt; }
h1 span { display: block; }
h1 .org { font-size: 13pt; color: #1a1a1a; }
h2 { font-size: 15pt; color: #004c8f; font-weight: 700; margin: 18pt 0 6pt; break-after: avoid; }
h3 { font-size: 12.5pt; color: #1a1a1a; font-weight: 700; margin: 12pt 0 4pt; break-after: avoid; }
p { margin: 0 0 7pt; }
ul, ol { margin: 0 0 8pt; padding-left: 22pt; }
li { margin: 0 0 3pt; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt; }
th, td { border: 0.75pt solid #9aa7b5; padding: 4pt 6pt; text-align: left; vertical-align: top; }
th { background: #e8eef5; }
table.kv th { width: 34%; }
tr { break-inside: avoid; }
thead { display: table-row-group; }
td.nw { white-space: nowrap; }
.logo { width: 1.6in; height: auto; display: block; margin: 0 0 8pt; }
.kicker { font-size: 12pt; font-weight: 700; color: #444; margin: 0; }
.note { margin-top: 18pt; font-size: 10pt; color: #444; }
'''

def print_html(d, head_html, note):
    body = head_html + ''.join(pdf_block(b) for b in d['blocks'])
    body += '<p class="note">%s</p>' % e(note)
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>%s</title><style>%s</style></head><body>%s</body></html>'
            % (e(d['doc_title']), PRINT_CSS, body))

if __name__ == '__main__':
    pol_pdf = CFG.get('hrs014_pdf', '#')
    plan_pdf = CFG.get('plan_pdf', '#')
    pol = web_parts(C.HRS, [('Accessibility Policy (PDF)', pol_pdf)])
    plan = web_parts(C.PLAN, [('Multi-Year Accessibility Plan (PDF)', plan_pdf), ('Accessibility Policy', '/accessibility-policy')])
    json.dump({'parts': pol, 'css': WEB_CSS}, open(os.path.join(OUT, 'hrs014-web.json'), 'w'), ensure_ascii=False, indent=0)
    json.dump({'parts': plan, 'css': WEB_CSS}, open(os.path.join(OUT, 'plan-web.json'), 'w'), ensure_ascii=False, indent=0)
    for n, p in (('hrs014', pol), ('plan', plan)):
        print(n, {k: len(v) for k, v in p.items()})
    logo = 'logo.png'
    note = 'Accessible version of the signed document. The signed original is on file with Human Resources. Other formats are available upon request.'
    hrs_head = ('<img class="logo" src="%s" alt="Apollo Health and Beauty Care">'
                '<p class="kicker">Customer Service Standard</p>'
                '<h1>Accessibility for Persons with Disabilities: Customer Service &amp; IASR Standard</h1>') % logo
    plan_head = '<h1><span class="org">Apollo Health and Beauty Care</span><span>Multi-Year Accessibility Plan</span><span>2027-2031</span></h1>'
    open(os.path.join(OUT, 'hrs014-print.html'), 'w').write(print_html(C.HRS, hrs_head, note))
    open(os.path.join(OUT, 'plan-print.html'), 'w').write(print_html(C.PLAN, plan_head, note))
