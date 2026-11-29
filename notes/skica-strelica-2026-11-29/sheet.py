# Builds the comparison sheet: one column per option (now, A, B, C), the full card for service 1 on top, then the button row for all 4 services.
import sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
cols = [('now', 'SADA'), ('A', 'A: bela strelica + svetao krug'), ('B', 'B: beo pun krug + tamna strelica'), ('C', 'C: bela strelica, bez kruga')]
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
except Exception: f = ImageFont.load_default()
cards = [Image.open(f'{src}/{k}-card-0.png') for k, _ in cols]
rows = [[Image.open(f'{src}/{k}-row-{t}.png') for t in range(4)] for k, _ in cols]
W = max(c.width for c in cards); gap = 40; head = 70
H = head + max(c.height for c in cards) + gap + sum(r.height + 16 for r in rows[0])
sheet = Image.new('RGB', (len(cols) * W + (len(cols) - 1) * gap, H), 'white'); d = ImageDraw.Draw(sheet)
for i, (k, label) in enumerate(cols):
    x = i * (W + gap); d.text((x + 10, 18), label, fill=(13, 25, 40), font=f)
    sheet.paste(cards[i], (x, head)); y = head + cards[i].height + gap
    for r in rows[i]: sheet.paste(r, (x, y)); y += r.height + 16
sheet.thumbnail((3200, 3200)); sheet.save(out, quality=88); print(sheet.size)
