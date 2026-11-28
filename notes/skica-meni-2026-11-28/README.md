# Skica: meni na telefonu sa manjim karticama usluga (28.11.2026)

Stavka 4 iz „jedno po jedno“: da posle otvaranja **Services** u meniju na telefonu sve stane na ekran bez prevlačenja. **Na sajtu ništa nije menjano**: predlozi su CSS ubačen samo u moj pregledač (Playwright) na stagingu.

Slika: `meni-sada-i-predlozi.png` (390 × 844, prvi ekran bez prevlačenja).

| | Sada | Predlog A | Predlog B |
|---|---|---|---|
| Kartice | jedna ispod druge, naslov 24 px u 2 reda, opis 16 px | jedna ispod druge, naslov 18 px u 1 redu, opis 13 px, manja strelica | 2 × 2, naslov 16 px, opis 12 px, strelica gore levo |
| Visina kartice | 98–146 px | 71–89 px | 108–143 px |
| Ostaje ispod ekrana, 360 × 740 | 431 px | 203 px | 118 px |
| 375 × 667 | 480 px | 258 px | 174 px |
| 390 × 844 | 303 px | 64 px | sve stane |
| 430 × 932 | 191 px | sve stane | sve stane |

- U oba predloga tekstovi, boje, redosled i linkovi ostaju isti; menjaju se samo veličine, razmaci i (u B) raspored kartica.
- U Safariju je vidljivi deo ekrana niži zbog trake sa adresom, pa na manjim telefonima ostaje kratko prevlačenje, ali mnogo kraće nego sada. Lista u meniju i sada radi sa prevlačenjem (QA 28.11.).
- Ako se odobri: native Webflow stilovi samo na tablet i telefon širinama (`navbar-menu-services_grid`, `navbar_services-card`, `-text`, `-title`, `-subtitle`, `-arrow`, `navbar-dropdown-menu_content`). Desktop padajući meni se ne menja. Navbar linkovi i dalje bez hover animacije.
- Merenja: `merenja.json`; skripte: `skripte/`.
