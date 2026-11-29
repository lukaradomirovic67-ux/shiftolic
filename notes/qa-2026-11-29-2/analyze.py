# Summarize qa-full.json (second QA, 29.11.2026) and compare section heights with the first QA of 29.11.2026 (../qa-2026-11-29/qa-full.json).
import json, collections, sys
d = json.load(open('qa-full.json')); out, errs = d['out'], d['errs']
_p = json.load(open('../qa-2026-11-29/qa-full.json'))['out']
prev = {p: {v: (_p[p].get(v) or {}).get('sections', []) for v in _p[p]} for p in _p}
VPS = ['p390', 'p360', 'p430', 't768', 'd1440']
print('pages:', len(out), '| loads per width:', {v: sum(1 for p in out if v in out[p]) for v in VPS})
print('JS errors / failed loads:', len(errs)); [print('  ', e) for e in errs[:20]]
print('\nHorizontal overflow (px):')
for p in out:
    for v in VPS:
        r = out[p].get(v)
        if r and r['over'] > 0: print(f'  {v} {p} {r["over"]} {r["wide"]}')
print('\nTall sections on phone 390 (>= 2 screens), now vs QA 29.11. (veče):')
for p in out:
    r = out[p].get('p390')
    if not r: continue
    old = {s['sel']: s['h'] for s in prev.get(p, {}).get('p390', [])}
    for s in r['sections']:
        if s['screens'] >= 2: print(f'  {p:55} {s["sel"][:42]:42} {s["h"]:5} px ({s["screens"]} ekr.)  prije {old.get(s["sel"], "-")}')
print('\nChanged section heights on phone 390 (more than 100 px vs QA 29.11. (veče)):')
for p in out:
    r = out[p].get('p390'); old = {s['sel']: s['h'] for s in prev.get(p, {}).get('p390', [])}
    for s in (r or {}).get('sections', []):
        o = old.get(s['sel'])
        if o is not None and abs(s['h'] - o) > 100: print(f'  {p:45} {s["sel"][:40]:40} {o} -> {s["h"]}')
for key in ('clipped', 'smallText', 'smallTap', 'images', 'unrevealed', 'hiddenOpacity', 'placeholders'):
    agg = collections.defaultdict(set)
    for p in out:
        for v in ('p390', 'd1440'):
            r = out[p].get(v)
            for x in (r or {}).get(key, []): agg[json.dumps(x, ensure_ascii=False) if not isinstance(x, str) else x].add(f'{v}{p}')
    print(f'\n{key}: {len(agg)} distinct')
    for k, pages in sorted(agg.items(), key=lambda kv: -len(kv[1]))[:12]: print(f'  [{len(pages)}] {k[:150]}  e.g. {sorted(pages)[0]}')
print('\nHead (desktop):')
titles = collections.Counter(); descs = collections.Counter(); issues = []
for p in out:
    h = (out[p].get('d1440') or {}).get('head')
    if not h: issues.append(f'{p} no head'); continue
    titles[h['title']] += 1; descs[h['desc']] += 1
    if p != '/404' and len(h['h1']) != 1: issues.append(f'{p} h1={len(h["h1"])}')
    if any(j.startswith('INVALID') for j in h['jsonld']): issues.append(f'{p} jsonld {h["jsonld"]}')
    if h['lang'] != 'en': issues.append(f'{p} lang={h["lang"]}')
    if not h['desc']: issues.append(f'{p} no description')
    if h['robots']: issues.append(f'{p} robots={h["robots"]}')
    if not h['ogImage']: issues.append(f'{p} no og:image')
print('  duplicate titles:', [t for t, c in titles.items() if c > 1]); print('  duplicate descriptions:', [t[:50] for t, c in descs.items() if c > 1])
for i in issues: print('  ', i)
links = set()
for p in out:
    for v in ('p390', 'd1440'):
        for l in (out[p].get(v) or {}).get('links', []):
            h = l['h'] or ''
            if h.startswith('/') or 'nues-v2-' in h: links.add(h.split('#')[0].split('?')[0] or '/')
json.dump(sorted(links), open('internal-links.json', 'w'), indent=0)
print('\ninternal link targets:', len(links))
