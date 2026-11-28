# QA celog sajta i šta je ostalo (28.11.2026)

Tvoje „uradi QA celog sajta i reci šta je ostalo … i pronađi ako ima na telefonu neka sekcija da je previsoka“. Na sajtu ništa nije menjano.

**Kako je provereno:** 43 stranice (42 i 404) na 5 širina: telefon 360 × 740, 390 × 844 i 430 × 932, tablet 768 × 1024, desktop 1440 × 900. To je 215 učitavanja, sa skrolom do kraja stranice.
- Merena je visina svake sekcije i prazan prostor u njoj, horizontalni skrol, odsečen i sitan tekst, mala dugmad i linkovi, slike, tekst-zamene (lorem, TODO, [$X]), title, description, H1, OG i schema, i svi linkovi.
- Svaka sekcija koja na snimku cele stranice izgleda prazno proverena je pravim skrolovanjem na telefonu. Sve su u redu: to su animacije koje se pojave tek kad se do njih stigne.
- Meni je proveren na 360, 375 i 390 px, a proverene su i forme i stranica 404.
- Skripte su u `skripte/`, a podaci (visine svih sekcija na svim širinama, linkovi) u `podaci/`.

## 1. Meni na telefonu: radi (ispravka istog dana)
U prvoj verziji ovog izveštaja stajalo je da posle otvaranja **Services** ostatak menija ne može da se dosegne. To nije tačno. Lista u meniju (`navbar-links_holder`) ima sopstveni skrol, i sa pravim dodirom prstom sve se dosegne na 360 × 740: Growth, Our Work, Pricing, Resources i „Book a call“.
- Moj prvi test je koristio simulirani gest skrola, koji ovu listu nije pomerao.
- Ponovo provereno sa pravim dodirom (`skripte/touch-test.js`) i direktnim skrolom liste (`skripte/menu-holder.js`).
- Slika: `telefon-meni.png`. Ništa nije menjano.

## 2. Previsoke sekcije na telefonu (390 × 844)
Slika: `telefon-visoke-sekcije.png`. Jedan ekran telefona je 844 px.

| Sekcija | Gde | Telefon | Desktop | Šta se vidi | Predlog (tvoja odluka) |
|---|---|---|---|---|---|
| Brojke „Measured after launch, not before.“ | Services, 4 servisne, Our Work | **3.796 px, 4,5 ekrana** | 4.208 | Krugovi i 4 brojke stoje na ekranu dok se skroluje 4,5 ekrana, a krugovi se pune. | Na telefonu kraći skrol (oko 1,5–2 ekrana) za istu animaciju. |
| Tim | About i Careers | **3.237 px, 3,8 ekrana** | 1.198 | 7 osoba jedna ispod druge, fotografija preko cele širine. | Na telefonu 2 kolone (oko 1.700 px) ili manje fotografije. |
| Footer sa CTA | svaka stranica | **2.099 px, 2,5 ekrana** | 1.529 | Dve kancelarije sa fotografijama jedna ispod druge, veliki znak N pri dnu. | Kancelarije jedna pored druge i manji znak N (oko 1.500 px). |
| Vrednosti „What we hold on to“ | Careers | **1.941 px, 2,3 ekrana** | 1.324 | 5 kartica sa ilustracijama, jedna ispod druge. | 2 kolone ili manje ilustracije. |

Visoke, ali u redu (sadržaj, ne prazan prostor):
- Pricing hero 1.759 px (sa karticom paketa).
- „How we compare“ 2.031 px.
- Home „Turning websites into growth engines“ 1.573 px i „Four ways“ 1.516 px.
- About fotografije 1.460 px i Trusted 1.282 px.
- Our Work lista projekata 3.745 px i Blog lista 3.778 px (9 postova po stranici).

Na blog postu tekst počinje posle oko 2 ekrana: naslov sa slikom, Share, „In this Article“, Key takeaways i „Want the full summary?“. To je sadržaj, ne prazan prostor.

## 3. Ostali nalazi
- **Bez greške:** horizontalni skrol 0 na svih 5 širina; JS greške 0; pokvarene slike 0; izvitoperene slike 0.
- **SEO:** svih 42 stranice imaju svoj title i description (bez duplikata), tačno jedan H1, ispravan JSON-LD i `lang="en"`. Canonical ne postoji nijedan; to je korak na dan lansiranja.
- **OG slika u AVIF formatu:** Flow Conf post („From guests to sponsors“). LinkedIn AVIF ne prikazuje. Treba JPG ili WebP u CMS polju slike posta.
- **Tekst-zamene:** nema. Jedino „lorem ipsum“ je deo rečenice u postu o redizajnu („not lorem ipsum“).
- **Linkovi:**
  - Unutrašnjih je 38 i svi rade.
  - Od 216 spoljnih, 22 sam proverio i rade; 194 ne mogu da proverim iz svog okruženja (blokira ih proxy). Njih proveriti posle lansiranja.
  - Dugmad za deljenje i „Want the full summary?“ prave adresu iz trenutne stranice, pa će posle lansiranja sama koristiti pravi domen.
- **Biografija autora na blog postovima** je skraćena na 3 reda (telefon i desktop), bez „više“. Ceo tekst se ne vidi ni na jednom od 22 posta.
- **Mali linkovi** (ispod 24 px visine, Lighthouse ih ne označava):
  - „5.0 on Clutch“ u footeru i u Home CTA (14 px);
  - Clutch bedž na Our Work (16 px);
  - „Ask it on the call“ u FAQ-u (19 px);
  - godine na About timeline-u (22 × 22);
  - breadcrumb (20 px).
- **Tekst od 11 px:** dani u kalendaru na Let's talk i „Perfect SEO score“ na Our Work.
- **Forme:**
  - Let's talk ima 4 koraka i Cal.com; Careers prijavu sa fajlom; Our Work filter.
  - Let's talk forma i dalje ima podrazumevane Webflow poruke („Thank you! Your submission has been received!“ i „Oops! Something went wrong…“). Menjaju se ručno u Designer-u.
  - `data-cal-link` je još probni nalog (`luka-radomirovic-0rujrx/30min`).
- **404** vraća 404, ima naslov „Wrong turn. Right website.“ i link na početnu.
- **iClosed** je uklonjen sa Let's talk (0 pominjanja).

## 4. Šta je ostalo

**Dopuna 28.11. uveče:** spisak je prošao tvoj pregled stavku po stavku i Google dokument za lansiranje je sređen po tim odlukama (CHANGELOG, unos od 28.11.). Važeći spisak je sada taj dokument.
Ažurirano iz dokumenta „Nues: dan lansiranja, šta je ostalo“ (22.11.), `MANUAL_TASKS.md`, `QUESTIONS.md` i `notes/nereseno.md`, sa proverom na stagingu.

**A. Tvoje odluke i odobrenja (pre lansiranja)**
1. ~~Previsoke sekcije (odeljak 2)~~: urađeno 28.11. (`notes/telefon-sekcije-posle-2026-11-28/`).
2. Glavni domen: `www.nues.agency` ili `nues.agency`. Predlog je www; sve je već pripremljeno za www.
3. Webflow Integrations stranica: predlog je da ostane draft dok se ne napišu vodiči, a `/integrations` ide na `/resources`.
4. Tekstovi nove Let's talk forme (copy nije finalan).
5. Privacy Policy:
   - rečenica da se ono što posetilac unese u formu čuva u Google tabeli i pre slanja (ja pišem predlog);
   - datum „Last updated: Oct 19, 2026“ na Privacy i Terms ažurirati pri lansiranju.
6. Aeonik licenca (CoType): proveriti koja je licenca kupljena. Standardni web ugovor dozvoljava online samo njihove WOFF fajlove, a sada je OTF (`MANUAL_TASKS.md` 12).
7. FAQ: 30 odgovora i 4 otvorena pitanja čekaju tim (`notes/nereseno.md`). Posle toga ide FAQPage schema na 6 stranica.

**B. Forma na nalozima firme (pre lansiranja)**
1. Cal.com nalog firme i događaj od 30 minuta. Pošalješ mi korisničko ime, ja menjam `data-cal-link`.
2. Google tabela leadova na nalogu firme (skripta v3, „Anyone“). Pošalješ mi novi `/exec` link, ja ga menjam i proveravam da stiže red.
3. Jedno pravo zakazivanje kroz novu formu, pa otkazati termin.
4. Webflow → Forms: na koju adresu stižu prijave i koliki je mesečni limit plana.
5. U Designer-u na formi „Book a call“: tekst poruka o uspehu i grešci i veza labela sa poljima (API je to odbio).

**C. Tim i sadržaj**
1. ~~Post „Nues is officially certified Webflow partner“ je i dalje draft (404).~~ Objavljen 28.11. na staging, ista adresa kao na starom sajtu, dodat u ručni sitemap (43 adrese). Naslov na stranici ima grešku iz originala („officialy“); adresa mora da ostane takva, a naslov može da se ispravi ako tim odobri.
2. Flow Conf post: slika za deljenje u JPG ili WebP umesto AVIF.
3. Slike za deljenje (OG) za glavne stranice (dizajner).
4. „Stat 1“ brojke za Intaker, Harper, LaSalle, Biotech i Hypersonix.
5. Bolji logo fajlovi za LaSalle, Sustain i Hypersonix.
6. Vodiči za integracije.
7. Screenshotovi projekata ponovo kroz Webflow, da Webflow napravi manje verzije za telefon (`MANUAL_TASKS.md`, Performanse).

**D. Dan lansiranja (ručno u Webflow-u, redom)**
1. Plaćeni plan.
2. Domen.
3. Global canonical.
4. Sitemap: 43 adrese u `webflow-assets/seo/sitemap-manual.xml`, ili automatski bez 5 case stranica bez studije.
5. robots.txt.
6. 301 preusmeravanja: 6 starih adresa i 5 projekata bez studije. Za Flow Conf post 301 više ne treba, jer je objavljen.
7. Adresa za prijave sa formi.
8. Objava.

Detalji su u `MANUAL_TASKS.md` i u dokumentu za lansiranje.

**E. Odmah posle lansiranja**
1. Moja automatska provera: svih 42 adrese, sitemap, robots i 301.
2. Search Console: poslati sitemap. Bing: uvoz iz Search Console-a.
3. GA4: filter Hostname = www.nues.agency.
4. Probna prijava na sve forme.
5. LinkedIn Post Inspector.
6. Ručno u pregledaču:
   - Vimeo recenzije;
   - Careers piramida;
   - pločice na 404;
   - spoljni linkovi koje ja ne mogu da proverim (194).
7. PageSpeed na pravom domenu: SEO prelazi iz 66.

**F. Odloženo ili po želji (ne blokira lansiranje)**
- Slack ili mejl obaveštenja za leadove.
- Praćenje pravog izvora posete.
- ~~Brisanje 10 neiskorišćenih stilova stare forme.~~ Urađeno 28.11. (CHANGELOG).
- GA4 da ne radi na staging adresi.
- llms.txt (posle konačnog copy-ja).

**Tvoje odluke da se ne radi:**
- cookie banner;
- GA4 kasnije učitavanje;
- slike na Blogu i blog postovima ostaju gde jesu;
- font ostaje;
- red „What you pay“ na Pricing;
- kontrast sitnih sivih tekstova;
- fade na case hero-u, osim Ballerine (samo klizanje).
