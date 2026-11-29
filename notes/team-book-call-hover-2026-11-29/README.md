# „Book a Call“ u Team sekciji (About, Careers): hover (29.11.2026)

Tvoje „popravi hover ovog button-a u team sekciji“.

- Uzrok: dugme je široko koliko kartica, a tekst je na sredini. Strelica efekta „Shift“ stoji 12 px od desne ivice (kao kod ostalih dugmadi, koja su uska), pa je na hover bila 62 px od teksta (1440) ili 4 px od ivice (1100). Pozadina se menjala naglo jer Team embed postavlja `transition: transform .25s`, što poništava prelaz boje iz Webflow klase.
- Pregled (samo u pregledaču): `book-a-call-hover-pregled.jpg`, `preview.js`, `fix.css`, `sheet.py`. Analiza: `find.js`, `hover.js`.
- Odluka: „Primeni“ (podizanje 2 px ostaje). Urađeno, vidi `notes/team-book-call-hover-posle-2026-11-29/`.
