# Compare two snapshots (snap.py), ignoring what changes on every publish. Usage: python3 -I hdiff.py <a> <b>
import sys, os, re, difflib
A, B = sys.argv[1], sys.argv[2]
def norm(t):
    t = re.sub(r'<!-- Last Published:[^>]*-->', '', t)
    t = re.sub(r'webflow\.shared\.[0-9a-f]+\.css', 'webflow.shared.X.css', t)
    t = re.sub(r'integrity="[^"]*"', '', t)
    t = re.sub(r' srcset="[^"]*"', '', t); t = re.sub(r' sizes="[^"]*"', '', t)
    t = re.sub(r'data-wf-[a-z-]*="[^"]*"', '', t) if os.environ.get('NOWF') else t
    return re.sub(r'>\s*<', '>\n<', t).splitlines()
n = 0
for f in sorted(set(os.listdir(A)) | set(os.listdir(B))):
    if f.endswith('.txt'): continue
    a = norm(open(os.path.join(A, f)).read()) if os.path.exists(os.path.join(A, f)) else []
    b = norm(open(os.path.join(B, f)).read()) if os.path.exists(os.path.join(B, f)) else []
    d = [l for l in difflib.unified_diff(a, b, lineterm='', n=0) if not l.startswith(('---', '+++', '@@'))]
    if d:
        n += 1; print(f'== {f}: {len(d)} lines'); print('\n'.join(x[:300] for x in d[:int(os.environ.get('MAXL', 40))]))
print('files with differences:', n)
