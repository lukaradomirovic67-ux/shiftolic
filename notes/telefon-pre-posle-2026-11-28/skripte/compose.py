# Before/after sheets for the phone changes (27-28.11.2026). Inter for labels (Serbian Latin).
from PIL import Image, ImageDraw, ImageFont
import glob, sys
F = '/usr/share/fonts/opentype/inter/'
def font(w, s): return ImageFont.truetype(F + {'r': 'Inter-Regular.otf', 'm': 'Inter-Medium.otf', 's': 'Inter-SemiBold.otf', 'b': 'Inter-Bold.otf'}[w], s)
BG = (246, 245, 241); INK = (22, 24, 22); MUTED = (98, 102, 98); RED = (190, 60, 50); GREEN = (22, 120, 80)
def rounded(im, r=36):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
    out = Image.new('RGBA', im.size); out.paste(im.convert('RGB'), (0, 0), m); return out
def wrap(d, text, f, maxw):
    lines = []
    for para in text.split('\n'):
        cur = ''
        for w in para.split(' '):
            t = (cur + ' ' + w).strip()
            if d.textlength(t, font=f) <= maxw: cur = t
            else: lines.append(cur); cur = w
        lines.append(cur)
    return lines
def sheet(out, title, sub, cols, note=None, fold=None, scale=1.0):
    # cols: list of (label, color, image_path, caption)
    ims = [Image.open(p).convert('RGB') for _, _, p, _ in cols]
    if scale != 1.0: ims = [im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS) for im in ims]
    pw = max(im.width for im in ims); ph = max(im.height for im in ims)
    M = 70; G = 60; W = M * 2 + pw * len(ims) + G * (len(ims) - 1)
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    tl = wrap(tmp, title, font('b', 52), W - 2 * M); sl = wrap(tmp, sub, font('r', 32), W - 2 * M)
    caps = [wrap(tmp, c, font('r', 28), pw) for *_, c in cols]
    nl = wrap(tmp, note, font('r', 28), W - 2 * M) if note else []
    top = M + len(tl) * 64 + 16 + len(sl) * 44 + 40
    H = top + 70 + ph + 30 + max(len(c) for c in caps) * 38 + (40 + len(nl) * 38 if nl else 0) + M
    s = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(s); y = M
    for l in tl: d.text((M, y), l, font=font('b', 52), fill=INK); y += 64
    y += 16
    for l in sl: d.text((M, y), l, font=font('r', 32), fill=MUTED); y += 44
    for i, ((lab, col, _, _), im, cap) in enumerate(zip(cols, ims, caps)):
        x = M + i * (pw + G)
        d.rounded_rectangle([x, top, x + d.textlength(lab, font=font('s', 34)) + 40, top + 52], 26, fill=col)
        d.text((x + 20, top + 7), lab, font=font('s', 34), fill='white')
        py = top + 70
        d.rounded_rectangle([x - 3, py - 3, x + im.width + 2, py + im.height + 2], 39, fill=(200, 200, 196))
        r = rounded(im); s.paste(r, (x, py), r)
        if fold:
            fy = py + int(fold * scale)
            for fx in range(x - 14, x + im.width + 14, 22): d.line([fx, fy, fx + 12, fy], fill=RED, width=4)
            lab = 'kraj prvog ekrana'; lf = font('s', 24); lw = d.textlength(lab, font=lf)
            d.rounded_rectangle([x + 14, fy + 10, x + 14 + lw + 24, fy + 46], 18, fill='white', outline=RED, width=2)
            d.text((x + 26, fy + 14), lab, font=lf, fill=RED)
        cy = py + im.height + 30
        for l in cap: d.text((x, cy), l, font=font('r', 28), fill=INK); cy += 38
    if nl:
        y = H - M - len(nl) * 38
        for l in nl: d.text((M, y), l, font=font('r', 28), fill=MUTED); y += 38
    s.save(out, optimize=True); print(out, s.size)
