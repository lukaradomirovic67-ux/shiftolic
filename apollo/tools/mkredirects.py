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

# Still answering 200 on the old server on 27.12.2026 but linked from no current old page
# (found in the SEO check, user approved "Dodaj u listu"): an older copy of the MSDS page,
# 3 PDFs linked only from that copy, and 11 MSDS PDFs from the 2011-2012 sitemap.xml.
# All go to the MSDS page.
rows.append(('/MSDS.html', '/msds-information', 'old page',
             'older copy of the MSDS page, still in the old sitemap.xml'))
for name in (
    'SAM 49435 , 49431 , 49428 Hand sanitizer 70%, 75%, 80% Ethyl Alcohol and IPA.pdf',
    'SDS - SAM 40996 Liquid Hand Soap - Light Moisturizing Antibacterial_1 (1).pdf',
    'SDS - SAM 48629 - Hand Sanitizer BZK.pdf',
):
    rows.append(('/' + quote('images/MSDS/' + name, safe="/-_.~()&"), '/msds-information', 'old pdf',
                 'linked only from /MSDS.html: ' + name))
for name in (
    'MSDS_ Antibac Hand Soap_Sensitive(25402-MM).pdf',
    'MSDS_ Antibacterial  Hand Soap - Regular (9923).pdf',
    'MSDS_ Antibacterial Hand Soap_Regular (25403-MM).pdf',
    'MSDS_ Hand Sanitary Gel(21392).pdf',
    'MSDS_ Hand Sanitizer_(21392).pdf',
    'MSDS_ Hand Sanitizer_Vitamin E_Moisturizers(21392).pdf',
    'MSDS_ Spray Sanitizer- Sanitary Liquid(24573).pdf',
    'MSDS_Aloe  Hand Sanitizer(21391).pdf',
    'MSDS_Antibac Foaming Hand Soap(23672).pdf',
    'MSDS_Antibacterial_Handsoap_Sensitive(15957).pdf',
    'MSDS_Hand Sanitizer Gel Fresh Scent(21392).pdf',
):
    rows.append(('/' + quote('images/MSDS/' + name, safe="/-_.~()&"), '/msds-information', 'old pdf',
                 'in the 2011-2012 sitemap.xml: ' + name))

if missing:
    sys.exit('PDF without uploaded asset: ' + ', '.join(missing))

out = os.path.join(ROOT, 'build', 'redirects-301.csv')
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(['old_path', 'redirect_to', 'type', 'note'])
    w.writerows(rows)
print(len(rows), 'rows ->', out)
