# Telefon: pre i posle (izmene 27–28.11.2026)

Tvoje „ajde mi pokaži šta smo sve promenili vizuelno na telefonu, kako je bilo pre a kako je sada“. Ništa nije menjano na sajtu.

Kako je snimljeno (28.11.2026, telefon 390 × 844): „sada“ je živi staging. „Pre“ je isti živi staging u kome su u pregledaču vraćeni stari kod i stari stilovi iz rezervi: `backup/phone-layout-2026-11-28/` (Home head kod, `ow-hero_content` bez razmaka, `cs-stats` u dve kolone), `backup/case-shots-slide-only-2026-11-27/` (pravilo za Ballerine screenshotove), `backup/bg-data-uri-2026-11-27/` (Resources head kod). Natpis „Made in Webflow“ postoji samo na staging adresi.

| Fajl | Šta |
|---|---|
| `1-our-work.png` | Our Work, prvi ekran: sadržaj centriran, slajder odmah ispod |
| `2-studije-ballerine.png` | Ballerine: brojke u hero delu jedna ispod druge, isprekidana linija = kraj prvog ekrana |
| `3-studije-shiftolic-veyor.png` | isto na Shiftolic i Veyor |
| `4-home-tekst.png` | Home: tekst ispod naslova pri učitavanju (ranije fade + klizanje, sada samo klizanje) |
| `5-ballerine-ucitavanje.png` | Ballerine pri učitavanju (brojke i screenshotovi bez fade-a) |
| `6-izgleda-isto.png` | Home i Resources pozadine: lakši fajlovi, izgled isti (razlika najviše 15 i 11 od 255) |
| `home-pre-sada-usporeno-2x.mp4`, `home-pre-sada-1x.mp4` | Home, prve 3 sekunde, levo pre, desno sada |
| `ballerine-pre-sada-usporeno-2x.mp4`, `ballerine-pre-sada-1x.mp4` | Ballerine, isto |

Bez slike, jer izgledaju potpuno isto: oblici iza naslova na 4 servisne stranice (inline SVG umesto slika) i dugme „See open roles“ na Careers.

Skripte: `skripte/` (Playwright i Pillow; pokreću se iz scratchpad foldera sa `node shots.js`, `node tall.js`, `node video.js`, `python3 frames.py`).
