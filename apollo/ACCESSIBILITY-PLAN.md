# Plan: pristupačnost "do kraja" (WCAG 2.0 AA / AODA)

Sajt: apollo-corp-v2.webflow.io · Rok za AODA: 31. 12. 2026 · Plan napisan: 13. 12. 2026

## 1. Gde smo danas (provereno 13. 12. 2026)

| Oblast | Stanje | Dokaz |
|---|---|---|
| Stranice, WCAG 2.0 A/AA (ono što AODA traži) | **0 prekršaja** na 27 strana × 2 širine (1280 i 375) | `qa/wcag/axe-wcag22-baseline-2026-12-13.json` |
| Stranice, WCAG 2.1/2.2 (nije obavezno) | 1 vrsta problema: premale klikabilne površine (2.5.8). Hero tačkice su 12.7 px (Home); na mobilnom footer link "Home" i LinkedIn ikonica (26 strana) | isti fajl |
| Tastatura, kontrast, zoom 200%, 320 px, validator | Prošlo na svih 27 (12. 12.) | `PROJECT-LOG.md`, sekcija WCAG |
| 1.4.5 Tekst u slici | **Rešeno 17. 12. 2026**: svih 12 banera ima pravi tekst (Gotham) preko pozadine bez teksta, izgled isti | PROJECT-LOG |
| 3.1.1 Jezik strane | **Rešeno 16. 12.**: `lang="en"` direktno u HTML-u na svih 27 (Localization → English) | PROJECT-LOG |
| 10 PDF-ova koji nisu bili tagovani | **Tagovani i objavljeni** (piksel-identični, veraPDF čist osim fontova) | `tools/pdftag/` |
| 29 PDF-ova koje je klijent već tagovao | **Popravljeni i objavljeni** 13. 12. (vidi "Urađeno" ispod). Pre popravke: tabela ispod | `qa/wcag/pdf-vera-baseline-2026-12-13.json` |

**Greške u 29 "tagovanih" PDF-ova pre popravke** (veraPDF, PDF/UA-1):

| Problem | Fajlova | WCAG | Popravka |
|---|---|---|---|
| Slike označene kao Figure, a bez opisa (svi `Alt=""`). U Sustainability izveštajima 345 slika bez opisa | 25 | 1.1.1 | Ukrasne (linije, okviri, pozadine) prebaciti u artefakte; prave slike (logo, GHS piktogrami, fotografije, grafikoni) dobijaju opis |
| Naslov dokumenta se ne prikazuje (DisplayDocTitle) / nema naslova u metapodacima | 22 / 7 | 2.4.2 | Upisati pravi naslov i uključiti prikaz |
| Nije određen jezik dokumenta | 10 | 3.1.1 | `Lang en-CA` |
| Tabele: redovi sa različitim brojem kolona, TR sadrži nešto osim TH/TD, TH bez Scope | 11 | 1.3.1 | Popraviti strukturu tabela |
| Linkovi bez opisa (Contents) i strane bez `Tabs /S` | 26 | 2.4.4 / 2.1.1 | Upisati opis linka i redosled tabova |
| Fontovi nisu ugrađeni | 29 | nije WCAG | Ne može bez originalnih fontova; čitači ekrana rade normalno. Samo napomena |
| Nema PDF/UA oznake | 18 | nije WCAG | Ne stavljamo oznaku dok fontovi nisu ugrađeni |

### Urađeno 13. 12. 2026 (MCP povezan na "Apollo Corp v2"; sajt vizuelno isti)

| Stavka | Rezultat | Dokaz |
|---|---|---|
| 29 PDF-ova popravljeno (`tools/pdftag/pdffix.py` + `pdffix-config.json`) | Svaka slika ima opis ili je artefakt (logo "Apollo", GHS piktogrami, fotografije, grafikoni sa brojkama; linije, okviri i pozadine su artefakti). Naslov + DisplayDocTitle, `Lang en-CA`, opisi linkova, `Tabs /S`, tabele (Scope, broj kolona). Naslovi: u SDS-ovima 16 sekcija su H1 (u 4 fajla sa podnaslovima i H2); izveštaji imaju H1/H2/H3 po redu strana; redosled čitanja po stranama. Svih 29 piksel-identično originalu, 0 neoznačenog sadržaja | `tools/pdftag/check.py` |
| Upload + linkovi | 29 novih asseta; 34 linka prebačena (MSDS 18, Compliance 12, Accessibility 2, Accessibility Policy 1, Multi-Year Plan 1). Tip linka, nova kartica i `aria-label` nepromenjeni. Na stagingu 0 starih ID-jeva, 29/29 novih; md5 svakog živog fajla = lokalni popravljeni | `build/assets.json` (`repaired`, `replaces`) |
| 301 | 27 PDF redova u `build/redirects-301.csv` vodi na popravljene fajlove; 2 (IASR, Multi-Year Plan) i dalje vode na HTML strane | `build/redirects-301.csv` |
| veraPDF, svih 39 živih PDF-ova | Ostale su samo 2 stavke koje nisu WCAG: fontovi nisu ugrađeni (7.21.4.1) i nema PDF/UA oznake (5) | veraPDF PDF/UA-1 |
| 2.5.8 klikabilne površine | Providne površine 24 px (hero strelice/tačkice, footer linkovi); piksel-isto na 11 širina | `build/webflow/site-head.html`, `qa/tools/targetsize-*.js` |
| Footer "@ 2026" | Vidljivo ostaje "@"; čitač ekrana čuje "Copyright 2026" (skriven tekst) | Footer komponenta |
| Tabele u 21 PDF-u (15. 12.) | Zaglavlja kolona i redova (TH, Scope) u tabelama podataka; okviri, tabele od jedne kolone i raspored strana u novijem SDS šablonu čitaju se kao tekst; prazni redovi su artefakti. 0 tabela bez zaglavlja, piksel-identično, veraPDF bez novih nalaza; 24 linka prebačena | `tools/pdftag/tblfix.py`, `qa/wcag/pdf-vera-tables-2026-12-15.json` |
| Redosled čitanja u 23 PDF-a (16. 12.) | Oznake premeštene da prate izgled strane (okvir sekcije 1, parovi naziv/vrednost, sekcije po kolonama, tabela u SAM 48986). Piksel-identično, veraPDF isti; 24 linka prebačena; 37/39 PDF-ova bez skokova. **Otvoreno:** Sustainability 2016 i 2015 | `tools/pdftag/order.py`, `orderfix.py`, `qa/wcag/pdf-reading-order-2026-12-16.json` |
| Redosled i opisi slika, drugi prolaz (16. 12.) | Sustainability 2016 i 2015 složeni po izgledu strana; položaj logoa i piktograma u 9 fajlova; ispravljen H1 koji je u 45999 i 54646 sadržao sekciju 1 (greška iz prvog prolaza); 5 pogrešnih opisa fotografija u izveštaju 2015; nevidljivi beli natpisi i ukrasna podloga su artefakti; "Apollo" slike u rečenici (55530). Piksel-identično, veraPDF isti; 29 linkova prebačeno; 39/39 bez skokova (2016: 2 ručno proverene oznake) | `qa/wcag/pdf-reading-order-2026-12-16-pass2.json` |
| VoiceOver na iPhone-u (15. 12.) | Slajder više ne izgovara "current item" na svaku promenu (tačkice imaju `aria-current` samo dok slajder stoji); crta između donjih linkova u futeru se ne čita (CSS alt tekst). Piksel-isto, axe bez novih nalaza | `qa/wcag/voiceover-fixes-2026-12-15.json`, `qa/tools/hero-current.js` |

Stari PDF asseti: 39 obrisano 15. 12. uz potvrdu (nigde linkovani). Još nelinkovano u Webflow Assets: 21 verzija zamenjena 15. 12., 23 zamenjene 16. 12. i 26 zamenjenih 16. 12. u drugom prolazu; brišu se samo uz potvrdu.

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

1. ✅ Objava sajta sa 10 već tagovanih PDF-ova + provera linkova na stagingu.
2. ✅ Footer: vidljivo "@" ostaje (sajt mora biti isti), čitač ekrana čuje "Copyright".
3. ✅ Upload 29 popravljenih PDF-ova, prebacivanje linkova (MSDS, Compliance, Accessibility strane), ažuriranje `build/assets.json` i `build/redirects-301.csv`.
4. ✅ CSS za 2.5.8 u Site head.
5. Baneri: **ne menjamo** (sajt mora ostati identičan). Treba pozadine bez teksta od klijenta ili prihvaćen izuzetak.
6. ✅ Objava + testovi posle PDF-ova (odeljak 3).

### Faza C: ručno / od klijenta

| Stavka | Ko |
|---|---|
| ~~Site settings → Localization → primarni jezik English~~ Urađeno 16. 12. (+ sitemap, favicon, webclip) | Luka |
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
| 6 | Razmak teksta 1.4.12 (line-height 1.5, letter 0.12em, word 0.16em) | `tools/a11ychk.js` (napravljeno 16. 12.: prijavljuje samo sečenje i skrol koje razmak izazove, 1280 i 320 px) | ništa se ne seče i ne preklapa (16. 12: 1280 27/27; 320 bilo 25/27, dve e-mail adrese izlazile 6–13 px; popravljeno isti dan bez vidljive promene, sada 320 27/27) |
| 7 | HTML validator (4.1.1) | html-validate | 0 grešaka |
| 8 | `lang="en"` u statičnom HTML-u (bez JS) | curl | svih 27 |
| 9 | PDF: svih 39 kroz veraPDF PDF/UA-1 | `vera.sh -f ua1` | samo fontovi i PDF/UA oznaka |
| 10 | PDF: piksel-identično originalu, 0 neoznačenog sadržaja | `tools/pdftag/check.py` | svih 39 |
| 10a | PDF: redosled čitanja prati izgled strane (dodato 16. 12. posle nalaza iz ručnog testa; `check.py` ovo nije merio) | `tools/pdftag/order.py` | 0 skokova; 39/39 (Sustainability 2016: 2 ručno proverene oznake, namerne) |
| 10b | PDF: svaka ćelija tabele izgovara pravi naslov reda/kolone (dodato 16. 12. umesto ručnog koraka 35.12/35.13; veraPDF ovo ne meri). Brojač hvata samo nedostajuće naslove, pa se izlaz i čita | `tools/pdftag/tblread.py` | 0 problema i ispravni naslovi; 39/39 (8 popravljeno 16. 12.) |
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

## Urađeno 14. 12. 2026

**PageSpeed Accessibility 100: footer linkovi "Home" i LinkedIn** ✅

- Footer linkovi dobili pravu kutiju ≥24 px (vertikalni padding, inline link se ne pomera); okvir fokusa crta se na staroj kutiji, ispod teksta. Kod u `build/webflow/site-head.html`, objavljeno na staging.
- Izgled: 0 razlika u pikselima (11 širina × Home/About × 7 stanja fokusa; posle objave 9/9 isto kao pre).
- Lighthouse posle objave (27 × telefon/desktop): **Accessibility 100 na 26 strana; Home 96** samo zbog 3 tačkice slajdera (nevidljiva popravka nije moguća; WCAG 2.2 izuzetak "Equivalent" ispunjen strelicama). `qa/wcag/pagespeed-2026-12-14.md`.
