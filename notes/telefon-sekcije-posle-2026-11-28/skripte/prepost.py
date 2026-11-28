# Before/after images of the four phone changes, live staging 28.11.2026 (390 x 844).
import sys, json
sys.path.insert(0, '.')
from compose import sheet, font, wrap, rounded, BG, INK, MUTED, RED, GREEN
from PIL import Image, ImageDraw
b = json.load(open('bf-log.json')); a = json.load(open('af-log.json'))
def t(n): return f'{n:,}'.replace(',', '.')
def scr(n): return f'{n / 844:.1f}'.replace('.', ',')
P, N = 'PRE', 'POSLE'
sheet('pp-2-tim.png', 'Tim (About i Careers): pre i posle',
      f'Telefon: {t(b["team"]["390"]["h"])} → {t(a["team"]["390"]["h"])} px ({scr(b["team"]["390"]["h"])} → {scr(a["team"]["390"]["h"])} ekrana). Tablet i desktop isti.',
      [(P, RED, 'bf-team-390.png', ''), (N, GREEN, 'af-team-390.png', '2 kolone, iste fotografije, kartica „We’re looking…“ na 8. mestu.')], scale=0.4)
sheet('pp-3-footer.png', 'Footer (svaka stranica): pre i posle',
      f'Telefon: {t(b["footer"]["390"]["h"])} → {t(a["footer"]["390"]["h"])} px sa CTA ({scr(b["footer"]["390"]["h"])} → {scr(a["footer"]["390"]["h"])} ekrana). Tablet i desktop isti.',
      [(P, RED, 'bf-footer-390.png', ''), (N, GREEN, 'af-footer-390.png', 'Kancelarije jedna pored druge, manji znak N.')], scale=0.4)
sheet('pp-4-vrednosti.png', 'Vrednosti na Careers: pre i posle',
      f'Telefon: {t(b["values"]["390"]["h"])} → {t(a["values"]["390"]["h"])} px ({scr(b["values"]["390"]["h"])} → {scr(a["values"]["390"]["h"])} ekrana). Tablet i desktop isti.',
      [(P, RED, 'bf-values-390.png', ''), (N, GREEN, 'af-values-390.png', '2 kolone, iste ilustracije manje, „Make room“ preko cele širine.')], scale=0.45)
M, G, fw = 60, 22, 230
labels = ['na početku', 'posle 1 ekrana', 'posle 2 ekrana', 'posle 3 ekrana', 'posle 4 ekrana']
tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
W = M * 2 + 5 * fw + 4 * G
sub = wrap(tmp, f'Services, 4 servisne i Our Work. Telefon: sekcija {t(b["numbers"]["390"]["h"])} → {t(a["numbers"]["390"]["h"])} px ({scr(b["numbers"]["390"]["h"])} → {scr(a["numbers"]["390"]["h"])} ekrana). Ista animacija, završi se posle oko 1 ekrana skrola umesto 3. Tablet i desktop isti.', font('r', 30), W - 2 * M)
fh = int(844 * fw / 390)
H = M + 64 + len(sub) * 42 + 30 + 2 * (60 + 40 + fh + 30) + M
s = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(s); y = M
d.text((M, y), 'Brojke „Measured after launch“: pre i posle', font=font('b', 40), fill=INK); y += 64
for l in sub: d.text((M, y), l, font=font('r', 30), fill=MUTED); y += 42
y += 30
for lab, col, pre in [(P, RED, 'bf'), (N, GREEN, 'af')]:
    d.rounded_rectangle([M, y, M + d.textlength(lab, font=font('s', 32)) + 40, y + 50], 25, fill=col); d.text((M + 20, y + 7), lab, font=font('s', 32), fill='white'); y += 60
    for i in range(5):
        x = M + i * (fw + G); d.text((x, y), labels[i], font=font('m', 24), fill=INK)
        im = Image.open(f'{pre}-numbers-{i}.png').convert('RGB').resize((fw, fh), Image.LANCZOS)
        d.rounded_rectangle([x - 2, y + 38, x + fw + 1, y + 40 + fh + 1], 18, fill=(200, 200, 196)); r = rounded(im, 16); s.paste(r, (x, y + 40), r)
    y += 40 + fh + 30
s.save('pp-1-brojke.png', optimize=True); print('pp-1', s.size)
