# Sketch sheets for the 4 phone sections: now vs proposal(s) at 390 x 844, 1:1, dashed line per screen. Usage: python3 sketch4-sheets.py IN OUT
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
F, FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
ft, fh, fs = ImageFont.truetype(FB, 26), ImageFont.truetype(FB, 19), ImageFont.truetype(F, 15)
H = json.load(open(os.path.join(IN, 'heights.json')))
SHEETS = [
 ('4-four-ways', '4. Home, „Four ways we move your website forward“', 'ways', [('now', 'Sada'), ('a', 'Predlog: manji špil kartica')],
  'Na telefonu je špil kartica uži (260 px umesto 351), naslov na kartici 21 px, razmak ispod špila 36 px. Tekst i tabovi isti.'),
 ('11-timeline', '11. About, „The journey behind building Nues“', 'timeline', [('now', 'Sada'), ('a', 'Predlog A: niža slika'), ('b', 'Predlog B: tekst odmah ispod godina')],
  'A: slika 130 px visine (isečena po širini), manji razmaci; B: naslov i tekst godine odmah ispod dugmića za godine, pa broj ljudi, pa slika 140 px. U oba sve staje na jedan ekran.'),
 ('13-services-tabs', '13. Services, „Four services, one senior crew“', 'tabs', [('now', 'Sada'), ('a', 'Predlog: izbor usluge na vrhu')],
  'Dugmad za 4 usluge su odmah ispod naslova (bila su na dnu), redovi sa kvačicama niži (9 px gore i dole), ukrasni lukovi spušteni 90 px.'),
 ('21-pricing-hero', '21. Pricing hero sa paketom', 'pricing', [('now', 'Sada'), ('a', 'Predlog: manji krugovi i razmaci')],
  'Ukrasni krugovi na dnu manji (290 px umesto 440), prostor ispod dugmeta 190 px umesto 330, razmaci između delova 40 i 28 px umesto 64 i 40.')]
def num(v): return f'{v:,}'.replace(',', '.')
for fn, title, key, vs, note in SHEETS:
    ims = [Image.open(os.path.join(IN, f'{key}-{v}-390.png')) for v, _ in vs]; ims = [i.resize((390, round(i.height * 390 / i.width))) for i in ims]
    W, GAP, PAD, TOP = 390, 50, 36, 190; hmax = max(i.height for i in ims)
    sheet = Image.new('RGB', (PAD * 2 + len(ims) * W + (len(ims) - 1) * GAP, TOP + hmax + 40), 'white'); d = ImageDraw.Draw(sheet)
    d.text((PAD, 24), title + ': skica (na sajtu ništa nije menjano)', font=ft, fill='#111')
    y = 66; words = note.split(); line = ''
    for w_ in words:
        if d.textlength(line + ' ' + w_, font=fs) > sheet.width - 2 * PAD: d.text((PAD, y), line.strip(), font=fs, fill='#444'); y += 21; line = ''
        line += ' ' + w_
    d.text((PAD, y), line.strip(), font=fs, fill='#444')
    for k, ((v, label), im) in enumerate(zip(vs, ims)):
        x = PAD + k * (W + GAP); h = H[f'{key} {v} 390']['h']
        d.text((x, TOP - 52), label, font=fh, fill='#111'); d.text((x, TOP - 26), f'{num(h)} px = {str(round(h / 844, 1)).replace(".", ",")} ekrana', font=fs, fill='#b00' if v == 'now' else '#0a7a3a')
        sheet.paste(im, (x, TOP)); d.rectangle([x - 1, TOP - 1, x + W, TOP + im.height], outline='#999')
        yy = TOP + 844
        while yy < TOP + im.height:
            for xx in range(x, x + W, 14): d.line([(xx, yy), (min(xx + 7, x + W), yy)], fill='#e00', width=3)
            yy += 844
    sheet.save(os.path.join(OUT, fn + '.jpg'), quality=86, optimize=True); print(fn, sheet.size)
