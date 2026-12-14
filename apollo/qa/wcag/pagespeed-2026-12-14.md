# PageSpeed (Lighthouse 13.8), staging apollo-corp-v2.webflow.io, 14. 12. 2026 — posle popravke footera

Isto merenje kao 13. 12. (`pagespeed-2026-12-13.md`), posle objave popravke footer linkova (WCAG 2.5.8: prava kutija linka ≥24 px, izgled piksel-isti). Century Gothic serviran iz lokalnih kopija istih fajlova. Performance zavisi od mašine i mreže (±5 poena između dva pokretanja, i na pagespeed.web.dev); ostale tri kategorije su iste provere.

**Accessibility: 100 na 26 od 27 strana (telefon i desktop). Home 96: samo 3 tačkice slajdera** (`button[aria-label="Show slide 1–3 of 3"]`, potvrđeno i axe-om na 375, 412 i 1350 px). Footer više nema nalaza.

| Strana | Mob Perf | Mob A11y | Mob BP | Mob SEO | Desk Perf | Desk A11y | Desk BP | Desk SEO | LCP mob / desk | CLS mob / desk |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | 96 | 96 | 100 | 66 | 99 | 96 | 100 | 66 | 2.7 s / 0.6 s | 0.043 / 0.064 |
| About | 98 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.0 s / 0.7 s | 0.003 / 0.007 |
| Products | 97 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.1 s / 0.7 s | 0.003 / 0.005 |
| Liquid Soap & Sanitizers | 89 | 100 | 96 | 66 | 100 | 100 | 100 | 66 | 2.9 s / 0.6 s | 0.115 / 0.006 |
| Body Wash | 93 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.7 s / 0.7 s | 0.067 / 0.015 |
| Hair Care | 90 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 3.2 s / 0.7 s | 0.082 / 0.002 |
| Skin Care | 91 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 3.1 s / 0.7 s | 0.054 / 0.001 |
| Specialty Bath | 83 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 3.2 s / 0.7 s | 0.174 / 0.001 |
| Kids & Baby | 82 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 3.1 s / 0.7 s | 0.197 / 0.003 |
| Nutraceuticals | 88 | 100 | 96 | 66 | 100 | 100 | 100 | 66 | 2.7 s / 0.7 s | 0.147 / 0.003 |
| Gift & Seasonal | 87 | 100 | 96 | 66 | 100 | 100 | 100 | 66 | 3.1 s / 0.7 s | 0.134 / 0.001 |
| MSDS Information | 92 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.9 s / 0.6 s | 0.003 / 0.001 |
| Services | 96 | 100 | 100 | 58 | 99 | 100 | 100 | 58 | 2.2 s / 0.7 s | 0.033 / 0.041 |
| R&D | 100 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 1.0 s / 0.8 s | 0.007 / 0.001 |
| Distribution | 91 | 100 | 100 | 66 | 99 | 100 | 100 | 66 | 3.1 s / 0.8 s | 0.041 / 0.04 |
| Mission | 97 | 100 | 100 | 66 | 99 | 100 | 100 | 66 | 2.2 s / 0.8 s | 0.01 / 0.001 |
| Our Commitments | 94 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.9 s / 0.7 s | 0.053 / 0.006 |
| Animal Testing | 96 | 100 | 100 | 66 | 99 | 100 | 100 | 66 | 2.2 s / 0.7 s | 0.021 / 0.027 |
| Green Initiative | 100 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 1.0 s / 0.8 s | 0.011 / 0.017 |
| Offices & Locations | 100 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 1.0 s / 0.7 s | 0.003 / 0.006 |
| Privacy | 90 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 3.1 s / 0.7 s | 0 / 0.001 |
| Careers | 86 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 3.1 s / 0.7 s | 0.146 / 0.048 |
| Compliance | 96 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.6 s / 0.7 s | 0.003 / 0.001 |
| Accessibility | 97 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.1 s / 0.5 s | 0.022 / 0.005 |
| Accessibility Policy | 95 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.4 s / 0.6 s | 0.002 / 0.008 |
| Multi-Year Accessibility Plan 2026–2031 | 96 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.2 s / 0.5 s | 0.012 / 0.014 |
| Site Map | 98 | 100 | 100 | 66 | 100 | 100 | 100 | 66 | 2.0 s / 0.7 s | 0.003 / 0.001 |

## Šta je i dalje ispod 100

| Kategorija | Nalaz | Strane | Uzrok | Može li bez vidljive izmene |
|---|---|---|---|---|
| Accessibility 96 | `target-size` 3 tačkice slajdera | Home (mob + desk) | Tačkice 12.7 px (telefon 3.7 px). WCAG 2.2 izuzetak "Equivalent" je ispunjen (strelice Previous/Next ≥24 px), ali ga Lighthouse ne vidi | Ne (tačkice bi morale biti veće ili razmaknutije) |
| SEO 66 (58) | `is-crawlable` | sve | webflow.io staging ima `robots.txt: Disallow: /`. Na apollocorp.com nestaje | Da, samo od sebe na produkciji |
| SEO | `link-text` "Click here" | Services | Tekst linka sa originala | Ne (vidljiv tekst) |
| Best Practices 96 | `image-size-responsive` | Liquid Soap, Nutraceuticals, Gift & Seasonal (mob) | Slika proizvoda sa originala je manje rezolucije nego što traži ekran 1.75x | Samo sa većim originalnim slikama |
| Performance (mob) / CLS do 0.197 | `unsized-images` | kategorije proizvoda, Careers | Slike nemaju width/height | Da: width/height na slikama (krajnji izgled isti) |

Skripta: `tools/pagespeed.mjs`. Sirovi rezultati: `qa/wcag/pagespeed-2026-12-14.json`.
