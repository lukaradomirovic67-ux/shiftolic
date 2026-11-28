# Sketch sheets for the four tall phone sections: now vs proposed (phone only, 390 x 844, nothing changed on the site).
import sys, json
sys.path.insert(0, '.')
from compose import sheet, font, wrap, rounded, BG, INK, MUTED, RED, GREEN
from PIL import Image, ImageDraw
L = json.load(open('mk-log.json'))
N, P = 'SADA', 'PREDLOG'
def t(n): return f'{n:,}'.replace(',', '.')
sheet('skica-2-tim.png', 'Skica 2: Tim (About i Careers)',
      f'Telefon: {t(L["team"]["now390"]["h"])} px → {t(L["team"]["new390"]["h"])} px (3,8 → 1,4 ekrana). Tablet i desktop ostaju isti.',
      [(N, RED, 'mk-team-now-390.png', '7 osoba jedna ispod druge, fotografija preko cele širine.'),
       (P, GREEN, 'mk-team-new-390.png', '2 kolone, kartice 3:4 (iste fotografije), ime 15 px i uloga 12 px. Kartica „We’re looking for creative minds…“ ide na 8. mesto, pa su 4 reda.')],
      scale=0.4, note='Na 360 px isto staje (provereno). Linkovi na LinkedIn ostaju u uglu kartice.')
sheet('skica-3-footer.png', 'Skica 3: footer (svaka stranica)',
      f'Telefon: {t(L["footer"]["now390"]["h"])} px → {t(L["footer"]["new390"]["h"])} px (2,5 → 2,1 ekrana), sa CTA iznad. Tablet i desktop ostaju isti.',
      [(N, RED, 'mk-footer-now-390.png', 'Kancelarije u Beogradu i Talinu jedna ispod druge, veliki znak N pri dnu.'),
       (P, GREEN, 'mk-footer-new-390.png', 'Kancelarije jedna pored druge (iste fotografije, tekst 13 px) i dvostruko manji znak N. Linkovi, CTA i ostalo isto.')],
      scale=0.4, note='Ovde je ušteda najmanja (oko 300 px), jer su linkovi i CTA najveći deo footera i nisu dirani.')
sheet('skica-4-vrednosti.png', 'Skica 4: vrednosti „What we hold on to“ (Careers)',
      f'Telefon: {t(L["values"]["now390"]["h"])} px → {t(L["values"]["new390"]["h"])} px (2,3 → 1 ekran). Tablet i desktop ostaju isti.',
      [(N, RED, 'mk-values-now-390.png', '5 kartica jedna ispod druge, velike ilustracije.'),
       (P, GREEN, 'mk-values-new-390.png', '2 kolone, iste ilustracije u manjoj veličini, naslov 17 px i tekst 13 px. Poslednja kartica („Make room“) preko cele širine.')],
      scale=0.45, note='Na 360 px isto staje (provereno). Animacije ilustracija ostaju.')
# numbers: what the screen shows after the same amount of scrolling
M, G, fw = 60, 22, 230
labels = ['na početku', 'posle 1 ekrana', 'posle 2 ekrana', 'posle 3 ekrana', 'posle 4 ekrana']
tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
W = M * 2 + 5 * fw + 4 * G
sub = wrap(tmp, f'Services, 4 servisne i Our Work. Telefon: sekcija {t(L["numbers"]["now"]["h"])} px → {t(L["numbers"]["new"]["h"])} px (4,5 → 2,3 ekrana). Ista animacija krugova, samo se završi posle oko 1 ekrana skrola umesto posle 3. Tablet i desktop ostaju isti.', font('r', 30), W - 2 * M)
fh = int(844 * fw / 390)
H = M + 64 + len(sub) * 42 + 30 + 2 * (60 + 40 + fh + 30) + 90 + M
s = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(s); y = M
d.text((M, y), 'Skica 1: brojke „Measured after launch“', font=font('b', 40), fill=INK); y += 64
for l in sub: d.text((M, y), l, font=font('r', 30), fill=MUTED); y += 42
y += 30
for lab, col, mode in [(N, RED, 'now'), (P, GREEN, 'new')]:
    d.rounded_rectangle([M, y, M + d.textlength(lab, font=font('s', 32)) + 40, y + 50], 25, fill=col); d.text((M + 20, y + 7), lab, font=font('s', 32), fill='white'); y += 60
    for i in range(5):
        x = M + i * (fw + G); d.text((x, y), labels[i], font=font('m', 24), fill=INK)
        im = Image.open(f'mk-numbers-{mode}-{i}.png').convert('RGB').resize((fw, fh), Image.LANCZOS)
        d.rounded_rectangle([x - 2, y + 38, x + fw + 1, y + 40 + fh + 1], 18, fill=(200, 200, 196)); r = rounded(im, 16); s.paste(r, (x, y + 40), r)
    y += 40 + fh + 30
for l in wrap(tmp, 'Predlog menja samo visinu praznog prostora za skrol ispod animacije na telefonu (320 → 100 visina ekrana). Posle 2 ekrana skrola u predlogu se već vidi sledeća sekcija (recenzije).', font('r', 26), W - 2 * M):
    d.text((M, y), l, font=font('r', 26), fill=MUTED); y += 36
s.save('skica-1-brojke.png', optimize=True); print('skica-1', s.size)
