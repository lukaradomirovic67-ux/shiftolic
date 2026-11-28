# Sketch sheet: phone menu with Services open, now vs proposal A vs proposal B (390 x 844), plus the "still needs swiping" table.
import json
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f_t, f_h, f_s, f_c = ImageFont.truetype(FB, 44), ImageFont.truetype(FB, 32), ImageFont.truetype(F, 26), ImageFont.truetype(F, 28)
shots = [('Sada', 'menu-now-390.png'), ('Predlog A: ista lista, manje kartice', 'menu-a-390.png'), ('Predlog B: kartice 2 × 2', 'menu-b-390.png')]
ims = [Image.open(p) for _, p in shots]
W, H = ims[0].size; gap = 60; pad = 60
top = 190; table_h = 420
sheet = Image.new('RGB', (pad * 2 + W * 3 + gap * 2, top + H + 60 + table_h), 'white'); d = ImageDraw.Draw(sheet)
d.text((pad, 40), 'Meni na telefonu, otvoren Services (390 × 844): sada i dva predloga', font=f_t, fill='#111')
d.text((pad, 104), 'Skica, na sajtu ništa nije menjano. Vidi se samo prvi ekran, bez prevlačenja.', font=f_s, fill='#555')
for i, ((label, _), im) in enumerate(zip(shots, ims)):
    x = pad + i * (W + gap)
    d.text((x, top - 50), label, font=f_h, fill='#111')
    sheet.paste(im, (x, top)); d.rectangle([x - 1, top - 1, x + W, top + H], outline='#999', width=2)
res = json.load(open('menu-sketch.json'))
y = top + H + 70
d.text((pad, y), 'Koliko menija ostaje ispod ekrana (px koje treba prevući)', font=f_h, fill='#111'); y += 60
cols = [pad, pad + 420, pad + 760, pad + 1100]
for c, t in zip(cols, ['Telefon', 'Sada', 'Predlog A', 'Predlog B']): d.text((c, y), t, font=f_h, fill='#111')
y += 52
for size in ['360x740', '375x667', '390x844', '430x932']:
    d.text((cols[0], y), size.replace('x', ' × '), font=f_c, fill='#111')
    for c, k in zip(cols[1:], ['now', 'a', 'b']):
        v = res[f'{size} {k}']['over']
        d.text((c, y), 'sve stane' if v <= 0 else f'{v} px', font=f_c, fill='#0a7a3a' if v <= 0 else '#111')
    y += 46
d.text((pad, y + 14), 'Ekran u Safariju je niži zbog trake sa adresom, pa na manjim telefonima i dalje ostaje kratko prevlačenje, ali mnogo kraće nego sada.', font=f_s, fill='#555')
sheet.save('menu-sketch-sheet.png', optimize=True); print(sheet.size)
