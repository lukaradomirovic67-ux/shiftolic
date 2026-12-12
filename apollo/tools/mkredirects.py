#!/usr/bin/env python3
"""Build the 301 redirect list for the Apollo move to Webflow.

Reads build/pages.json (old .html -> new slug) and build/assets.json
(uploaded PDFs -> Webflow CDN URL) and the PDF folders in source/, and
writes build/redirects-301.csv with: old_path, new_target, type, note.

Old paths are written the way a browser requests them (spaces as %20).
"""
import csv
import json
import os
import sys
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'source', 'www.apollocorp.com')
pages = json.load(open(os.path.join(ROOT, 'build', 'pages.json')))
assets = json.load(open(os.path.join(ROOT, 'build', 'assets.json')))

pdf_url = {k[4:]: v['url'] for k, v in assets.items() if k.startswith('pdf:')}

# Old PDFs whose content now lives on an accessible HTML page (the page links the PDF too).
html_instead = {
    'Accessibility for Persons with Disabilities - Customer Service & IASR Standard.pdf': '/accessibility-policy',
    'Multi-Year Accessibility Plan 2013-2018.pdf': '/multi-year-accessibility-plan',
}

rows = []
for p in pages:
    if not p['old']:
        continue
    rows.append((p['old'], '/' + p['slug'], 'page', p['name']))

missing = []
for folder in ('images/compliance', 'images/MSDS/2026', 'images/MSDS', 'images/CDFT'):
    d = os.path.join(SRC, folder)
    for name in sorted(os.listdir(d)):
        if not name.lower().endswith('.pdf'):
            continue
        old = '/' + quote(folder + '/' + name, safe="/-_.~()&")
        if name in html_instead:
            rows.append((old, html_instead[name], 'pdf→page', 'accessible HTML version; page links the PDF'))
        elif name in pdf_url:
            rows.append((old, pdf_url[name], 'pdf', name))
        else:
            missing.append(folder + '/' + name)

rows += [
    ('/ViewerJS/', '/compliance', 'viewer',
     'old PDF viewer; the #../images/... part never reaches the server'),
    ('/ViewerJS/index.html', '/compliance', 'viewer', 'same viewer, direct file'),
    ('/CDFT/Dandruff', '/compliance', 'label URL',
     'printed on 5 product labels; minimum until a /cdft/dandruff page is decided (doc item 16)'),
    ('/CDFT', '/compliance', 'old page', 'Antibacterial Foaming Soap Drug Facts page, not linked anywhere (doc item 17)'),
    ('/news.html', '/', 'old page', 'not linked anywhere on the old site (doc item 17)'),
]

if missing:
    sys.exit('PDF without uploaded asset: ' + ', '.join(missing))

out = os.path.join(ROOT, 'build', 'redirects-301.csv')
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f)
    w.writerow(['old_path', 'redirect_to', 'type', 'note'])
    w.writerows(rows)
print(len(rows), 'rows ->', out)
