# Audit 29.11.2026 (veče)

Tvoje „aj uradi još jedan audit“. Od prošlog audita (`../../psi-2026-11-28/final2-3x/`) na sajtu je promenjeno:
- četiri sekcije na telefonu (Four ways, About Timeline, Services tabovi, Pricing hero);
- animacija i bela strelica u „Four ways“;
- hover na „Book a Call“ u Team sekciji.

Postupak isti kao ranije: **43 stranice × telefon i desktop × 3 kruga = 258 merenja**.
- Krugovi su bar 4 minuta razmaknuti, a svako merenje ima svoj `fetchTime` (0 keširanih kopija).
- Tabela: `average-3x-circles.md`; pojedinačna merenja: `a29-r1..3/` (nisu u repou).
- Lighthouse provere koje padaju: `audits.txt`; pregledač: `crawl-qa.json`.
- QA na 5 širina: `notes/qa-2026-11-29/`.

## Rezultat
- **Telefon 91 (prošli put 90), desktop 98 (98).** Accessibility 99, Best Practices 100, SEO 66 svuda. SEO 66 je zbog robots.txt na stagingu i rešava se tek sa pravim domenom.
- Proseci po grupama:
  - glavne stranice: telefon 95, desktop 98 (95 / 98);
  - case stranice: telefon 99 (98);
  - blog postovi: telefon 87 (86), desktop 98 (98).
- PageSpeed server je kasnio u **25 od 129** merenja na telefonu (prvi prikaz posle 0,9 s; prošli put 26). Bez njih telefon je **92,3** (prošli put 93,1), u granicama rasipanja.
- Zeleno: telefon **22 od 43** (prošli put 20), desktop **42 od 43** (43).
- Jedina stranica koja nije zelena na desktopu je Home: 95 / 95 / 67.
  - Treći krug je spor: server je prvi prikaz dao tek posle 0,96 s, a blokiranje je bilo 595 ms. Prva dva kruga su 95, kao prošli put (95).
  - Skripta za „Four ways“ na desktopu ne radi ništa (samo telefon).
- Home telefon 91 (95 / 81 / 97); prošli put 85 (77–99). Drugi krug je spor.
- Žuto na telefonu i dalje:
  - Blog (81, jedan spor krug 67);
  - Let's talk (89);
  - 15 blog postova (82–89).
  - Razlog je isti kao ranije (`../../psi-2026-11-28/blog-why/README.md`), a tvoje odluke važe: slike, font i GA4 ostaju.

## Lighthouse provere koje padaju (ništa novo)
- Kontrast sitnih sivih tekstova na 13 stranica (tvoja odluka da ostane).
- Tabele u 3 blog posta bez zaglavlja kolona (tekst posta).
- CSS i JS koje Webflow učitava na svakoj stranici.
- Keš CDN-a (ne podešava se u Webflow-u).
- Slike bez `width`/`height` (CLS je i dalje skoro 0).
- „Page is blocked from indexing“ (staging).

## Pregledač (44 adrese × telefon i desktop)
- 0 JS grešaka, 0 pokvarenih slika, 0 horizontalnog skrola.
- Zahtevi koji ne prolaze:
  - GA4 slanje prekinuto pri zatvaranju stranice (normalno);
  - jedan prekinut zahtev pri zatvaranju na jednom blog postu;
  - blokade Google adresa od proxy-ja u mom okruženju.
