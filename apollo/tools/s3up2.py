#!/usr/bin/env python3
"""Upload files to Webflow's presigned S3 target, rebuilding the policy locally.
Input JSON: [{"path":..., "key":..., "date":"YYYYMMDDTHHMMSSZ", "sig":..., "ctype":...}]"""
import json, sys, subprocess, base64, datetime
SITE = "6b1c373a8f4b49b6ee1bdaa5"
CRED = "AKIAQLLHWD6MEJGETLST/{d}/us-east-1/s3/aws4_request"
def policy(key, date, ctype):
    t = datetime.datetime.strptime(date, "%Y%m%dT%H%M%SZ") + datetime.timedelta(hours=1)
    p = {"expiration": t.strftime("%Y-%m-%dT%H:%M:%SZ"), "conditions": [
        ["starts-with", "$key", SITE + "/"], {"cache-control": "max-age=31536000"},
        {"Content-Type": ctype}, {"success_action_status": "201"},
        ["starts-with", "$Content-Type", ctype], ["content-length-range", 0, 31457280],
        {"acl": "public-read"}, {"bucket": "webflow-prod-assets"},
        {"X-Amz-Algorithm": "AWS4-HMAC-SHA256"}, {"X-Amz-Credential": CRED.format(d=date[:8])},
        {"X-Amz-Date": date}, {"key": key}]}
    return base64.b64encode(json.dumps(p, separators=(",", ":")).encode()).decode()
for u in json.load(open(sys.argv[1])):
    f = {"acl": "public-read", "bucket": "webflow-prod-assets", "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
         "X-Amz-Credential": CRED.format(d=u["date"][:8]), "X-Amz-Date": u["date"], "key": u["key"],
         "Policy": policy(u["key"], u["date"], u["ctype"]), "X-Amz-Signature": u["sig"],
         "success_action_status": "201", "Content-Type": u["ctype"], "Cache-Control": "max-age=31536000"}
    cmd = ["curl", "-sS", "-o", "/dev/null", "-w", "%{http_code}", "--cacert", "/root/.ccr/ca-bundle.crt"]
    for k, v in f.items(): cmd += ["--form-string", f"{k}={v}"]
    cmd += ["-F", f"file=@{u['path']};type={u['ctype']}", "https://webflow-prod-assets.s3.amazonaws.com/"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(r.stdout or r.stderr.strip(), u["path"])
