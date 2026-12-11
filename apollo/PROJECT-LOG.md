# Apollo Corp v2: Webflow 1:1 rebuild, projektni dnevnik

- Original: https://www.apollocorp.com (statički IIS/ASP.NET sajt, 23 strane)
- Webflow sajt: **Apollo Corp v2**, site ID `6b1c373a8f4b49b6ee1bdaa5`
- Staging: https://apollo-corp-v2.webflow.io/
- Grana: `claude/hopeful-knuth-jkr8zi`
- Standard: WCAG 2.0 AA (AODA / IASR)

## Status po koracima

| # | Korak | Status |
|---|---|---|
| 1 | Analiza / build map | Crawl gotov (`source/`, `build/content/`); dokument build mape ide uz SEO/redirect korak |
| 2 | Globalni stilovi | Varijable boja i font (Century Gothic 400/700/italic) u Webflow-u; base CSS + focus ring u Site head |
| 3 | Navbar | **Gotov i QA prošao** (komponenta `Navbar`) |
| 3 | Footer | Sledi posle početne |
| 4 | Šabloni (3) | Čeka |
| 5 | Početna | **U toku**: hero slider |
| 6 | Unutrašnje strane | Čeka |
| 7 | Asseti | 58 slika (WebP, max 78 KB, alt tekst) uploadovano; 39 PDF-ova čeka MSDS/Compliance strane |
| 8 | AODA strane | Čeka (treba email + plan 2026–2031) |
| 9 | Responsive i animacije | Navbar: OK na 320–1440px i zoom 200% |
| 10 | Forme | Original nema forme (proveriti na kraju) |
| 11 | SEO | Čeka |
| 12 | 301 redirecti | Čeka |
| 13 | Audit | Vodi se tokom rada (vidi ispod) |
| 14 | Publish | Staging se objavljuje posle svake sekcije |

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
| Hero autoplay | 4 s, bez pauze | ≥5 s + dugme pauza/play | 2.2.2 Pause, Stop, Hide |

## Otvorena pitanja za klijenta / Luku

1. **Localization → primarni jezik English** u Webflow Site settings, da `lang="en"` ide direktno u HTML (sada ga dodaje skripta).
2. **HR / accessibility email** (zajednički, ne lični) za /accessibility.
3. **Multi-Year Accessibility Plan 2026–2031**: tekst ili PDF (na sajtu postoji samo 2013–2018).
4. **HRS 014 policy PDF**: potvrditi da je isti dokument kao "Accessibility for Persons with Disabilities - Customer Service & IASR Standard.pdf".
5. **Banneri bez teksta**: unutrašnji banneri su slike sa tekstom (WCAG 1.4.5). Ako ih nema, ostaju uz alt tekst koji ponavlja natpis.
6. **Century Gothic licenca** za web (komercijalni font).
7. **Webflow bedž** na stagingu nestaje tek uz plaćeni Site plan.

## Tehničke napomene

- Navbar komponenta: `00728ced-a4cb-9ba7-1a2a-d2566c08be27`.
- Home page: `6b1c373c8f4b49b6ee1bdab1`.
- Site head CSS: `build/webflow/site-head.html`; footer JS: `build/webflow/site-footer.html`.
- Svaka strana mora imati `<main id="main-content" tabindex="-1">` (cilj skip linka).
- QA fontovi: Webflow servira Century Gothic sa `webflow-files-prod.global.ssl.fastly.net`. U QA skriptama `qa/tools/fontroute.js` servira iste fajlove lokalno.
