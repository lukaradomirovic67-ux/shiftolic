# Audit 29.11.2026 (drugi, kasno veče)

Tvoje „aj zaboravi poslednji qa, i odradi još jedan audit“. Postupak isti kao u `../audit-3x/`: **43 stranice × telefon i desktop × 3 kruga = 258 merenja**, krugovi bar 4 minuta razmaknuti, 0 keširanih kopija. Od prošlog audita: Pricing razmaci vraćeni, novi Shiftolic video, tim je menjao tekst (recenzije, About, Team). Tabela: `average-3x-circles.md`; Lighthouse provere: `audits.txt`; pregledač: `crawl-qa.json`.

## Rezultat
- **Telefon 91 (prošli put 91), desktop 98 (98).** Accessibility 99, Best Practices 100, SEO 66 svuda (staging robots.txt).
- Glavne stranice telefon 95 (95), desktop 98 (98); case stranice 99 (99); blog postovi telefon 87 (87), desktop 98 (98).
- Zeleno: telefon **23 od 43** (22), desktop **43 od 43** (42).
- PageSpeed server je kasnio u **44 od 129** merenja na telefonu (prošli put 25); bez njih telefon je **93,1** (92,3).
- Home: telefon 97 (91), desktop 95 (86; prošli put jedan spor krug).
- Najveći pad: post „Webflow vs WordPress“ telefon 86 / 88 / 52; treći krug je spor (prvi prikaz sa servera tek posle 2,4 s, blokiranje 1.161 ms).
- Žuto na telefonu: Blog (85), Let's talk (88) i blog postovi 78–89, isti razlog kao ranije; tvoje odluke važe.

## Jedina nova stavka: pomeranje naslova na Resources (desktop, 1 od 3 kruga)
- U prvom krugu CLS 0,125 na Resources desktop (ostala dva 0,002; prethodnih 6 merenja 0,000–0,002).
- Uzrok po Lighthouse-u: naslov „Everything we learned written down.“ se pomerio kad su se učitali fontovi (Geist i Aeonik `.otf`), jer je kratko bio prikazan rezervnim fontom drugačije širine.
- Retko je (1 od 9 merenja), ali može da se desi posetiocu na sporijoj vezi. Rešenje bez promene izgleda: rezervni font podešen na mere Aeonika (`size-adjust`), ili preload Aeonik težine iz prvog ekrana. Nije rađeno, predlog.

## Pregledač (44 adrese × telefon i desktop)
- 0 JS grešaka, 0 pokvarenih slika, 0 horizontalnog skrola.
- Jedini zahtevi koji ne prolaze: GA4 slanje prekinuto pri zatvaranju stranice (normalno) i blokade Google adresa u mom okruženju.

## Lighthouse provere koje padaju (ništa novo osim gore navedenog)
Kontrast sitnih sivih tekstova (13 stranica, tvoja odluka), tabele u 3 blog posta bez zaglavlja, CSS i JS koje Webflow učitava na svakoj stranici, keš CDN-a, slike bez `width`/`height`, „Page is blocked from indexing“ (staging).
