#!/usr/bin/env python3
"""Check the 301 list against a live host once it has been entered in Webflow.

Usage: python3 tools/check-redirects.py https://www.apollocorp.com
Each old path must answer 301 with a Location that ends in the expected target.
"""
import csv
import os
import subprocess
import sys

host = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else sys.exit(__doc__)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bad = 0
rows = list(csv.DictReader(open(os.path.join(root, 'build', 'redirects-301.csv'), encoding='utf-8')))
for r in rows:
    out = subprocess.run(
        ['curl', '-s', '-o', '/dev/null', '-w', '%{http_code} %{redirect_url}', host + r['old_path']],
        capture_output=True, text=True).stdout
    code, _, loc = out.partition(' ')
    want = r['redirect_to']
    if code != '301' or not loc.rstrip('/').endswith(want.rstrip('/') or host):
        bad += 1
        print(f'{code} {r["old_path"]} -> {loc or "-"} (expected {want})')
print(f'{len(rows)} checked, {bad} wrong')
sys.exit(1 if bad else 0)
