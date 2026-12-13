# Plan: pristupačnost "do kraja" (WCAG 2.0 AA / AODA)

Sajt: apollo-corp-v2.webflow.io · Rok za AODA: 31. 12. 2026 · Plan napisan: 13. 12. 2026

## 1. Gde smo danas (provereno 13. 12. 2026)

| Oblast | Stanje | Dokaz |
|---|---|---|
| Stranice, WCAG 2.0 A/AA (ono što AODA traži) | **0 prekršaja** na 27 strana × 2 širine (1280 i 375) | `qa/wcag/axe-wcag22-baseline-2026-12-13.json` |
| Stranice, WCAG 2.1/2.2 (nije obavezno) | 1 vrsta problema: premale klikabilne površine (2.5.8). Hero tačkice su 12.7 px (Home); na mobilnom footer link "Home" i LinkedIn ikonica (26 strana) | isti fajl |
| Tastatura, kontrast, zoom 200%, 320 px, validator | Prošlo na svih 27 (12. 12.) | `PROJECT-LOG.md`, sekcija WCAG |
| 1.4.5 Tekst u slici | **Otvoreno**: 12 banera ima natpis u slici | PROJECT-LOG |
| 3.1.1 Jezik strane | `lang="en"` dodaje skripta; u HTML-u ga nema dok se ne podesi Localization | PROJECT-LOG |
| 10 PDF-ova koji nisu bili tagovani | **Tagovani** (piksel-identični, veraPDF čist osim fontova). Linkovi prebačeni u Webflow, **čeka objavu** | `tools/pdftag/` |
| 29 PDF-ova koje je klijent već tagovao | **Ne prolaze**: vidi tabelu ispod | `qa/wcag/pdf-vera-baseline-2026-12-13.json` |

**Greške u 29 "tagovanih" PDF-ova** (veraPDF, PDF/UA-1):

| Problem | Fajlova | WCAG | Popravka |
|---|---|---|---|
| Slike označene kao Figure, a bez opisa (svi `Alt=""`). U Sustainability izveštajima 345 slika bez opisa | 25 | 1.1.1 | Ukrasne (linije, okviri, pozadine) prebaciti u artefakte; prave slike (logo, GHS piktogrami, fotografije, grafikoni) dobijaju opis |
| Naslov dokumenta se ne prikazuje (DisplayDocTitle) / nema naslova u metapodacima | 22 / 7 | 2.4.2 | Upisati pravi naslov i uključiti prikaz |
| Nije određen jezik dokumenta | 10 | 3.1.1 | `Lang en-CA` |
| Tabele: redovi sa različitim brojem kolona, TR sadrži nešto osim TH/TD, TH bez Scope | 11 | 1.3.1 | Popraviti strukturu tabela |
| Linkovi bez opisa (Contents) i strane bez `Tabs /S` | 26 | 2.4.4 / 2.1.1 | Upisati opis linka i redosled tabova |
| Fontovi nisu ugrađeni | 29 | nije WCAG | Ne može bez originalnih fontova; čitači ekrana rade normalno. Samo napomena |
| Nema PDF/UA oznake | 18 | nije WCAG | Ne stavljamo oznaku dok fontovi nisu ugrađeni |

## 2. Plan rada

### Faza A: odmah, bez Webflow MCP-a (radim ja lokalno)

1. **Popravka 29 PDF-ova** (najveća rupa).
   - Nova skripta `tools/pdftag/pdffix.py` popravlja na mestu: naslov, jezik, linkove, Tabs, ukrasne Figure → artefakti.
   - Za svaku pravu sliku pravim isečak, pogledam ga i napišem opis.
   - Tabele popravljam u strukturi; ako je struktura previše loša (stari SDS), ponovo tagujem alatom koji već radi za SDS.
   - Sustainability Report 2015 i 2016 (31 i 33 strane, 345 slika bez opisa) su najveći posao: grafikoni dobijaju opis sa brojkama.
   - Ako klijent ima originalne Word/InDesign fajlove, bolje je da izvezu pristupačan PDF. Pitati.
2. **Prototip jednog banera (1.4.5)**.
   - Slika bez natpisa + pravi HTML tekst preko nje (privacy-01).
   - Lokalno renderovanje, poređenje sa originalom na 1440/768/375.
   - **Pokazujem pre bilo kakve izmene na sajtu.**
3. **Nevidljivo povećanje klikabilnih površina (2.5.8)**, pripremljeno kao CSS.
   - Hero tačkice i footer linkovi na mobilnom dobijaju veću površinu za klik preko `::after`.
   - Izgled ostaje isti (1:1).

### Faza B: kad se MCP poveže (Webflow)

1. Objava sajta sa 10 već tagovanih PDF-ova + provera linkova na stagingu.
2. Footer: "@ 2026" → "© 2026".
3. Upload 29 popravljenih PDF-ova, prebacivanje linkova (MSDS, Compliance, Accessibility strane), ažuriranje `build/assets.json` i `build/redirects-301.csv`.
4. CSS za 2.5.8 u Site head.
5. Baneri: samo posle tvog odobrenja prototipa, svih 12.
6. Objava + ceo krug testova (odeljak 3).

### Faza C: ručno / od klijenta

| Stavka | Ko |
|---|---|
| Site settings → Localization → primarni jezik English (da `lang="en"` bude u HTML-u) | Luka (1 klik) |
| Potvrda emaila accessibility@apollocorp.com | Klijent |
| Multi-Year Accessibility Plan 2026–2031 | Klijent |
| HRS 014 (verzija 2022, ako postoji) | Klijent |
| Originalni fajlovi PDF-ova / banera bez teksta (ako postoje) | Klijent |
| Webflow bedž nestaje uz plaćeni Site plan (axe ga prijavljuje kao "region") | Luka |

Već postoji na /accessibility: kontakt, "Accessibility Feedback" i "Accessible Formats and Communication Supports" (zahtevi IASR-a).

## 3. Plan testiranja

### Automatski (ja, skripte u repou; posle svake faze i na kraju)

| # | Test | Alat | Cilj (prolaz) |
|---|---|---|---|
| 1 | axe-core WCAG 2.0 A/AA, 27 strana × 1280/375 | `tools/axeall.js` | **0 prekršaja** |
| 2 | axe-core WCAG 2.1/2.2 + best practice | `TAGS=wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa,best-practice node tools/axeall.js` | 0 (osim Webflow bedža na stagingu) |
| 3 | Tastatura: skip link, vidljiv fokus, bez zamki, meniji Enter/Esc, mobilni meni | `tools/kbaudit.js` | svih 27 prolazi |
| 4 | Kontrast pikselima (i tekst preko novih banera) | `tools/cmcontrast2.js` | 0 ispod 4.5:1 (3:1 veliki tekst), 1440/768/375 |
| 5 | Zoom 200% (640 px) i 320 px: bez horizontalnog skrola i sečenja | `tools/a11ychk.js` | svih 27 |
| 6 | Razmak teksta 1.4.12 (line-height 1.5, letter 0.12em, word 0.16em) | nova provera u `tools/a11ychk.js` | ništa se ne seče i ne preklapa |
| 7 | HTML validator (4.1.1) | html-validate | 0 grešaka |
| 8 | `lang="en"` u statičnom HTML-u (bez JS) | curl | svih 27 |
| 9 | PDF: svih 39 kroz veraPDF PDF/UA-1 | `vera.sh -f ua1` | samo fontovi i PDF/UA oznaka |
| 10 | PDF: piksel-identično originalu, 0 neoznačenog sadržaja, redosled čitanja | `tools/pdftag/check.py` | svih 39 |
| 11 | Svaki PDF link na sajtu vodi na popravljenu verziju (md5) + 301 sa starih adresa | curl + `tools/check-redirects.py` | 39/39 |
| 12 | Baneri: piksel-poređenje sa originalom | `qa/tools/pxcmp.js` | vizuelno isto, tekst je pravi tekst |

### Ručno (čovek, oko 2 sata; uputstvo napravim kao checklist)

1. **NVDA + Chrome (Windows)** na 6 strana: Home, About, jedna kategorija proizvoda, MSDS, Compliance, Accessibility. Provera:
   - naslovi (H) i orijentiri (D);
   - lista linkova (Insert+F7): svaki link ima smisla van konteksta;
   - slike se čitaju smisleno;
   - hero Pause/Play i citati;
   - meniji Products/Our Commitments.
2. **VoiceOver + Safari (iPhone)**: mobilni meni, hero, footer, otvaranje PDF-a.
3. **PDF u Adobe Reader + NVDA**: 3 PDF-a (SDS, Drug Facts, Sustainability). Provera:
   - naslov u traci;
   - čita se redom;
   - tabele se najavljuju sa zaglavljima;
   - slike imaju opis.
4. **Nezavisna provera PDF-ova**: PAC (besplatan, Windows) ili Acrobat Pro "Full Check" na uzorku od 5.
5. Browser zoom 200% i Windows "Contrast themes" (forced colors) na 3 strane.

### Kad je "gotovo"

- WCAG 2.0 tabela u PROJECT-LOG: sve "Ispunjeno" ili "Nije primenljivo", uključujući 1.4.5 i 3.1.1.
- 39/39 PDF: svaka slika ima opis ili je artefakt; naslov i jezik postoje; tabele ispravne.
- Testovi 1–12 prolaze na objavljenom stagingu.
- Ručni test bez blokirajućih problema.
- Stavke od klijenta stigle i objavljene.
- Izveštaj (Claude Doc + Google Doc) ažuriran.
