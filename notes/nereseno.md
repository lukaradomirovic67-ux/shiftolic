# Nerešeno (napomene)

Stvari koje su namerno ostavljene kakve jesu, da se reše kasnije. Novije na vrhu.

## Za copy tim: rok za Design & Development nije isti na Pricing i Services (29.11.2026)
Nađeno pri pregledu sekcija na telefonu: Pricing (hero, tab Design & Development) kaže „3 to 5 weeks“, a Services (tabovi „Four services, one senior crew“ i „Side by side“) „6 to 8 weeks“. Copy nije finalan, pa ne diram; neka tim izabere jedan rok.

## Slike na case stranicama i Our Work ostaju kakve jesu (28.11.2026)
Tvoja odluka: „nemoj dirati ovo, zaboravi“. Ne radi se:
- kartice „sledeći projekat“ na dnu case stranica (Our Works Template) i dalje na telefonu skidaju snimak od 1200 px (na Ballerine oko 1,1 MB; sa poljem od 640 px bilo bi oko 0,4 MB);
- slika u tabovima na Our Work (2400 px, 96 KB) i slike u slajderu (48–60 KB).

## Biografija autora na blog postovima ostaje skraćena na 3 reda (28.11.2026)
Tvoja odluka: „biografiju ne diraj, ostaje kako jeste“. Na svih 23 posta bio (`bp-author_bio`) ostaje odsečen na 3 reda, bez „više“. Skica predloga koji nije usvojen: `notes/skica-bio-2026-11-28/`.

## Privacy Policy: rečenica o tabeli leadova ide sa novim copy-jem (28.11.2026)
Tvoja odluka: „nemoj to menjati sada, za koji dan će se pisati copy pa će se i to preći“. Predlog teksta: `notes/privacy-predlog-2026-11-28/README.md`.

## Flow Conf post: slika za deljenje ostaje AVIF do lansiranja (28.11.2026)
Tvoja odluka: „b“. Slika posta „From Guests to Sponsors“ je AVIF, a LinkedIn AVIF verovatno ne prikazuje. Zamena WebP-om kroz API bi telefonu za taj post slala ~120 KB umesto 32 KB (Webflow ne pravi manje verzije za slike ubačene kroz API). Posle lansiranja proveriti adresu u LinkedIn Post Inspector-u; ako se slika ne prikaže, zameniti je WebP-om (ili tim ubacuje WebP kroz Webflow, pa Webflow napravi i male verzije).

## Posle konačnog copy-ja i lansiranja (23.11.2026)
Tvoja odluka: „to sve posle copy-ja i launcha može, ove tri tačke“.

1. **llms.txt:** predlog je u `notes/llms-txt-predlog-2026-11-18.txt`. Postavlja se posle konačnog copy-ja.
2. **FAQPage schema na 6 stranica** (Services, 4 servisne, Pricing): čeka da tim potvrdi 4 FAQ odgovora (vidi niže, „FAQ odgovori su i dalje nacrt“).
3. **Datum „Last updated“ na Privacy i Terms:** na stranicama piše Oct 19, 2026, a Privacy je posle toga menjan (Cookies sekcija, Cal.com 22.11., link ka Cookie Policy 04.12.). Novi datum ide u tekst i u schema (`dateModified`) pri lansiranju.

## Case hero: snimci ostaju sa fade-in animacijom (23.11.2026)
Tvoja odluka: „Ostavi fade“. Na Ballerine-u i Shiftolic-u LCP je srednji snimak, koji Chrome računa tek na kraju fade-a: ~3,0 s na telefonu. Bez fade-a bi bilo 1,8–2,0 s. Naslov u hero-u je od 23.11. bez fade-a (samo klizanje), po tvom izboru.

## GA4 ostaje u Webflow integraciji, učitava se sa stranicom (23.11.2026)
Tvoja odluka: „Ostavi kako jeste“ (pitanje: GA4 tek posle prve interakcije posetioca).

- GA4 pravi 50–60% blokiranja na telefonu (Design & Development 640 → 250 ms bez GA4, Services 670 → 330 ms), pa ograničava PageSpeed skor na svim stranicama.
- Ostaje jer broji sve posete, i one bez ijedne interakcije. Google rangira po merenjima pravih posetilaca (LCP, INP, CLS), ne po lab skoru.

## FAQ odgovori su i dalje nacrt (20.11.2026)
Tvoja odluka: „neka ostane tako pa ćemo to menjati“.

- Na sajtu je 30 odgovora koje je Claude napisao 17.11. (Services, 4 servisne stranice, Pricing). Svi odgovori: `notes/faq-odgovori-claude-2026-11-17.md`.
- Tim treba da potvrdi ili ispravi:
  1. **„Can you work with our developers?“**: odgovor „Yes“ je pretpostavka; na sajtu nigde ne piše da radite sa developerima klijenta.
  2. **Podrška posle lansiranja**: Services kaže „30 days of support“, servisne stranice i Pricing „a week on call“. Odgovori prate svoju stranicu, pa se razlikuju.
  3. **Trajanje**: Services kaže Design & Development 6–8 nedelja i Webflow Development 4–6, a Pricing kartice 3–5 i 6–8. Odgovor na Pricing zato ne navodi brojeve.
  4. **Webflow Development stranica** prikazuje iste korake kao Design & Development (sa „Brand and copy“); odgovori tamo prate opis usluge, ne te korake.
- Kad se potvrde: FAQPage schema na tih 6 stranica (ja).

## Preskočeno 20.11.2026 (tvoja odluka)
- ~~**Dupli GA4**~~: rešeno 22.11. (tvoje „Da, ukloni“). GA4 se učitava jednom, preko Webflow integracije; kod u Head je uklonjen.
- ~~**Cookie banner i Consent Mode**~~: urađeno 04.12. na stagingu (tvoje „sve sto ti predlazes primenjuj“): banner po regionu, „Cookie settings“ na svim stranicama, Google Consent Mode v2 i stranica Cookie Policy. Google fontovi su sa našeg servera od 25.11. Tekstovi čekaju tvoje odobrenje i pravni pregled; detalji u CHANGELOG-u 04.12.
- **Pricing, tabela „How we compare“**: u koloni Nues, red „What you pay“, piše „A team shared across clients“ (tekst iz kolone za agenciju). Ostaje, uz kalkulator preporuke i „Change orders $0“ („nemoj to dirati“).
- **Geist sa našeg servera**: ne radi se (odluka od 13.11., potvrđeno 20.11.).
