# Konačni audit 28.11.2026 uveče

Tvoje „ajde uradi još jedan audit, konačni, da vidimo gde smo“. Na sajtu nisam ništa menjao od prethodnog audita (`../full-3x-after-phone-layout/`). Staging je u međuvremenu objavljen u 19:32 (po našem vremenu, „Last Published“ u HTML-u); to nije bila moja objava, pa audit uključuje i te izmene tima.

Postupak isti kao ranije: 42 stranice × telefon i desktop × 3 kruga = 252 merenja, krugovi bar 4 minuta razmaknuti, svako merenje sa svojim `fetchTime` (0 keširanih kopija). Tabela: `average-3x-circles.md`, pojedinačna merenja: `runs.json`, pregledač: `crawl-qa.json`.

## Rezultat
- **Telefon 91, desktop 98**, Accessibility 99 (najmanje 96), Best Practices 100, SEO 66 svuda (staging robots.txt; rešava se tek sa pravim domenom).
- Zeleno na telefonu: 22 od 42 (sve glavne stranice osim Bloga i Let's talk, svih 5 studija, 4 blog posta). Desktop: 41 od 42.
- PageSpeed server je kasnio u 17 od 126 merenja na telefonu (prvi prikaz posle 0,9 s). Bez tih merenja telefon je 92,7 (prošli put 93,1).
- Razlike u odnosu na prošli audit su od tih sporih merenja, ne od izmena: Home desktop 95 / 95 / 72, Services telefon 96 / 98 / 83, Best 15 Webflow apps 53 / 87 / 76, Improve conversion rate 78 / 88 / 67 (u svakom slučaju niski su upravo spori krugovi).
- Let's talk telefon 91 / 89 / 87 (prošli put 90): na granici, bez sporih merenja; razlika je u blokiranju (TBT 111–223 ms).
- Žuto na telefonu: Blog (86) i 18 blog postova (72–89). Razlog je u `../blog-why/README.md`: slika na vrhu + Aeonik i GA4 u istom trenutku. Tvoje odluke: slike ostaju, font ostaje, GA4 ostaje. Aeonik licenca: MANUAL_TASKS 12.

## Pregledač (43 stranice × telefon i desktop, 86 učitavanja)
- 0 JS grešaka, 0 pokvarenih slika, 0 horizontalnog skrola.
- Zahtevi: GA4 slanje (`…/c?v=2&tid=G-…`, sada sa adrese sajta) prekinuto pri zatvaranju stranice na 83 učitavanja (normalno, kao ranije), i blokade Google adresa od proxy-ja u mom okruženju. Jednom prekinut zahtev na Home (telefon) nije se ponovio u 3 ponavljanja.
