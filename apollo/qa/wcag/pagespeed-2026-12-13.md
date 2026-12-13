# PageSpeed (Lighthouse 13.8), staging apollo-corp-v2.webflow.io, 13. 12. 2026

Isti alat i podešavanja kao pagespeed.web.dev (mobile = emulirani telefon uz usporenu mrežu i CPU, desktop = desktop podešavanja). Javni PageSpeed API je bio preko dnevne kvote, pa je Lighthouse pokrenut ovde; Century Gothic je serviran iz lokalnih kopija istih fajlova. Performance zavisi od mašine i mreže, pa je na pagespeed.web.dev moguće ±5 poena; ostale tri kategorije su iste provere.

| Strana | Mob Perf | Mob A11y | Mob BP | Mob SEO | Desk Perf | Desk A11y | Desk BP | Desk SEO | LCP mob / desk | CLS mob / desk |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | 92 | 96 | 100 | 66 | 99 | 96 | 100 | 66 | 2.7 s / 0.6 s | 0.132 / 0.064 |
| About | 98 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 1.9 s / 0.7 s | 0.003 / 0.007 |
| Products | 98 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 1.9 s / 0.7 s | 0.003 / 0.005 |
| Liquid Soap & Sanitizers | 92 | 96 | 96 | 66 | 100 | 100 | 100 | 66 | 2.7 s / 0.6 s | 0.112 / 0.006 |
| Body Wash | 95 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.6 s / 0.7 s | 0.07 / 0.015 |
| Hair Care | 92 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.9 s / 0.7 s | 0.084 / 0.006 |
| Skin Care | 94 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.8 s / 0.7 s | 0.051 / 0.001 |
| Specialty Bath | 86 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 3.0 s / 0.7 s | 0.171 / 0.001 |
| Kids & Baby | 85 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.8 s / 0.7 s | 0.195 / 0.003 |
| Nutraceuticals | 90 | 96 | 96 | 66 | 100 | 100 | 100 | 66 | 2.5 s / 0.7 s | 0.147 / 0.003 |
| Gift & Seasonal | 89 | 96 | 96 | 66 | 100 | 100 | 100 | 66 | 2.8 s / 0.7 s | 0.134 / 0.001 |
| MSDS Information | 95 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.7 s / 0.6 s | 0.003 / 0.001 |
| Services | 98 | 96 | 100 | 58 | 100 | 100 | 100 | 58 | 1.9 s / 0.7 s | 0.033 / 0.041 |
| R&D | 100 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 0.8 s / 0.5 s | 0.007 / 0.003 |
| Distribution | 94 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.9 s / 0.8 s | 0.041 / 0.038 |
| Mission | 98 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 1.9 s / 0.7 s | 0.01 / 0.001 |
| Our Commitments | 95 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.8 s / 0.7 s | 0.053 / 0.006 |
| Animal Testing | 98 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 1.9 s / 0.7 s | 0.024 / 0.026 |
| Green Initiative | 100 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 0.8 s / 0.6 s | 0.011 / 0.017 |
| Offices & Locations | 100 | 97 | 100 | 66 | 100 | 100 | 100 | 66 | 0.8 s / 0.6 s | 0.003 / 0.006 |
| Privacy | 97 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.5 s / 0.6 s | 0 / 0.001 |
| Careers | 88 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.9 s / 0.7 s | 0.146 / 0.048 |
| Compliance | 96 | 96 | 100 | 66 | 99 | 100 | 100 | 66 | 2.6 s / 0.8 s | 0.003 / 0.003 |
| Accessibility | 98 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 1.9 s / 0.5 s | 0.022 / 0.005 |
| Accessibility Policy | 97 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.1 s / 0.6 s | 0.005 / 0.008 |
| Multi-Year Accessibility Plan 2026–2031 | 98 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 1.9 s / 0.5 s | 0.012 / 0.014 |
| Site Map | 98 | 96 | 100 | 66 | 100 | 100 | 100 | 66 | 2.0 s / 0.7 s | 0.003 / 0.001 |

## Zašto nije 100

| Kategorija | Nalaz | Strane | Uzrok | Može li bez vidljive izmene |
|---|---|---|---|---|
| SEO 66 (58) | `is-crawlable` | sve | webflow.io staging ima `robots.txt: Disallow: /` (Webflow ga daje samo za staging). Na apollocorp.com nestaje | Da, samo od sebe na produkciji |
| SEO | `link-text` "Click here" | Services | Tekst linka sa originala | Ne (vidljiv tekst) |
| Accessibility 96 (mob) | `target-size` footer "Home" i LinkedIn | sve na telefonu | Lighthouse meri samo kutiju linka, ne vidi `::after` površinu (stvarna površina ≥24 px) | Da: kutija linka 24 px preko padding + negativna margina. Na Tab fokusu prsten oko ta 2 linka bude malo viši |
| Accessibility 96 | `target-size` 3 tačkice slajdera | Home (mob + desk) | Tačkice 12.7 px (telefon 3.7 px); WCAG 2.2 izuzetak "Equivalent" (strelice) | Ne (tačkice bi morale biti veće/razmaknutije) |
| Best Practices 96 | `image-size-responsive` | Liquid Soap, Nutraceuticals, Gift & Seasonal (mob) | Slika proizvoda sa originala je manje rezolucije nego što traži ekran 1.75x | Samo sa većim originalnim slikama |
| Performance (mob) / CLS do 0.195 | `unsized-images` | kategorije proizvoda, Home, Careers | Slike nemaju width/height, pa se tekst pomeri kad se slika učita | Da: width/height na slikama (krajnji izgled isti) |

Skripta: `tools/pagespeed.mjs`. Sirovi rezultati: `qa/wcag/pagespeed-2026-12-13.json`.
