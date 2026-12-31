# MANUAL_TASKS (radi se ručno u Webflow-u, Search Console-u i GA4)

Ažurirano: 10.11.2026 (faza 0). Webflow API na ovom planu ne može: 301 preusmeravanja i robots.txt (samo Enterprise,
greška `not_enterprise_plan_site`), sitemap kontrole po stranici (403) i podešavanja sajta (global canonical, auto sitemap).
Putanje u meniju proverite u trenutnom Webflow interfejsu. Nazivi se ponekad menjaju.

## Dva nova bloga (30.12.2026): pre objave na www
Uneta su i objavljena samo na staging. Detalji u CHANGELOG-u 30.12.
- [ ] **Thumbnail slika za oba posta** (CMS → Blogs → post → Thumbnail Image, sa alt tekstom). Bez nje je ispod naslova prazan tamni okvir, kartica na /blog nema sliku, a deljenje na LinkedIn/X nema sliku (og:image prazan).
- [ ] Po želji promeniti datum (polje Date, sada 30.12.2026) i uključiti „Featured“ prekidače ako postovi treba da budu na Home ili Resources.
- [ ] **Objava**: ako cookie settings v2 još ne ide na www („Ne još“), ne objavljuj ceo sajt. Objavi samo stavke: CMS → FAQs → označi 10 novih pitanja (spisak u `notes/blogs-2026-12-30/created-ids.md`) → Publish; zatim CMS → Blogs → označi 2 posta → Publish. FAQ stavke moraju da budu objavljene, inače je FAQ blok na www prazan. Ako cookie v2 može na www, običan Publish celog sajta objavljuje sve zajedno.

## Cookie banner i Cookie settings (04.12.2026)
Napravljeno na stagingu. Detalji u CHANGELOG-u 04.12.
- **Tekst na odobrenje, pa pravni pregled pre lansiranja**: banner (EU i SAD), prozor „Cookie settings“, stranica Cookie Policy i rečenica u Privacy Policy. Copy nije finalan.
- **Izgled (Pajo)**: banner i prozor su na dnu komponente Footer (`cookie-banner_component`, `cookie-modal_component`), pa važe na svim stranicama.
  - Obe klase imaju `display: none`, a kod ih prikazuje. Da bi ih video u Designer-u, privremeno stavi `display: block` (banner) ili `flex` (prozor), pa vrati na `none` pre objave.
  - Ne brisati i ne menjati atribute `data-cookie` i `data-cookie-region` na elementima. Po njima radi kod.
  - Dugmad su `<button>` elementi; klase `cookie-button` i `cookie-button is-primary` mogu da se menjaju slobodno.
- **Posle prelaska na pravi domen**: jednom proveriti banner iz EU i iz SAD (Claude može Playwright-om). Prepoznavanje zemlje (`/cdn-cgi/trace`) već radi i na www.nues.agency.
- **Novi alat koji postavlja kolačiće** (Hotjar, LinkedIn ili Meta piksel, chat…): mora da ide kroz pristanak i u Cookie Policy. GA4 ostaje u Webflow integraciji; ako se ikad prebaci na Google Tag Manager, kod za pristanak treba prilagoditi.

## Nova tabela leadova (23.12.2026, tvoje „aj da napravimo novi dokument koji će od sad beležiti“)
Urađeno: Luka napravio tabelu sa skriptom („Untitled spreadsheet“, luka@nues.agency, https://docs.google.com/spreadsheets/d/1skjBKwv-FAf_aT2gYxHur5r0O1Nt5tDoP0haNPGxvM0/edit), deploy „Anyone“. Link skripte je na formi i na www (objavljeno 23.12.) i radi.
- [x] Preimenovati „Untitled spreadsheet“ u „Nues Leads“ (urađeno 23.12.).
- [ ] Danilo: potvrditi da je stigao mejl za test termin sreda 30.12. 21:30 („TEST - Nues website test“), Termin ostaje zakazan (tvoja odluka 23.12.); Danilo ga otkazuje kad hoće, iz Cal.com-a ili iz mejla.
- [ ] Obrisati probne redove u „Nues Leads“: sve sa imenom „Test (Claude…)“ ili „TEST - …“ i 3 reda koji imaju samo email hello@nues.agency (23.12. 20:00–20:07). Pravih leadova među njima nema.
- [x] Prazna tabela „Nues Leads“ koju je Claude napravio: premeštena u otpad 23.12. (tvoje „ajde da staru tabelu obrišemo, da ostavimo samo novu“).
- [ ] Po želji podeliti tabelu sa Danilom (Share). Slack obaveštenja i dalje nisu uključena.
- [ ] Staru „Nues Leads (test)“ briše Danilo (vlasnik; Drive konektor nema dozvolu): Drive → desni klik → Move to trash. U njoj su samo probni redovi iz novembra. Od 23.12. www šalje u novu tabelu, pa brisanje stare ništa ne kvari.

## Tabela leadova ne prima podatke (otkriveno 23.12.2026)
Skripta tabele (`data-lead-url` na formi Let's talk, isti link na www i stagingu) na probni unos 23.12. dva puta vraća `error`, a tabela „Nues Leads (test)“ (vlasnik sada danilo@nues.agency) nije menjana od 22.11. U Webflow-u od lansiranja postoje 2 prijave preko forme (18. i 19.12.), a u tabeli ih nema. Prijave u Webflow-u (Forms → Book a call) i zakazivanje u Cal.com-u rade normalno; ne čuva se samo tabela (ko je stao u formi i ko je zakazao).
1. Vlasnik tabele (Danilo) ili Luka otvori tabelu → Extensions → Apps Script → levo „Executions“ → otvori jedan neuspeli `doPost` → kopira tekst greške i pošalje Claude-u (bez lozinki).
2. Ako je greška o dozvoli ili pristupu: vlasnik tabele napravi novi deploy (Deploy → New deployment → Web app, Execute as: Me, Who has access: Anyone) i pošalje novi link koji se završava na `/exec`. Claude ga upisuje u `data-lead-url`, objavljuje staging, proverava jednim probnim unosom, pa na tvoje „da“ i www.
3. Ako je greška u kodu: Claude ispravlja `webflow-assets/lead-capture/leads-apps-script.gs`, a vlasnik nalepi novu verziju (Deploy → Manage deployments → olovka → New version).

## Lead tabela za Let's talk formu (proba, 21.11.2026)
Na luka@nues.agency nalogu, jednom (oko 5 minuta). Ceo kod je u `webflow-assets/lead-capture/leads-apps-script.gs`.
1. Otvoriti novu Google tabelu (sheets.new), nazvati je „Nues Leads (test)“.
2. Extensions → Apps Script. Obrisati sve, nalepiti kod iz fajla, Save.
3. Deploy → New deployment → tip „Web app“. Execute as: Me. Who has access: Anyone. Deploy.
4. Authorize access: izabrati nalog, Advanced → Go to … (unsafe) → Allow. Upozorenje stoji jer je skripta tvoja, a nije objavljena aplikacija.
5. Kopirati „Web app URL“ (završava se na /exec) i poslati ga Claude-u. On ga upisuje u `data-lead-url` na `.lt-form` i objavljuje staging.
- Ako u koraku 3 nema opcije „Anyone“, Google Workspace podešavanje firme to ne dozvoljava. Tada treba lični Gmail nalog ili da admin dozvoli.
- Urađeno 21.11.: tabela i deploy („Anyone“), link upisan u formu na stagingu.
- **Slack obaveštenja: ODLOŽENO (21.11., tvoja odluka, jer može da treba admin za Slack aplikaciju). Skripta v4 je spremna, bez webhook-a ne radi ništa.** Kad dođe na red: na api.slack.com/apps → Create New App → From scratch („Nues Leads“, workspace Nues) → Incoming Webhooks → On → Add New Webhook to Workspace → #leads-test → Allow → kopirati Webhook URL. U Apps Script → Project Settings → Script Properties dodati `SLACK_WEBHOOK_URL` = taj URL (ne slati ga nikome). Za brzu probu i `ABANDON_MINUTES` = 2. Nalepiti skriptu v4, Save, Deploy → Manage deployments → New version, pa u tabeli **Nues → Turn on Slack alerts**.
  - 23.12.2026: i dalje samo opcija (tvoje „ovo ostavljamo samo kao opciju, nećemo još ništa praviti“). Skica nivoa 1–3: `notes/slack-app-2026-12-23/sketch.png`. Skripta sada radi u tabeli „Nues Leads“ (Luka), pa se Script Properties dodaju tamo.
- **Zameniti skriptu verzijom v3** (`leads-apps-script.gs`, uključuje i v2): Apps Script → obrisati sve, nalepiti novi kod, Save → Deploy → Manage deployments → olovka → Version: New version → Deploy. Link ostaje isti.
- Posle toga osvežiti tabelu: u meniju se pojavi **Nues → Tidy up the Leads sheet** (prvi put Google može ponovo tražiti dozvolu). Tabela se sredi i sama pri sledećem unosu iz forme.
- Pre pravog lansiranja: rečenica u Privacy Policy da se podaci iz forme čuvaju i pre slanja (šalje se na odobrenje).


## ~~Fontovi sa našeg servera (25.11.2026, tvoje „Da, sada“), tvoj korak~~ urađeno 25.11.
Google verzije obrisane, staging objavljen i proveren. Na telefonu je sporije zbog GA4 (ne zbog fontova), detalji i brojke u CHANGELOG-u 25.11. Čeka tvoju odluku.

## Novi projekat u Our Works: screenshot i za telefon (25.11.2026)
Uz „Full page screenshot“ (1200 px) popuni i **Full page screenshot (mobile)**: ista slika, 640 px širine, WebP oko 75% kvaliteta (oko 150 KB). Bez nje sajt radi, ali telefon preuzima veliku sliku. Shiftolic je u draftu: kad ga objavite, njegova mala slika ide uživo sama.

## Performanse, odloženo (22.11.2026)
- **Aeonik u WOFF2:** sada je OTF (3 težine po ~60 KB na svakoj stranici). Pre konverzije proveriti licencu za Aeonik (CoType) da li dozvoljava WOFF2 za web. Kad je potvrđeno, Claude konvertuje i menja fajlove na istim font zapisima (isti izgled).
- ~~Geist i Instrument Serif kao sopstveni fontovi~~: u toku od 25.11. (vidi gore).
- **Per page CSS i Asynchronously load JS** (Site settings → Publishing → Advanced): probati posebno, uz poređenje svih stranica pre i posle.
- **Snimci sajtova u Our Works ponovo kroz Webflow (23.11.2026), najveća ušteda za Home na telefonu.** Webflow pravi manje verzije slike (500, 800, 1080 px) samo kad se slika ubaci kroz Webflow interfejs. Ovi snimci su ušli preko API-ja, pa svaki uređaj, i telefon, skida pun fajl (Ballerine 451 KB, Shiftolic 251 KB na Home-u). Kako: sačuvaj fajl sa linka ispod, pa u Webflow-u CMS → Our Works → stavka → polje **Full page screenshot** → zameni sliku tim fajlom (Upload), Save, i reci mi da objavim i proverim. Ako Webflow prepozna isti fajl i ne napravi verzije, napraviću ti kopije sa sitnom razlikom u kodiranju (isti izgled).
  - Prioritet (Home): Ballerine `https://cdn.prod.website-files.com/6aba6bc07d6279b4b5617719/6af66906e51f9446481530f7_ballerine-home-full-1200.webp`, Shiftolic `https://cdn.prod.website-files.com/6aba6bc07d6279b4b5617719/6af6691dc581cc6d569fa7f0_shiftolic-home-full-v2-1200.webp`
  - Ostali (Resources, case stranice, Our Work): Biotech `…/6af6691dc581cc6d569fa7ed_biotech-home-full-hq-1200.webp`, LaSalle `…/6af745d7ccc5ab40a4283096_lasalle-home-full-hq-1200.webp`, Hypersonix `…/6af6691dc581cc6d569fa7fe_hypersonix-home-full-hq-1200.webp`, Harper `…/6af6691dc581cc6d569fa7e7_harper-home-full-hq-1200.webp`, Intaker `…/6af66943c046d8a6b4d8b157_intaker-home-full-v2-1200.webp`, TrakPro `…/6af6691dc581cc6d569fa7f9_trakpro-home-full-v2-1200.webp`, Veyor `…/6af6691ec581cc6d569fa824_veyor-home-full-v2-1200.avif`, Sustain `…/6af6691dc581cc6d569fa7ea_sustain-home-full-hq-1200.webp` (`…` = `https://cdn.prod.website-files.com/6aba6bc07d6279b4b5617719`)
  - Isto važi za 2 slike blog postova na Resources (polje glavne slike): `sanity-vs-webflow-share.webp` i `source-by-webflow-share.webp`.
## Pri lansiranju: LANSIRANO 04.12.2026 (www.nues.agency na novom sajtu, provereno, vidi CHANGELOG)
**Posle lansiranja ostaje:** Search Console (ponovo poslati sitemap, pratiti Pages izveštaj 1–2 nedelje), Bing uvoz, GA4 Realtime; za nekoliko dana stari projekat: izvesti stare prijave sa formi, uključiti zabranu indeksiranja njegove webflow.io adrese, otkazati njegov plan. Iz polja robots.txt može da se obriše red `Sitemap:` (Webflow ga dodaje sam).
**Odluke 04.12.2026 (Luka):** Cal.com na nalogu firme se pravi posle lansiranja; do tada zakazivanje ide preko Lukinog naloga. **23.12.2026:** forma prebačena na Danilov događaj `danilos/30min` (na www od 23.12.). Lukin nalog ne gasiti dok ne prođu termini koji su na njemu već zakazani. Forme rade i ne treba ih probati. Cookie banner ide live ovakav, a menja se kasnije ako zatreba.
**DNS 04.12.2026:** nues.agency i www.nues.agency već pokazuju na Webflow (198.202.211.1, trenutna adresa iz Webflow uputstva), jer je i stari sajt na Webflow-u. Pri prebacivanju A i CNAME se verovatno ne menjaju; novi sajt može da traži TXT `_webflow` (`one-time-verification=…`). MX i ostali zapisi za mejl se ne diraju. Redosled: domen se skida sa starog sajta, dodaje na novi (glavni www.nues.agency), robots.txt za pravi domen, objava. Stari projekat se ne briše (rezerva); posle nekoliko dana izvesti stare prijave sa formi, uključiti zabranu indeksiranja njegove webflow.io adrese i otkazati njegov plan.
1. ~~**Plaćeni site plan.**~~ **Kupljen 04.12.2026.** Provereno na stagingu: sitemap.xml postoji, bedža „Made in Webflow“ nema, robots.txt na webflow.io je i dalje `Disallow: /`.
   - **Forme (Site settings → Forms):** od 04.12. prijave sa svih formi idu na hello@nues.agency (podesio Luka). Ostaje: jedna probna prijava da se vidi da mejl stiže (Webflow upozorava da filteri ponekad blokiraju adrese tipa info@ i hello@) i podatak koji je plan kupljen, zbog mesečnog limita prijava.
2. ~~**Site settings → SEO → Global canonical tag URL**~~ **Urađeno 04.12.2026** (upisao Luka): `https://www.nues.agency`. Posle objave stagingu svih 44 stranica iz sitemap-a ima tačno jedan canonical, `https://www.nues.agency` + putanja.
3. **Site settings → SEO → Sitemap**: ~~ručni sitemap~~ **rešeno 04.12.2026 na plaćenom planu**: Auto-generate sitemap ostaje **uključen**, ništa se ne lepi.
   - Ja sam kroz API isključio iz sitemap-a 5 case stranica bez studije (Biotech, Harper, Hypersonix, Intaker, LaSalle). Automatski sitemap na stagingu sada ima 44 adrese, iste kao `webflow-assets/seo/sitemap-manual.xml` (fajl ostaje samo kao rezerva).
   - Na pravom domenu Webflow sam upisuje adrese sa www.nues.agency.
   - **Održavanje:** novi blog post ili case sa studijom ulazi u sitemap sam. Kad jedan od tih 5 projekata dobije studiju, javi mi: vraćam ga u sitemap i brišem njegov 301 (tačka 5).
   - Novi projekat u Our Works **bez** studije (samo kartica) takođe sam ulazi u sitemap: javi mi da ga isključim, kao ovih 5.
4. **Site settings → SEO → Indexing**: na webflow.io subdomenu ostaviti zabranu indeksiranja (sada `Disallow: /`, ispravno).
   Za produkciju: robots.txt koji dozvoljava indeksiranje i navodi sitemap.
5. ~~**Site settings → Publishing → 301 redirects**~~ **Urađeno 04.12.2026** (upisao Luka, svih 11 iz tabela ispod; Webflow je prihvatio i 5 adresa koje postoje na sajtu). Na stagingu svaki vraća 301 na tačnu adresu. Skripta u Our Works Template-u ostaje kao rezerva. Kad projekat dobije studiju, briše se njegov red i ovde i u Webflow-u. Spisak:
   | Stara adresa | Nova adresa |
   |---|---|
   | /services/main | /services |
   | /services/nues-launch | /services/design-development |
   | /services/nues-build | /services/webflow-development |
   | /services/nues-plus | /services/growth |
   | /services/nues-seo | /services/seo-aeo |
   | /integrations | /resources (tvoja odluka 28.11.2026: sajt se lansira bez integracija; kad se vodiči napišu i stranice objave, menja se na /webflow-integrations) |

   **Dodato 27.11.2026, 5 projekata bez studije** (tvoje „uradi 1 i 2“). Sada ih na sajt klijenta šalje skripta u head kodu Our Works Template-a (stranica je noindex, a od 27.11. ima naslov „Harper | Nues“ i opis „Harper, a client website by Nues.“). Pravi 301 je bolji, jer ga prepoznaju i Google i alati za proveru sajta:
   | Stara adresa | Nova adresa |
   |---|---|
   | /our-work/biotech-innovations | https://www.biotechinnovationsag.com/ |
   | /our-work/harper | https://harperinsure.com/ |
   | /our-work/hypersonix | https://hypersonix.com.au/ |
   | /our-work/intaker | https://intaker.com/ |
   | /our-work/lasalle-agri | https://www.lasalleagri.com/ |

   - Adrese su iz polja Website link u CMS-u (27.11.). Ako se link u CMS-u promeni, promeniti i ovde.
   - Ove stranice postoje u CMS-u (kartice ih koriste), pa na plaćenom planu prvo proveriti da li Webflow prihvata 301 za adresu koja postoji i za adresu na drugom domenu. Ako ne prihvata, ostaje skripta (radi i sada). Javi mi i ja proverim posle objave.
   - Kad projekat dobije napisanu studiju (Case title), njegov red se briše odavde.

   Izmena 23.11.2026: Flow Conf post je objavljen na novom sajtu (staging 200), pa za njega ne treba redirect, a u ručnom sitemap-u je sada 42 adrese. Post „Nues is officially certified Webflow partner“ (/blog/nues-is-officialy-certified-webflow-partner) je 23.11. prebačen u Blogs CMS sa istim slug-om, kao **draft** (item `6b04c3054f7d242dfc40c598`), pa ni za njega ne treba redirect.
   ~~Ostaje: neko iz tima pregleda draft u CMS-u i objavi ga~~ **Urađeno 28.11.2026:** post je objavljen na staging (tvoje „možemo li da dodamo ovaj blog post“), adresa je ista kao na starom sajtu pa redirect ne treba; dodat je u ručni sitemap (sada 43 adrese).

   Provereno 17.11.2026: sitemap starog sajta (www.nues.agency/sitemap.xml) ima 40 adresa. Njih 34 postoje na novom sajtu
   sa istom putanjom (Home, About, Let's talk, Our work i 5 case studija, Blog i 20 postova, Resources, Privacy, Terms)
   i za njih ne treba redirect, jer domen ostaje isti. Ostalih 6 su u tabeli iznad. /services/main i /services/nues-seo
   nisu u sitemap-u starog sajta, ali ostaju u tabeli za svaki slučaj. Ceo spisak sa statusima:
   `notes/301-mapa-2026-11-17.md`.
6. **Google Search Console**: verifikacija domena (DNS TXT), slanje sitemap-a. **Bing Webmaster Tools**: uvoz iz GSC-a.
   - Provereno 22.11.: GSC je već povezan za stari sajt. Ni stari (www.nues.agency) ni novi sajt nemaju `google-site-verification` meta tag, pa je verifikacija preko DNS-a (Domain property) ili preko GA taga. Oba ostaju posle prelaska. Proveriti u GSC → Settings → Ownership verification.
   - Posle prelaska u istom GSC property-ju: poslati novi sitemap, pratiti Pages/Indexing i 301 iz `notes/301-mapa-2026-11-17.md`. Glavna adresa ostaje www.nues.agency (nues.agency → 301 → www, kao sada).
   - GA4: novi sajt već ima isti GA4 kao stari (`G-NNTMD9FV5D`, isti način učitavanja, dva puta), pa istorija ide dalje bez prebacivanja. Posete sa stagingu (webflow.io) takođe idu u isti GA4: u izveštajima filtrirati po Hostname = www.nues.agency.

## Sada (van SEO faza)
7. **[ODLOŽENO 12.11.: integracije su u draftu dok se ne napišu]** **Uključiti stranice pojedinačnih integracija** (`/integrations/<slug>`). Šablon „Integrations Template“ postoji i nije draft,
   ali ga Webflow ne objavljuje (`shouldPublish: false`), pa je /integrations/webflow-salesforce-integration na stagingu 404.
   Linkovi „See the case studies“ na karticama Webflow Integrations stranice vode tamo. API ovo podešavanje ne menja.
   Klik-putanja (proverite nazive u trenutnom interfejsu):
   - Designer → **CMS** panel → kolekcija **Integrations** → ikonica podešavanja (zupčanik) → opcija za collection/template
     stranice (**Collection pages / Template page**) → uključiti → Save.
   - Ako tamo nije: **Pages** panel → **CMS Collection pages → Integrations Template** → zupčanik → proveriti da stranica nije
     isključena iz objave.
   - Zatim Publish samo na webflow.io i otvoriti /integrations/webflow-salesforce-integration (treba 200, ne 404).
   Napomena: Salesforce stavka nema napisan sadržaj (polje Content), pa će stranica biti skoro prazna dok se vodič ne napiše.

## SEO korak 3, brzina na mobilnom (dodato 13.11.)
Fajlovi su u repou, u `webflow-assets/perf/manual/`, a dobio si ih i kao zip. Sve se radi na staging-u.
Nazive menija proverite u trenutnom Webflow interfejsu.

8. **[PRESKOČENO 13.11., tvoja odluka: ne radimo]** **Fontovi: ukloniti Google skriptu koja blokira prikaz** (`webfont.js`, plus još dva Google servera na svakoj stranici).
   - **Site settings → Fonts → Custom fonts → Upload**: `fonts/Geist-Variable-latin.woff2`.
     - Ime porodice (family) mora biti tačno **Geist**.
     - Ako Webflow pita za težine, to je promenljiv font 100–900, stil Normal.
     - Font display: **Swap**.
   - Tek zatim, u istom tabu, u delu **Google Fonts** ukloniti **Geist** i **Instrument Serif**.
     - Instrument Serif se ne koristi ni u jednom tekstu na sajtu, a sada se preuzima na svakoj stranici.
   - Save, pa mi javi „fontovi gotovi“. Ja proverim:
     - da u HTML-u više nema `webfont.js`;
     - da je tekst isti do piksela (lokalni test sa ovim fajlom je to već pokazao na 4 stranice);
     - i onda objavim.
   - Geist je pod licencom SIL OFL 1.1 (dozvoljeno samostalno hostovanje). Licenca je u `fonts/Geist-OFL-LICENSE.txt`.
9. **[URAĐENO 13.11., provereno na stagingu]** **Service Cases, dve teške slike** (na sve 4 servisne stranice):
   - `svc-case-ballerine-home-full` je 1.023 KB, a nova `images/svc-case-ballerine-home-full-1200.webp` ima 450 KB.
   - `svc-case-shiftolic-home-full` je 431 KB, a nova `images/svc-case-shiftolic-home-full-1200.webp` ima 242 KB.
   - Izgled je isti (1200 px je i dalje 2× najšira veličina prikaza).
   - Dovoljno je da ih ubaciš u **Assets** panel i javiš mi. Ja ih zamenim u 6 okvira (po 3 u Ballerine i Shiftolic redu) i objavim.
   - Webflow API ne dozvoljava da ja upload-ujem fajl.
10. **[URAĐENO 13.11., provereno na stagingu]** **LaSalle Agri, „Full page screenshot“**:
    - Webflow je odbio izmenu preko API-ja dva puta („Missing fields“, bez objašnjenja).
    - CMS → **Our Works** → **LaSalle Agri** → polje **Full page screenshot** → zameni sliku sa `images/lasalle-home-full-hq-1200.webp` (594 KB umesto 1.019 KB) → Save.
    - Alt tekst ostaje „LaSalle Agri home page“.
11. **[PRESKOČENO 13.11., tvoja odluka: ne radimo]** **Site settings → Publishing → Advanced publishing options**: uključiti **Minify HTML**, **Minify CSS** i **Minify JS** → Save.
    - Glavni CSS sajta (581 KB) sada nije minifikovan.
    - Posle sledeće objave proveravam da se ništa nije promenilo.
12. **[PRESKOČENO 13.11., tvoja odluka: ne radimo]** **Aeonik u WOFF2** (vidi QUESTIONS 18): ako postoje WOFF2 fajlovi iz licence, upload-ovati ih umesto `.otf` za težine 300, 400, 500 i 600, pod istim imenom porodice **Aeonik**.
    - **Dopuna 28.11.2026, licenca (tvoj korak: proveriti).** Javni CoType web ugovor (Web Licence, „cotype-eula-webfonts-sep-26.pdf“ sa cotypefoundry.com/licensing) kaže: „You MAY only put online and/or link to the WOFF file formats provided by CoType Foundry. You MAY NOT put online and/or link to any other file format, including, but not limited to, TrueType or OpenType.“ i „You may not … convert into another font format, … add or subtract any glyphs …“.
    - Sajt sada učitava Aeonik kao `.otf` (`aeonik-regular.otf`, `aeonik-medium.otf`, `aeonik-semibold.otf`, …). Ako je vaša licenca ovaj standardni web ugovor, online smeju samo WOFF fajlovi koje daje CoType. Proveriti kod onoga ko je kupio font koju licencu imate (desktop, web, stariji ili poseban ugovor).
    - Posledica za brzinu: izbacivanje nekorišćenih znakova (subset) nije dozvoljeno ovim ugovorom, pa to ne radim. Izmereno lokalno samo radi procene, ništa nije postavljeno: subset bi bio ~25–41 KB po težini umesto ~60 KB.

## SEO korak 4, tehnički SEO (dodato 13.11.)
13. **Slike za deljenje (og:image): pravi dizajner** (tvoja odluka 13.11, potvrđena 14.11).
    - Moje verzije od 13. i 14.11. (`webflow-assets/perf/manual/og/`, `webflow-assets/og-v2/`) se ne koriste.
    - Plan po Aleksandru:
      - svaka glavna stranica dobija svoju sliku;
      - CMS stranice koriste svoju CMS sliku;
      - ostale (Privacy, Terms, 404) jednu univerzalnu.
    - Kad slike budu gotove, ubaciti ih u **Assets** i javiti mi. Ja ih vezujem za stranice preko API-ja.
    - Napomena za CMS stranice: sadašnje CMS slike koje se koriste za og:image su AVIF, a LinkedIn AVIF verovatno ne prikazuje. Za njih treba JPG ili PNG.
14. **[URAĐENO 13.11., provereno na stagingu]** **Linkovi ka blog postovima u sirovom HTML-u** (sada `href="#"`; posetiocima ih ispravlja skripta, a crawleri bez JavaScript-a ih ne vide):
    - Webflow API ne može da poveže link sa „trenutnom stavkom“ kolekcije, pa se to radi u Designer-u.
    - Za svaki od 3 elementa: izabrati link → **Link settings** → **Collection page** → **Current Blogs** (ili slično, zavisi od interfejsa).
    - Elementi:
      - **Blog** stranica, istaknute kartice na vrhu (klasa `ins-featured_card`);
      - šablon **Blogs Template**, kartice „povezani postovi“ pri dnu (klasa `blog-card_component`);
      - **Resources**, lista postova (klasa `res-post`).
    - Posle toga mi javi, pa proverim sirovi HTML.
    - Linkove ka case stranicama (Our Work, Resources, „sledeći projekti“) ostavljamo kako jesu:
      - prazne case stranice već dobijaju noindex i šalju posetioca na sajt klijenta (head kod šablona Our Works);
      - pravi link bi crawlerima bez JavaScript-a pokazao baš te prazne stranice.

## Kasnije faze
Biće dopunjeno u fazama 4–6 (sitemap izuzeci po stranici…).
