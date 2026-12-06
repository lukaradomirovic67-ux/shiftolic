# Foresight izveštaj 06.12.2026: šta je tačno, šta nije, šta radimo

Izvor: Foresight (askforesight.ai) izveštaj i prezentacija za www.nues.agency, 06.12.2026. Ukupno 62/100 (dostižno 71), 46 nalaza, 14 visokog prioriteta. Foresight je pročitao 19 od 51 stranice.

## Ocene po oblastima
| Oblast | Ocena |
|---|---|
| Metadata i tehnička osnova | 100 |
| Social proof i kredibilitet | 86 |
| SEO i AEO | 78 |
| Struktura sajta | 78 |
| Diferencijacija | 76 |
| Konverzija | 71 |
| Doslednost brenda | 58 |
| Analitika i praćenje | 33 |
| Pozicioniranje | 29 |
| Ciljna publika | 15 |

Tehnički deo je odličan. Niske ocene su za poruku sajta (kome se obraćamo i zašto baš mi) i za merenje konverzija.

## Važno o podacima
GA4 podaci u izveštaju su za period 07.09.–05.12.2026, dakle skoro sve sa starog sajta. Uz to je i staging slao posete u isti GA4 (naše probe i testovi). Brojke o angažovanosti (npr. /services 12,5%) i putanjama (početna 670 sesija) zato ne opisuju novi sajt. Search Console podaci su takođe većinom iz vremena starog sajta. Ove nalaze ponovo gledamo za 4–6 nedelja, sa filterom Hostname = www.nues.agency.

## Provereno na sajtu: netačno ili delimično tačno
- **„Nema consent platforme, analitika nije blokirana pre pristanka“: netačno.** Sajt ima naš cookie banner sa Google Consent Mode-om. U EU, EEA, UK i Švajcarskoj GA4 ne šalje ništa pre „Accept“; u ostalim zemljama, po dizajnu, samo obaveštenje. Foresight je verovatno merio iz SAD. Posebna platforma ni tag manager nisu potrebni.
- **„Orphan stranice“ /services/nues-build, nues-launch, nues-plus:** to su stare adrese koje rade 301 na nove servisne stranice. Tako i treba.
- **/our-work/pythagora:** to je case u CMS-u koji je draft i nikad nije objavljen, pa adresa daje 404. Foresight ju je verovatno našao u Search Console-u. Radnja samo ako tim želi da ga objavi.
- **„Ista Flow Conf kartica 4 puta na Resources“:** posetioci to ne vide. Na /resources postoji skrivena sekcija (display none) sa 4 iste kartice; Google i AI je čitaju iz HTML-a. Rešenje: obrisati skrivenu sekciju (postojala je pre nas, treba odobrenje).
- **„Samo jedna detaljna case studija (Veyor)“: netačno.** Postoji 5 napisanih: Ballerine, Shiftolic, Sustain, TrakPro, Veyor. Foresight je otvorio samo Veyor. Tačan deo: „+214% demo requests“ (Intaker) je istaknut, a studije nema; na Our Work ima oko 10 kartica „Launching soon“.
- **„12 stranica nema CTA na kraju“: delimično.** Početna, /services i /pricing se završavaju pozivom na razgovor. /about, /our-work, case studije, /blog i /resources se završavaju bez poziva (osim dugmeta u meniju).
- **„Forma ima 18 polja“:** broji sva polja iz sva 4 koraka zajedno; posetilac ih vidi korak po korak. Ideja da se kraće popuni pre izbora termina ostaje za razmatranje.

## Tačno: radim ja, bez promene izgleda i teksta
1. **GA4 konverzije (ocena 33):** forma i zakazivanje sada ne šalju nijedan događaj u GA4, zato je „0 key events“. Dodajem događaj pri poslatoj formi i pri zakazanom pozivu (poštuje cookie pristanak); ti ih u GA4 označiš kao key events.
2. **Staging da ne šalje posete u GA4** (provera adrese u kodu; bila na listi odloženog). Tako podaci ostaju čisti.

## Tačno: nacrt pišem ja, ti odobravaš (tekst)
3. **8 stranica sa niskim CTR-om u Google-u:** novi naslovi i opisi (početna, Webflow vs Wix, Webflow vs WordPress, Sanity vs Webflow, 15 Webflow apps, brisanje CMS kolekcije, redesign proces, Ballerine).
4. **Kratki odgovori na vrhu vodiča** (definicija i tabela odluke na Webflow vs Wix, koraci na vodiču za brisanje CMS kolekcije) i linkovi iz vodiča ka servisima i case studijama.

## Tačno: odluka tima / novi copy
5. **Pozicioniranje i hero početne:** jasno reći kome (predlog: B2B marketing timovi), šta (Webflow agencija: dizajn, razvoj, rast) i zašto vi. Foresight predlaže: „For B2B marketing teams that need a website they can run and scale, Nues is a Webflow agency that designs, builds, and improves complex sites with one senior team from strategy through ongoing growth.“ Ide u novi copy.
6. **Jedan naziv za dugme poziva** (sada: Book a call, Meet Your Strategist, Book a Free Strategy Call, Free Strategy Call) i jedna rečenica pored njega šta posetilac dobija (30 minuta, ko je na pozivu, šta dobija).
7. **Case studije** za projekte sa istaknutim rezultatima (Intaker +214%) i manje „Launching soon“ kartica.
8. **Testimonijali:** 8 od 15 citata nema ime, ulogu ili firmu.
9. **Poziv na razgovor na kraju** /about, /our-work, case studija, bloga i resources (skica pre izmene).

## Kasnije, veće stvari
- Imenovan sopstveni metod rada (npr. za migracije više regiona, na osnovu Veyor-a).
- Stranice po tipu klijenta (npr. „Za B2B SaaS marketing timove“).
- Besplatan alat ili procena (npr. „Webflow migration risk“ ili „growth readiness“) kao lakši prvi korak od poziva.
- Grupa sadržaja oko B2B Webflow odluka (platforma, migracija, CMS, SEO/AEO, izbor agencije).

Ne radimo: smanjenje paleta boja (dizajnerska odluka), tag manager i posebna consent platforma (nisu potrebni).
