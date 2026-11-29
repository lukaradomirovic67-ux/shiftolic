# Skice za 4 sekcije na telefonu (29.11.2026)

Iz pregleda „jedna po jedna“ (`notes/telefon-sekcije-jedna-po-jedna-2026-11-29/`) tvoje „menjamo“ za sekcije 4, 11, 13 i 21. **Na sajtu ništa nije menjano**: predlozi su CSS ubačen samo u moj pregledač (Playwright) na stagingu, telefon 390 × 844. Animacije su zaustavljene radi snimka.

| Sekcija | Sada | Predlog | Šta se menja (samo telefon) |
|---|---|---|---|
| 4. Home „Four ways“ | 1.516 px | 1.395 px | špil kartica 260 px širine (bilo 351), naslov na kartici 21 px, razmak 36 px |
| 11. About Timeline | 956 px | A 764 px, B 778 px | A: slika 130 px visine, manji razmaci; B: naslov i tekst godine odmah ispod godina, pa broj ljudi, pa slika 140 px. Oba staju na jedan ekran ispod menija (787 px) |
| 13. Services tabovi | 1.284 px | 1.124 px | dugmad za izbor usluge odmah ispod naslova (bila na dnu), niži redovi, lukovi spušteni |
| 21. Pricing hero | 1.759 px | 1.571 px | manji ukrasni krugovi (290 px), prostor ispod dugmeta 190 px (bilo 330), manji razmaci |

- Tekstovi, boje i linkovi se ne menjaju; desktop i tablet ostaju isti.
- Ako se odobri: native Webflow stilovi na širini telefona (small), osim gde postojeći kod stranice već upravlja rasporedom (to proveravam pri izmeni).
- Skripte: `notes/qa-2026-11-28-2/sketch4.js` i `sketch4-sheets.py`; visine: `heights.json`.

## Odluke posle skica (29.11.2026)
- 4: ne sviđa se; nova skica: kartice i tekst ispod spojiti u jedno (manje mesta).
- 11: predlog A (niža slika).
- 13: radi tako.
- 21: radi tako.

## Sekcija 4, nova skica (29.11.2026)
`4-four-ways-v2.jpg`: špil kartica je pozadina, tekst usluge je na prednjoj kartici (1.516 → 1.109 px). Skripta: `sketch-ways2.js`.

## Sekcija 4 urađena (29.11.2026)
Tvoje „uradi da vidim kako će da izgleda“: objavljeno na staging, vidi CHANGELOG.
