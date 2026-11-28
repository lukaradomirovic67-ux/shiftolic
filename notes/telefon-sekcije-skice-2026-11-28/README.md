# Skice: previsoke sekcije na telefonu (28.11.2026)

Tvoje „napravi kao skice da vidim kakve su sad a kako planiraš da ih uradiš“. Na sajtu ništa nije menjano. „Predlog“ je živi staging sa dodatim CSS-om samo u pregledaču (`skripte/mock-sections.js`), telefon 390 × 844; provereno i na 360 × 740 (sve staje, bez horizontalnog skrola). Sve izmene su samo za telefon (do 767 px); tablet i desktop ostaju isti.

| Skica | Sekcija | Telefon sada → predlog | Šta se menja |
|---|---|---|---|
| `skica-1-brojke.png` | „Measured after launch“ (Services, 4 servisne, Our Work) | 3.796 → 1.939 px (4,5 → 2,3 ekrana) | Prazan prostor za skrol ispod animacije: 320 → 100 visina ekrana. Ista animacija, završi se posle ~1 ekrana skrola umesto ~3. |
| `skica-2-tim.png` | Tim (About, Careers) | 3.237 → 1.179 px (3,8 → 1,4) | 2 kolone, kartice 3:4, ime 15 px, uloga 12 px; kartica „We’re looking…“ na 8. mestu. |
| `skica-3-footer.png` | Footer sa CTA (svaka stranica) | 2.098 → 1.796 px (2,5 → 2,1) | Kancelarije jedna pored druge (132 px, tekst 13 px), znak N 150 umesto 300 px. |
| `skica-4-vrednosti.png` | „What we hold on to“ (Careers) | 1.941 → 843 px (2,3 → 1) | 2 kolone, manje ilustracije, naslov 17 px, tekst 13 px; „Make room“ preko cele širine. |

Ako odobriš, radi se nativno u Webflow stilovima na breakpoint-u za telefon (Tim, footer, vrednosti); kod brojki se menja jedna vrednost u postojećem kodu sekcije. Pre izmene rezerva stilova i koda, posle objave poređenje telefon/tablet/desktop i merenje.
