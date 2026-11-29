# One image per unique tall phone section (shared components once), with a header and a dashed line per screen (844 px).
# Usage: python3 one-by-one.py RAW_DIR OUT_DIR
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
RAW, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
F, FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
ft, fs = ImageFont.truetype(FB, 20), ImageFont.truetype(F, 15)
ITEMS = [
 ('home__00', 'Home hero', 'Home'), ('home__01', 'Trusted (logoi i Intaker video)', 'Home, Services, 4 servisne'),
 ('home__02', 'Every project, measured by its results', 'Home'), ('home__03', 'Four ways we move your website forward', 'Home'),
 ('home__04', 'Same brief. Higher altitude.', 'Home'), ('home__06', 'Video recenzije', 'Home, Pricing, Our Work, 4 servisne'),
 ('home__07', 'Turning websites into growth engines', 'Home'), ('home__08', 'Verified reviews, real stories', 'Home, About, Services, 4 servisne'),
 ('about__01', 'About: priča', 'About'), ('about__02', 'Tim', 'About, Careers'), ('about__03', 'Timeline (godine)', 'About'), ('about__05', 'Fotografije', 'About'),
 ('services__02', 'Services: tabovi usluga', 'Services'), ('services__03', 'Services: poređenje', 'Services'), ('services__04', 'Services: Ask', 'Services'),
 ('services__05', 'Brojke „Measured after launch“', 'Services, 4 servisne, Our Work'), ('services__07', 'Poslednja tamna sekcija', 'Services, 4 servisne'),
 ('services_design-development__00', 'Hero servisne stranice', '4 servisne'), ('services_design-development__02', 'Servisna: prva tamna sekcija', '4 servisne'),
 ('services_design-development__03', 'Servisna: druga tamna sekcija', '4 servisne'),
 ('pricing__00', 'Pricing hero sa paketom', 'Pricing'), ('pricing__01', 'How we compare', 'Pricing'), ('pricing__02', 'Pricing: tamna sekcija 1', 'Pricing'),
 ('pricing__03', 'Pricing: tamna sekcija 2', 'Pricing'), ('pricing__05', 'Pricing FAQ', 'Pricing'),
 ('our-work__00', 'Our Work hero (slajder)', 'Our Work'), ('our-work__01', 'What they had. What we shipped.', 'Our Work'), ('our-work__02', 'Lista projekata', 'Our Work'),
 ('our-work_ballerine__00', 'Case hero', '5 case studija'), ('our-work_ballerine__01', 'Case tekst (Ballerine)', '5 case studija, 4.416–7.128 px'), ('our-work_ballerine__03', 'Sledeći projekat', '5 case studija'),
 ('resources__01', 'Resources: Notes', 'Resources'), ('resources__02', 'Resources: case studije', 'Resources'),
 ('blog__00', 'Blog hero', 'Blog'), ('blog__01', 'Blog lista postova', 'Blog'),
 ('bp-hero', 'Naslov blog posta', '10 od 23 posta'), ('blog_nues-is-officialy-certified-webflow-partner__01', 'Tekst blog posta (partner post)', '23 posta, 5.943–19.290 px'),
 ('blog_nues-is-officialy-certified-webflow-partner__02', 'More insights', '23 posta'),
 ('careers__00', 'Careers hero', 'Careers'), ('careers__01', 'Vrednosti „What we hold on to“', 'Careers'), ('careers__02', 'Careers: benefiti', 'Careers'),
 ('lets-talk__00', "Let's talk hero sa formom", "Let's talk"), ('terms-of-service__01', 'Privacy i Terms tekst', 'Privacy 3.256 px, Terms 4.304 px'), ('footer__10', 'Footer', 'svaka stranica')]
meta = {m['file'][:-4]: m for m in json.load(open(os.path.join(RAW, 'meta.json')))}
out = []
for n, (key, name, where) in enumerate(ITEMS, 1):
    im = Image.open(os.path.join(RAW, key + '.png')); im = im.resize((390, round(im.height * 390 / im.width)))
    h = meta[key]['now'] if key in meta else im.height
    top = 78; sheet = Image.new('RGB', (390 + 40, top + im.height + 20), 'white'); d = ImageDraw.Draw(sheet)
    d.text((20, 12), f'{n}/{len(ITEMS)}  {name}'[:40], font=ft, fill='#111')
    d.text((20, 42), f'{h:,} px = {str(round(h / 844, 1)).replace(".", ",")} ekrana · {where}'.replace(',', '.', 1)[:58], font=fs, fill='#b00')
    sheet.paste(im, (20, top)); y = top + 844
    while y < top + im.height:
        for xx in range(20, 410, 14): d.line([(xx, y), (min(xx + 7, 410), y)], fill='#e00', width=3)
        y += 844
    fn = f'{n:02d}.jpg'; sheet.save(os.path.join(OUT, fn), quality=85, optimize=True); out.append({'n': n, 'file': fn, 'name': name, 'where': where, 'h': h, 'key': key})
json.dump(out, open(os.path.join(OUT, 'list.json'), 'w'), ensure_ascii=False, indent=0); print(len(out), 'images')
