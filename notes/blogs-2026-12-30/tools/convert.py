# Word (pandoc HTML) -> Blogs CMS fields, in the same format as the existing posts.
# Usage: python3 -I convert.py <pandoc.html> <table-style.html> <min-width px> <out.json>
# H1 -> name; "Meta description:" -> meta-description (+ short description); TL;DR list -> tl-dr (the template splits it
# into "Key takeaways" by sentence); FAQ section -> FAQ items; About the Author -> skipped (author box comes from Teams);
# tables -> NUES TABLE embed (same style as the other posts); nues.agency links -> relative; other links -> new tab.
import re, sys, json, html
src, style_f, minw, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
h = open(src, encoding='utf-8').read()
style = open(style_f, encoding='utf-8').read().replace('min-width: 700px;', f'min-width: {minw}px;')

# split into top-level blocks
blocks, i = [], 0
tagre = re.compile(r'<(/?)([a-zA-Z0-9]+)[^>]*?(/?)>')
while i < len(h):
    m = re.compile(r'<([a-zA-Z0-9]+)').search(h, i)
    if not m: break
    tag, start, depth, j = m.group(1).lower(), m.start(), 0, m.start()
    for t in tagre.finditer(h, start):
        if t.group(2).lower() != tag: continue
        if t.group(1): depth -= 1
        elif not t.group(3): depth += 1
        if depth == 0: j = t.end(); break
    blocks.append((tag, h[start:j])); i = j

def text(x): return html.unescape(re.sub(r'<[^>]+>', '', x)).strip()
def inner(x): return re.sub(r'^<[^>]+>|</[a-zA-Z0-9]+>$', '', x.strip())
def clean(x):
    x = re.sub(r'<span class="underline">([\s\S]*?)</span>', r'\1', x)
    x = re.sub(r' id="[^"]*"', '', x)
    def link(m):
        href = html.unescape(m.group(1))
        r = re.sub(r'^https?://(www\.)?nues\.agency', '', href)
        if r != href: return f'<a href="{r or "/"}">'
        return f'<a href="{html.escape(href, quote=True)}" target="_blank">'
    x = re.sub(r'<a href="([^"]*)"[^>]*>', link, x)
    x = re.sub(r'</?u>', '', x)
    # Word indents the list items, so pandoc wraps each one in <blockquote><p>: keep only the text
    x = re.sub(r'<li>([\s\S]*?)</li>', lambda m: '<li>' + re.sub(r'</?(blockquote|p)>', '', m.group(1)).strip() + '</li>', x)
    x = re.sub(r'>\s+<', '><', x) if x.startswith(('<ul', '<ol')) else x
    x = re.sub(r'<(h[1-6])>\s*<strong>([\s\S]*?)</strong>\s*</\1>', r'<\1>\2</\1>', x)
    return x.strip()

def table(x):
    rows = re.findall(r'<tr[^>]*>([\s\S]*?)</tr>', x)
    cells = [[text(c) for c in re.findall(r'<t[hd][^>]*>([\s\S]*?)</t[hd]>', r)] for r in rows]
    e = lambda s: html.escape(s, quote=False)
    th = ''.join(f'\n        <th>{e(c)}</th>' for c in cells[0])
    body = ''.join('\n      <tr>' + ''.join(f'\n        <td>{e(c)}</td>' for c in r) + '\n      </tr>' for r in cells[1:])
    t = (style + '<div class="nues-table-wrap">\n  <table class="nues-table">\n    <thead>\n      <tr>' + th +
         '\n      </tr>\n    </thead>\n    <tbody>' + body + '\n    </tbody>\n  </table>\n</div>')
    return "<div data-rt-embed-type='true'>" + t + '</div>', cells

res = {'content': [], 'faq': [], 'tables': []}
mode = 'body'; q = None
for tag, b in blocks:
    t = text(b)
    if tag == 'h1': res['name'] = t; continue
    if tag == 'p' and t.startswith('Meta description'):
        res['meta-description'] = re.sub(r'^Meta description\s*:\s*', '', t); continue
    if tag == 'h2':
        mode = {'TL;DR': 'tldr', 'Frequently Asked Questions': 'faq', 'About the Author': 'author', '': 'skip'}.get(t, 'body')
        if mode != 'body': continue
    if mode == 'tldr':
        if tag == 'ul': res['tl-dr'] = [text(li) for li in re.findall(r'<li>([\s\S]*?)</li>', b)]; mode = 'body'
        continue
    if mode == 'faq':
        if tag == 'h3': q = {'name': t, 'answer': []}; res['faq'].append(q)
        elif tag == 'p' and q: q['answer'].append(t)
        else: res.setdefault('faq-intro', []).append(t)
        continue
    if mode in ('author', 'skip'):
        res.setdefault('skipped', []).append(t); continue
    if tag == 'table':
        e, cells = table(b); res['content'].append(e); res['tables'].append(cells); continue
    res['content'].append(clean(b))
for f in res['faq']: f['answer'] = ' '.join(f['answer'])
res['content'] = ''.join(res['content'])
plain = re.sub(r'<style[\s\S]*?</style>', ' ', res['content'])
res['words_content'] = len(text(re.sub(r'<', ' <', plain)).split())
res['words_all'] = res['words_content'] + len(' '.join(res['tl-dr']).split()) + sum(len((f['name'] + ' ' + f['answer']).split()) for f in res['faq'])
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(res['name'], '|', res['words_content'], res['words_all'], '| tldr', len(res['tl-dr']), '| faq', len(res['faq']), '| tables', [len(c[0]) for c in res['tables']], '| skipped', res.get('skipped'), '| faq-intro', res.get('faq-intro'))
