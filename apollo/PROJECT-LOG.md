# Apollo Corp v2: Webflow 1:1 rebuild, projektni dnevnik

- Original: https://www.apollocorp.com (statički IIS/ASP.NET sajt, 23 strane)
- Webflow sajt: **Apollo Corp v2**, site ID `6b1c373a8f4b49b6ee1bdaa5`
- Staging: https://apollo-corp-v2.webflow.io/
- Grana: `claude/hopeful-knuth-jkr8zi`
- Standard: WCAG 2.0 AA (AODA / IASR)

## Status po koracima

| # | Korak | Status |
|---|---|---|
| 1 | Analiza / build map | Gotovo: crawl (`source/`, `build/content/`), mapa starih → novih adresa u `build/pages.json` i `build/redirects-301.csv` |
| 2 | Globalni stilovi | Varijable boja i font (Century Gothic 400/700/italic) u Webflow-u; base CSS + focus ring u Site head |
| 3 | Navbar | **Gotov i QA prošao** (komponenta `Navbar`) |
| 3 | Footer | **Gotov i QA prošao** (komponenta `Footer`, sa ACCESSIBILITY kolonom) |
| 4 | Šabloni (3) | Gotovo: (1) Početna; (2) unutrašnja strana: hero baner + `section.page-section` (20 strana, Services sa dodatnim `serv-sec` sekcijama); (3) tekstualna strana bez banera (3 AODA strane). Our Commitments zadržava svoj raspored (`cm-sec`) kao original. Svih 26 strana ima tačno 1 H1 (provereno na objavljenom stagingu) |
| 5 | Početna | **Gotova i QA prošao**: hero, sec-01, sec-02 (citati + parallax), sec-03, sec-05, footer |
| 6 | Unutrašnje strane | Gotove i QA prošle: About, Products, svih 8 kategorija proizvoda, MSDS Information, Services, Research & Development, Distribution, Mission, Our Commitments, Animal Testing, Green Initiative, Offices & Locations, Privacy, Careers, Compliance (vidi "Unutrašnje strane QA") |
| 7 | Asseti | 58 slika (WebP, max 78 KB, alt tekst) uploadovano; 39 PDF-ova uploadovano i povezano (`pdf:` ključevi u `build/assets.json`): 22 za MSDS i 17 za Compliance |
| 8 | AODA strane | Gotove i QA prošle: /accessibility (tekst iz dopisa savetnika), /accessibility-policy (HTML verzija PDF-a iz 2016), /multi-year-accessibility-plan (HTML verzija plana 2013–2018), Careers "Accommodation during Recruitment", footer kolona ACCESSIBILITY. Čeka od klijenta: potvrda email-a, plan 2026–2031, aktuelna HRS 014 (doc stavke 1–3) |
| 9 | Responsive i animacije | Cela početna: bez horizontalnog skrola na 320–1440px i zoom 200%; fade-in, carousel i parallax isključeni uz reduced motion |
| 10 | Forme | Provereno: nijedna od 23 strane originala nema formu. Jedina polja su u alatnoj traci starog PDF pregledača /ViewerJS/, koji je zamenjen direktnim PDF linkovima. Nema šta da se pravi |
| 11 | SEO | Gotovo: 26 strana, svaka sa svojim naslovom ≤60 i opisom ≤155 (`build/seo.json`), OG preuzima naslov/opis + slika `og-apollo-logo.jpg` 1200×630 (asset 6b1caf2378b25380c7d7b58f), Organization JSON-LD na početnoj. Sitemap uključen i favicon/webclip postavljeni 16. 12. (ručno u Site settings; `/sitemap.xml` ima 27 adresa) |
| 12 | 301 redirecti | Spisak gotov: `build/redirects-301.csv`, 67 redova (23 .html strane, 39 PDF putanja, /ViewerJS/, /CDFT/Dandruff, /CDFT, /news.html), pravi ga `tools/mkredirects.py`. Svi ciljevi vraćaju 200 na stagingu. API traži Enterprise plan (403 `not_enterprise_plan_site`), pa se unosi ručno (doc "Ručno u Webflow-u" 2). Provera posle objave: `python3 tools/check-redirects.py https://www.apollocorp.com` |
| 13 | Audit | Gotovo: WCAG 2.0 A/AA tabela ispod (sekcija "WCAG 2.0 AA audit"). axe-core 0 prekršaja na 27 strana × 2 širine, tastatura prošla na svih 27, validator čist osim `lang` (ručna stavka). 1.4.5 rešen 17. 12. 2026: svih 12 banera ima pravi tekst (vidi "Izmene 17. 12. 2026 (banneri") |
| 14 | Publish | Gotovo: https://apollo-corp-v2.webflow.io objavljen 12. 12. 2026, svih 27 strana vraća 200. Za apollocorp.com: plaćeni Site plan, domen, lang, sitemap, favicon i 301 lista (doc "Ručno u Webflow-u" 1–5) |

## Navbar QA (staging vs original, pixel diff)

| Prikaz | Različitih piksela |
|---|---|
| Desktop header 1440px | 0 |
| Desktop, Products dropdown (hover) | 0 |
| Desktop, Our Commitments dropdown (hover) | 0 |
| Mobilni 375px, meni zatvoren | 0 |
| Mobilni 375px, meni + podmeni otvoren | 52 / 262.500 (antialiasing strelice) |

Ispravke tokom QA-a:
- Razmak posle "Compliance" (`.sub-nav-sep.has-space`, 18.36px): original ima razmak u HTML-u.
- `.main-nav` margin-top 21px na ≤479px: original ima 1px prazan blok ispod logotipa.
- Otvoren mobilni podmeni: linkovi dobijaju padding-bottom 19px kao u originalu (webkit pravilo `li:hover a`).
- Login zadržava desnu marginu 15px ispod desktopa (u originalu `:last-child` važi samo ≥769px).
- Login link: uklonjen `rel` iz link podešavanja, jer je Webflow pravio višak `<link>` tag.
- Tranzicija menija suzena na color/border/padding, da se fokus prsten pojavi odmah.

Tastatura (testirano na stagingu, `qa/tools/kb.js`):
- Skip link je prvi Tab.
- Podmeniji i mobilni meni su prava `<button>` dugmad sa `aria-expanded` i `aria-controls`.
- Enter otvara, Esc zatvara i vraća fokus; izlazak Tab-om zatvara podmeni.
- Zatvoren mobilni meni se preskače Tab-om.

## Početna: hero slider QA

Geometrija (staging vs original, Jssor):

| Širina | Slider | Tačkice | Strelice |
|---|---|---|---|
| 1440px | 1440×300 na y=100 (isto) | 14.23px na x 692.67 / 712.88 / 733.08, y 366.27 (original 692.6 / 712.9 / 733.1, 366.3) | 41.23px na (6, 229.38) i (1392.77, 229.38) (original 41.25 na 6 / 1392.75) |
| 375px | 375×78.1 na y=114 (isto) | 3.7px na y 183.3 (isto) | 10.73px na (1.56, 147.69) (isto) |

- Pixel diff 1440px: srednja razlika 3.5/255, razlike samo u sitnom tekstu na slici (WebP naspram JPG). Na 375px: 2 piksela, ne računajući novo pause dugme.
- Ponašanje (`qa/tools/herobeh.js`):
  - Autoplay na 5 s (na 4.5 s je i dalje slajd 1, na 6 s je slajd 2); prelaz 800 ms EaseOutQuint, petlja.
  - Pauza dok je miš iznad slajdera.
  - Prevlačenje mišem ≥20px menja slajd, a 10px ne menja.
  - Pause/Play dugme menja `aria-label` i ikonicu.
  - Strelice levo/desno rade dok je fokus u slajderu.
  - Tačkice imaju `aria-current`; neaktivni slajdovi imaju `aria-hidden`.
  - `aria-live` je off dok se slajdovi vrte, a polite kad je pauzirano ili je fokus unutra.
- Reduced motion: slajder kreće pauziran, bez autoplay-a, a promena slajda je trenutna.
- Tab redosled: navbar → Pause → Previous → Next → tačkice 1–3.
- Strelice se vide na hover (kao original) i kad je fokus tastature u slajderu.

## Početna: sec-01 "Health & Wellness Products" QA

- Pozicije i veličine svih elemenata (sekcija, container, kolone, slika, H2, tekst, link) su identične originalu na 1440, 1280, 768, 600, 481 i 375px (delta 0.00px).
- Pixel diff 1440px: 31 piksel (subpikselni pomak screenshota).
- "Learn more >" je u originalu #222, a ne crven: `a:link{color:inherit}` pobeđuje `.lm-link`. Preneto 1:1.
- Link ima `aria-label="Learn more about our health and wellness products"`, koji počinje vidljivim tekstom (2.4.4).
- Dodat underline na hover (korak 9).
- Skip link ispravka: Webflow smooth-scroll je samo menjao URL. Sada skripta u Site footer premešta fokus u `<main>` (2.4.1); testirano.

## Početna: sec-02 citati + parallax QA

- Geometrija (sekcija, `.quotes`, lista, aktivni slajd, obe strelice): delta 0.00px na 1440, 1280, 768, 600 i 375px (visine 450/482/534/690).
- Pixel diff teksta i strelica na punoj pozadini: identično (razlika samo u Webflow bedžu).
- Carousel ponašanje kao Slick 1.4.1: beskonačni klonovi, 1000ms ease, klik se ignoriše dok traje animacija, drag prag 1/5 širine, bez autoplay-a. Uzorci animacije u 100/250/500/750/1100ms prate istu ease krivu; 3 brza klika i drag 100px/300px daju iste pozicije kao original.
- Parallax: matematika parallax.js v1.3.1 prepisana 1:1. Sa footerom (puna visina strane) offset slike je identičan originalu (≤0.1px) na 1440 (scroll 300/900/1500), 1280 i 768px.

## Početna: sec-03 "Private Label Services" i sec-05 "Awards & Recognition" QA

- sec-03: delta 0.00px na 1440, 1280, 768, 600 i 481px. Na 375px se razlikuje samo kutija kolone (margin-collapse), sadržaj je na istom mestu.
- sec-05: delta 0.00px na 1440, 1280, 768, 600 i 481px; pixel diff 0 na 1440 i 375px. Logotipi imaju opisni alt (npr. "Canada's Best Managed Companies 2025, 23 consecutive years, Platinum Member").

## Footer QA (komponenta `Footer`)

- Geometrija svih elemenata (logo, 4 kolone, svaka stavka i link, linija, legal, donji linkovi, LinkedIn ikonica): **identično** na 1440, 1280 i 768px; 767 i 481px ±0.1px (zaokruživanje procenata).
- Pixel diff 1440px: **0 piksela** (uz sakriven novi Accessibility blok); 768px samo antialiasing.
- Hover: boja i trajanje (0.3s) identični originalu; Login prelazi u plavo kao u originalu.
- Tastatura: redosled logo → Accessibility linkovi → Menu → Products → email → Home/Privacy/Careers/Login/LinkedIn; svi imaju vidljiv fokus.
- Kontrast: #555 7.46:1, #c62127 (Login) 5.76:1, #004c8f 8.64:1.
- LinkedIn ikonica je inline SVG (isti FontAwesome glif, 18×21px) sa skrivenim tekstom "Apollo Health and Beauty Care on LinkedIn (opens in a new tab)".

## Namerna odstupanja od originala (za audit)

| Gde | Original | Webflow | Razlog (WCAG) |
|---|---|---|---|
| Header 481–600px | Gornji meni prelazi preko logotipa | Gornji meni u redu ispod logotipa | 1.4.10/1.4.4: tekst se ne preklapa |
| 769–991px | Desktop meni širi od ekrana, horizontalni skrol | Mobilni meni od ≤991px | 1.4.10: bez horizontalnog skrola |
| Fokus | `outline: 0` na svim linkovima | 2px plavi prsten + beli halo | 2.4.7 Focus Visible |
| Products / Our Commitments | Dropdown samo na hover | Hover + dugme sa `aria-expanded` (Enter/Esc) | 2.1.1 Keyboard |
| Mobilni meni | SlickNav `<a>` dugme | `<button aria-expanded aria-controls>` | 4.1.2 Name, Role, Value |
| Naslovi strana | `H2.page-title` | `H1` (isti izgled) | 1.3.1 / 2.4.6 |
| Siva #777 | #777 na belom (4.48:1) | #767676 (4.54:1) | 1.4.3 Contrast |
| Hero autoplay | 4 s, bez pauze | 5 s + dugme pauza/play; bez autoplay-a uz reduced motion | 2.2.2 Pause, Stop, Hide; 2.3.3 |
| Hero strelice na tastaturi | Strelice ←/→ menjaju slajd bilo gde na strani | Samo kad je fokus u slajderu | 2.1.1 / 2.4.3: ne otima tastere stranici |
| Hero slike | Svih 5 alt="Apollo Health & Beauty Care" | Alt prepisuje tekst sa bannera | 1.1.1 |
| 769–1119px sekcije | Container fiksno 1120px, horizontalni skrol | Fluidan container (max 1120px), iste proporcije kolona | 1.4.10 |
| Citati (sec-02) | Slick strelice "Previous"/"Next", slajdovi bez uloga | Dugmad "Previous quote"/"Next quote"; slajdovi `role=group` "1 of 3", neaktivni `aria-hidden`, klonovi `inert`; ←/→ samo kad je fokus u carouselu | 1.3.1, 4.1.2, 2.1.1 |
| Citati + parallax, reduced motion | Uvek animirano | Promena slajda trenutna; parallax slika statična (cover) | 2.3.3 |
| Parallax slika | `.parallax-mirror` van sekcije, na kraju `<body>` | Slika unutar sekcije (ista matematika, isti offset) | Webflow struktura; isti izgled |
| Footer ACCESSIBILITY kolona | Ne postoji | U praznom prostoru ispod logotipa; ostali elementi i visina footera (480px) nepromenjeni na ≥480px. Na ≤479px footer je viši za 165px | Korak 3/8 (AODA linkovi) |
| Footer naslovi kolona | `<li class="cat">` | `<h2>` istog izgleda (14/25px, bold, #004c8f) | 1.3.1 |
| Footer Login | `href=""` (vodi na istu stranu) | Pravi login URL, nova kartica + "(opens in a new tab)" | 2.4.4 / 3.2.5 |
| Footer LinkedIn | Ikonica bez teksta | Skriveni tekst linka | 1.1.1 / 2.4.4 |
| Footer 992–1119px | Fiksno 1120px | Fluidno; na 992–1003px "Liquid Soap & Sanitizers" ide u 2 reda | 1.4.10 |
| Footer link tranzicija | `transition: all .3s` (animira i fokus) | `transition: color .3s` (hover isti, fokus odmah) | 2.4.7 |
| Tačno 480px i 768px | Prelom na 480/768 | Webflow prelom na 479/767 (1px razlika) | Ograničenje Webflow breakpointa |
| "Apollo tailors" / "Apollo will always" | `H2.about-title` usred rečenice | `<strong>` istog izgleda | 1.3.1 / 2.4.6: naslov bez sadržaja ispod nema smisla za čitač ekrana |
| Product Line, aktivna strana | `li.active` | Webflow `w--current` + `aria-current="page"` (ista plava boja) | 1.3.1 / 4.1.2 |
| Natpis na baneru kategorija | Jssor skalira 42px/25px tekst transformacijom | Isti tekst u `cqw` jedinicama (2.1875cqw / 1.302083cqw); prelomi redova isti, podnaslov do 0.4px niži jer Chrome zaokružuje metrike fonta | Webflow nema Jssor; vizuelno isto |
| Site Map | Ne postoji | Nova strana `/site-map` (linkovi na sve strane, ugnežđeno kao meni) + link "Site Map" u donjem redu footera između Careers i Login. Footer iste visine na ≥480px; na ≤479px red linkova prelazi u 2 reda (+16px) | 2.4.5 Multiple Ways: Our Commitments, Animal Testing, Green Initiative i Compliance su bili samo u gornjem meniju, /accessibility samo u footeru |
| MSDS linkovi u novoj kartici | `target="new"` | URL link + `target="_blank" rel="noopener"` (14 linkova) | 4.1.1: Webflow file link sa "open in new tab" ispisuje nevalidan `<link rel="noopener">` unutar `<li>` |

## Unutrašnje strane QA

Poređenje pozicija (`pgcmp`) na 1440 / 1280 / 768 / 600 / 479 / 375px i pixel diff sekcija (`pgpx`). Jedina odstupanja su ona iz tabele iznad: +24.8px header na 481–600px, fluidni container na 769–1119px i +165px footer na ≤479px.

| Strana | Rezultat | Napomena |
|---|---|---|
| About | Sve se poklapa | `.award-logo` dobio `aspect-ratio: 700/359`, jer Webflow srcset (-p-500) menja visinu za 0.2px |
| Products | Sve se poklapa | Product Line: razmak između strelice i linka je String čvor (WHTML ga briše van `<span>`); strelica 6.4375px, `vertical-align: -3.008929px` |
| Liquid Soap & Sanitizers | Sve se poklapa | Natpis na baneru je pravi tekst (kontrast 8.64:1 i 12.63:1 na beloj pozadini slike); slika `copy-float-right` pluta desno od 769px (pravilo za tačno 768px u Site head) |
| Body Wash | Sve se poklapa | Greška "Moisoturization" na baneru preneta 1:1 (pitanje u dokumentu) |
| Hair Care | Sve se poklapa | Original nema `u="prototype"` za tačkice, Jssor pada i baner ostaje 1920px (horizontalni skrol). Poređeno sa ispravljenim originalom (`FIXPROTO=1`) |
| Skin Care | Sve se poklapa | |
| Specialty Bath | Sve se poklapa | `p.body-co` (plavi blok, Georgia 24px) |
| Kids & Baby | Sve se poklapa | H1 "Kids & Bath Products" kao u originalu |
| Nutraceuticals | Sve se poklapa | Slika ima kombo `.copy-float-right.nc-mw` (max 150px); baner: originalni JPG je viši (Jssor `$FillMode: 2` = cover), kod nas `object-fit: cover`, pixel diff 2867 px na 1440 (samo antialiasing natpisa) |
| Gift & Seasonal | Sve se poklapa | Original ima `$ChanceToShow: 0` za tačkice (ne prikazuju se); kod nas je `.hero-dots` uklonjen. Isto važi za distribution, location, privacy, research, services |
| MSDS Information | 1440/1280 sve se poklapa; ≤768px linkovi sa "(PDF)" prelaze u drugi red (+160px na 768) | Lista `.msds-list` (#777 tačke, li 32px, margin-bottom 16px umesto dva prazna `<p>` iz originala). 23 linka su Webflow file linkovi na PDF assete; 14 koji su na originalu imali `target="new"` otvaraju novu karticu uz skriveno ", opens in a new tab". Link "SAM 40996" vodi na PDF za SAM 46034 (greška originala, preneta). Zaostali znak `<` u kodu banera originala je ispod slike i ne vidi se |
| Services | 1440/1280 sve se poklapa; 768 do 0,2px; 600 poznatih +24.8 (hero); ≤479 samo poznati footer +165 | Dve parallax sekcije (`.serv-sec`, img-04 i img-05, `data-parallax="0.2"`). H1 "Services We Offer" (original ima H2 i nema H1). "Click here" je na originalu `href="#"`, ovde vodi na /products; link i tekst iza njega su u `<span>` da bi razmak ostao. Na ≤479 `.row.serv-mt` je `display: flow-root` da bi se margine kolona sklapale kao u originalu (inače +16px po koloni). Beli tekst preko img-04: kontrast ~7:1 |
| Research & Development | 1440/1280/768 sve se poklapa; pixel diff 0 na 1440/768/375 | Baner hpb-03 (isti fajl kao hpb-03-1.jpg). Logotipi desno: `.award-logo` (canada-best) i `.img-am` (cgb, wsib, canada-bmc) iz početne. Fotografija `.resp-img`. H1 umesto H2 originala |
| Distribution | 1440/1280 sve se poklapa, pixel diff 0; 1024 poznati fluidni container | Mapa `.distri-img` (623px, `max-width:100%`): na originalu je fiksna i odsečena na ≤768, ovde se smanjuje (reflow) pa je strana na ≤768 kraća (90–178px). Greške u tekstu ("U.S,.", "Middle, East") prenete 1:1, u dokumentu kao odluka |
| Mission | 1440/1280/768 sve se poklapa; pixel diff 0 na 1440/768/375 | Numerisana lista `.om-list` + `.om-item` (Century Gothic 16/26, mb 20, #222, padding-left 40). "What does Apollo do?" je komponenta What Apollo Does. Baner sa tačkicom (`$ChanceToShow: 2`). Prekinuta rečenica u poslednjem pasusu preneta 1:1, u dokumentu kao odluka |
| Our Commitments | 1440/1280/768/600/375 sve se poklapa (na ≤768 samo pomak +60px jer original nema mobilni meni zbog JS greške); footer na originalu drugačiji zbog Bootstrap-a | Original učitava Bootstrap 3.3.7 (body 14/20 Helvetica) i grid iz main.css: col-md već od 481px, col-lg od 1200px. Klase `cm-*`; širine ≥1200 i faux-bold font ("CG Faux" = regularni Century Gothic sa sintetičkim bold-om, kao na originalu) u page head CSS. Kontrast: beli sloj 50% preko fiksne fotografije, narandžasta #A16800, plava #1873CC, traka rgba(0,156,86,.9), panel 70% (pseudo-element) iza naslova na vrhu → 34/34 teksta AA na 16 širina (alat `cmcontrast2.js/.py`, meri pozadinu 3px oko slova). 480–599px kolone ciljeva jedna ispod druge (INNOVATE prelazi preko teksta na originalu). Link WWW.ANJAC.COM podvučen + "(opens in a new tab)". "4 values " razmak vraćen preko `.cm-big.is-gap::after` (whtml skida razmak na kraju) |
| Animal Testing | 1440/1280/768/600 sve se poklapa; jedina razlika je pomak -22.4px jer original ima zalutali tekst "COVID-19 Hand Sanitizer" ispred `<!doctype>` (quirks mode). 1024/992 fluidni kontejner kao i ranije. Pixel diff: tekst isti, razlika samo anti-aliasing | Hero animal.webp + tačka (FIXPROTO poređenje kao Hair Care). H1 umesto H2. NEAVS baner `.neavs-link` (inline-block) > `.neavs-img` (595px, max-width 100%, aspect-ratio) + "(opens in a new tab)", target _blank vraćen ručno. Desno `.award-logo`/`.img-am` kao R&D. Kutija vesti `.news-box` (222px, padding-top 18 = prazan red tabele, sans-serif 16px, line-height normal) > `p.news-text` (strong + `<br><br>`, "material.." 1:1) + `.news-hr` (2px: border-top #ccc + bg #c6c6c6, margin 16). bakb.jpg pozadina ne postoji ni na originalu (404). max-width 100% na kutiji jer na 480–767 izlazi iz kolone (na 200% zoomu se tekst sekao). Kontrast 0 grešaka (1440/768/375), a11ychk čist |
| Green Initiative | 1440/1280 sve se poklapa, pixel diff 0. Na 768/375 razlika samo zbog `.green-img` koja ostaje u koloni | Slajder na originalu radi (ima prototype) pa poređenje bez FIXPROTO (sa njim dobija dve tačke). H1 umesto H2. `.green-img` 730px, `max-width: calc(100% + 15px)` (na desktopu viri 13.3px u padding kao original, na užim ekranima ne prelazi preko kolone 4 ni ekrana). Kutija vesti je sada komponenta "News Box": base varijanta "Animal Testing (compact)" (line-height normal, padding-top 18px = quirks original), varijanta "Green (line height 1.4)" (line-height 1.4, padding-top 22.4px = standards original, 325px visine). Kontrast 0 grešaka (1440/768/375), a11ychk čist |
| Offices & Locations | 1440/1280/768/375/320 sve se poklapa (razlike ≤0.2px), pixel diff samo podvučeni linkovi | Bez tačaka ($ChanceToShow 0). Kontakt tabele su pravi `<table>` DOM elementi (whtml ih pravi kao DOM), `.loc-table` 100% / `.loc-cell` 50% line-height 28 (auto layout daje 152.5/190.9 kao original). `.location-title` h2 24/33.6 margin 19.92 Century Gothic 700, `.location-copy` 16/22.4 700, `.location-copy.is-spaced` margin-top 38.4 (= `<br>` 22.4 + 16), `.address`/`.address-item`. Mapa: `.google-maps` (relative, padding-bottom 75%, overflow hidden) > iframe napravljen preko element_builder BY_CUSTOM_TAG (whtml izbacuje iframe), klasa `.google-maps-frame`, title za čitače. Tekst posle reda: `.loc-note` (sans-serif 16/22.4, margin-top 22.4 = `<br>`). Linkovi `.loc-link` podvučeni. Kontrast 0 grešaka, a11ychk čist |
| Privacy | 1440/1280/768 ALL MATCH; 375/320 pozicije iste (col-8 +16px jer flex kolona zadržava margin poslednjeg pasusa, footer na istom y) | Bez tačaka. Prazna `.col-4` ostavljena kao na originalu (min-height 1px). Kontrast 0 grešaka, a11ychk čist |
| Careers | 1440/768/375: sve iznad nove AODA sekcije poklapa se na 0px; sekcija viša tačno za H2 + pasus (+161.2/+184/+257.6px), footer pomeren za isto | Dodato po AODA: H2 "Accommodation during Recruitment" + tekst. `<p>&nbsp;</p>` → `.spacer-line` (aria-hidden, 22.8px). Mejl link podvučen (WCAG 1.4.1). Kontrast 0 grešaka, a11ychk čist (H1 Careers, H2 Accommodation) |
| Compliance | 1440/768/375: sve na 0px osim redova gde vidljivo "(PDF)" prelazi u novi red (1 red na 1440 i 375, 3 na 768) | Tabele za raspored → `ul.doc-list` / `li.doc-item` (sans-serif 16/22.4 #222); naslovi sekcija H2 `.sec-sub-title`; `.rm-link` (#004c8f, podvučen, nowrap) sa aria-label "Read More: <dokument> (PDF)"; 17 file linkova na PDF assete (svi 200). Komponenta What Apollo Does. Kontrast 0 grešaka (61), a11ychk čist. Nađeno: /CDFT/Dandruff/ je odštampan na etiketama (doc stavka 16) |
| Accessibility | Nova strana, nema originala za poređenje; izgled kao Privacy (col-8 + prazna col-4, bez banera) | H1 + 4 H2 iz dopisa savetnika; `ul.aoda-list`/`li.aoda-item` (disc, padding-left 40), `.text-link` (#004c8f, podvučen); H2 Accessibility Assistance ima id `accessibility-assistance` (footer Contact Us). Linkovi: 2 strane, 2 PDF-a, tel:, mailto: (accessibility@apollocorp.com iz plana 2013–2018, čeka potvrdu). Kontrast 0 grešaka (28, 1440/375), a11ychk čist |
| Accessibility Policy | Nova strana (na originalu samo PDF) | Ceo tekst PDF-a 1.0–19.0 (provereno skriptom prema pdftotext). H2 `.sec-sub-title`, H3 `.aoda-h3` (Century Gothic 700 18/24, mt 24, mb 8), liste a)–e) `ol.aoda-list.is-alpha` (lower-alpha), definicije kao `p` + `strong`. Ispravljeno samo: SELECTON, "may e", "public..". Delovi ubačeni kao `div.aoda-part` (whtml limit). Kontrast 0 grešaka (163, 1440/375), a11ychk čist (1 H1, 19 H2, 22 H3) |
| Multi-Year Accessibility Plan | Nova strana (na originalu samo PDF) | Tabela od 4 kolone → H2 kategorija, H3 akcija, `p` sa Compliance Date/Responsibility/Status (strong + br), koraci `ul.aoda-list`, ugnežđena lista `.aoda-list.is-nested` (circle). Tekst proveren prema `pdftotext -layout` (kolona Action). Ispravljeno samo: barreirs, hew hires. Kontakt: mailto, tel:, faks kao tekst. Kontrast 0 grešaka (208, 1440/375), a11ychk čist (1 H1, 14 H3) |
| Site Map | Nova strana (2.4.5) | H1 "Site Map", uvod, `ul.aoda-list` sa svim stranama; Products, Our Commitments i Accessibility imaju ugnežđene liste (`.aoda-list.is-nested`). Svi linkovi su Webflow page linkovi. a11ychk čist (1 H1, bez skrola na 640/320), kontrast 0 grešaka (28, 1440/375), axe 0, tastatura OK |

Zajedničke ispravke: `.hero-viewport` padding 20.8334% umesto 20.833333%, da visina banera bude tačno kao u originalu (1440px daje 300.000, a ne 299.984).

## WCAG 2.0 AA audit (27 strana)

Provereno na objavljenom stagingu (apollo-corp-v2.webflow.io), 12. 12. 2026:

- **axe-core 4.14** (pravila wcag2a + wcag2aa), svih 27 strana na 1280px i 375px: **0 prekršaja**. Jedino "needs review" je kontrast teksta na gradijentu/slici; to pokriva piksel-merenje (`cmcontrast2`) koje je za svaku stranu dalo 0 grešaka. Rezultati: `qa/wcag/axe-summary.json`, skripta `tools/axeall.js`.
- **Tastatura** (`tools/kbaudit.js`, `qa/wcag/keyboard-results.json`), svih 27 strana: prvi Tab je vidljiv skip link, Enter vodi fokus u `<main>`; svaki fokus ima vidljiv prsten; nema nevidljivih fokusa ni zamki; Products i Our Commitments se otvaraju na Enter i zatvaraju na Esc; mobilni meni (375px) otvara Enter, zatvara Esc.
- **HTML validator** (html-validate, pravila za parsiranje): 0 grešaka osim `<html>` bez `lang` u statičnom HTML-u (skripta ga dodaje u DOM; trajno rešenje je ručna stavka 1 u dokumentu).
- a11ychk na svakoj strani: tačno 1 H1, 0 slika bez alt-a, bez horizontalnog skrola na 640px (zoom 200%) i 320px.

| Kriterijum | Nivo | Status | Kako / dokaz |
|---|---|---|---|
| 1.1.1 Non-text Content | A | Ispunjeno | Sve slike imaju alt (0 bez alt-a); dekorativne `alt=""`; baneri sa tekstom imaju ceo tekst u alt-u; logotipi nagrada opisni alt; LinkedIn ikonica skriven tekst; mapa `iframe` ima `title`. PDF-ovi (13. 12.): svih 39 tagovano, svaka slika ima opis ili je artefakt |
| 1.2.1 Audio-only and Video-only | A | Nije primenljivo | Sajt nema audio ni video |
| 1.2.2 Captions (Prerecorded) | A | Nije primenljivo | Nema videa |
| 1.2.3 Audio Description or Media Alternative | A | Nije primenljivo | Nema videa |
| 1.3.1 Info and Relationships | A | Ispunjeno | 1 H1 po strani (original nema H1), logična hijerarhija H2/H3, footer naslovi `<h2>`, liste kao `ul/ol`, tabele za raspored na Compliance zamenjene listama, landmark `main`/`nav`/`footer`, `aria-current` u Product Line |
| 1.3.2 Meaningful Sequence | A | Ispunjeno | DOM redosled = vizuelni; parallax slika premeštena u svoju sekciju; klonovi carousela `inert` |
| 1.3.3 Sensory Characteristics | A | Ispunjeno | Nijedno uputstvo se ne oslanja na oblik, boju ili položaj |
| 1.4.1 Use of Color | A | Ispunjeno | Linkovi u tekstu podvučeni (axe link-in-text-block 0); aktivna strana ima `aria-current` |
| 1.4.2 Audio Control | A | Nije primenljivo | Nema zvuka |
| 2.1.1 Keyboard | A | Ispunjeno | Sve radi tastaturom: dropdown dugmad (Enter/Esc), mobilni meni, hero i citati (strelice samo kad je fokus u slajderu), PDF linkovi |
| 2.1.2 No Keyboard Trap | A | Ispunjeno | kbaudit: Tab ciklus prolazi celu stranu na svih 27, bez zamke |
| 2.2.1 Timing Adjustable | A | Nije primenljivo | Nema vremenskih ograničenja |
| 2.2.2 Pause, Stop, Hide | A | Ispunjeno | Hero autoplay 5 s ima dugme Pause/Play, staje na hover i fokus, ne kreće uz reduced motion; citati nemaju autoplay |
| 2.3.1 Three Flashes or Below Threshold | A | Ispunjeno | Nema treptanja; prelazi slajdova 0.8–1 s |
| 2.4.1 Bypass Blocks | A | Ispunjeno | Skip link "Skip to main content" je prvi fokus, vodi fokus u `<main>` (testirano na 27 strana) |
| 2.4.2 Page Titled | A | Ispunjeno | 27 jedinstvenih naslova "Strana \| Apollo Health & Beauty Care" (original: isti naslov na svim stranama) |
| 2.4.3 Focus Order | A | Ispunjeno | Redosled prati DOM: skip → header → sadržaj → footer; hero: Pause → Previous → Next → tačkice |
| 2.4.4 Link Purpose (In Context) | A | Ispunjeno | Opisni tekstovi, PDF linkovi sa "(PDF)", nova kartica najavljena skrivenim tekstom, "Learn more"/"Read More" imaju `aria-label` koji počinje vidljivim tekstom |
| 3.1.1 Language of Page | A | Ispunjeno | `lang="en"` direktno u HTML-u na svih 27 (primarni jezik English podešen u Webflow-u 16. 12.); axe html-has-lang prošao |
| 3.2.1 On Focus | A | Ispunjeno | Fokus ne menja kontekst (samo pauzira hero i uključuje `aria-live`) |
| 3.2.2 On Input | A | Nije primenljivo | Nema formi ni polja |
| 3.3.1 Error Identification | A | Nije primenljivo | Nema formi |
| 3.3.2 Labels or Instructions | A | Nije primenljivo | Nema formi |
| 4.1.1 Parsing | A | Ispunjeno | Validator: 0 duplih ID-jeva/atributa i 0 grešaka ugnežđavanja (14 nevalidnih `<link>` na MSDS uklonjeno). Napomena: W3C errata (2023) smatra 4.1.1 uvek ispunjenim za HTML |
| 4.1.2 Name, Role, Value | A | Ispunjeno | Dugmad sa imenom, `aria-expanded`/`aria-controls`; carousel `aria-roledescription`, slajdovi `role=group` "1 of 3"; axe aria/button-name/link-name 0 |
| 1.2.4 Captions (Live) | AA | Nije primenljivo | Nema live medija |
| 1.2.5 Audio Description (Prerecorded) | AA | Nije primenljivo | Nema videa |
| 1.4.3 Contrast (Minimum) | AA | Ispunjeno | Piksel-merenje svih tekstova na svim stranama (1440/768/375): 0 ispod 4.5:1 (3:1 za veliki tekst); #777 → #767676 (4.54:1). Contact Us baner (Offices & Locations): 2 sive linije "Telephone" i "Email" bile #9d9d9d = 2.71:1 (isto na originalnoj slici); 17. 12. po odluci korisnika potamnjene na #767676; 22. 12. na #737373, pa na #6a6a6a. Od 22. 12. ceo sajt ima rezervu: najlošiji piksel ≥ 5.1:1 za običan tekst i ≥ 3.48:1 za veliki (vidi „Kontrast sa rezervom“) |
| 1.4.4 Resize text | AA | Ispunjeno | 200% zoom (640px) i 320px: bez horizontalnog skrola i sečenja na 27 strana; meni prelazi u mobilni ispod 992px |
| 1.4.5 Images of Text | AA | Ispunjeno | Svih 12 banera (14 mesta) ima natpis kao pravi HTML tekst (font Gotham) preko pozadine bez teksta; izgleda isto kao original. U slici ostaju samo logotipi (izuzetak u WCAG). Kategorije proizvoda su već imale pravi tekst. Detalji: "Izmene 17. 12. 2026 (banneri" |
| 2.4.5 Multiple Ways | AA | Ispunjeno | Gornji meni + nova strana Site Map (link u footeru svake strane) + footer kolone |
| 2.4.6 Headings and Labels | AA | Ispunjeno | Naslovi opisuju sadržaj; "Apollo tailors"/"Apollo will always" više nisu naslovi |
| 2.4.7 Focus Visible | AA | Ispunjeno | 2px plavi prsten + beli halo; kbaudit: svaki fokus na 27 strana ima vidljiv prsten (original `outline: 0`) |
| 3.1.2 Language of Parts | AA | Ispunjeno | Nema delova na drugom jeziku (francuski nazivi organizacija na Our Commitments su vlastita imena) |
| 3.2.3 Consistent Navigation | AA | Ispunjeno | Navbar i Footer su komponente, isti redosled na svih 27 |
| 3.2.4 Consistent Identification | AA | Ispunjeno | Isti linkovi i ikonice imaju isti tekst i ime svuda (komponente) |
| 3.3.3 Error Suggestion | AA | Nije primenljivo | Nema formi |
| 3.3.4 Error Prevention (Legal, Financial, Data) | AA | Nije primenljivo | Nema formi ni transakcija |

Rezime (17. 12. 2026): 26 ispunjeno (3.1.1 uz ručnu stavku u Site settings), 12 nije primenljivo, 0 delimično. 1.4.3 i 1.4.5 su ispunjeni. Dodatno (van WCAG 2.0, iz koraka 9): 1.4.10 reflow bez horizontalnog skrola i reduced motion za sve animacije.

## Otvorena pitanja za klijenta / Luku

1. ~~**Localization → primarni jezik English**~~ Urađeno 16. 12.: `lang="en"` je u HTML-u na svih 27 strana.
2. **HR / accessibility email** (zajednički, ne lični) za /accessibility. Privremeno stoji accessibility@apollocorp.com iz plana 2013–2018: potvrditi da radi.
3. **Multi-Year Accessibility Plan 2026–2031**: tekst ili PDF (na sajtu postoji samo 2013–2018; /multi-year-accessibility-plan je za sada HTML tog plana).
4. **HRS 014 policy PDF**: potvrditi da je isti dokument kao "Accessibility for Persons with Disabilities - Customer Service & IASR Standard.pdf" (2016). Ako postoji verzija iz 2022 (pominje je dopis), poslati je.
5. ~~**Banneri bez teksta**~~: više ne treba. Pozadine bez teksta napravili smo sami (17. 12. 2026), natpisi su pravi tekst.
6. **Century Gothic licenca** za web (komercijalni font).
7. **Webflow bedž** na stagingu nestaje tek uz plaćeni Site plan.

## Tehničke napomene

- Navbar komponenta: `00728ced-a4cb-9ba7-1a2a-d2566c08be27`. Footer komponenta: `a05075af-b2e0-77ea-ab4f-0475dc2d483c` (ubacuje se iza `<main>` na svakoj strani).
- Parallax skripta (sve sekcije sa `data-parallax`) je u Site footer; carousel citata je u Home page footer code (~9.6k od 10k znakova).
- Home page: `6b1c373c8f4b49b6ee1bdab1`; CSS/JS slajdera u page custom code (`build/webflow/home-head.html`, `home-footer.html`).
- Stranice i slug-ovi (stari URL → novi slug, page ID): `build/pages.json`. Svi linkovi u navbaru su Webflow page linkovi (`aria-current="page"` radi automatski).
- Site head CSS: `build/webflow/site-head.html`; footer JS: `build/webflow/site-footer.html`.
- Svaka strana mora imati `<main id="main-content" tabindex="-1">` (cilj skip linka).
- QA fontovi: Webflow servira Century Gothic sa `webflow-files-prod.global.ssl.fastly.net`. U QA skriptama `qa/tools/fontroute.js` servira iste fajlove lokalno.

## Izmene 12. 12. 2026 (Darkove primedbe + izveštaj)

| Izmena | Detalji |
|---|---|
| Logoi Awards & Recognition (Home) | `.award-logo` ima `aspect-ratio: 700/359` (zbog canada-best srcset-a), što je spljoštilo canada-bmc, wsib i leed. Nova combo klasa `.award-logo.is-natural` (`aspect-ratio: auto`) na ta 3 logoa; sada 200×169 / 200×122 / 200×187 kao original (1440, 1280, 375). Skripta za sve slike: nijedna druga nije izobličena |
| Debljina fonta | Original ima `*{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}`; dodato u Site head (`build/webflow/site-head.html`) |
| Footer godina | "@ 2022" → "@ 2026" u Footer komponenti (radni dokument, stavka 6 rešena) |
| JSON-LD | Home: `@graph` Organization + WebSite. Ostalih 26 strana: BreadcrumbList (`build/jsonld-breadcrumbs.json`); proveren parse na svih 27 |
| llms.txt | Nacrt `build/llms.txt` (25 strana + Site Map) za postavljanje pri izlasku |
| Provere | axe-core 54 pokretanja (27 × 1280/375): 0 prekršaja (`qa/wcag/axe-summary.json`). Alt: 54 slike, 0 bez alt-a. PDF: 29 tagovano, 10 nije (5 MSDS, 5 CDFT; radni dokument 9 i 15) |
| Izveštaj | https://claude.ai/artifact/7nEFD82EQkCKN1ecjbsyge |

## Izmene 13. 12. 2026 (pristupačnost; sajt vizuelno isti)

| Izmena | Detalji |
|---|---|
| 10 netagovanih PDF-ova | Tagovani (`tools/pdftag/`), piksel-identični, objavljeni |
| 29 PDF-ova koje je klijent tagovao | Popravljeni alatom `tools/pdftag/pdffix.py` (podešavanja po fajlu u `pdffix-config.json`): svaka slika ima opis ili je artefakt, naslov + DisplayDocTitle, `Lang en-CA`, opisi linkova, `Tabs /S`, tabele, hijerarhija naslova, redosled čitanja. Svih 29 piksel-identično originalu (`check.py`) |
| Linkovi | 29 novih asseta, 34 linka prebačena (MSDS 18, Compliance 12, Accessibility 2, Accessibility Policy 1, Multi-Year Plan 1). Tip linka, nova kartica (14 na MSDS) i `aria-label` nepromenjeni. `build/assets.json` (`repaired`, `replaces`) i `build/redirects-301.csv` ažurirani. Stari asseti ostaju u Webflow-u dok se ne potvrdi brisanje |
| 2.5.8 Target Size (WCAG 2.2) | Providne površine za klik (`::after`) na footer linkovima i hero strelicama; footer i hero piksel-isti na 11/7 širina |
| Footer "@ 2026" | Vidljivo isto; čitač ekrana čuje "Copyright 2026" |
| Provere posle objave | axe WCAG 2.0 A/AA: **0 prekršaja** (54 pokretanja). axe 2.1/2.2 + best practice: samo Webflow bedž (`region`, nestaje uz Site plan) i `target-size`. axe ne vidi `::after` površine; merenjem je svaka footer i hero strelica ≥24 px, a tačkice slajdera prolaze kroz izuzetak "Equivalent" (strelice). Tastatura (kbaudit): svih 27 prolazi. veraPDF na svih 39 živih PDF-ova: samo fontovi nisu ugrađeni i nema PDF/UA oznake (nije WCAG). md5 živih 29 = lokalni popravljeni. Dokazi: `qa/wcag/*-2026-12-13.json` |
| Lighthouse / PageSpeed (Accessibility) | Lighthouse 13.8 (isti alat i podešavanja kao pagespeed.web.dev; javni API je bio preko dnevne kvote), 27 strana × mobile/desktop: **100 na 26 strana, Home 96**. Jedini nalaz na Home: `target-size` za 3 tačkice slajdera (12.7 px, na telefonu 3.7 px). 2.5.8 je WCAG 2.2 (AODA ga ne traži); ispunjen kroz izuzetak "Equivalent" (strelice Previous/Next ≥24 px), što Lighthouse ne može da proceni. Za 100 bi tačkice morale biti veće ili razmaknutije (vidljiva izmena). `qa/wcag/lighthouse-a11y-2026-12-13.json`, `tools/lighthouse-a11y.mjs` Ispravka: ovo merenje je bilo bez Century Gothic fonta (host blokiran u testu); sa pravim fontom telefon je davao 96 na svim stranama zbog footer linkova "Home" i LinkedIn. Popravljeno 14. 12. (ispod). |

## Izmene 14. 12. 2026 (pristupačnost; sajt vizuelno isti)

| Izmena | Detalji |
|---|---|
| 2.5.8 footer linkovi (prava kutija) | Lighthouse/axe mere samo kutiju linka, pa `::after` površina nije bila dovoljna. Sada svaki mali footer link ima kutiju ≥24 px preko vertikalnog paddinga (inline link se ne pomera; red koji se prelomio raste nadole preko `.is-wrapped`; LinkedIn raste u stranu, padding poništen marginom). Okvir fokusa se crta na staroj kutiji, ispod teksta (`::before`, `z-index:-1`), pa i fokus izgleda isto. Kod: `build/webflow/site-head.html` (blok "WCAG 2.5.8 Target Size"), objavljeno |
| Provera izgleda | `qa/tools/footer-targetsize2.js`: 11 širina × Home/About × 7 stanja (bez fokusa + fokus na svakom od 6 linkova): 0 razlika u pikselima (svako staro stanje snimljeno 2 puta zbog šuma). Posle objave: footer na 9 strana/širina piksel-isti sa snimcima pre obe footer izmene |
| Lighthouse / PageSpeed posle objave | 27 strana × telefon/desktop, sa pravim fontom: **Accessibility 100 na 26 strana, Home 96** (samo 3 tačkice slajdera; potvrđeno axe-om na 375/412/1350). `qa/wcag/pagespeed-2026-12-14.md` i `.json` |
| Ekspertski pregled 27 strana | `qa/tools/a11yreview.js` (aria snimak + naslovi, orijentiri, slike, linkovi, dugmad po strani) → `qa/wcag/manual-review/`. Naslovi tabova jedinstveni, `lang=en`, jedan H1 po strani, bez preskoka nivoa naslova, orijentiri u redu, alt tekstovi banera odgovaraju tekstu na banerima |
| Site Map: Mission | Bio je ugnežđen pod Our Commitments; prebačen na prvi nivo između Distribution i Our Commitments, kao u meniju originala. Objavljeno; promena samo na Site Map strani (naša strana) |
| Mission baner alt | Dodata 4 logoa sa banera (isto kao Careers baner): Canada's Best Managed Companies, PAYE, Workplace Safety & Prevention Services, Certificate of Environmental Accomplishment. Objavljeno; strana piksel-ista na 1440 i 375 |
| Nasleđeno sa originala (pitanje za klijenta) | MSDS: dva linka "SDS - SAM 48774_48776_48833_Hand Sanitizer_Rapidgel" vode na dva fajla istog sadržaja; link "SDS - SAM 40996 Liquid Hand Soap - Light Moisturizing Antibacterial" otvara SDS za SAM 46034 Spring Fresh |
| Ručni test (lista) | `tools/mk-manual-checklist.py` pravi tabelu (Uputstvo, Zajedničko, Strane, PDF, iPhone; spisak "već poznato"). Ponašanje menija, slajdera i footera iz uputstva provereno skriptom na stagingu. Google Sheet v2 "Apollo ručni test pristupačnosti (WCAG 2.0 AA) v2" |

## Izmene 15. 12. 2026 (pristupačnost; sajt vizuelno isti)

| Izmena | Detalji |
|---|---|
| Offices & Locations: tabele kontakata | Dve tabele (E-mail / Telephone / Fax uz adresu u Torontu i Vašingtonu) nisu imale zaglavlja, pa ih je čitač najavljivao kao tabele podataka. Pošto su to samo parovi naziv/vrednost, obe tabele su dobile `role="presentation"` i čitaju se kao običan tekst ("E-mail: info@apollocorp.com"). WCAG 1.3.1. Objavljeno; strana piksel-ista na 1440 i 375; axe (2.0 A/AA + best practice) bez nalaza osim poznatog Webflow bedža |
| Ručni test | Koraci 1–17 (zajednički deo: tastatura, meni, slajder, footer, PDF linkovi, Site Map, VoiceOver) OK; rezultati u `qa/wcag/manual-results.md` |
| Stari PDF asseti | Obrisano 39 starih PDF asseta iz Webflow Assets (29 verzija pre popravke od 13. 12. + 10 netagovanih originala). Pre brisanja provereno: nijedan nije linkovan ni na jednoj od 27 strana, nije cilj u `build/redirects-301.csv`, i svaki ima živu verziju istog imena. Posle brisanja svih 39 živih PDF linkova vraća 200 |
| PDF tabele (WCAG 1.3.1) | 21 od 39 PDF-ova (ne 22, greška u brojanju) imao je tabele bez zaglavlja. Novi alat `tools/pdftag/tblfix.py` (podešavanja u `tblfix-config.json`): tabele sastava i izloženosti u SDS-ovima dobile su zaglavlja kolona (TH Column u THead) i redova (naziv hemikalije kao TH Row); okviri od jedne ćelije, tabele od jedne kolone i raspored strana u novijem SDS šablonu (Section 1–16 složene kao tabela) čitaju se kao običan tekst; prazni redovi su artefakti; tabela u planu 2013–2018, prelomljena na 4 strane, spojena je u jednu sa zaglavljem. Tabele ugnežđene u tabele za raspored obrađuju se u sledećim prolazima dok sve tabele nemaju TH. Rezultat: 0 tabela bez zaglavlja u svih 21; svih 21 piksel-identično originalu i 0 neoznačenog sadržaja (`check.py`); veraPDF PDF/UA-1: samo fontovi i PDF/UA oznaka, kao i ranije (`qa/wcag/pdf-vera-tables-2026-12-15.json`) |
| PDF upload i linkovi | 21 novi asset (ista imena fajlova); md5 svakog fajla na CDN-u = lokalni. 24 linka prebačena: MSDS 18 (SAM 40996 i dalje vodi na SAM 46034, kao original; čeka klijenta), Compliance 4, Accessibility 1, Multi-Year Plan 1. Posle objave HTML te 4 strane je isti kao pre, osim adresa PDF-ova (tekst, `target`, `rel`, `aria-label` isti). Svih 39 PDF linkova na 27 strana vraća 200; 37 PDF ciljeva u `build/redirects-301.csv` ažurirano (20 promenjeno) i vraća 200. `build/assets.json`: `tables_fixed`, `replaces` |
| Stari asseti od danas | 21 zamenjena PDF asseta (verzije od 13. 12.) su još u Webflow Assets i nigde nisu linkovani. Brišu se samo uz potvrdu |
| Dokument za klijenta | Claude Doc "Apollo Corp – šta nam treba od klijenta (AODA)" (17 stavki, 10 slika sa staginga) i ista verzija kao Google Doc na Drive-u |
| Ručni test na iPhone-u (Home) | Korak 33, stavka po stavka sa VoiceOver-om: sve OK osim 2 nalaza (ispod). Koraci 18–32 (strane) OK ranije danas |
| VoiceOver: "current item" na svakom slajdu | Tačkice slajdera su menjale `aria-current` na svakih 5 s dok se slajder sam vrti, pa je iPhone to stalno izgovarao. Sada tačkica dobija `aria-current` samo dok slajder stoji (pauza, miš, fokus tastature, smanjeno kretanje). `build/webflow/home-footer.html` (Home footer code, 9.8k od 10k znakova); test `qa/tools/hero-current.js` |
| VoiceOver: "vertikalna crta" u futeru | Crta između donjih linkova je Webflow `.ft-sub-item:after{content:"\|"}`. Dodato `content:"\|" / ""` (CSS alt tekst): na ekranu ista crta, čitač je preskače; stariji pregledači zadržavaju običnu crtu. `build/webflow/site-head.html`. U stablu pristupačnosti 45 → 0 crta |
| Provera posle objave | HTML Home strane isti kao pre objave osim 2 bloka koda; snimci cele strane identični (Home, Privacy, Accessibility × 1440/768/375); axe 2.0/2.1/2.2 + best practice: samo poznati Webflow bedž i tačkice (`target-size`). `qa/wcag/voiceover-fixes-2026-12-15.json`. Ponovna provera na iPhone-u sledi |

## Izmene 16. 12. 2026 (Webflow podešavanja; sajt vizuelno isti)

| Izmena | Detalji |
|---|---|
| Jezik strane (WCAG 3.1.1) | Primarni jezik u Webflow-u postavljen na English: `<html lang="en">` je sada u statičnom HTML-u na svih 27 strana (ranije ga je dodavala samo skripta) |
| Sitemap | Auto-generate sitemap uključen: `/sitemap.xml` vraća 200 i ima svih 27 strana (bez plaćenog plana radi; API za kontrolu po strani i dalje 403) |
| Favicon i webclip | Favicon = originalni sa starog sajta (`build/og/favicon-32.png`, piksel-isti kao `favicon.ico`); webclip 256 px od Apollo logoa (`build/og/webclip-256.png`), jer stari sajt ga nema (apple-touch-icon 404), a bez njega bi stajao Webflow logo. Oba fajla na CDN-u vraćaju 200, linkovi na svih 27 strana |
| Provera | Snimci cele strane posle objave identični ranijim (Home, Privacy, Accessibility × 1440/768/375). 301 preusmerenja čekaju plaćeni plan (Webflow ih ne pušta bez plana) |

## Izmene 16. 12. 2026 (PDF redosled čitanja; sajt vizuelno isti)

| Izmena | Detalji |
|---|---|
| Nalaz iz ručnog testa | Korak 35.3 (Acrobat Read Out Loud, SDS SAM 20000): posle "1 – Product and Company Identification" čita sekciju 2, a "Product Identifier: Hand Sanitizer" tek na kraju strane. Uzrok je u originalnim Word oznakama: okvir sekcije 1 je tagovan na kraju strane. WCAG 1.3.2. Ranije PDF provere redosled nisu merile |
| Provera svih 39 PDF-ova | Novi alat `tools/pdftag/order.py`: prolazi kroz oznake redom i prijavljuje skok unazad (viši tekst u istoj koloni, tekst levo u istom redu, ranija strana). Redovi tabela se ne broje. `tools/pdftag/orderviz.py` crta redosled na strani za ručnu proveru |
| Popravka 23 SDS-a | `tools/pdftag/orderfix.py` + `orderfix-config.json`: samo premeštanje oznaka (move, rows, flatten, table). Okvir sekcije 1 posle naslova sekcije (11 fajlova); parovi naziv/vrednost i HMIS tabela u novijem šablonu (45999, 54646, 55790, 55530); sekcije gde su se nazivi i vrednosti čitali po kolonama (49435, 49506, 38428 Rev 2, 46034, 52228); tabela bioakumulacije u 48986 složena kao tabela sa zaglavljem; "Flammable liquids" pre "Category 3" (54075, Rapidgel klijenta). Provera: isti skup sadržaja, bajt-isti sadržaj strana, isti pikseli na 100 dpi, isti Title i Lang; veraPDF PDF/UA-1 isti kao pre (samo fontovi i PDF/UA oznaka); 0 skokova |
| Upload i linkovi | 23 nova asseta, md5 na CDN-u = lokalni. Prebačena 24 linka: MSDS 17 (SAM 46034 dvaput, i za SAM 40996), Compliance 7. Posle objave HTML obe strane isti kao pre osim adresa PDF-ova. Svih 39 PDF linkova 200; 37 od 39 bez skokova. `build/assets.json` (`order_fixed`, `replaces`) i 23 cilja u `build/redirects-301.csv` ažurirani. Dokazi: `qa/wcag/pdf-reading-order-2026-12-16.json` |
| Otvoreno | Sustainability Report 2016 (40 skokova) i 2015 (25): naslovi se čitaju posle svojih tačaka, bočni okviri i brojevi strana usred teksta. Treba ručno po stranama |
| Stari asseti | Nelinkovano u Webflow Assets: 21 verzija zamenjena 15. 12. + 23 zamenjene danas. Brišu se samo uz potvrdu |

## Izmene 16. 12. 2026, drugi prolaz (PDF redosled i opisi slika; sajt vizuelno isti)

| Izmena | Detalji |
|---|---|
| Bolja provera | `order.py` sada vidi i slike (blok "[Alt]" sa nacrtanom površinom) i blok koji se čita posle teksta ispod njega u istoj koloni (npr. naslov strane tagovan na kraju). Ponovna provera svih 39 našla je, pored dva izveštaja, pogrešan položaj logoa ili piktograma u 8 fajlova (45999, 54646, 55530, 55790, 54075, 48986, 46034, Rapidgel, IASR politika) |
| Moja greška iz prvog prolaza | U objavljenim 45999 i 54646 sekcija 1 i HMIS tabela su završile unutar naslova H1 (pretraga je pogodila Span u naslovu). Ispravljeno: premeštanje sada uvek ide na ceo pasus ili naslov, nikad u njega |
| Sustainability 2016 | 23 strane složene po izgledu (sort_page), str. 9 fotografija posle svog teksta, str. 18 glavna kolona pa bočna kolona (ne naizmenično), str. 11 beli nevidljivi natpisi "WATER", "CHEMISTRY", "PG. 21" postali artefakti (nisu vidljivi, a čitač ih je čitao) |
| Sustainability 2015 | 14 strana složeno po izgledu (dvokolonske strane 12, 21, 24 proverene: prvo leva pa desna kolona). Opisi slika: na str. 6 sve 4 fotografije imale su "Baby shampoo and baby oil bottles", na str. 7 tri su imale "Hair care products" (opis je bio vezan za zajednički okrugli okvir, ne za fotografiju). Sada: "Mouthwash bottle", "Body wash bottles", "Skin care products", "Liquid and foaming hand soaps", "Gift set with bath products". Bež podloga iza logoa na naslovnoj (čitala se kao drugi logo) je artefakt |
| SDS 55530 i Rapidgel | 55530: dve slike reči "Apollo" usred odricanja odgovornosti čitale su se posle rečenice; ceo pasus je bio jedan blok, pa je podeljen na mestu slike (samo nove BDC/EMC oznake, crtanje isto) i "Apollo" je sada u rečenici ("is made by Apollo as to...", "nor does Apollo assume..."). Rapidgel: UL logo u podnožju str. 1 se čitao prvi; na ostalih 10 strana isti logo je već artefakt, sada i na str. 1 |
| Provera | Svih 26 fajlova piksel-identično na 100 dpi; sadržaj strana bajt-isti osim 4 strane gde su se menjale samo BDC/EMC oznake; linkovi (OBJR) isti; veraPDF PDF/UA-1 isti kao pre za svih 26 |
| Upload i linkovi | 26 novih asseta, md5 na CDN-u = lokalni. 29 linkova prebačeno: MSDS 17, Compliance 10, Accessibility 1, Accessibility Policy 1. Posle objave HTML sve 4 strane isti kao pre osim adresa PDF-ova. Svih 39 PDF linkova vraća 200. `order.py` na objavljenim: 38 fajlova 0, Sustainability 2016 dve ručno proverene oznake (infografik na str. 10, bočna kolona na str. 18). `build/assets.json` (`order_recheck`) i `build/redirects-301.csv` ažurirani. Dokazi: `qa/wcag/pdf-reading-order-2026-12-16-pass2.json` |
| Stari asseti | Još 26 nelinkovanih verzija (zamenjene u ovom prolazu). Brišu se samo uz potvrdu |

## Izmene 16. 12. 2026, treći prolaz (PDF naslovi tabela; sajt vizuelno isti)

| Izmena | Detalji |
|---|---|
| Nalaz | Korake 35.12/35.13 (VoiceOver čita naslove kolona u tabelama) uradio sam simulacijom umesto vlasnika. Novi alat `tools/pdftag/tblread.py` slaže svaku tagovanu tabelu kao čitač ekrana (TH sa Scope Column/Both iznad ćelije, TH sa Scope Row/Both levo od nje, ili Headers ID-jevi) i ispisuje šta se izgovara za svaku ćeliju. Od 39 PDF-ova 31 je u redu; 8 je izgovaralo pogrešan naslov |
| Uzrok (iskreno) | Originalni klijentovi SDS-ovi (šablon 45999/54646/55790/55530) već su imali THead/TH na pogrešnim mestima. Moj `fix_tables` od 13. 12. dao je tim TH ćelijama Scope po položaju, a prolaz `tblfix` od 15. 12. preskočio je tabele koje već imaju TH. Kod 51211, 48709, starog 48774 Rapidgel i 54075 klijentove oznake imaju pogrešan red naslova; veraPDF i ranije provere to ne vide, jer TH postoji. Brojač problema u `tblread.py` hvata samo nedostajuće naslove, pa je ovo nađeno čitanjem izlaza |
| Primeri | 55790 pre: "Skin contact:, Hold eyelids open and flush…, Rinse with water." posle: "Skin contact:, Rinse with water."; sastav "13463-41-7, Name of the Ingredient, Zinc Pyrithione". 51211: "Serious eye damage/eye irritation, Category 2" umesto dvaput "Category 2". 48709/Rapidgel: drugi red naslova (Alberta/Ontario/Quebec) više nije usred tela tabele |
| Popravka | `tools/pdftag/tblfix2.py` + `tblfix2-config.json`: po tabeli `row` (naziv reda kao TH Row), `rebuild` (sastav), `split` (tabela sa dva reda naslova), `layout`/`text` (rasporedne mreže kao tekst; ekološka tabela ostaje prava tabela). 54075 str. 5: linije sekcije 9 podeljene u posebne pasuse (`orderfix.py`, nova operacija `split_lines`: samo nove BDC/EMC oznake) i "Particle Size Distribution" vraćen pre naslova 10 |
| Provera | Svih 8 piksel-identično na 100 dpi, operatori crtanja isti, nijedan MCID izgubljen, linkovi isti (strana, položaj, adresa, roditelj), metapodaci isti, ParentTree bez grešaka, veraPDF PDF/UA-1 isti kao pre, `order.py` 0 na svih 8 |
| Upload i linkovi | 8 novih asseta, md5 na CDN-u = lokalni. Prebačeno 8 linkova: MSDS 2 (48709, stari Rapidgel), Compliance 6. Posle objave svih 27 strana isto kao pre osim tih 8 ID-jeva; nijedan stari ID nije ostao. Svih 39 PDF linkova 200; `tblread.py` 0 problema na svih 39; `order.py` 38 fajlova 0, Sustainability 2016 iste 2 prihvaćene napomene. Zapis: `qa/wcag/pdf-tables-2026-12-16.json`; `build/assets.json` (`tables_fixed`, `replaces`) i `build/redirects-301.csv` osveženi |
| Nije urađeno | Ljudska provera tabela čitačem (VoiceOver + Acrobat na Mac-u ili NVDA na Windows-u). Simulacija prati PDF/UA pravila za naslove, ali ne dokazuje šta tačno izgovara određena verzija čitača |
| Stari asseti | Još 8 nelinkovanih verzija (ukupno 21 + 23 + 26 + 8). Brišu se samo uz potvrdu |
| Brisanje starih PDF-ova | Uz potvrdu vlasnika obrisano svih 78 zamenjenih PDF asseta iz Webflow Assets. Pre brisanja: od 117 PDF-ova 39 je linkovano na 27 objavljenih strana (nijedna nije nacrt), ostalih 78 nigde (ni 404, ni kod sajta, ni redirect lista) i svaki ima živu verziju istog imena. Posle: 107 asseta, 39 PDF-ova; svih 39 linkova 200, isti md5. Webflow briše "meko": stare direktne adrese su odmah posle brisanja još otvarale fajl, ali ih sajt nigde ne linkuje. `tools/mk-manual-checklist.py` sada pokazuje na trenutne verzije (4 linka). Spisak: `qa/wcag/pdf-assets-deleted-2026-12-16.json` |

## Završna automatska provera 16. 12. 2026 (staging, posle svih izmena)

| Test | Rezultat |
|---|---|
| 1. axe WCAG 2.0 A/AA (27 × 1280/375) | **0 prekršaja** na 54 pokretanja |
| 2. axe 2.1/2.2 + best practice | Samo poznato: Webflow bedž (`region`, nestaje uz plan) i tačkice slajdera na Home (`target-size`, izuzetak "Equivalent") |
| 3. Tastatura (27 strana) | Skip link prvi i vodi u main, svaki korak ima vidljiv okvir, bez nevidljivih koraka i zamki, padajući meniji i mobilni meni rade. Test je dopunjen: okvir footer linkova crta se na `::before` (od 14. 12.), stari test ga nije video; fotografijom potvrđeno 12/12. Na 24 strane jedan Tab korak više nego 13. 12, a linkovi u HTML-u su isti; svaki korak je vidljiv |
| 4. Kontrast | axe 0; snimci Home/Privacy/Accessibility × 1440/768/375 pikselski isti kao 15. 12; ostale strane iste osim adresa PDF-ova, pa važe merenja od 13–14. 12 (piksel-merenje nije ponovo pokretano) |
| 5. Zoom 200% i 320 px | 27/27 bez horizontalnog skrola; 1 H1, 0 slika bez alt-a, 1 main, lang en |
| 6. Razmak teksta 1.4.12 (nova provera u `tools/a11ychk.js`) | 1280 px: 27/27. 320 px: 25/27; na Offices & Locations ("mginsberg@usapollo.net", "202.352.1995") i Multi-Year Plan ("accessibility@apollocorp.com") dugačak niz bez razmaka izlazi 6–13 px van ivice. Na 375 px u redu. To je WCAG 2.1, nije deo WCAG 2.0 / AODA. **Popravljeno isti dan, vidi ispod: sada 320 px 27/27** |
| 7. HTML validator | 0 grešaka (27 strana) |
| 8. `lang="en"` u statičnom HTML-u | 27/27 (ranije samo preko skripte) |
| 9. veraPDF PDF/UA-1 (39) | Samo poznate stavke 5-1 i 7.21.4.1-1 (fontovi u klijentovim fajlovima) |
| 10. PDF isti kao original | 39/39 pikselski isto kao klijentov original, 0 neoznačenog sadržaja; redosled 38/39 bez napomena (2016: 2 prihvaćene); tabele 39/39 |
| 11. Linkovi i preusmerenja | 39/39 PDF linkova 200 sa očekivanim md5; svih 62 cilja iz liste 301 vraća 200; svih 27 unutrašnjih linkova 200. Sama 301 preusmerenja mogu da se testiraju tek posle unosa (plaćeni plan) |
| 12. Baneri | Bez promene od piksel-poređenja 13–14. 12 |
| Zapis | `qa/wcag/final-regression-2026-12-16.json`, `qa/wcag/keyboard-results-2026-12-16.json`. Lighthouse nije ponovo pokretan (14. 12: 100 na 26 strana, Home 96) |

### Popravka 1.4.12 (razmak teksta na 320 px), 16. 12. 2026

| Stavka | Opis |
|---|---|
| Problem | Kad korisnik poveća razmak slova, na 320 px dugačka e-mail adresa izlazi 6–13 px van ivice: Offices & Locations i Multi-Year Plan |
| Zašto ne samo CSS | `overflow-wrap:anywhere` bi na Offices & Locations promenio širinu kolona tabele na svim širinama (ćelije su 50%, kolona sa e-mailom je šira samo zbog dužine adrese) |
| Rešenje | U head kodu klasa `.a11y-wrap{overflow-wrap:anywhere}`. U footer skripti: na stranama sa `.loc-link`/`.text-link` skripta gleda razmak slova; samo kad je veći od normalnog (korisnikov razmak), linku dodaje tu klasu i adresa može da pređe u novi red. Inače se ništa ne dešava |
| Provera pre objave | Kod ubačen na staging u testu: 120/120 snimaka isto (5 strana × 24 širine 280–1920); sa razmakom na 320 px sečenje 1 → 0 na obe strane, i kad je razmak uključen pre skripte; 0 grešaka u skripti |
| Provera posle objave | Novi kod na 27/27 strana; 88/88 snimaka isto pre i posle (11 strana × 8 širina); Home/Privacy/Accessibility isto kao osnovni snimci, footer za čitač ekrana isti; 1.4.12: 1280 27/27, 320 27/27, ostali rezultati iz `a11ychk` isti; axe WCAG 2.0: 0 na 54 pokretanja |
| Napomena | Na 280 px (ispod granice od 320) veliki naslov "Accessibility" na Multi-Year strani i dalje malo izlazi uz razmak; to je van testa, ostavljeno |
| Fajlovi | `build/webflow/site-head.html`, `build/webflow/site-footer.html`, `qa/wcag/final-regression-2026-12-16.json` (stavka 6, "fix") |

## Izmene 16. 12. 2026, četvrti prolaz (redosled teksta u PDF fajlu za iPhone; sajt vizuelno isti)

| Izmena | Detalji |
|---|---|
| Nalaz | QA 36.5–36.7: VoiceOver na iPhone-u u SDS SAM 55790 preskače "Name of the product:" i čita ga na kraju strane. Apple-ov PDF prikaz ne koristi tagove, nego čita tekst redom kojim je upisan u fajl. Word izvoz je oznake upisao posle cele strane |
| Provera svih 39 | `tools/pdftag/corder.py`: redosled teksta u fajlu prema redosledu tagova. 35 od 39 PDF-ova je imalo tekst van reda (ukupno 2956 komada); 4 su bila u redu (HSS 001, SAM 49119, Multi-Year Plan 2013, Accessibility Policy) |
| Popravka | `tools/pdftag/cofix.py`: sadržaj strane se deli na označene delove i ponovo upisuje po redosledu tagova kad god se time ne prelazi preko nečega što se preklapa. Svaki deo ponavlja svoje stanje (cm, Tm/Td lanac, boje, isečak), pa se crta isto. Svaka strana se poredi pikselima; potez koji menja i jedan piksel se vraća |
| Rezultat | Tekst van reda 2956 → 4. SAM 55790 u fajlu: "SECTION 1 -- IDENTIFICATION", "Name of the product:", "Date of Issue:", "Date of Revision:", "Manufactured by:". Ostalo: 52228 (2, naslovna traka sekcije 9 preko teksta), Vit E (1, ćelija "-0.32" dodiruje okvir), Sustainability 2015 (1, str. 28 "Energy") — pomeranje bi promenilo izgled |
| Provera | Svih 35: MuPDF 72 i 150 dpi i poppler 100 dpi isto kao živa verzija; isti MCID-jevi i isti tekst po MCID-u; struktura tagova, `order.py` i `tblread.py` isti; prema klijentovom originalu pikselski isto i 0 neoznačenog sadržaja; veraPDF PDF/UA-1 isti (samo poznate 5-1 i 7.21.4.1-1) |
| Upload i linkovi | 35 novih asseta (ista imena), md5 na CDN-u = lokalni. 36 linkova prebačeno: MSDS 22 (SAM 46034 dva puta, kao original), Compliance 14; tip linka, `target`, `rel`, `aria-label` isti. Posle objave svih 27 strana isto kao pre osim 35 ID-jeva; nijedan stari ID nije ostao. 39/39 PDF linkova 200; 37 PDF ciljeva u `build/redirects-301.csv` ažurirano i vraća 200. `build/assets.json`: `content_order`, `replaces` |
| Zapis | `qa/wcag/pdf-content-order-2026-12-16.json` |
| Brisanje starih PDF-ova | Uz potvrdu vlasnika obrisano 35 zamenjenih PDF asseta. Pre brisanja: 142 asseta, 74 PDF-a (39 linkovano + 35 starih); stari ID-jevi nisu ni na jednoj od 27 objavljenih strana, ni u `build/redirects-301.csv`, ni u kodu sajta (`build/webflow`), ni u checklisti. Posle: 107 asseta, 39 PDF-ova; 27 strana isto, 39/39 PDF linkova 200 sa tačnim md5 |
| iPhone potvrda | QA 36.8–36.9 OK: VoiceOver u SDS SAM 55790 posle "SECTION 1 -- IDENTIFICATION" odmah čita "Name of the product:" i ostatak sekcije 1 |

## Izmene 17. 12. 2026 (zahtev klijenta: Login bez linka)

| Izmena | Detalji |
|---|---|
| Zahtev | Robert Spano (e-mail): "please remove this link on the login – keep the text disable the link" |
| Header (Navbar komponenta) | Link `.sub-nav-link.login` (http://dev.icon1.net/apollobenefit/login.aspx, `target=_blank`, sr-only "(opens in a new tab)") zamenjen sa `<span class="sub-nav-text">Login</span>`; nova klasa `.sub-nav-text` (boja #c62127, bez hover stanja). Klasa `login` ostaje jer je koristi i Compliance |
| Footer (Footer komponenta) | Link `.ft-sub-link.is-login` zamenjen sa `<span class="ft-sub-text">Login</span>`; nova klasa `.ft-sub-text` (#c62127). Skripta `footertargetsize` gleda `.ft-sub-item`, pa radi isto |
| Provera | Posle objave: header i footer na Home, Compliance i Privacy na 1920/1280/991/768/600/375 px, 36/36 snimaka 0 piksela razlike; pozicija i boja reči "Login" iste. Na hover ostaje crven (nema promene boje), kursor običan; nijedan Login link nije ostao, Tab ga preskače. axe WCAG 2.0: 0 grešaka (3 strane × 2 širine) |
| Fajlovi | `build/webflow/navbar.html`, `build/webflow/navbar.css`, `tools/mk-manual-checklist.py` (stavka gornjeg reda menija) |

## Izmene 17. 12. 2026 (banneri: pravi tekst umesto teksta u slici, WCAG 1.4.5)

| Izmena | Detalji |
|---|---|
| Šta | 12 banera (14 mesta: Home 3 slajda, Products, R&D, About, Compliance, Services, Distribution, Mission, Animal Testing, Green Initiative, Offices & Locations, Privacy, Careers): natpis je sada pravi HTML tekst u fontu Gotham (500), postavljen preko nove pozadine bez teksta. Logotipi i značke ostaju u slici |
| Pozadine | `build/webp/<ime>-notext.webp` (q95): tekst uklonjen iz originala (OpenCV inpaint samo na pikselima slova), ostatak slike isti. Postavljene na sve Image elemente; originalne slike ostaju u Assets |
| Pozicija i veličina | Za svaki blok teksta izmereni položaj, veličina, razmak slova, prored i boja (naslovi: gradijent kao na originalu) prema originalu na 1920 px. Mere u `cqw` (skaliraju se sa banerom kao slika). Podaci: `build/banners/<ime>-fit3.json`, CSS: `build/webflow/banners.css`, HTML: `build/webflow/banners.html`, alati: `tools/banners/` (traže lokalnu kopiju Gotham fonta, nije u repou) |
| Webflow | Klasa `ban-t` + kombo klase `is-<baner>-h/-s/-t1/-t2`; kontejner `.hero-caption` (već postojao) kao prvo dete `.hero-slides`, na početnoj u svakom `.hero-slide` uz kombo `is-slide` (`user-select:none`, da prevlačenje slajdera ne označava tekst) |
| Čitač ekrana | Redosled: naslov, podnaslov, pa slika. Naslovi su pasusi (H1 strane nepromenjen, 1 po strani). "Apollo" iz logotipa dodat kao sr-only ispred naslova (Home 1, About, Compliance). Znak "\|" sakriven (`aria-hidden`), čitač ga više ne izgovara. Alt: Mission i Careers samo logotipi, Green Initiative "Certificate of Environmental Accomplishment.", Animal Testing "A rabbit sits among daisies.", Home 1 samo nagrade; ostale slike dekorativne (`alt=""`). Tekst 1:1 kao na baneru, uključujući "There’s is always…" i "insightful; product" |
| Provera piksela | 15 snimaka × 7 širina (1920/1440/1280/991/768/600/375) pre i posle. Na 1920: razlika 0.56–2.4% piksela, samo ivice slova. Na manjim širinama tekst je oštriji nego umanjena slika; pregled `qa/banneri-pre-posle.jpg` |
| Ostale provere | axe WCAG 2.0 na 13 strana × 2 širine: 0 grešaka. Slajder: strelice, prevlačenje, tastatura rade; neaktivni slajdovi skriveni i za čitač; bez horizontalnog skrola na 320 px; tekst uvek unutar banera; kursor "move" isti |
| Kontrast | Svi naslovi (gradijent, ≥24 px na desktopu) i podnaslovi ≥ 4.5:1, Contact Us "Telephone"/"Email" bile #9d9d9d = 2.71:1 (isto na originalnoj slici); 17. 12. potamnjene na #767676 = 4.54:1 (jedina vidljiva razlika od originala na banerima) |
| Napomene | (1) Home, About i Products su ranije na mobilnom dobijali umanjene verzije slike (Webflow srcset); nove slike nemaju te verzije, pa telefon preuzima punu sliku (37–84 KB umesto ~9–27 KB). Izgled isti. Webflow ne dozvoljava ručni srcset. (2) Tekst banera je u `cqw`, pa ga zum pretraživača ne povećava (isto kao ranije sliku); revizor ovo može da označi po WCAG tehnici F94 |
| Mac i iPhone (popravka 17. 12.) | Na Mac-u naslov banera je bio pomeren nagore i odsečen odozgo. Uzrok: fajl GothamMedium.ttf ima pokvarene vertikalne metrike (`hhea` ascent/descent = 0, OS/2 v0). Linux uzima OS/2 typo (730/-160), Mac i iOS čitaju `hhea` (0/0), pa je tekst bio 0.285em više i gradijent se sekao na vrhu; Windows čita usWin (922/165), tekst ~0.09em niže. Rešenje: isti font, samo metrike: `hhea` = typo (730/-160/67), OS/2 v4 + USE_TYPO_METRICS (`tools/banners/fixfont.py`). Zamenjen fajl postojećeg fonta Gotham 500 u Webflow-u (isti font zapis, nov fajl `fonts/6b243574…-GothamMedium.ttf`, md5 proveren na CDN-u), objavljeno. Provera: simulacija Mac-a sa starim fontom daje isto što i snimak sa Mac-a; sa novim fontom 60 snimaka (15 mesta × 4 širine) = 0 različitih piksela i za Linux i za Mac. Kad klijent kupi licencirani Gotham, ponovo proveriti položaj teksta (druge metrike) |
| Mac test (17. 12.) | Korisnik potvrdio na Mac-u da izgleda dobro. Automatski: www.apollocorp.com vs staging, 15 mesta × 5 Mac širina (1000/1440/1512/1728/1920, Retina 2x), Gotham sa samo `hhea` metrikama (što čita macOS). Za svaki blok teksta izmeren pomak u odnosu na original: 160 blokova, svi u okviru 1.5 CSS px (150 u okviru 1 px), na 1920 svi ≤ 0.5 px. Kontrola sa starim fontom: pomak 4–14 px (test hvata grešku). Razlika piksela 0.8–6.7%: oštrina (original je JPEG, na Retini uvećan), ne položaj. Stari sajt: Animal Testing baner se ispod 1920 px ne smanjuje (quirks mode, seče se desno i pravi skrol u stranu); novi se smanjuje kao svi ostali, za poređenje original smanjen. Alati `qa/tools/mac-banners.js`, `mac-cmp.py`, `mac-sheet.py`; rezultati `qa/wcag/mac-banners-2026-12-17.json`; slike `qa/mac-baneri-1440.jpg`, `qa/mac-home-pre-posle.jpg` |
| Contact Us sive linije (17. 12.) | Po odluci korisnika "Telephone" i "Email" #9d9d9d → #767676 (combo `is-contact-t1/-t2`), objavljeno; izmereno na baneru 4.54:1, položaj teksta nepromenjen |
| Stari Animal Testing (nalaz 17. 12.) | (1) Na vrhu `animal-testing.html` pre `<!doctype html>` stoji zalutali tekst "COVID-19 Hand Sanitizer" (jedina od 23 strane): prikazuje se kao običan tekst iznad headera i prebacuje stranu u quirks mode. Nismo ga preneli. (2) Jssor slajder na toj strani baca grešku "Navigator item prototype not defined", pa se baner ne smanjuje: uvek 1920×400 px, strana široka 1920 px (skrol u stranu na svakom ekranu < 1920); na telefonu se vidi prazan beli blok bez teksta, a ista greška zaustavi i mobilni MENU (nema ga samo na ovoj strani). Novi sajt: baner se smanjuje kao na svim ostalim stranama, MENU radi. Pregled `qa/animal-testing-stari-novi.jpg`. Odluka korisnika 17. 12.: ostaje kako je (baner se smanjuje, MENU radi); greške starog sajta se ne kopiraju |


## Kompletan QA 17. 12. 2026 (memo konsultanta + WCAG 2.0 AA, staging)

| Stavka | Rezultat |
|---|---|
| Nalaz: objava 21:34 UTC | Sajt je objavljen 17. 12. u 21:34 UTC (22:34 po beogradskom vremenu) sa izmenama iz Designera koje nisu iz ovog projekta (naša poslednja objava ~20:10 UTC). (1) Login je u headeru i footeru ponovo link (dev.icon1.net, nova kartica). Klijent je tražio običan tekst (vidi gore). Header izgleda isto u oba slučaja. (2) Footer Accessibility: 3 nova linka (Accessible Formats & Communication Supports, Accessibility Feedback, Recruitment Accommodation), sada tačno kao struktura iz memoa; ciljevi imaju id. Footer je viši ispod 992 px (+144 px na 600). (3) Baneri do 991 px: novo pravilo `.ban-t {position:static}` i veličine u rem, pa je tekst ispod slike, veći, a na slici se vide blagi tragovi uklonjenog teksta. Desktop (≥992 px) je isti kao `build/webflow/banners.css`. (4) Multi-Year plan: podnaslov p → h2; Offices: imena firmi p → h3. Odluka korisnika 17. 12.: ostaju 3 linka u footeru, baneri ispod 992 px i naslovi; Login je posle toga, na zahtev korisnika, ponovo običan tekst (sledeći red). `build/webflow/banners.css` pokazuje stanje pre te objave; važi ono što je objavljeno. **20. 12.: na zahtev korisnika baneri (i citati na početnoj) ispod 992 px vraćeni kao na starom sajtu, vidi "Izmene 20. 12. 2026"; `banners.css` ponovo odgovara objavljenom.** Slike: `qa/footer-promena-2134.jpg`, `qa/baneri-tablet-telefon-2134.jpg` |
| Login ponovo tekst (~22:25 UTC) | Na zahtev korisnika ("Vrati Login kao tekst") Login u headeru i footeru je ponovo `<span class="sub-nav-text">` / `<span class="ft-sub-text">` (#c62127), linkovi na dev.icon1.net uklonjeni, kao u izmeni od 17. 12. gore; 3 linka u footeru, baneri i naslovi iz objave 21:34 ostaju. Provera posle objave: 0 icon1 linkova (Home, Compliance, Privacy, Offices); header i footer na Home, Compliance, Privacy na 1920/1280/991/768/600/375 px, 36/36 snimaka 0 piksela razlike prema stanju sa linkom; hover ostaje crven, kursor običan, Tab ga ne fokusira; axe WCAG 2.0 54/54 0 grešaka; tastatura 27/27 prolazi, 2 Tab koraka manje po strani (Offices 1, test staje na mapi) |
| 1. axe WCAG 2.0 | 54 provere (27 × 1280/375): 0 grešaka |
| 2. axe 2.1/2.2 + best practice | Samo poznato: `region` (Webflow bedž), `target-size` tačkice slajdera na Home (samo 2.2) |
| 3. Tastatura | 27/27: skip link prvi i vodi na main, fokus vidljiv na svakom koraku, bez zamki, padajući meniji Enter/Esc, mobilni meni i Esc. +3 koraka po strani zbog novih linkova u footeru, svi sa okvirom fokusa |
| 4. Kontrast | axe 0 grešaka. Desktop baneri isti kao u testu od 17. 12. (Contact linije 4.54:1). Novi tekst banera na belom ispod 992 px: podnaslovi 5.25–20.75:1, naslovi su veliki tekst (45–58 px), najniže 3.77:1 (Contact Us), granica 3:1 |
| 5. Zum 200% i 320 px | 27/27 bez horizontalnog skrola; 1 H1, 1 main, lang en, 0 slika bez alt-a |
| 6. Razmak teksta 1.4.12 (samo WCAG 2.1) | 320: 26/27, 1280: 22/27; tekst banera izlazi iz banera na 6 mesta. Nije deo WCAG 2.0 AA / AODA |
| 7. html-validate | 0 grešaka. Preset a11y prijavljuje samo namerno `role="list"` na listama menija (zbog VoiceOver-a) |
| 8. Statički HTML | lang en 27/27; 27 jedinstvenih naslova; 140 slika (0 bez alt-a, 14 dekorativnih `alt=""`); 1718 linkova (0 praznih, 0 nejasnih, svih 97 za novu karticu najavljeno); 1 H1 po strani, 0 preskočenih nivoa; 0 dupliranih id; nema formi, videa, zvuka, treptanja ni meta refresh; 1 iframe (mapa, ima title) |
| 9–10b. PDF | 39/39 živih PDF-ova bajt-po-bajt isti kao provereni 16. 12.; veraPDF samo poznate 5-1 i 7.21.4.1-1 (klijentovi fajlovi); redosled čitanja: 38 bez napomena, Sustainability 2016 dve prihvaćene; tabele 39/39 bez problema |
| 11. Linkovi | 39 PDF linkova 200 i svi su trenutni asseti iz `build/assets.json`; 27/27 internih strana 200; 31/31 sidara postoji; 62 cilja 301 liste vraćaju 200 |
| 12. Baneri | Desktop isti; ispod 992 px promenjeni objavom u 21:34 (vidi prvi red). 20. 12. vraćeno kao na starom sajtu |
| Memo 1 (WCAG lista) | Slike, tastatura, naslovi, kontrast, linkovi, PDF, naslovi strana, čitač ekrana, zum, tabele, treptanje, jezik: ispunjeno. Forme i video: nema ih na sajtu |
| Memo 2–8 | Accessibility strana, Accessible Formats, kontakt blok, Feedback, PDF-ovi, Careers "Accommodation during Recruitment": ispunjeno. Otvoreno: Multi-Year Plan 2026–2031 (strana i PDF su i dalje 2013–2018), politika HRS 014 2022, potvrda adrese accessibility@ (sve od klijenta). Memo 9 (izveštaj 31. 12.) radi klijent |
| WCAG 2.0 A/AA | 26 ispunjeno, 12 nije primenljivo, 0 neispunjeno (1.2.x, 1.4.2, 2.2.1, 3.2.2, 3.3.x nisu primenljivi; 3.1.2 ispunjeno, kao u tabeli revizije) |
| Lista kriterijuma | Upoređeno sa zvaničnom W3C stranom (w3.org/TR/WCAG20, 17. 12.): 61 kriterijum, 25 A + 13 AA + 23 AAA. Naših 38 su tačno svi A i AA, nijedan ne fali, nijedan višak |
| Lista WCAG zahteva | Claude Doc "WCAG 2.0 AA: šta zahteva i šta smo uradili (Apollo Corp v2)": svih 38 kriterijuma po principima (šta zahteva, šta smo uradili, status), 5 uslova standarda, pravila za novi sadržaj, otvorene stavke. Engleska verzija: "WCAG 2.0 AA: what it requires and what we did (Apollo Corp v2)". Ni u jednom dokumentu nema datuma roka (na zahtev korisnika) |
| Zapis | `qa/wcag/complete-qa-2026-12-17.json` |
| Izveštaj | Claude Doc "Apollo Corp v2: pristupačnost, šta je urađeno (WCAG 2.0 AA / AODA)" (17. 12.): urađeno na sajtu, PDF-ovi, memo stavka po stavka, 38 WCAG kriterijuma, testovi, otvorene stavke. Engleska verzija: Claude Doc "Apollo Corp v2: accessibility, what has been done (WCAG 2.0 AA / AODA)", isti sadržaj, Login kao tekst |

## Izmene 20. 12. 2026 (baneri i citati na telefonu kao na starom sajtu)

| Stavka | Rezultat |
|---|---|
| Zahtev | Korisnik (snimci početne na širini telefona): baneri nisu identični starom sajtu, popraviti hitno |
| Uzrok | Objava od 17. 12. u 21:34 UTC (ne iz ovog projekta) dodala je pravila za tablet i telefon (≤991 px, ≤479 px): tekst banera ispod slike, veći (rem), raspored slajdera u grid, tačkice, strelice i pauza pomereni. Ista objava je suzila citate na početnoj (padding 32 px, strelice 24 px unutra), pa je sekcija na 393 px bila viša (532 umesto 428 px) |
| Izmena | U Webflow-u obrisana sva ta pravila za tablet i telefon: `hero-viewport`, `hero-slides`, `hero-slide`, `hero-img`, `hero-dots`, `hero-arrow`, `hero-pause`, `hero-caption`, `hero-cap-title`, `hero-cap-text` (8 kategorija proizvoda), `ban-t` i svih 26 kombo klasa; `quotes`, `quotes-arrow`, `is-prev`, `is-next`. Pauza na telefonu ponovo dole desno (4 px, 24×24). Objavljeno dva puta (baneri, pa citati) |
| CSS | Objavljeni CSS je pravilo po pravilo isti kao 17. 12. u 19:19 UTC, osim odobrenih sivih linija Contact Us (#767676). `build/webflow/banners.css` ponovo odgovara objavljenom |
| HTML | Svih 27 strana isto pre i posle, osim heša CSS-a i novog Webflow `srcset` na 5 slika banera (Home 3 slajda, About, Products): Webflow je sam napravio manje verzije istih slika (telefon više ne preuzima punu sliku, vidi napomenu 17. 12.) |
| Provera banera | `qa/tools/mac-banners.js` + `mac-cmp.py`: www.apollocorp.com prema stagingu, 15 banera × 7 širina (991/768/600/479/393/375/320), Retina 2x. 224 bloka teksta: vodoravno 0 px (jedan 0.5 px na 991), uspravno najviše 1.5 px (zaokruživanje). Baner iste veličine kao original na svim širinama (osim Animal Testing, greška starog sajta, odluka 17. 12.) |
| Citati | 393 i 768 px: visina 428 i 272 px i položaj strelica isti kao na originalu |
| MENU traka | Izmereno rgb(0, 76, 143) na oba sajta; razlika boje na snimcima korisnika potiče od profila boja alata za snimanje |
| axe WCAG 2.0 | 27 strana × 1280/375 = 54 provere, 0 grešaka |
| Potvrda | Korisnik proverio početnu na telefonu 20. 12.: izgleda dobro |
| Zapis | `qa/wcag/banners-mobile-revert-2026-12-20.json`, slika `qa/baneri-telefon-vraceno.jpg` |


## Poređenje celog sajta sa starim, 20. 12. 2026

| Stavka | Rezultat |
|---|---|
| Zahtev | Korisnik: "aj sad uporedi sve je l kao na starom sajtu" |
| Kako | `qa/tools/fullcmp.js`: www.apollocorp.com prema stagingu, 23 strane × 8 širina (1920/1440/1280/991/768/600/375/320), snimci ekran po ekran od vrha do dna. Stari slajder bez autoplay-a, naš zaustavljen dugmetom pauze; fontovi lokalno (Century Gothic, Gotham); Bootstrap 3.3.7 za staru Our Commitments iz npm paketa (isti sha384 kao na strani, jsdelivr je ovde blokiran). `qa/tools/fullcmp-stitch.py`: snimci spojeni u celu stranu, poređeno sve iznad footera (footer ima odobrene razlike: kolona Accessibility, 3 linka, Site Map, 2026). `fullcmp.py` (poređenje po ekranu) ostaje za brzi pregled |
| Meniji | Mobilni meni i podmeni Products na 375/768 isti; padajući meniji Products i Our Commitments na 1440 isti |
| Rezultat | 184 kombinacije: 99 iste (razlika ≤ 1.6%, samo ivice slova i parallax), 62 poznate razlike, 23 namerne (991 px). Nema nove razlike |
| Iste | Desktop (1280–1920): Home, About, Products, 8 kategorija proizvoda (Hair Care na 1920), MSDS, Services, R&D, Distribution, Mission, Green, Offices, Privacy. Telefon (375/320) i 768: iste strane osim dole navedenih |
| Poznate razlike | 769–991 px mobilni meni (stari ima desktop meni širi od ekrana); 600 px cela strana niža za 25 px (gornji meni ispod logotipa); Careers AODA sekcija (+161 px); Compliance i MSDS "(PDF)" uz linkove; podvučeni linkovi (Offices, Compliance, Careers); Distribution i Green na ≤768 slika se smanjuje (na starom je odsečena desno); Our Commitments kontrast (svetliji sloj preko fotografije, beli panel iza naslova, tamnija narandžasta i plava, puna zelena traka, podvučen link) i na ≤768 +60 px jer stari nema MENU; Animal Testing i Hair Care greške starog sajta (baner 1920 px) |
| Poreklo razlika | Dopis savetnika (PDF): doslovno traženi footer ACCESSIBILITY i Careers "Accommodation during Recruitment"; iz tačke 1 (WCAG 2.0 AA lista): kontrast Our Commitments ("Colour contrast"), "(PDF)" uz linkove ("Links", "PDFs"), meni 769–991 / 600 px i slike Distribution i Green ("Zoom/text resizing"); WCAG 2.0 AA van liste: podvučeni linkovi (1.4.1), Site Map (2.4.5). Nisu iz dopisa: greške starog sajta (Animal Testing, Hair Care, MENU na Our Commitments), godina 2026 |
| Odluka | Korisnik 20. 12.: Our Commitments ostaje sa boljim kontrastom ("Ostaje ovako") |
| Zapis | `qa/wcag/fullcmp-2026-12-20.json` (svaka strana i širina sa ocenom), slika `qa/commitments-stari-novi-1440.jpg` |


## Klijentovi dokumenti 21. 12. 2026 (HRS 014 Rev. 5 i plan 2027–2031) i detaljan QA

| Stavka | Rezultat |
|---|---|
| Zahtev | Korisnik: klijent je poslao HRS 014 (2022) i Multi-Year Accessibility Plan; ubaciti ih, pa detaljan QA: da li je sajt vizuelno isti kao trenutni i da li poštuje sva pravila iz dopisa (WCAG 2.0 AA), na kraju dodatna pitanja |
| Ulaz | Dva skena (po 9 strana, samo slika, bez tagova). Skenovi nisu u repou (interni HR originali) |
| Prepis | `tools/clientdocs/content.py`, provera reč po reč prema OCR-u (`wcmp.py`): razlikuju se samo namerne ispravke. HRS 014: "drain injury" → "brain injury", "SELECTON" → "Selection", "maybe available" → "may be available", "are communicates to" → "are communicated to". Plan: izbačeno 7 oznaka "[ontario.ca]", red sa crtama u tački 15 prikazan kao lista, potpis kao tekst. Izostavljeno: polje "Training Required" i napomena o važenju štampe |
| PDF-ovi | Novi pristupačni PDF-ovi iz prepisa (`gen.py` → `mkpdf.js` → `pdfpost.py`): `HRS-014-Accessibility-Policy-Rev5-2022.pdf` (11 strana, asset 6b299c828ae750e705b1f939) i `Multi-Year-Accessibility-Plan-2027-2031.pdf` (10 strana, asset 6b299c82717b06bd85b91497). veraPDF PDF/UA-1 PASS, naslovi H1/H2/H3, zaglavlja tabela sa scope, logo sa alt, jezik en, brojevi strana kao artefakt. Živi fajlovi isti bajt po bajt (md5) |
| Sajt | /accessibility-policy: tekst iz 2016. zamenjen sa HRS 014 Rev. 5 (tabela "Standard details", tabela izmena, odeljci 1.0–12.0). /multi-year-accessibility-plan: plan 2013–2018 zamenjen planom 2027–2031 (podnaslov ostaje H2 kao odlučeno 17. 12.). /accessibility: oba PDF linka na nove fajlove. /compliance: HRS 014 na novi PDF, "Multi-Year Accessibility Plan 2013-2018" → "2027-2031" (tekst, aria-label, PDF). Footer na svim stranama: "2026–2031" → "2027–2031" (visina footera i link isti na 8 širina) |
| Nađeno i popravljeno | Na telefonu (320–375 px) tabela izmena i tabela prioriteta bile su šire od kolone, a sekcija ima overflow hidden, pa se desni deo odsecao. Svaka tabela je sada u `div.aoda-table-wrap` (role=region, aria-label, tabindex=0, overflow-x:auto), a ispod 480 px ćelije imaju padding 6px 8px. Na 375 i 414 px svih 5 tabela staje cele; na 320/360 px dve se pomeraju bočno, ništa nije odsečeno. Desktop 600–1440 px isti do piksela pre i posle (10/10) |
| Spoljne izmene | Snimak pre bilo kakve izmene (21. 12.) prema posle: razlikuje se samo gore navedeno, a site.css ima samo nove klase. Neobjavljena izmena od 21:19 UTC ne vidi se u objavljenom HTML/CSS-u 27 strana |
| Izgled celog sajta | `qa/tools/fullcmp.js` + `fullcmp-stitch.py`: 23 strane × 8 širina = 184, sve isto kao 20. 12. (99 iste, 62 poznate, 23 namerne). Nema nove razlike |
| Tekst strana | Objavljeni tekst obe strane jednak je generisanim delovima (24.408 i 13.840 znakova) |
| axe WCAG 2.0 | 54/54 (27 strana × 1280/375): 0 grešaka; posle popravke tabela 4 promenjene strane 8/8: 0. Šire (2.1/2.2 + best practice): samo `region` (Webflow bedž, samo staging) |
| Kontrast (mereno) | Obe strane na 1440/375/320: 73 i 100 tekstova, 0 ispod 4.5:1 (3:1 za veliki tekst); najniže 6.48:1 (H1) |
| Tastatura | 4 promenjene strane: skip link prvi i vodi u main, fokus vidljiv, bez zamki, meniji, mobilni meni i Esc |
| Struktura | 1 H1, 1 main, lang en, nivoi naslova bez preskakanja; bez horizontalnog skrola na 320/640/1280; razmak teksta 1.4.12 bez odsecanja |
| Linkovi | 38 različitih PDF linkova na sajtu, svi 200; 0 linkova na stari PDF politike i stari plan. 301 lista: stari PDF-ovi i dalje vode na /accessibility-policy i /multi-year-accessibility-plan, gde je sada nova verzija |
| Memo | 1, 4–8 ispunjeno kao 17. 12.; 2 (politika HRS 014) i 3 (višegodišnji plan) sada ispunjeni; plan je 2027–2031, a memo je pominjao 2026–2031. 9 (izveštaj do 31. 12.) radi klijent |
| Stari PDF-ovi | 2016 politika (6b22fc5245f32f49d43ea79c) i plan 2013–2018 (6b21c7d974ec8997b5b392c3) više nisu linkovani. Obrisani iz Webflow Assets 21. 12. po odluci korisnika ("da obrisi ih"). Posle brisanja: oba vraćaju 404 u Webflow-u, 0 strana linkuje na njih, svih 38 PDF linkova na 27 strana vraća 200. Originali ostaju lokalno u `source/`. `build/assets.json` dopunjen (`deleted`) |
| Pitanja za klijenta | Period 2027–2031 umesto 2026–2031; oznake [ontario.ca] (izbaciti ili pravi linkovi); interni ton teksta objavljen kakav jeste; polje "Training Required"; potpis kao tekst; u planu (tačka 13) samo poštanska adresa, potvrda accessibility@; brisanje starih PDF-ova; "Publish Plan on Apollo website – Dec. 2026" traži da novi sajt bude živ do 31. 12. ili da se plan stavi i na trenutni sajt; izveštaj do 31. 12. podnosi klijent; i dalje otvoreno SAM 40996 i licenca za Gotham |
| Odluke korisnika (problem po problem) | 1) stari PDF-ovi: obrisani. 2) period plana: ostaje 2027–2031 kako piše u klijentovom dokumentu (5 godina, u skladu sa AODA pregledom bar jednom u 5 godina); na sajtu ništa ne menjamo. 3) 7 oznaka "[ontario.ca]": ostaju izbačene (linkovi izgubljeni u skenu, ne izmišljamo izvore; rečenice nepromenjene). 4) interni ton ("should", "defensible audit trail"): tekst ostaje tačno kako je klijent poslao (zvanični dokument HR-a, verzija na sajtu = original). 5) polje "Training Required on this SOP/Revision": dodato kao u njihovom dokumentu, vrednost "YES / NO" (u skenu nijedan kvadratić nije označen, samo potpis prelazi preko). Red dodat u tabelu "Standard details" na /accessibility-policy (posle "Supersedes Date") i u PDF; novi PDF 6b29a7093d1034946219b8b1 (11 strana, veraPDF ua1 PASS, md5 na CDN-u isti), linkovi prebačeni na /accessibility-policy, /accessibility i /compliance; prva verzija od danas (6b299c828ae750e705b1f939) obrisana. Posle objave: razlika na sajtu samo ta 3 linka i novi red; axe WCAG 2.0 na 3 strane × 1280/375: 0 grešaka; tabela staje na 320–1280 (bez horizontalnog skrola strane); 38 PDF linkova, svi 200. 6) potpisi: ostaju kao tekst (nazivi funkcija; u planu "signed original on file with Human Resources"); korisniku poslate slike sken / sajt / PDF. Izgled PDF-ova: ostaje naš (prekucan, pristupačan, PDF/UA); sken nije pristupačan (samo slike), pa se ne objavljuje. 7) plan, tačka 13 (feedback): ostaje samo poštanska adresa kako su poslali; mejl i telefon su na /accessibility; od klijenta i dalje treba potvrda da accessibility@apollocorp.com radi. 8) rok "Publish Plan on Apollo website – Dec. 2026" i izveštaj do 31. 12.: ne napominjemo klijentu (odluka korisnika); na sajtu ništa ne menjamo. 9) SAM 40996 (link vodi na SDS za SAM 46034, kao na originalu) i licence za Century Gothic i Gotham: ne pitamo klijenta (odluka korisnika); na sajtu ništa ne menjamo. Svih 9 problema iz QA 21. 12. rešeno odlukama korisnika |
| Alati | `tools/clientdocs/` (content.py, gen.py, mkpdf.js, pdfpost.py, wcmp.py, snap.py, hdiff.py, pgshot.js, tblfit.js, tbltry.js, ftyear.js, urls.json) |
| Zapis | `qa/wcag/client-docs-2026-12-21.json`, `qa/wcag/fullcmp-2026-12-21.json` |

## Kompletan QA 21. 12. 2026 (ceo sajt: vizuelno kao stari + WCAG 2.0 AA / AODA + memo)

| Stavka | Rezultat |
|---|---|
| Izmene sa strane | Nema: novi snimak 27 strana + CSS jednak snimku posle naše poslednje objave (red "Training Required") |
| Vizuelno (23 strane × 8 širina) | 184/184 isto kao jutrošnje poređenje: 99 identično, 62 poznato, 23 namerno (meni 769–991 px). Sve razlike su odobrene popravke pristupačnosti ili greške starog sajta koje nismo kopirali. 0 novih razlika |
| 1. axe WCAG 2.0 | 54/54 (27 × 1280/375): 0 grešaka |
| 2. axe 2.1/2.2 + best practice | Samo poznato: `region` (Webflow bedž, samo staging), `target-size` tačkice slajdera na Home (samo 2.2) |
| 3. Tastatura | 27/27: skip link prvi i vodi u main, fokus vidljiv na svakom koraku, bez zamki, padajući meniji Enter/Esc, mobilni meni i Esc |
| 4. Kontrast | axe 0 grešaka. Merenje piksela: 16 strana × 1440/768/375, 2376 tekstova, sve iznad granice osim 2 sive linije na Contact Us baneru (Offices & Locations, #767676 od 17. 12.): na beloj 4.54:1, na stvarnoj JPEG pozadini (#FEFEFE) medijana 4.50:1 (prolazi), 1% piksela JPEG šum do 4.36:1. Opcija za sigurnu marginu: #737373 (medijana 4.70, 1% 4.55), čeka odluku korisnika |
| 5. Zum 200% i 320 px | 27/27 bez horizontalnog skrola (320/640/1280); 1 H1, 1 main, lang en, 0 slika bez alt-a |
| 6. Razmak teksta 1.4.12 (samo WCAG 2.1) | 1280: 22/27, 320: 22/27 (tekst banera u `.hero-slides` na Home, About, R&D, Offices, Compliance). Na 320 bilo 26/27 pre vraćanja mobilnih banera kao na starom sajtu (20. 12.). Nije deo WCAG 2.0 AA / AODA |
| 7. html-validate | 0 grešaka; preset a11y samo namerno `role="list"` |
| 8. Statički HTML | lang en 27/27; 27 jedinstvenih naslova; 140 slika (0 bez alt-a); 1661 link (0 praznih, 43 za novu karticu, svi najavljeni; 54 manje nego 17. 12. = Login linkovi pretvoreni u tekst); 1 H1, 0 preskočenih nivoa, 0 dupliranih id, nema formi ni videa |
| 9–10. PDF | 39/39 živih PDF-ova bajt-po-bajt isti kao provereni; veraPDF: politika i plan potpuno prolaze, ostalih 37 samo poznate 5-1 i 7.21.4.1-1 (klijentovi fajlovi) |
| 11. Linkovi | 39 PDF linkova 200, svi trenutni asseti; 27/27 strana 200; 31/31 sidara; 62 cilja 301 liste vraćaju 200 |
| 12. Baneri | U okviru 184 vizuelna poređenja: isto kao jutros |
| Memo 1–8 | Ispunjeno (2 i 3 od 21. 12. sa klijentovim dokumentima); footer ACCESSIBILITY isti na 27/27 strana. 9 (izveštaj do 31. 12.) radi klijent |
| WCAG 2.0 A/AA | 26 ispunjeno, 12 nije primenljivo, 0 neispunjeno; 1.4.3 na granici kod 2 linije banera |
| Zapis | `qa/wcag/complete-qa-2026-12-21.json` |

### Contact Us sive linije #737373, 22. 12. 2026

| Stavka | Rezultat |
|---|---|
| Odluka | Korisnik: "Potamni na 737373" (posle objašnjenja da to ne vraća izgled starog sajta, stari je #9d9d9d = 2.71:1, već daje rezervu za kontrast) |
| Izmena | Webflow kombo klase `.ban-t.is-contact-t1` i `.ban-t.is-contact-t2`: color #767676 → #737373; objavljeno; `build/webflow/banners.css` usklađen |
| Kontrast posle | Offices & Locations na 1440/1280/991/768/375/320: medijana 4.70:1, najlošiji piksel (1%) 4.54–4.62:1, 0 padova |
| Pikseli | Menjaju se samo te 2 linije, najviše 3 nijanse po kanalu; visina strane ista |
| Ceo sajt | HTML svih 27 strana isti; u CSS-u samo te 2 boje. axe WCAG 2.0 na Offices 1280/375: 0 grešaka |
| Zapis | `qa/wcag/complete-qa-2026-12-21.json` (automated.4_contrast.fixed_2026_12_22) |

### Kontrast sa rezervom, ceo sajt, 22. 12. 2026

| Stavka | Rezultat |
|---|---|
| Zahtev | Korisnik: "ajde uradi sve da ne bude na granici nego da bude dobar kontrast po standardu" |
| Cilj | Najlošiji piksel slova (1%) oko 5:1 za običan tekst i 3.5:1 za veliki (minimum po WCAG 2.0 AA je 4.5:1 / 3:1) |
| Rupa u ranijoj proveri | Stari alat preskakao naslove banera sa gradijentom; novo merenje po pikselu slova (boja gradijenta računata za svaki piksel, svi slajdovi, 7 širina) |
| Pre | Opisi proizvoda (#333 preko kapljica): najlošije 2.44:1 (Hair Care), 3.53:1 (Body Wash). Telefon ≤479px: Contact Us naslov 4.13:1, Media & News 4.50:1, About/Compliance 4.75:1, Distribution 4.95:1. Contact sive linije 4.54:1. Our Commitments: narandžasti cilj 3.02:1, plavi 3.22:1, zeleni 3.44:1, zelena traka 3.14:1 |
| Izmene (objavljeno) | `.hero-cap-text` beli oreol (text-shadow 2px/4px #fff). Contact sive linije #737373 → #6a6a6a. Samo ≤767px: svetliji kraj gradijenta malo tamniji za Media & News, About, Distribution, Contact Us (desktop i tablet isti). Our Commitments: narandžasta #a16800 → #946000, plava #1873cc → #176cc0, zelena #008000 → #007d00, traka rgba(0,156,86,.9) → rgba(0,142,76,.9) |
| Posle | Baneri i opisi (27 strana, 398 merenja): najniže 5.13:1; opisi proizvoda 8.61:1 (Hair Care pikseli ispod 4.5: 89 → 0). Our Commitments (6 širina): ciljevi 3.56–3.69:1, traka 3.48–3.65:1 (veliki tekst). Hover/fokus boje: sve ≥ 5.5:1 |
| Pikseli | Menja se samo navedeni tekst; visine strana iste. HTML svih 27 strana isti, u CSS-u samo ova pravila |
| axe WCAG 2.0 | 27 strana × 1280/375: 0 grešaka |
| Nije kontrast | Kids & Bath na 768px: "PRODUCTS" preklapa opis, isto kao na starom sajtu; ostavljeno |
| Zapis | `qa/wcag/complete-qa-2026-12-21.json` (automated.4_contrast.margin_2026_12_22), `build/webflow/banners.css` |


## Kompletan QA 22. 12. 2026 (posle kontrasta sa rezervom: vizuelno kao stari + WCAG 2.0 AA / AODA + memo)

| Provera | Rezultat |
|---|---|
| Spoljne izmene | Nema: snimak 27 strana + CSS isti kao posle moje poslednje objave; u odnosu na 21. 12. razlikuje se samo CSS (pravila za kontrast) |
| Vizuelno prema starom sajtu | 23 strane × 8 širina = 184 kombinacije, sve iste kao 21. 12. (99 identično, 62 poznato, 23 namerno); najveća promena +0.063% (Offices 1440, 2 sive linije); 0 novih razlika |
| axe WCAG 2.0 | 27 × 1280/375 = 54: 0 grešaka |
| axe 2.1/2.2 + best practice | Isto kao 21. 12.: samo `region` (Webflow bedž) i `target-size` (tačkice na Home, WCAG 2.2) |
| Tastatura | 27/27, rezultat identičan 21. 12. |
| Struktura / zoom / 320px | 0 problema; 1.4.12 (WCAG 2.1) isto kao 21. 12. |
| HTML | Isti kao 21. 12.; html-validate strogo 0 grešaka |
| PDF | 39/39 rade (200) i bajt-identični proverenim fajlovima od 21. 12.; veraPDF isti |
| Linkovi | 27/27 strana, 31/31 sidra, 62/62 cilja preusmerenja: 200 |
| Kontrast | Prolazi sa rezervom: najlošiji piksel ≥ 5.1:1 (običan tekst), ≥ 3.48:1 (veliki), merenje posle objave 22. 12. |
| Memo | Footer ACCESSIBILITY kolona na 27/27, /accessibility sve sekcije, Careers accommodation |
| Zapis | `qa/wcag/complete-qa-2026-12-22.json`, `qa/wcag/fullcmp-2026-12-22.json` |

## SEO provera, 27. 12. 2026 (staging, samo čitanje)

| Stavka | Rezultat |
|---|---|
| Naslovi i opisi | 27/27 strana: svaki naslov i opis jedinstven; naslov 37–59 znakova, opis 87–154 |
| Društvene mreže | Open Graph + Twitter kartica na 27/27, slika 1200×630 |
| Strukturisani podaci | Home: Organization + WebSite; ostalih 26: BreadcrumbList; svi se ispravno čitaju |
| Sadržaj | 1 H1 po strani, bez preskočenih nivoa naslova, 140 slika sa alt tekstom, `lang="en"`, čiste adrese (/about umesto /about.html) |
| Sitemap / robots | `/sitemap.xml` 27 strana. Staging `robots.txt` = `Disallow: /` (webflow.io namerno sakriven od Google-a); zato PageSpeed SEO na stagingu 66 (`is-crawlable`), na pravom domenu nestaje |
| Stari sajt | Naslov pretrpan ključnim rečima i imenima; robots.txt 404; sitemap iz 2011–2012 sa 34 adrese (12 strana već 404); Google Analytics UA-20473733-3 (Universal Analytics ne beleži podatke od jula 2023) |
| Rupa u listi preusmerenja | Na starom serveru i dalje rade (200), a nisu u `build/redirects-301.csv`: `/MSDS.html` (stara kopija MSDS strane), 3 PDF-a linkovana samo sa nje, 11 starih `MSDS_*.pdf` iz sitemap-a 2011. Korisnik: "Dodaj u listu" → dodato, sve na `/msds-information` (vidi ispod) |
| Za go-live | 301 lista; proveriti `https://www.apollocorp.com/robots.txt` (API za robots.txt traži Enterprise, 403); Global canonical URL u Webflow SEO podešavanjima; sitemap u Google Search Console; GA4 je pitanje za klijenta |

### Lista preusmerenja dopunjena, 27. 12. 2026

| Stavka | Rezultat |
|---|---|
| Odluka | Korisnik: "Dodaj u listu" |
| Izmena | `tools/mkredirects.py` dopunjen sa 15 redova (`/MSDS.html`, 3 PDF-a linkovana samo sa nje, 11 `MSDS_*.pdf` iz sitemap-a 2011–2012), svi → `/msds-information`; generator sada piše `\n` kao i fajl u repou. `build/redirects-301.csv`: 67 → 82 reda, prethodnih 67 nepromenjeno |
| Provera | Svih 15 starih adresa danas vraća 200 na starom sajtu; cilj `/msds-information` 200 na stagingu; 82 jedinstvene stare adrese, bez duplikata |
| Go-live | Uneti 82 reda u Webflow (Site settings → Publishing → 301 redirects), pa `python3 tools/check-redirects.py https://www.apollocorp.com` |


## Spremnost za objavu na apollocorp.com, 27. 12. 2026

| Stavka | Rezultat |
|---|---|
| Zahtev | Korisnik: ide se uživo što pre; sajt za početak ostaje u našem Webflow workspace-u; spisak šta treba od klijenta i potvrda da sajt može uživo |
| Sajt | Svež snimak 27 strana + CSS = snimak iz kompletnog QA 22. 12. (hdiff 0 fajlova). Nijedna strana u Webflow-u menjana posle 22. 12. (list_pages `lastUpdated`); sajt u celini ima `lastUpdated` 27. 12. 17:09 UTC (podešavanja, ne strane). Poslednja objava 22. 12. 17:50 UTC |
| Linkovi | 39/39 PDF linkova 200; 62/62 cilja iz liste 301 vraća 200; sitemap 27 strana |
| Webflow | `customDomains` prazno, nema Site plana. Sajt nema CMS ni formulare, pa je dovoljan Basic Site plan (webflow.com/pricing: "For simple sites that don't need a CMS", custom domain) |
| Stari domen danas | www.apollocorp.com i apollocorp.com → 72.140.224.252 (IIS 10, stari server klijenta). `http://` → `https://www`; `https://apollocorp.com` ima sertifikat samo za www (greška u browseru). Na starom serveru nema /owa, /webmail, /autodiscover (404) |
| DNS za Webflow | Prema help.webflow.com (Manually connect a custom domain): A `@` → 198.202.211.1, CNAME `www` → cdn.webflow.com; stari A/CNAME za `@` i `www` se brišu; MX i ostali zapisi (mejl) ostaju |
| Zaključak | Sajt je spreman. Fali samo: Basic Site plan u našem workspace-u i promena DNS-a kod klijenta. Na dan objave: domeni (www default), 82 preusmerenja, Global canonical `https://www.apollocorp.com`, robots.txt polje u SEO podešavanjima prazno (staging `Disallow: /` mora da nestane na pravom domenu), objava, `tools/check-redirects.py`, Search Console |
| Plan plaća klijent | Korisnik: plan kupuje klijent, sajt ostaje kod nas. Webflow "Client payments" (help.webflow.com, Client payments): Site settings → Plans → Website → Upgrade to Basic → Charge to client → podaci klijenta → Yearly/Monthly → Send payment request. Radi samo ako je naš workspace Freelancer ili Agency; klijentov Webflow nalog (isti mejl kao u pozivu) ne sme biti član našeg workspace-a; posle plaćanja klijent dobija ulogu content editor (menja se u Site settings → Site access) |
| Plan i DNS, dopuna | webflow.com/pricing (27. 12.): Basic $15/mes (godišnje), bez CMS-a, 10 GB; Premium $25/mes (godišnje), Basic + CMS, više protoka, pretraga sajta. Korisnik bira Premium. Stranica sajta preuzima 0,3–0,5 MB (Home, About, MSDS; 1440 i 375 px). DNS: pored A i CNAME i TXT `_webflow` = `one-time-verification=…` (help.webflow.com, Manually connect a custom domain); vrednost se vidi u Site settings tek kad je plan aktivan i domen dodat, a TXT može da se unese pre dana prebacivanja |
| Plan kupljen | 27. 12.: sajt je na Premium planu (dashboard korisnika; plaća Robert, on naplaćuje klijentu). `customDomains` još prazno: domen se dodaje u Site settings → Publishing → Production, tada Webflow daje TXT kod za poruku klijentu |
| Domeni dodati | 27. 12.: apollocorp.com i www.apollocorp.com dodati ručno (Manually add domain), oba "Unverified, Not published", SSL "Not started". Webflow traži: TXT `_webflow` (jednokratni kod, poslat klijentu), A `@` → 198.202.211.1, CNAME `www` → cdn.webflow.com; isto kao u help.webflow.com. Posle DNS promene: Verify domain na oba. U istom delu podešavanja 301 redirects ima uvoz iz CSV fajla (Bulk Import) |
