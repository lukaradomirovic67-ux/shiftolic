# Footer Estonia card: crop the Tallinn skyline to the towers (no trees) and grade it to sit with the dark navy footer.
# python3 make.py <source> <outdir>
import sys
from PIL import Image, ImageEnhance, ImageOps, ImageChops
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
CROP = (215, 8, 1095, 450)          # towers only: tops kept, tree line (y > ~465) and the Stockmann sign (x < ~212) left out
c = im.crop(CROP)

def grade(img, sat, contrast, bright, tint, tint_amt):
    g = ImageEnhance.Color(img).enhance(sat)
    g = ImageEnhance.Contrast(g).enhance(contrast)
    g = ImageEnhance.Brightness(g).enhance(bright)
    if tint_amt:
        g = Image.blend(g, ImageChops.multiply(g, Image.new('RGB', g.size, tint)), tint_amt)
    return g

V = {
 'a-crop-only': dict(sat=1.0, contrast=1.0, bright=1.0, tint=(255,255,255), tint_amt=0),
 'b-cool-soft': dict(sat=0.55, contrast=1.08, bright=1.0, tint=(170,195,235), tint_amt=0.35),
 'c-cool-mid':  dict(sat=0.40, contrast=1.12, bright=0.97, tint=(150,180,230), tint_amt=0.45),
 'd-navy-mono': dict(sat=0.0, contrast=1.15, bright=1.0, tint=(120,160,220), tint_amt=0.7),
}
for k, v in V.items():
    grade(c, **v).save(f'{out}/{k}.png')
print('crop', c.size)

# chosen: b-cool-soft (less saturation, light cool tint, a little more contrast), exported as WebP for Webflow
final = grade(c, **V['b-cool-soft'])
final.save(f'{out}/footer-office-tallinn.webp', 'WEBP', quality=80, method=6)
