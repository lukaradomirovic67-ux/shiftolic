#!/usr/bin/env python3
"""Upload files to Webflow's presigned S3 targets.
Usage: s3upload.py uploads.json   where uploads.json = [{"path": "...", "url": "...", "fields": {...}}, ...]"""
import json, sys, subprocess
for u in json.load(open(sys.argv[1])):
    cmd = ['curl', '-sS', '-o', '/dev/null', '-w', '%{http_code}', '--cacert', '/root/.ccr/ca-bundle.crt']
    for k, v in u['fields'].items():
        cmd += ['--form-string', f'{k}={v}']
    cmd += ['-F', f"file=@{u['path']};type={u['fields'].get('Content-Type','application/octet-stream')}", u['url']]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(r.stdout or r.stderr.strip(), u['path'])
