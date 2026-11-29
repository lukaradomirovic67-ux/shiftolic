# QA celog sajta (29.11.2026, veče)

Uz audit `reports/psi-2026-11-29/audit-3x/`. Tokom provere sajt nije menjan, osim popravke razmaka na Pricing-u koju je ova provera našla (niže).

**Kako je provereno:**
- 44 adrese (43 stranice i 404) na 5 širina (telefon 360, 390, 430, tablet 768, desktop 1440) = 220 učitavanja, sa skrolom do kraja.
- Skripte:
  - `qa-full.js`: sekcije, skrol, tekst, slike, head, linkovi;
  - `analyze.py`: sažetak i poređenje sa QA od 28.11. noću;
  - `nav-forms.js`: meni, forme, 404;
  - `interact-check.js`: tabovi i Timeline;
  - `ways-rapid.js`: „Four ways“.

## Rezultat
- **0 JS grešaka, 0 horizontalnog skrola, 0 pokvarenih slika** na svih 220 učitavanja.
- Visine sekcija u odnosu na 28.11. noću: menjaju se samo danas odobrene sekcije na telefonu (Four ways, About Timeline, Services tabovi, Pricing hero), plus tri Pricing sekcije, vidi niže. Tablet i desktop su bez promene.
- Meni na telefonu (360 i 390): otvara se, Services i Resources se otvaraju, Esc ga zatvara.
- Forme na Our Work, Careers i Let's talk su na mestu, a 404 vraća status 404.
- Interakcije na telefonu:
  - Services tabovi i klizač, godine na About Timeline i Pricing tabovi rade;
  - „Four ways“: posle brzih dodira i automatske smene vidi se tačno jedan tekst (telefon i desktop).
- SEO:
  - svaka stranica ima svoj title i description, bez duplikata;
  - tačno jedan H1, ispravan JSON-LD i `lang="en"`;
  - 40 unutrašnjih linkova, svi 200. Linkovi za deljenje (ChatGPT, Perplexity, LinkedIn…) se iz mog okruženja ne mogu otvoriti.
- Ostalo je sve od ranije poznato i odlučeno:
  - biografija autora skraćena na 3 reda;
  - legal linkovi u footeru visoki 23 px;
  - „lorem ipsum“ je deo rečenice u postu o redizajnu;
  - 5 case stranica ima „index, follow“ iz CMS polja;
  - 404 nema description ni og:image.

## Nađeno i popravljeno: razmaci u tri Pricing sekcije na telefonu
- Današnja izmena Pricing hero-a (razmak u `pr-container` 64 → 40 px na telefonu) promenila je i tri donje sekcije, jer koriste istu klasu. To nije bilo u skici. Sekcije su bile kraće za 24–48 px:
  - „How we compare“ 2.031 → 2.007 px;
  - kalkulator 954 → 906 px;
  - FAQ 944 → 896 px.
- Vraćeno istog dana: `pr-container` opet 64 px, a samo u hero-u razmak iznad paketa ostaje 40 px (`pr-panels` margina −24 px na telefonu).
- Posle objave visine su iste kao 28.11. na 360, 390 i 430, a hero je 1.571 px, kako je odobren. Tablet i desktop su bez promene. Provera: `notes/pricing-razmak-2026-11-29/verify.js`.
