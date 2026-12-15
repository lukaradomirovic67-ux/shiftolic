# Ručni test pristupačnosti (WCAG 2.0 AA): rezultati

Tester radi korak po korak po uputstvu iz chata; rezultati se beleže ovde i na kraju idu u zapisnik audita.
Sajt: https://apollo-corp-v2.webflow.io · Pregledač: Chrome (tastatura)

## Zajedničko

| # | Provera | Datum | Rezultat | Napomena |
|---|---|---|---|---|
| 1 | Skip link (Home): Tab pokaže "Skip to main content"; Enter pa Tab → fokus na "Pause slideshow" u slajderu, ne u meniju | 15. 12. 2026 | OK | Snimak: plavi okvir oko dugmeta za pauzu |
| 2 | Gornji red menija (Home): Tab redom Skip → logo → Home → Privacy → Careers → Compliance → Login, okvir vidljiv; Enter na Login otvara novu karticu | 15. 12. 2026 | OK | |
| 3 | Podmeni Products: strelica ▼ posle linka, Enter otvara 9 stavki, Tab ide redom pa izlazi na Services, Esc zatvara i vraća fokus na strelicu, Enter na linku otvara Products | 15. 12. 2026 | OK | |
| 4 | Podmeni Our Commitments: strelica ▼, 2 stavke, Tab izlazi na Offices & Locations, Esc vraća fokus na strelicu | 15. 12. 2026 | OK | Radi isto kao Products |
| 5 | Mobilni meni pri uvećanju: MENU se pojavi, Tab do MENU, Enter otvara 8 stavki (sadržaj se pomeri nadole), podmeni Products radi, Esc zatvara meni i vraća fokus na MENU | 15. 12. 2026 | OK | |
| 6 | Slajder (Home): menja se na ~6 s (nikad brže od 5 s), stoji dok je fokus na dugmetu, Pause → ikonica ▶ i stoji i kad se fokus skloni, ▶ ponovo pokreće | 15. 12. 2026 | OK | |
| 7 | Slajder (Home), strelice i tačkice: Tab/Enter na ‹ i › menja slajd, tačke redom prikazuju slajd 1–3, dok je fokus u slajderu ne menja se sam, posle izlaska fokusa ponovo krene | 15. 12. 2026 | OK | Miš van slike (hover namerno pauzira, kao original) |
| 8 | Citati (Home): Tab do ← i →, Enter menja citat, citati se ne menjaju sami, Tab izlazi na Learn more (Private Label Services) | 15. 12. 2026 | OK | |
| 9 | Footer tastaturom: redom kolona Accessibility (4) → Menu (7) → Products (9) → e-mail → donji red → LinkedIn, okvir vidljiv; LinkedIn otvara novu karticu | 15. 12. 2026 | OK | |
| 10 | Footer kolona Accessibility: 4 linka vode na Accessibility, Accessibility Policy, Multi-Year Accessibility Plan i (Contact Us) na sekciju Accessibility Assistance | 15. 12. 2026 | OK | Plan 2013–2018 je poznat (novi čeka HR) |
| 11 | PDF linkovi: MSDS (23) i Compliance (17) svi vidljivo kažu "(PDF)"; SAM 20000 otvara novu karticu, SAM 29743 istu (kao original); otvara se tačan dokument; naslov PDF-a u traci je ime dokumenta | 15. 12. 2026 | OK | Snimci: SAM 20000, SAM 29743, Compliance |
| 12 | Site Map: H1 "Site Map", lista svih strana istim redom kao meni (Mission na prvom nivou, podstrane uvučene), linkovi vode na prave strane | 15. 12. 2026 | OK | Snimak liste |
| 13 | Isti meni i footer svuda; fokus ne otvara ništa sam | 15. 12. 2026 | OK | 1–2: skriptom (aria snimci): gornji meni + footer = istih 42 linka, isti redosled i nazivi na svih 27 strana (Navbar i Footer su komponente). 3: ručno na About, samo Tab kroz celu stranu, ništa se ne otvara bez Enter |
| 14 | VoiceOver + Safari (Home): VO+A čita redom od vrha engleskim izgovorom (lang=en radi); Login se čita kao link koji se otvara u novoj kartici | 15. 12. 2026 | OK | |
| 15 | VoiceOver meni (About): "About, current page"; "Products submenu, collapsed, button"; VO+razmak → "expanded", stavke se čitaju redom; Esc zatvara podmeni i vraća na dugme | 15. 12. 2026 | OK | Esc u Safariju preko celog ekrana izlazi iz celog ekrana (ponašanje Safarija); u običnom prozoru radi |
| 16 | VoiceOver slajder (Home): "Apollo highlights" → "Pause slideshow, button" (VO+razmak → "Play slideshow"); "1 of 3, slide" + opis slike + "end of 1 of 3"; skriveni slajdovi se ne čitaju; "Previous slide" / "Next slide" po imenu; Next → novi slajd se pročita; "Show slide 3 of 3" → treći slajd | 15. 12. 2026 | OK | VoiceOver posebno javlja ulaz i izlaz iz slajda (grupe), to je očekivano |
| 17 | VoiceOver footer i naslovi (Home): rotor Landmarks (banner, Utility/Main navigation, main, Apollo highlights, About Apollo, content information) → skok na footer; logo link, H2 Accessibility + 4 linka, H2 Menu/Products/Location/Contact Us; "Copyright 2026 …" (na ekranu "@ 2026" kao original); donji linkovi sa "(opens in a new tab)" za Login i LinkedIn; rotor Headings: 1× H1 + 8× H2, nema praznih | 15. 12. 2026 | OK | |
| 18 | VoiceOver Offices & Locations (posle popravke tabela): H1 "Contact Us", H2 "Locations:", adrese kao liste; "E-mail:" / "Telephone:" / "Fax:" + link čitaju se kao običan tekst, bez "table/row/column"; mapa "Google map: Apollo Health and Beauty Care, 1 Apollo Place, Toronto" | 15. 12. 2026 | OK | Potvrđuje popravku `role="presentation"` od 15. 12. |

## Strane

| # | Strana | Provere | Datum | Rezultat | Napomena |
|---|---|---|---|---|---|
| 19 | 1/27 Home | Linkovi (rotor: imena smislena, oba "Learn more" imaju pun naziv), Slike (opisi odgovaraju, pozadine ukrasne), Zoom 200% (MENU, ništa odsečeno, bez skrolovanja u stranu), Naslov taba. Tastatura, Naslovi i Čitanje redom pokriveni koracima 1–9, 14, 16, 17 | 15. 12. 2026 | OK | |
| 20 | 2/27 About | Tastatura (meni → footer, nema linkova u sadržaju; Shift+Tab isto), Naslovi (H1 About Apollo, H2 What does Apollo do? + 5 u footeru), Linkovi (samo meni/footer, About = current page), Čitanje redom i Slike (baner, tekst, zgrada, 4 logoa, What does Apollo do?), Zoom 200%, Izgled = original, Naslov taba | 15. 12. 2026 | OK | |
| 21 | 3/27 Products | Tastatura (meni → 9 linkova "Our Product Line" → footer), Naslovi (H1 Apollo Products + 5× H2 u sadržaju + 5 u footeru), Orijentir "Our Product Line" navigation, Čitanje redom i Slike (baner, tekst, boksovi, lista, What does Apollo do?), Zoom 200%, Izgled = original, Naslov taba | 15. 12. 2026 | OK | Tastatura, zoom, izgled i naslov u Chromu; VoiceOver u Safariju |
| 22 | 4–7/27 Liquid Soap & Sanitizers, Body Wash, Hair Care, Skin Care | Tastatura (meni → 9 linkova "Our Product Line" → footer), Naslovi (H1 + H2 Our Product Line + 5 u footeru), Linkovi ("current page" u meniju, koloni i footeru), Čitanje redom i Slike (opis banera, tekst banera, H1, pasusi, slika u tekstu), Zoom 200%, Izgled = original, Naslov taba | 15. 12. 2026 | OK | "Moisoturization" na Body Wash baneru i H1 "Liquid Soap" su sa originala |
| 23 | 8–11/27 Specialty Bath, Kids & Baby, Nutraceuticals, Gift & Seasonal | Naslovi, Linkovi ("current page"), Čitanje redom i Slike, Izgled = original, Naslov taba: ručno (VoiceOver + Safari). Tastatura i Zoom 200%: isti šablon kao 4–7 (ručno OK), za ove 4 potvrđeno skriptom (bez skrolovanja u stranu na 720 px, isti redosled linkova) | 15. 12. 2026 | OK | H1 "Kids & Bath Products" i baner "Gifts Got Prettier" su sa originala |
| 24 | 12/27 MSDS Information | Tastatura (meni → 23 PDF linka → 9 "Our Product Line" → footer; Shift+Tab isto), Naslovi (H1 + H2 + 5 u footeru), Čitanje redom (baner, H1, uvod, "list, 23 items"), Linkovi (svi "(PDF)"; 20000 i 11.–23. "opens in a new tab", 2.–10. ista kartica kao original), Izgled = original, Naslov taba. Zoom 200%: skriptom | 15. 12. 2026 | OK | Dupli Rapidgel i SAM 40996 → poznato, pitanje za klijenta |
| 25 | 13–15/27 Services, R&D, Distribution | Services: Tastatura (meni → "Click here" → footer), Naslovi (H1 + 6× H2), Link "Click here to view our product line", Čitanje redom i Slike, Zoom 200%, Izgled, Naslov taba. R&D: sve provere (Tastatura meni → footer). Distribution: Naslovi, Čitanje redom i Slike, Izgled, Naslov taba; Tastatura i Zoom isti šablon kao R&D + skripta | 15. 12. 2026 | OK | |
| 26 | 16–19/27 Mission, Our Commitments, Animal Testing, Green Initiative | Tastatura (Mission meni → footer; Our Commitments → WWW.ANJAC.COM; Animal Testing → NEAVS logo link), Naslovi (Our Commitments H1, H2, 4× H3), Čitanje redom i Slike (Mission baner sa 4 logoa, ANJAC i partnerski logoi, EcoVadis, NEAVS link sa "opens in a new tab"), Zoom 200% (Our Commitments ručno, ostale skriptom), Izgled = original, Naslov taba. Green Initiative bez Tab-a (isti šablon) | 15. 12. 2026 | OK | |
