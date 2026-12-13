"""Build text lines from per-op glyph info, in content-stream order."""
import re


def _iou(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = ix * iy
    ua = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
    return inter / ua if ua > 0 else 0


def build_lines(info):
    """info: {op_idx: {text, font, size, bbox, chars}} -> list of lines.
    Each line: ops (stream order, incl. attached spaces), bbox, size, font, raw, text, dup_ops."""
    items = [e for k, e in sorted(info.items()) if e.get('bbox')]
    lines = []
    cur = None
    for e in items:
        x0, y0, x1, y1 = e['bbox']
        h = max(y1 - y0, 1)
        base = y1
        if cur is not None:
            px0, py0, px1, py1 = cur['bbox']
            ph = max(py1 - py0, 1)
            dupstart = bool(e['text'][:1].strip()) and any(
                c == e['text'][0] and _iou(e['chars'][0], b2) > 0.5 for c, b2 in cur['charboxes'])
            same = (abs(base - cur['base']) < 0.45 * max(h, ph)
                    and (x0 >= cur['lastx1'] - 0.6 * ph or dupstart) and x0 - cur['lastx1'] < 3 * ph)
            if not same:
                lines.append(cur)
                cur = None
        if cur is None:
            cur = {'ops': [], 'bbox': [x0, y0, x1, y1], 'base': base, 'text': '', 'raw': '',
                   'size': e['size'], 'font': e['font'], 'charboxes': [], 'dup_ops': [],
                   'lastx1': x1, 'fonts': {}}
        # duplicate glyph detection (same char drawn twice at the same place)
        newchars = []
        dup_all = True
        for ch, bb in zip(e['text'], e['chars']):
            dup = ch.strip() and any(c == ch and _iou(bb, b2) > 0.5 for c, b2 in cur['charboxes'])
            if not dup:
                newchars.append(ch)
                if ch.strip():
                    dup_all = False
            cur['charboxes'].append((ch, bb))
        if dup_all and e['text'].strip():
            cur['dup_ops'].append(e['idx'])
            continue
        gap = x0 - cur['lastx1']
        if cur['ops'] and gap > 0.1 * e['size'] and not cur['text'].endswith(' ') and not e['text'].startswith(' '):
            cur['text'] += ' '
        b = cur['bbox']
        cur['bbox'] = [min(b[0], x0), min(b[1], y0), max(b[2], x1), max(b[3], y1)]
        cur['lastx1'] = max(cur['lastx1'], x1) if e['text'].strip() else cur['lastx1']
        cur['ops'].append(e['idx'])
        cur['raw'] += e['text']
        cur['text'] += ''.join(newchars)
        cur['fonts'][e['font']] = cur['fonts'].get(e['font'], 0) + len(e['text'].strip())
        if e['size'] > cur['size'] and e['text'].strip():
            cur['size'] = e['size']
    if cur:
        lines.append(cur)
    for l in lines:
        l['text'] = re.sub(r'\s+', ' ', l['text'])
        if l['fonts']:
            l['font'] = max(l['fonts'], key=l['fonts'].get)
            import re as _re
            l['allbold'] = all(_re.search(r'bold|-bd$|black|heavy', f, _re.I) for f, n in l['fonts'].items() if n)
    # attach bbox-less ops (zero-width spaces) to the line around them
    owner = {}
    for li, l in enumerate(lines):
        for o in l['ops']:
            owner[o] = li
    nob = sorted(k for k, e in info.items() if not e.get('bbox'))
    withb = sorted(owner)
    import bisect
    for k in nob:
        j = bisect.bisect_left(withb, k)
        prev = owner.get(withb[j - 1]) if j > 0 else None
        nxt = owner.get(withb[j]) if j < len(withb) else None
        if prev is not None and prev == nxt:
            lines[prev]['ops'].append(k)
    for l in lines:
        l['ops'].sort()
    return lines
