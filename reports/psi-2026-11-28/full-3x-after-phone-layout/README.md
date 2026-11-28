# Pun audit posle rasporeda na telefonu (28.11.2026)

Isti postupak: 42 stranice × telefon i desktop × 3 kruga = 252 merenja, krugovi bar 4 minuta razmaknuti, 84 od 84 fajla sa 3 različita `fetchTime`. Tabela: `average-3x-circles.md`, merenja: `runs.json`, provera u pregledaču: `crawl-qa.json`.

## Rezultat
- **Telefon u proseku 91** (jutros 89, pre zelenih koraka 86); bez merenja sa sporim PageSpeed serverom (42 od 126) **93,1**. **Desktop 98.** Accessibility 98,8, Best Practices 100 svuda, SEO 66 svuda (staging robots.txt, rešava se tek sa pravim domenom).
- **Zeleno na telefonu:** sve glavne stranice osim Bloga (Home 99, About 99, Services 99, 4 servisne 96–100, Pricing 99, Our Work 98, Resources 100, Careers 92, Let's talk 90, Privacy 90, Terms 92), svih 5 studija (98–99) i 3 blog posta (90–94).
- **Žuto na telefonu:** Blog 79 i 19 blog postova 82–89 (bez sporih merenja: Blog 86, blog postovi 84–95, većina 87–89).
- Desktop: sve zeleno (90–100).
- Pregledač (43 stranice × telefon i desktop): 0 JS grešaka, 0 pokvarenih slika, 0 horizontalnog skrola, 0 neuspelih zahteva ka sajtu.

## Zašto Blog i blog postovi ostaju žuti
Na vrhu je slika (na Blogu kartica izdvojenog posta, na postu glavna slika), a PageSpeed za sliku na vrhu ubraja i fontove (Aeonik, ~120 KB) koji stignu pre nje: 3,7–4,5 s umesto ~1,1 s kad je glavni element tekst. Tvoje odluke: slike ostaju gde jesu i kakve jesu, font ostaje.
Jedino što bi ih još pomerilo, a ne dira slike ni izgled: manji fajlovi fonta (izbaciti znakove koje sajt ne koristi), uz proveru licence.
