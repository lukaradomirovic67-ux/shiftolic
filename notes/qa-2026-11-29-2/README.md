# QA i mišljenje o dizajnu i tehnici (29.11.2026, kasno veče)

Tvoje „ajde uradi još jedan QA i reci šta bi ti drugačije uradio dizajnerski i tehnički“. Na sajtu ništa nije menjano tokom provere.

## QA
**Kako je provereno:** 44 adrese × 5 širina (360, 390, 430, 768, 1440) = 220 učitavanja (`qa-full.js`, `analyze.py`), meni, forme i 404 (`nav-forms.js`), tabovi i Timeline (`interact-check.js`), „Four ways“ (`ways-rapid.js`), 39 unutrašnjih linkova, snimci 12 glavnih stranica za pregled dizajna (`shots.js`, listovi u `pregled/`).

- **0 JS grešaka, 0 horizontalnog skrola, 0 pokvarenih slika.** Svih 39 unutrašnjih linkova radi (200). Title i description bez duplikata, po jedan H1, ispravan JSON-LD.
- Meni, forme (Our Work filter, Careers, Book a call), 404, Services tabovi, Timeline, Pricing tabovi i „Four ways“ (brzi dodiri i automatska smena) rade. Our Work slider pušta novi Shiftolic video.
- Visine sekcija u odnosu na prvi QA danas:
  - Pricing: tri donje sekcije vraćene na stare visine (moja popravka);
  - recenzije (sve stranice sa recenzijama) +73 px na telefonu, tim i priča na About/Careers: **tim je danas menjao tekst** (nove recenzije sa imenima, „Meet the team“, „Want to grow with us?“, novi tekst priče). Prikaz je ispravan, ništa nije odsečeno (`recenzije-nove-2026-11-29.jpg`).

### Novo, iz današnjih izmena teksta (za tim)
1. **„Introduce Yourself“** na kartici „Want to grow with us? We’re always looking for great people.“ (About i Careers) vodi na `/lets-talk`, formu za klijente. Kandidat bi tako popunio formu za zakazivanje poziva; verovatno treba `/careers` (prijava).
2. **Shiftolic recenzija** nema navodnike („We needed a site…“), ostale četiri imaju.

### Od ranije poznato
- Iznad FAQ-a na 6 stranica (Services, 4 servisne, Pricing) piše „Trusted by ambitious teams across six industries“ (tako je i u Figmi; copy).
- Rok za Design & Development: 3–5 nedelja (Pricing) i 6–8 (Services).
- Legal linkovi u footeru i „Resources“ u breadcrumb-u na telefonu niži od 44 px; „lorem ipsum“ je deo rečenice u postu o redizajnu.

## Šta bih ja drugačije uradio: dizajn
1. **Isti kraj na skoro svakoj stranici.** Home, Services, 4 servisne, Pricing, Our Work i About se završavaju istim nizom: logotipi sa videom → „Don’t take our word for it“ (2 videa) → „Verified reviews“ (tabovi) → CTA. Na Home su to tri bloka dokaza zaredom. Ja bih na svakoj stranici imao jedan jak blok dokaza, vezan za temu stranice (na SEO & AEO rezultat iz SEO projekta, na Pricing citat o ceni), a ostalo skratio.
2. **Jedan naziv za glavni poziv.** Za istu formu sada postoje: „Book a call“, „Book a 30-minute call“, „Meet Your Strategist“, „Free Strategy Call“, „Get a custom quote“, „Get your quote“, „Make an introduction“. Izabrao bih jedan glavni (npr. „Book a call“) i jedan sporedni („See our work“).
3. **Sitan i bled tekst.** Dosta labela, potpisa recenzija i opisa u karticama je 11–13 px u sivoj boji (na desktopu se potpis recenzije jedva čita preko vodenog žiga). Minimum bih podigao na 14 px i pojačao kontrast; to bi rešilo i Lighthouse kontrast na 13 stranica.
4. **Logotipi u „Trusted“ mreži** su toliko bledi da se neki (Hypersonix, Sustain) jedva vide. Bili bi tamniji, a boja na hover.
5. **Naslovi sekcija.** Skoro svaki je centriran u dva reda („Same brief. / Higher altitude.“). Ritam postaje predvidiv; mešao bih poravnanje i veličinu (npr. levo poravnat naslov sa tekstom desno, kao u „Trusted by Leaders“).
6. **Brojevi koje posetilac može da proveri.** „98 PageSpeed score“ u „Measured after launch“ je jak broj, ali naš blog na telefonu ima 82–89. Agenciji koja prodaje brzinu to je rizik; ili bih podigao blog, ili broj vezao za konkretan projekat.

## Šta bih ja drugačije uradio: tehnika
1. **Prilagođeni kod na četiri mesta.**
   - Site head: 44 KB ugrađeno u svaku stranicu, pa se ne kešira.
   - Head kod pojedinih stranica: Home ima slike u base64.
   - Embed-ovi u komponentama: Team embed je poništio prelaz boje dugmeta.
   - Registrovane skripte.

   Ja bih CSS i JS stavio u 1–2 hostovana fajla, koji se keširaju između stranica. U head-u ne bi bilo base64 slika, a u embed-ovima ne bi bilo CSS-a.
2. **Deljene klase menjane za jednu sekciju.** Danas je izmena `pr-container` za Pricing hero promenila i tri druge sekcije. Za takve razlike koristio bih combo klase (Client-First `is-…`), a pre objave proveravao svaku stranicu na kojoj se klasa koristi. QA visina sekcija to sada hvata.
3. **GA4 pre pristanka.** Firma je u EU, a GA4 se učitava bez bannera. Pre lansiranja bih uveo banner i Consent Mode v2. GA4 bih učitavao tek posle prve interakcije, jer to daje najveći dobitak na telefonu (vaša odluka je bila da ostane).
4. **Aeonik kao `.otf`.** Javni CoType web ugovor dozvoljava samo njihove WOFF fajlove. Proverio bih licencu i stavio WOFF, što je i manje (oko 30–40%).
5. **Webflow podešavanja.** Probao bih Minify i „per page CSS“, jer svaka stranica nosi ~78 KB nekorišćenog CSS-a i ~140 KB nekorišćenog JS-a, uz poređenje svih stranica pre i posle.
6. **Videi u CMS-u.**
   - Kao tekst polje sa linkom i upload preko draft stranice, put je krhak; danas su nastala dva duplikata.
   - Ja bih napravio polje tipa Video/File ili malu kolekciju „Media“.
7. **Lansiranje.** Za ovo već postoji spisak:
   - pravi 301 umesto JS preusmeravanja za 5 projekata bez studije;
   - ručni sitemap koji neko mora da održava;
   - upiti preko Apps Script-a na ličnom nalogu i Cal.com, koje treba prebaciti na naloge firme.
