#!/usr/bin/env python3
"""txt lines: name id date sig [ext] -> upload json + append to registry"""
import json, sys, os
SITE="6b1c373a8f4b49b6ee1bdaa5"
src, ext, d = sys.argv[1], sys.argv[2], sys.argv[3]   # ext: webp|pdf ; d: dir of files
ct = {"webp":"image/webp","pdf":"application/pdf"}[ext]
reg_p = "build/assets.json"; reg = json.load(open(reg_p)) if os.path.exists(reg_p) else {}
out = []
for line in open(src):
    if not line.strip(): continue
    name, aid, date, sig = line.split("\t") if "\t" in line else line.split(" ", 3)
    sig = sig.strip(); fn = name if name.endswith("."+ext) else f"{name}.{ext}"
    key = f"{SITE}/{aid}_{fn}"
    out.append({"path": os.path.join(d, fn), "key": key, "date": date, "sig": sig, "ctype": ct})
    reg[fn] = {"id": aid, "url": f"https://cdn.prod.website-files.com/{key}"}
json.dump(out, open(src.rsplit(".",1)[0]+".json","w"), indent=1)
json.dump(reg, open(reg_p,"w"), indent=1)
