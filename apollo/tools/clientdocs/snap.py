# Snapshot the published staging: all pages + the shared CSS. Usage: python3 -I snap.py <outdir>
import json, os, sys, re, urllib.request, time
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build', 'pages.json')))
css = None
for p in P:
    url = 'https://apollo-corp-v2.webflow.io/' + p['slug'] + '?nc=' + str(time.time())
    h = urllib.request.urlopen(url, timeout=60).read().decode('utf8')
    open(os.path.join(OUT, (p['slug'] or 'home') + '.html'), 'w').write(h)
    m = re.search(r'https://[^"]*webflow\.shared\.[0-9a-f]+\.css', h)
    if m: css = m.group(0)
open(os.path.join(OUT, 'site.css'), 'w').write(urllib.request.urlopen(css, timeout=60).read().decode('utf8'))
open(os.path.join(OUT, 'css-url.txt'), 'w').write(css)
print(len(P), 'pages', css)
