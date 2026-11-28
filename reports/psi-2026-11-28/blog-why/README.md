# Zašto su Blog i blog postovi žuti na telefonu (28.11.2026)

Iz istih PageSpeed merenja kao `../full-3x-after-phone-layout/` (22 blog posta × 3 kruga, telefon). Ništa nije menjano na sajtu.

- Glavni element (LCP) na blog postu je slika: glavna slika posta (na telefonu je u prvom ekranu, 365 × 221 px, veća od naslova) ili, u PageSpeed-u, tamna pozadina iza naslova („Abstract dark green background“). Na Blogu je to slika na kartici izdvojenog posta (Sanity vs Webflow, 31 KB).
- Lokalna proba (412 × 823): kad pozadina iza naslova ne bi bila računata (upisana u kod, kao na Resources), glavni element postaje glavna slika posta, ne naslov. Zato ta izmena sama ne pomaže.
- PageSpeed za sliku kao glavni element računa i sve što se završilo pre nego što je slika nacrtana. Za tekst (servisne stranice, Pricing) isti fajlovi se ne računaju (LCP ~1,1–1,2 s).

| Šta je stiglo pre slike (66 merenja blog postova) | Merenja | Simulirani LCP | Performance |
|---|---|---|---|
| Aeonik 2 × ~60 KB + GA4 skripta 188 KB | 38 | 4,2 s | 84,4 |
| Aeonik 2 × ~60 KB, bez GA4 | 16 | 3,7 s | 88,2 |
| jedan Aeonik (~60 KB), sa ili bez GA4 | 9 | 2,9–3,5 s | 91–93 |
| bez fontova | 3 | 2,5 s | 95 |

- GA4 skripta (188 KB, 575 KB raspakovano) se učitava sa adrese sajta (`/9i1h7htkfq16…`, Google tag „first party“), ubacuje je Webflow-ova Google Analytics integracija na kraju `<head>`.
- U svim merenjima pre slike stižu i Webflow CSS (83 KB) i Webflow skripte (jQuery, webflow.js, GSAP, ~190 KB).
- Stvarno (nesimulirano) merenje PageSpeed-a: slika nacrtana posle 0,2–0,3 s u normalnim merenjima.
- Aeonik licenca: vidi MANUAL_TASKS 12, dopuna 28.11.
