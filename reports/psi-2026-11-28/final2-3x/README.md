# Drugi konačni audit 28.11.2026 (noć)

Tvoje „aj uradi još jedan QA i audit“. Od prošlog audita (`../final-3x/`) na sajtu je promenjeno: kraće sekcije na telefonu, veća površina za klik na 6 linkova, objavljen partner post, obrisano 10 neiskorišćenih stilova forme i manje kartice u meniju na telefonu.

Postupak isti kao ranije: **43 stranice** (sada i partner post) × telefon i desktop × 3 kruga = 258 merenja, krugovi bar 4 minuta razmaknuti, svako merenje sa svojim `fetchTime` (0 keširanih kopija). Tabela: `average-3x-circles.md`; pojedinačna merenja: `runs.json`; pregledač: `crawl-qa.json`; QA na 5 širina: `notes/qa-2026-11-28-2/`.

## Rezultat
- **Telefon 90 (prošli put 91), desktop 98 (98).** Accessibility 99, Best Practices 100, SEO 66 svuda (staging robots.txt; rešava se tek sa pravim domenom).
- PageSpeed server je ovog puta kasnio u **26 od 129** merenja na telefonu (prvi prikaz posle 0,9 s; prošli put 17 od 126). **Bez tih merenja telefon je 93,1** (prošli put 92,7), znači isto ili malo bolje.
- Najveće razlike su od sporih merenja, ne od izmena:
  - Home telefon 80 / 77 / 99 (prva dva kruga spora, prvi prikaz 2,3 s); prošli put 99 / 99 / 98;
  - Careers telefon 94 / 100 / 69 (treći krug spor);
  - Shiftolic 84 / 100 / 99 (prvi krug spor);
  - Webflow forms post 64 / 89 / 77 (dva spora kruga).
- Zeleno: telefon 20 od 43 (zbog sporih krugova ispali Home i Careers), **desktop 43 od 43** (prošli put 41 od 42).
- Let's talk telefon 91 / 85 / 91, LCP 2,7–3,0 s, isto kao prošli put.
- Žuto na telefonu i dalje: Blog (87) i 19 blog postova (77–89), iz istog razloga kao ranije (`../blog-why/README.md`); tvoje odluke: slike, font i GA4 ostaju.

## Pregledač (44 adrese × telefon i desktop)
- 0 JS grešaka, 0 pokvarenih slika, 0 horizontalnog skrola.
- Zahtevi: samo GA4 slanje prekinuto pri zatvaranju stranice (normalno) i blokade Google adresa od proxy-ja u mom okruženju, kao ranije.

## Lighthouse provere koje padaju (ništa novo)
- Kontrast sitnih sivih tekstova na 13 stranica (tvoja odluka da ostane), tabele u 3 blog posta bez zaglavlja kolona (tekst posta), CSS i JS koje Webflow učitava na svakoj stranici, keš CDN-a (ne podešava se u Webflow-u), slike bez `width`/`height` (CLS je i dalje skoro 0).
