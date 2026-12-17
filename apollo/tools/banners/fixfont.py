#!/usr/bin/env python3
"""Fix vertical metrics of the Gotham Medium file used by the banner text.

The uploaded GothamMedium.ttf has hhea ascent/descent = 0 and an OS/2 v0 table.
Linux falls back to OS/2 typo metrics (730/-160), macOS and iOS read hhea (0/0),
and Windows reads usWin (922/165), so the text sat at a different height on each.
This copies the typo metrics into hhea, upgrades OS/2 to v4 and sets
USE_TYPO_METRICS, so every platform uses 730/-160/67 (what the banners were fitted to).

Usage: python3 -I tools/banners/fixfont.py <in.ttf> <out.ttf>
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.otlLib.maxContextCalc import maxCtxFont

src, out = sys.argv[1], sys.argv[2]
f = TTFont(src)
h, o, glyf, cmap = f["hhea"], f["OS/2"], f["glyf"], f.getBestCmap()
h.ascent, h.descent, h.lineGap = o.sTypoAscender, o.sTypoDescender, o.sTypoLineGap


def top(ch):
    g = glyf[cmap[ord(ch)]]
    g.recalcBounds(glyf)
    return g.yMax


if o.version < 4:
    o.version = 4
    o.ulCodePageRange1 = o.ulCodePageRange2 = 0
    o.recalcCodePageRanges(f)
    o.sxHeight, o.sCapHeight = top("x"), top("H")
    o.usDefaultChar, o.usBreakChar, o.usMaxContext = 0, 32, maxCtxFont(f)
o.fsSelection |= 1 << 7  # USE_TYPO_METRICS
f.save(out)
print("hhea", h.ascent, h.descent, h.lineGap, "OS/2 v", o.version, "USE_TYPO_METRICS on")
