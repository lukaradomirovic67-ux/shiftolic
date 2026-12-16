"""Put the page content stream in the reading order of the tags, without changing how the page looks.

Why: Apple's PDF view (iPhone/iPad Safari, Files, macOS Preview) ignores tags and reads text in the order
it is written in the content stream. Word and other exporters often write a text box or a column last,
so VoiceOver on iPhone reads e.g. "Name of the product:" at the end of the page. Tag-based readers
(Acrobat + NVDA/JAWS) are not affected; this makes both agree.

How:
  1. Simulate the page (graphics state, clip stack, text matrices with real glyph widths) and split the
     stream into marked-content units (each top-level BDC/BMC ... EMC).
  2. Paint safety: two units whose painted areas overlap keep their original relative order.
  3. Topological sort by tag rank (only tagged text has a rank; graphics and artifacts are painted just
     before the text that must cover them, or at the end); units that must be painted before an
     earlier-read unit inherit its rank.
  4. Emit runs of originally consecutive units as segments; every segment is wrapped in q ... Q with a
     prelude that rebuilds its starting state: the page's own cm and Tm/Td operators are replayed as
     written (so a viewer computes the same matrices to the last bit), then clips, colours, ExtGState,
     line and text state. Structure tree and MCIDs are not touched.
  5. Every page is rendered before and after (72 and 200 dpi) and must be pixel-identical; otherwise the
     page is left as it was. Constraints between lines whose boxes only touch are then relaxed, all at
     once and one by one, each kept only if the page still renders identically. A unit that starts in
     the middle of a line can be kept glued to the one before it, if that is what it takes.

Usage: python3 cofix.py <in.pdf> <out.pdf>      prints, per changed page, units, segments and the order
differences before/after. Exit code 2 if the file uses something this tool does not model (nothing written).
"""
import sys, os, io, heapq, decimal
from decimal import Decimal as D
from collections import namedtuple
import pikepdf
from pikepdf import Name, Dictionary, Array, Operator, ContentStreamInstruction as CSI

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pdffix import kids_of

decimal.getcontext().prec = 34
ZERO, ONE = D(0), D(1)
IDENT = (ONE, ZERO, ZERO, ONE, ZERO, ZERO)
MARGIN = D('0.6')          # pt added around every painted box (two boxes closer than 1.2 pt count as overlapping)


class Unsupported(Exception):
    pass


def dec(x):
    if isinstance(x, D):
        return x
    if isinstance(x, (int,)):
        return D(x)
    if isinstance(x, float):
        return D(repr(x))
    return D(str(x))


def mul(m, n):
    """m x n (PDF row-vector convention: apply m first, then n)."""
    a, b, c, d, e, f = m
    A, B, C, Dd, E, F = n
    return (a * A + b * C, a * B + b * Dd, c * A + d * C, c * B + d * Dd, e * A + f * C + E, e * B + f * Dd + F)


def inv(m):
    a, b, c, d, e, f = m
    det = a * d - b * c
    if det == 0:
        raise Unsupported('singular matrix')
    ia, ib, ic, id_ = d / det, -b / det, -c / det, a / det
    return (ia, ib, ic, id_, -(e * ia + f * ic), -(e * ib + f * id_))


def tpt(m, x, y):
    return (x * m[0] + y * m[2] + m[4], x * m[1] + y * m[3] + m[5])


def ptsbox(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))


def tbox(m, box):
    x0, y0, x1, y1 = box
    pts = [tpt(m, x, y) for x, y in ((x0, y0), (x1, y0), (x0, y1), (x1, y1))]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))


def inter(a, b):
    if a is None or b is None:
        return None
    r = (max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3]))
    return r if r[0] <= r[2] and r[1] <= r[3] else None


def union(a, b):
    if a is None:
        return b
    if b is None:
        return a
    return (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))


def ins(ops, opname):
    return CSI(list(ops), Operator(opname))


# ---------------------------------------------------------------- fonts

class FontInfo:
    def __init__(self, fd):
        self.fd = fd
        st = str(fd.get('/Subtype'))
        self.type3 = st == '/Type3'
        self.cid = st == '/Type0'
        self.scale = D(1) / D(1000)
        if self.cid:
            enc = fd.get('/Encoding')
            if not (isinstance(enc, Name) and str(enc) == '/Identity-H'):
                raise Unsupported('Type0 encoding %s' % enc)
            desc = fd.DescendantFonts[0]
            self.dw = dec(desc.get('/DW', 1000))
            self.w = {}
            warr = list(desc.get('/W', []))
            i = 0
            while i < len(warr):
                first = int(warr[i])
                nxt = warr[i + 1]
                if isinstance(nxt, Array):
                    for k, v in enumerate(nxt):
                        self.w[first + k] = dec(v)
                    i += 2
                else:
                    last, v = int(nxt), dec(warr[i + 2])
                    for c in range(first, last + 1):
                        self.w[c] = v
                    i += 3
            fdesc = desc.get('/FontDescriptor')
            self.blank = self.tounicode_spaces(fd)
        else:
            if '/Widths' not in fd:
                self.first, self.widths = 0, self.base14_widths(fd)
            else:
                self.first = int(fd.get('/FirstChar', 0))
                self.widths = [dec(x) for x in fd.Widths]
            fdesc = fd.get('/FontDescriptor')
            self.blank = self.tounicode_spaces(fd) | ({32, 0xA0} if '/ToUnicode' not in fd else set())
            self.missing = dec(fdesc.get('/MissingWidth', 0)) if fdesc is not None else ZERO
            if self.type3:
                fm = [dec(x) for x in fd.FontMatrix]
                if fm[1] != 0 or fm[2] != 0:
                    raise Unsupported('rotated Type3 FontMatrix')
                self.scale = fm[0]
        # vertical extent (text space units per 1 font size) for the paint box
        bb = None
        if self.type3:
            fb = [dec(x) for x in fd.FontBBox]
            fm = [dec(x) for x in fd.FontMatrix]
            bb = (min(fb[1], fb[3]) * fm[3], max(fb[1], fb[3]) * fm[3])
        elif fdesc is not None and '/FontBBox' in fdesc:
            fb = [dec(x) for x in fdesc.FontBBox]
            bb = (min(fb[1], fb[3]) / 1000, max(fb[1], fb[3]) / 1000)
        if bb is None or bb[1] - bb[0] <= 0:
            bb = (D('-0.3'), D('1.1'))
        self.ylo, self.yhi = min(bb[0], D('-0.3')), max(bb[1], D('1.0'))
        # tight extent: Ascent/Descent (typical ink); used first, the pixel check decides
        self.ylo_t, self.yhi_t = self.ylo, self.yhi
        if not self.type3 and fdesc is not None and '/Ascent' in fdesc and '/Descent' in fdesc:
            asc, des = dec(fdesc.Ascent) / 1000, dec(fdesc.Descent) / 1000
            if asc > 0 and des < 0:
                self.ylo_t, self.yhi_t = des, asc

    B14 = {'Helvetica': 'helv', 'Helvetica-Bold': 'hebo', 'Helvetica-Oblique': 'heit', 'Helvetica-BoldOblique': 'hebi',
           'Times-Roman': 'tiro', 'Times-Bold': 'tibo', 'Times-Italic': 'tiit', 'Times-BoldItalic': 'tibi',
           'Courier': 'cour', 'Courier-Bold': 'cobo', 'Courier-Oblique': 'coit', 'Courier-BoldOblique': 'cobi'}

    @classmethod
    def base14_widths(cls, fd):
        """standard-14 font without Widths: metrics of MuPDF's built-in font (what it renders with)"""
        import pymupdf
        base = str(fd.get('/BaseFont', ''))[1:]
        if base not in cls.B14:
            raise Unsupported('simple font without Widths (%s)' % base)
        font = pymupdf.Font(cls.B14[base])
        enc = fd.get('/Encoding')
        diffs, encname = {}, None
        if isinstance(enc, Name):
            encname = str(enc)
        elif isinstance(enc, Dictionary):
            encname = str(enc.get('/BaseEncoding', '')) or None
            code = 0
            for x in enc.get('/Differences', []):
                if isinstance(x, Name):
                    diffs[code] = pymupdf.glyph_name_to_unicode(str(x)[1:])
                    code += 1
                else:
                    code = int(x)
        out = []
        for c in range(256):
            if c in diffs:
                u = diffs[c]
            elif encname == '/WinAnsiEncoding':
                try:
                    u = ord(bytes([c]).decode('cp1252'))
                except UnicodeDecodeError:
                    u = 0x2022
            elif encname == '/MacRomanEncoding':
                u = ord(bytes([c]).decode('mac_roman'))
            else:          # StandardEncoding
                u = {39: 0x2019, 96: 0x2018}.get(c, c) if 32 <= c < 127 else None
            if u is None:
                out.append(None)
                continue
            w = round(font.glyph_advance(u) * 1000, 2) if u else 0
            out.append(D(int(round(w))) if abs(w - round(w)) < 0.02 else D(repr(w)))
        return out

    @staticmethod
    def tounicode_spaces(fd):
        """CIDs that map to a space in ToUnicode (no ink)"""
        import re
        out = set()
        tu = fd.get('/ToUnicode')
        if tu is None:
            return out
        try:
            txt = tu.read_bytes().decode('latin-1')
        except Exception:
            return out
        sp = {0x20, 0xA0}
        for blk in re.findall(r'beginbfchar(.*?)endbfchar', txt, re.S):
            for a, b in re.findall(r'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
                if int(b, 16) in sp:
                    out.add(int(a, 16))
        for blk in re.findall(r'beginbfrange(.*?)endbfrange', txt, re.S):
            for a, b, c in re.findall(r'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
                lo, hi, dst = int(a, 16), int(b, 16), int(c, 16)
                for u in sp:
                    if dst <= u <= dst + hi - lo:
                        out.add(lo + u - dst)
        return out

    def glyphs(self, s):
        """yield (width in text space per unit font size, single-byte space (Tw), no ink)"""
        b = bytes(s)
        if self.cid:
            if len(b) % 2:
                raise Unsupported('odd byte string for Identity-H')
            for i in range(0, len(b), 2):
                c = (b[i] << 8) | b[i + 1]
                yield self.w.get(c, self.dw) * self.scale, False, c in self.blank
        else:
            for c in b:
                k = c - self.first
                w = self.widths[k] if 0 <= k < len(self.widths) else self.missing
                if w is None:
                    raise Unsupported('no width for code %d' % c)
                yield w * self.scale, c == 32, c in self.blank and not self.type3


# ---------------------------------------------------------------- state

# cml: the page's own cm operators in force (linked list (parent, op, count)), replayed as written so a viewer
# multiplies the same numbers in the same order and gets the same matrix, to the last bit
GS = namedtuple('GS', 'ctm clips fill stroke params font size Tc Tw Tz TL Tr Ts lw cml')
GS0 = GS(IDENT, (), (None, None), (None, None), (), None, ZERO, ZERO, ZERO, D(100), ZERO, ZERO, ZERO, ONE, None)


def cm_list(ch):
    out = []
    while ch is not None:
        ch, it, _ = ch
        out.append(it)
    return out[::-1]


def cm_count(ch):
    return 0 if ch is None else ch[2]
TX0 = (False, IDENT, IDENT, None)  # in text object, Tm, Tlm, line ops since BT/Tm (linked list)


def chain_list(ch):
    out = []
    while ch is not None:
        ch, it = ch
        out.append(it)
    return out[::-1]

PATHOPS = {'m', 'l', 'c', 'v', 'y', 'h', 're'}
PAINTOPS = {'S', 's', 'f', 'F', 'f*', 'B', 'B*', 'b', 'b*', 'n'}
SHOWOPS = {'Tj', 'TJ', "'", '"'}
EGS_KEY = {'/LW': 'w', '/LC': 'J', '/LJ': 'j', '/ML': 'M', '/D': 'd', '/RI': 'ri', '/FL': 'i', '/Font': 'Tf'}


def add_param(params, covers, instr):
    """append and drop earlier entries that are now fully overridden"""
    lst = list(params) + [(frozenset(covers), instr)]
    keep, seen = [], set()
    for cov, it in reversed(lst):
        if not cov <= seen:
            keep.append((cov, it))
        seen |= cov
    return tuple(reversed(keep))


class Page:
    def __init__(self, pdf, page, mode='safe'):
        self.pdf, self.page, self.mode = pdf, page, mode
        self.ops = list(pikepdf.parse_content_stream(page))
        res = page.get('/Resources', Dictionary())
        self.fonts = res.get('/Font', Dictionary())
        self.xobj = res.get('/XObject', Dictionary())
        self.egs = res.get('/ExtGState', Dictionary())
        self.props = res.get('/Properties', Dictionary())
        mb = [dec(x) for x in page.MediaBox]
        self.pagebox = (min(mb[0], mb[2]), min(mb[1], mb[3]), max(mb[0], mb[2]), max(mb[1], mb[3]))
        self._fi = {}

    def font(self, name):
        if name not in self._fi:
            fd = self.fonts.get(name)
            if fd is None:
                raise Unsupported('font %s not in resources' % name)
            self._fi[name] = FontInfo(fd)
        return self._fi[name]

    # ---- full simulation: state before every op, plus the painted box of every op
    def simulate(self):
        n = len(self.ops)
        self.pre = [None] * (n + 1)
        self.box = [None] * n
        g, tx, stack = GS0, TX0, []
        path, pclip, pbox = [], None, None
        subs, segs, curp, startp = [], [], None, None
        for i, o in enumerate(self.ops):
            self.pre[i] = (g, tx, tuple(path), pclip)
            op = str(o.operator)
            a = list(o.operands)
            if op == 'q':
                stack.append(g)
            elif op == 'Q':
                if not stack:
                    raise Unsupported('Q without q')
                g = stack.pop()
            elif op == 'cm':
                g = g._replace(ctm=mul(tuple(dec(x) for x in a), g.ctm), cml=(g.cml, o, cm_count(g.cml) + 1))
            elif op in PATHOPS:
                if not path:
                    pbox, subs, segs, curp, startp = None, [], [], None, None
                path.append(o)
                nums = [dec(x) for x in a]
                pts = [tpt(g.ctm, nums[k], nums[k + 1]) for k in range(0, len(nums) - 1, 2)] if op != 're' else []
                if op == 're':
                    x, y, w, h = nums
                    c4 = [tpt(g.ctm, px, py) for px, py in ((x, y), (x + w, y), (x + w, y + h), (x, y + h))]
                    rb = ptsbox(c4)
                    subs.append(rb)
                    segs.extend(ptsbox([c4[k], c4[(k + 1) % 4]]) for k in range(4))
                    pbox = union(pbox, rb)
                    curp = startp = c4[0]
                elif op == 'm':
                    curp = startp = pts[0]
                    subs.append(ptsbox(pts))
                    pbox = union(pbox, subs[-1])
                elif op == 'h':
                    if curp is not None and startp is not None:
                        segs.append(ptsbox([curp, startp]))
                    curp = startp
                else:
                    if curp is None or not subs:
                        raise Unsupported('path segment without m')
                    seg = ptsbox([curp] + pts)
                    segs.append(seg)
                    subs[-1] = union(subs[-1], seg)
                    pbox = union(pbox, seg)
                    curp = pts[-1]
            elif op in ('W', 'W*'):
                pclip = op
            elif op in PAINTOPS:
                if op != 'n' and pbox is not None:
                    bl = []
                    if op in ('f', 'F', 'f*', 'B', 'B*', 'b', 'b*'):
                        bl.extend(subs)
                    if op in ('S', 's', 'B', 'B*', 'b', 'b*'):
                        sc = max(abs(g.ctm[0]), abs(g.ctm[1]), abs(g.ctm[2]), abs(g.ctm[3]))
                        e = g.lw * sc * 2 + D('0.5')
                        bl.extend((b[0] - e, b[1] - e, b[2] + e, b[3] + e) for b in segs)
                        if op == 's' and curp is not None and startp is not None:
                            b = ptsbox([curp, startp])
                            bl.append((b[0] - e, b[1] - e, b[2] + e, b[3] + e))
                    self.box[i] = self.clipped_list(g, bl)
                if pclip:
                    g = g._replace(clips=g.clips + ((g.ctm, tuple(path), pclip, pbox, cm_count(g.cml)),))
                path, pclip, pbox = [], None, None
            elif op in ('g', 'rg', 'k', 'cs', 'sc', 'scn'):
                sp, col = g.fill
                if op in ('g', 'rg', 'k'):
                    g = g._replace(fill=(None, o))
                elif op == 'cs':
                    g = g._replace(fill=(o, None))
                else:
                    g = g._replace(fill=(sp, o))
            elif op in ('G', 'RG', 'K', 'CS', 'SC', 'SCN'):
                sp, col = g.stroke
                if op in ('G', 'RG', 'K'):
                    g = g._replace(stroke=(None, o))
                elif op == 'CS':
                    g = g._replace(stroke=(o, None))
                else:
                    g = g._replace(stroke=(sp, o))
            elif op in ('w', 'J', 'j', 'M', 'd', 'ri', 'i'):
                g = g._replace(params=add_param(g.params, {op}, o))
                if op == 'w':
                    g = g._replace(lw=dec(a[0]))
            elif op == 'gs':
                ed = self.egs.get(a[0])
                if ed is None:
                    raise Unsupported('ExtGState %s missing' % a[0])
                cov = set()
                for k in ed.keys():
                    cov.add(EGS_KEY.get(str(k), 'gs' + str(k)))
                cov.discard('gs/Type')
                g = g._replace(params=add_param(g.params, cov or {'gs:' + str(a[0])}, o))
                if '/LW' in ed:
                    g = g._replace(lw=dec(ed.LW))
                if '/Font' in ed:
                    raise Unsupported('ExtGState with Font')
            elif op == 'Tf':
                g = g._replace(font=a[0], size=dec(a[1]), params=add_param(g.params, {'Tf'}, o))
            elif op in ('Tc', 'Tw', 'Tz', 'TL', 'Tr', 'Ts'):
                g = g._replace(params=add_param(g.params, {op}, o), **{op: dec(a[0])})
                if op == 'Tr' and dec(a[0]) >= 4:
                    raise Unsupported('text clipping mode')
            elif op == 'BT':
                tx = (True, IDENT, IDENT, None)
            elif op == 'ET':
                tx = (False, IDENT, IDENT, None)
            elif op == 'Tm':
                m = tuple(dec(x) for x in a)
                tx = (tx[0], m, m, (None, o))
            elif op in ('Td', 'TD'):
                x, y = dec(a[0]), dec(a[1])
                m = mul((ONE, ZERO, ZERO, ONE, x, y), tx[2])
                tx = (tx[0], m, m, (tx[3], ins(a[:2], 'Td')))
                if op == 'TD':
                    g = g._replace(TL=-y, params=add_param(g.params, {'TL'}, ins([-y], 'TL')))
            elif op == 'T*':
                m = mul((ONE, ZERO, ZERO, ONE, ZERO, -g.TL), tx[2])
                tx = (tx[0], m, m, (tx[3], ins([0, -g.TL], 'Td')))
            elif op in SHOWOPS:
                if op in ("'", '"'):
                    if op == '"':
                        aw, ac = dec(a[0]), dec(a[1])
                        g = g._replace(Tw=aw, Tc=ac,
                                       params=add_param(add_param(g.params, {'Tw'}, ins([aw], 'Tw')), {'Tc'}, ins([ac], 'Tc')))
                    m = mul((ONE, ZERO, ZERO, ONE, ZERO, -g.TL), tx[2])
                    tx = (tx[0], m, m, (tx[3], ins([0, -g.TL], 'Td')))
                    items = [a[-1]]
                elif op == 'Tj':
                    items = [a[0]]
                else:
                    items = list(a[0])
                tm0 = tx[1]
                adv, ink = self.advance(g, items)
                tm1 = mul((ONE, ZERO, ZERO, ONE, adv, ZERO), tm0)
                tx = (tx[0], tm1, tx[2], tx[3])
                if g.Tr != 3 and ink is not None:
                    f = self.font(g.font)
                    trm = mul(tm0, g.ctm)
                    lo, hi = (f.ylo_t, f.yhi_t) if self.mode == 'tight' else (f.ylo, f.yhi)
                    b = tbox(trm, (ink[0], lo * g.size + g.Ts, ink[1], hi * g.size + g.Ts))
                    self.box[i] = self.clipped_list(g, [b])
            elif op == 'Do':
                xo = self.xobj.get(a[0])
                if xo is None:
                    raise Unsupported('XObject %s missing' % a[0])
                if str(xo.get('/Subtype')) == '/Form':
                    fb = [dec(x) for x in xo.BBox]
                    fm = tuple(dec(x) for x in xo.get('/Matrix', [1, 0, 0, 1, 0, 0]))
                    b = tbox(mul(fm, g.ctm), (min(fb[0], fb[2]), min(fb[1], fb[3]), max(fb[0], fb[2]), max(fb[1], fb[3])))
                else:
                    b = tbox(g.ctm, (ZERO, ZERO, ONE, ONE))
                self.box[i] = self.clipped_list(g, [b])
            elif op == 'INLINE IMAGE':
                self.box[i] = self.clipped_list(g, [tbox(g.ctm, (ZERO, ZERO, ONE, ONE))])
            elif op == 'sh':
                self.box[i] = self.clipped_list(g, [self.pagebox])
            elif op in ('BDC', 'BMC', 'EMC', 'MP', 'DP', 'BX', 'EX'):
                pass
            elif op in ('d0', 'd1'):
                raise Unsupported('glyph operator in page')
            else:
                raise Unsupported('operator %s' % op)
        self.pre[n] = (g, tx, tuple(path), pclip)

    def clipped_list(self, g, bl):
        out = [c for c in (self.clipped(g, b) for b in bl) if c is not None]
        return out or None

    def clipped(self, g, b):
        for c in g.clips:
            if c[3] is not None:
                b = inter(b, c[3])
                if b is None:
                    return None
        return b

    def advance(self, g, items):
        if g.font is None:
            raise Unsupported('show without font')
        f = self.font(g.font)
        th = g.Tz / 100
        tot, ink = ZERO, None
        for it in items:
            if not isinstance(it, (pikepdf.String, bytes)):
                tot -= dec(it) / 1000 * g.size * th
                continue
            for w, sp, blank in f.glyphs(it):
                gw = w * g.size * th
                if not blank and gw != 0:
                    lo, hi = min(tot, tot + gw), max(tot, tot + gw)
                    ink = (lo, hi) if ink is None else (min(ink[0], lo), max(ink[1], hi))
                tot += (w * g.size + g.Tc + (g.Tw if sp else ZERO)) * th
        return tot, ink

    # ---- prelude that rebuilds a state from the page default inside a fresh q
    def prelude(self, st, marked=False):
        g, tx, path, pclip = st
        out, cms, done = [], cm_list(g.cml), 0
        for _, cpath, rule, _, k in g.clips:
            out.extend(cms[done:k])
            done = k
            out.extend(cpath)
            out.append(ins([], rule))
            out.append(ins([], 'n'))
        out.extend(cms[done:])
        for _, it in g.params:
            out.append(it)
        for part in (g.fill, g.stroke):
            for it in part:
                if it is not None:
                    out.append(it)
        if path:
            out.extend(path)
            if pclip:
                out.append(ins([], pclip))
        if tx[0]:
            out.append(ins([], 'BT'))
            _, tm, tlm, chain = tx
            # replay the file's own Tm/Td steps so a viewer computes the same line position, to the last bit
            out.extend(chain_list(chain))
            if tm != tlm:
                # tm = T(dx, dy) x tlm ; move with a TJ number so that Tlm stays as it was
                a, b, c, d, e, f = tlm
                ex, fy = tm[4] - e, tm[5] - f
                det = a * d - b * c
                dx = (ex * d - fy * c) / det
                dy = (fy * a - ex * b) / det
                if abs(dy) > D('1e-9') or g.size == 0 or g.Tz == 0:
                    raise Unsupported('text matrix not on the line matrix')
                shift = ins([Array([-dx * 1000 / (g.size * g.Tz / 100)])], 'TJ')
                # it shows no glyph; outside tagged content it is still wrapped as an artifact so every
                # text operator in the page stays marked
                out.extend([shift] if marked else [ins([Name.Artifact], 'BMC'), shift, ins([], 'EMC')])
        return out


# ---------------------------------------------------------------- units and ordering

def tag_ranks(pdf):
    pages = {p.objgen: i for i, p in enumerate(pdf.pages)}
    rank = {}

    def walk(e, pg):
        if '/Pg' in e and e.Pg.objgen in pages:
            pg = pages[e.Pg.objgen]
        for k in kids_of(e):
            if isinstance(k, Dictionary):
                if '/S' in k:
                    walk(k, pg)
                elif '/MCID' in k and '/Stm' in k:
                    rank.setdefault(('stm', k.Stm.objgen), len(rank))
                elif '/MCID' in k:
                    p2 = pages.get(k.Pg.objgen, pg) if '/Pg' in k else pg
                    rank.setdefault((p2, int(k.MCID)), len(rank))
            else:
                try:
                    rank.setdefault((pg, int(k)), len(rank))
                except Exception:
                    pass
    walk(pdf.Root.StructTreeRoot, None)
    return rank


def units_of(P, pn, rank):
    units, depth, cur = [], 0, None
    for i, o in enumerate(P.ops):
        op = str(o.operator)
        if op in ('BDC', 'BMC'):
            if depth == 0:
                cur = {'a': i, 'mcids': [], 'art': str(o.operands[0]) == '/Artifact', 'boxes': [], 'text': False}
            depth += 1
            if op == 'BDC':
                p = o.operands[1]
                dct = p if isinstance(p, Dictionary) else P.props.get(p)
                if dct is not None and '/MCID' in dct:
                    cur['mcids'].append(int(dct.MCID))
            continue
        if op == 'EMC':
            depth -= 1
            if depth < 0:
                raise Unsupported('EMC without BDC')
            if depth == 0:
                cur['b'] = i
                units.append(cur)
                cur = None
            continue
        if depth > 0 and op == 'Do':
            xo = P.xobj.get(o.operands[0])
            if xo is not None and ('stm', xo.objgen) in rank:
                cur['xr'] = min(cur.get('xr', 10 ** 9), rank[('stm', xo.objgen)])
        if depth > 0 and P.box[i] is not None:
            cur['boxes'].extend(P.box[i])
            if op in SHOWOPS:
                cur['text'] = True
        elif depth == 0 and P.box[i] is not None:
            raise Unsupported('painting outside marked content')
    if depth:
        raise Unsupported('unclosed marked content')
    for u in units:
        rs = [rank[(pn, m)] for m in u['mcids'] if (pn, m) in rank] + ([u['xr']] if 'xr' in u else [])
        u['rank'] = min(rs) if rs else None
    return units


def text_seq(units):
    for u in units:
        u['seq'] = [u['rank']] if u['rank'] is not None and u['text'] else []
    return units


def glue(P, units):
    """keep a unit that starts in the middle of a line right after the unit before it: a new start
    there would need a computed shift, which a viewer may round differently from the original glyph run"""
    out = []
    for u in units:
        tx = P.pre[u['a']][1]
        if out and tx[0] and tx[1] != tx[2]:
            v = out[-1]
            v['b'] = u['b']
            v['mcids'] = v['mcids'] + u['mcids']
            v['boxes'] = v['boxes'] + u['boxes']
            v['seq'] = v['seq'] + u['seq']
            v['text'] = v['text'] or u['text']
        else:
            out.append(dict(u))
    return out


class Graph:
    """paint-overlap constraints between the units of one page"""

    def __init__(self, units):
        self.units = units
        n = self.n = len(units)
        key = []
        for u in units:
            # only tagged text is read; everything else (graphics, figures, artifacts, artifact text) has no
            # place of its own: it is painted just before the text that must be painted over it, or at the end
            if u['seq']:
                key.append((min(u['seq']), 0))
            else:
                key.append((10 ** 12, 1))
        self.key = key
        boxes = [[(b[0] - MARGIN, b[1] - MARGIN, b[2] + MARGIN, b[3] + MARGIN) for b in u['boxes']] for u in units]
        CELL = D(24)
        grid, succ, soft = {}, [set() for _ in range(n)], set()
        for j in range(n):
            cells_j = []
            for bi, b in enumerate(boxes[j]):
                for x in range(int(b[0] // CELL), int(b[2] // CELL) + 1):
                    for y in range(int(b[1] // CELL), int(b[3] // CELL) + 1):
                        cells_j.append(((x, y), bi))
            found = set()
            for c, bi in cells_j:
                for i, bk in grid.get(c, ()):
                    if i in found or i == j:
                        continue
                    if inter(boxes[i][bk], boxes[j][bi]) is not None:
                        found.add(i)
            for i in found:
                succ[i].add(j)
                # two text units whose own boxes do not meet (only the safety margin does): a soft constraint
                if units[i]['text'] and units[j]['text'] and not any(
                        inter(p, q) is not None for p in units[i]['boxes'] for q in units[j]['boxes']):
                    soft.add((i, j))
            for c, bi in cells_j:
                grid.setdefault(c, []).append((j, bi))
        self.succ = succ
        self.soft = frozenset(soft)

    def order(self, drop=frozenset()):
        n, key = self.n, self.key
        succ = [[j for j in self.succ[i] if (i, j) not in drop] for i in range(n)]
        pred = [0] * n
        for i in range(n):
            for j in succ[i]:
                pred[j] += 1
        eff = [None] * n
        for i in range(n - 1, -1, -1):
            e = key[i]
            for j in succ[i]:
                if eff[j] < e:
                    e = eff[j]
            eff[i] = e
        heap = [(eff[i], i) for i in range(n) if pred[i] == 0]
        heapq.heapify(heap)
        out = []
        while heap:
            _, i = heapq.heappop(heap)
            out.append(i)
            for j in succ[i]:
                pred[j] -= 1
                if pred[j] == 0:
                    heapq.heappush(heap, (eff[j], j))
        assert len(out) == n
        # edges that pull a unit before text it should follow: candidates to relax
        # text-over-text first (two lines whose boxes only touch), then graphics; larger jumps first
        blockers = sorted((key[i][1], eff[j][0] - key[i][0], i, j) for i in range(n) for j in succ[i]
                          if eff[j] < key[i] and key[i][0] > eff[j][0])
        return out, [(i, j) for _, _, i, j in blockers]

    def misordered(self, order):
        """text units not in the longest run that follows the tag order"""
        import bisect
        seq = [r for i in order for r in self.units[i]['seq']]
        tails = []
        for v in seq:
            k = bisect.bisect_left(tails, v)
            if k == len(tails):
                tails.append(v)
            else:
                tails[k] = v
        return len(seq) - len(tails)


def emit_segment(P, a, b):
    """ops a..b (inclusive), self-contained"""
    out = [ins([], 'q')] + P.prelude(P.pre[a])
    rel = depth = 0
    for i in range(a, b + 1):
        o = P.ops[i]
        op = str(o.operator)
        if op in ('BDC', 'BMC'):
            depth += 1
        elif op == 'EMC':
            depth -= 1
        if op == 'q':
            rel += 1
            out.append(o)
        elif op == 'Q':
            if rel > 0:
                rel -= 1
                out.append(o)
            else:
                out.append(ins([], 'Q'))
                out.append(ins([], 'q'))
                out.extend(P.prelude(P.pre[i + 1], marked=depth > 0))
        else:
            out.append(o)
    g, tx, path, pclip = P.pre[b + 1]
    if tx[0]:
        out.append(ins([], 'ET'))
    out.extend(ins([], 'Q') for _ in range(rel + 1))
    return out


def build(P, units, order):
    segs = []
    for i in order:
        if segs and segs[-1][1] == i - 1:
            segs[-1][1] = i
        else:
            segs.append([i, i])
    new = []
    for s_, e in segs:
        a = units[s_]['a'] if s_ > 0 else 0
        new.extend(emit_segment(P, a, units[e]['b']))
    return pikepdf.unparse_content_stream(new), len(segs)


class Renderer:
    """pixel check of one page against the input file (72 and 200 dpi)"""
    DPIS = (72, 200)

    def __init__(self, src):
        import pymupdf
        self.pymupdf = pymupdf
        self.orig = pymupdf.open(src)
        self.cache = {}

    def same(self, pdf, pn):
        b = io.BytesIO()
        pdf.save(b)
        d = self.pymupdf.open(stream=b.getvalue())
        for dpi in self.DPIS:
            k = (pn, dpi)
            if k not in self.cache:
                self.cache[k] = self.orig[pn].get_pixmap(dpi=dpi).samples
            if d[pn].get_pixmap(dpi=dpi).samples != self.cache[k]:
                return False
        return True


def fix(src, dst, max_relax=200, log=None):
    """Reorder every page whose text is written out of tag order. Every change is pixel-checked
    against the input; a page that cannot be changed safely is left as it was."""
    pdf = pikepdf.open(src)
    rank = tag_ranks(pdf)
    R = Renderer(src)
    report = []
    for pn, page in enumerate(pdf.pages):
        old = page.obj.get('/Contents')
        done = None
        for mode, glued in (('tight', False), ('tight', True), ('safe', False), ('safe', True)):
            P = Page(pdf, page, mode)
            P.simulate()
            units = text_seq(units_of(P, pn, rank))
            if not units:
                break
            if glued:
                units = glue(P, units)
            G = Graph(units)
            before = G.misordered(list(range(len(units))))
            if before == 0:
                break
            order, blockers = G.order()
            data, nseg = build(P, units, order)
            page.Contents = pdf.make_stream(data)
            if not R.same(pdf, pn):
                page.obj.Contents = old
                continue
            cur, drop, tried = G.misordered(order), set(), 0
            if cur and G.soft:
                # first try all soft constraints at once (lines that only touch), then one edge at a time
                o2, b2 = G.order(G.soft)
                m2 = G.misordered(o2)
                if m2 < cur:
                    d2, ns2 = build(P, units, o2)
                    page.Contents = pdf.make_stream(d2)
                    if R.same(pdf, pn):
                        drop = set(G.soft)
                        order, cur, data, nseg = o2, m2, d2, ns2
                        blockers = [x for x in b2 if x not in drop]
                    else:
                        page.Contents = pdf.make_stream(data)
            # relax blocking edges one at a time; keep a relaxation only if the page still looks the same
            while cur and blockers and tried < max_relax:
                e = blockers.pop(0)
                if e in drop:
                    continue
                tried += 1
                o2, b2 = G.order(frozenset(drop | {e}))
                m2 = G.misordered(o2)
                if m2 >= cur:
                    continue
                d2, ns2 = build(P, units, o2)
                page.Contents = pdf.make_stream(d2)
                if R.same(pdf, pn):
                    drop.add(e)
                    order, cur, data, nseg = o2, m2, d2, ns2
                    blockers = [x for x in b2 if x not in drop]
                else:
                    page.Contents = pdf.make_stream(data)
            if cur >= before:
                page.obj.Contents = old
                continue
            page.Contents = pdf.make_stream(data)
            done = {'page': pn + 1, 'mode': mode + ('+glue' if glued else ''), 'units': len(units), 'segments': nseg,
                    'misordered_before': before, 'misordered_after': cur, 'relaxed': len(drop)}
            break
        if done:
            report.append(done)
            if log:
                log(done)
    pdf.save(dst, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.preserve)
    return report


if __name__ == '__main__':
    try:
        rep = fix(sys.argv[1], sys.argv[2], log=print)
    except Unsupported as e:
        print('UNSUPPORTED:', e)
        sys.exit(2)
