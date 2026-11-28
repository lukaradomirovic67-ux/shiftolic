# Drugi QA celog sajta (28.11.2026, noć)

Posle današnjih izmena (kraće sekcije na telefonu, veća površina za klik, partner post, brisanje stilova, manji meni). Na sajtu ništa nije menjano tokom provere.

**Kako je provereno:** 44 adrese (43 stranice i 404) na 5 širina (telefon 360, 390, 430, tablet 768, desktop 1440) = 220 učitavanja, sa skrolom do kraja. Skripte: `qa-full.js` (sekcije, skrol, tekst, slike, head, linkovi), `analyze.py`, `reveal-check.js` (animacije sporim skrolom), `nav-forms.js` (meni, forme, 404), `touch-test.js` (skrol menija prstom).

## Rezultat
- **0 JS grešaka, 0 horizontalnog skrola, 0 pokvarenih ili izvitoperenih slika** na svih 220 učitavanja.
- Animacije: sve što je u brzom prolazu izgledalo prazno pojavljuje se pri normalnom skrolovanju (26 od 26 provera, telefon i desktop).
- Današnje izmene na telefonu 390 (sve ostalo je iste visine kao u prvom QA-u):
  - brojke „Measured after launch“ (Services, 4 servisne, Our Work) 3.796 → 1.939 px;
  - tim (About, Careers) 3.237 → 1.145 px;
  - vrednosti na Careers 1.941 → 853 px;
  - footer 1.605 → 1.303 px na svakoj stranici.
- Meni na telefonu: otvara se, Services i Resources se otvaraju, Esc ga zatvara; na 360 × 740 ostatak liste (203 px) se pomera prstom.
- Forme: Our Work filter, Careers prijava (ime, email, link, fajl, poruka), Book a call (koraci i polja na mestu). Stranica 404 vraća status 404.
- SEO: svaka stranica ima svoj title i description (bez duplikata), tačno jedan H1, ispravan JSON-LD i `lang="en"`. 39 unutrašnjih linkova, svi rade (200).
- Ništa novo nije nađeno. Poznato i odlučeno: biografija autora skraćena na 3 reda, legal linkovi u footeru 23 px, „lorem ipsum“ je deo rečenice u postu o redizajnu, 5 case stranica ima „index, follow“ iz CMS polja (namerno).
