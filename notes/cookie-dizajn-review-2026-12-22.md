# Cookie banner: pregled dizajnerovog dizajna (22.12.2026)

Figma fajl `YnWlmDlZAvZAep7g9XH49o`, čvorovi 9913:1998 (banner), 9913:1658 (banner + modal), 9913:1433 (modal preko hero-a), 9913:155 (kodirani prototip: React + CSS, `src/consent/*`).
Samo pregled. Ništa nije menjano ni na sajtu ni u Figmi.

## Šta dizajn donosi

- Banner 400×210 px, dole levo (24 px od ivice), naslov, tekst, 2 dugmeta: **Settings** (svetlo) i **Accept** (tamno). Ilustracija kolačića viri iz gornjeg desnog ugla.
- Modal 560×663 px: Strictly necessary (Always on), **Analytics** (prekidač), **Marketing** (prekidač), "Cookies used" tabela po kategoriji, dole **Reject all** (tekst-link), **Save choices**, **Accept all**.
- U kodu prototipa: focus trap, Esc, zaključan scroll, reduced motion, telefon kao "bottom sheet", dugmad jedno ispod drugog.

## Greške i rizici (bitni, pre rada)

1. **Nema Decline na banneru.** Na prvom ekranu su samo Settings i Accept. EU regulatori (EDPB izveštaj o cookie bannerima, 2023) traže da odbijanje bude jednako lako kao prihvatanje, na prvom ekranu. Sadašnji live banner ima Decline i Accept jednake.
2. **U modalu "Reject all" je običan link, a "Accept all" tamno dugme.** Nejednako istaknuto, isti problem.
3. **Kategorija Marketing ne postoji na sajtu.** Na sajtu nema LinkedIn Insight ni Google Ads taga. Kolačići u listi (`_gcl_au`, `li_fat_id`, `bcookie`) se ne postavljaju. Cookie Policy navodi samo Google Analytics. U prototipu dugme "Accept" uključuje i marketing (`ad_storage`, `ad_user_data`, `ad_personalization` = granted), a tekst banera pominje samo Google Analytics.
4. **"Nothing loads until you say yes" nije tačno za sadašnji sajt.** gtag.js se učitava sa Google-a pre pristanka na svih 44 strane (podaci se ne šalju, ali skripta se učita). Prototip učitava gtag tek posle pristanka; to je strožije i rešava i ranije navedeni rizik (Google vidi IP pre pristanka).
5. **Nema US varijante.** Sada US i RS posetioci dobijaju obaveštenje + OK, a GA je uključen. Uz tekst "nothing loads until you say yes" to se ne slaže. Treba odluka: svima isti opt-in, ili dizajner crta US varijantu.
6. **Strictly necessary navodi 1 kolačić.** Sajt pre pristanka postavlja i `_cfuvid` (Cloudflare). Naš kolačić za izbor je `nues_consent` (cookie), u prototipu je `nues-consent` u localStorage.

## Laptop i telefon (izmereno 22.12 na www.nues.agency, banner iz prototipa ubačen preko pravog sajta)

Koliko je zaklonjen hero CTA "Meet Your Strategist" na Home:

| Ekran | Sadašnji banner | Novi dizajn |
|---|---|---|
| 1280×720, 1280×800, 1366×768 | 100% | 100% |
| 1440×900 | 45% | 35% |
| 1536×864 | 75% | 65% |
| 1680 i šire | 0% | 0% |

Na 1280 novi banner pokriva i 15% "Book a Free Strategy Call" (/services/webflow-development).

Telefon (visina bannera, deo ekrana):

| Ekran | Sadašnji | Novi dizajn |
|---|---|---|
| 360×640 | 234 px (33%) | 284 px (41%) |
| 375×667 | 234 px (34%) | 260 px (36%), CTA zaklonjen 100% |
| 390×844 | 234 px (26%) | 260 px (29%) |

Na telefonu je veći jer su dugmad jedno ispod drugog (2 × 48 px).
Slike: `cookie-dizajn-review-2026-12-22/novi-dizajn-1366.png`, `novi-dizajn-360.png`. Skripta: `tools/inject.js`.

## Pristupačnost

- Fokus okvir je mint `#5bd3a9` na beloj: kontrast 1,9:1 (treba bar 3:1). Fokus se slabo vidi.
- Isključen prekidač: staza `#e3eae6` na beloj, 1,2:1. Jedva se vidi (vidi se i na Figma slici).
- "Cookies used" je 28 px visok, "Reject all" 32 px. Prolazi minimum (24 px), ali je malo za prst na telefonu.
- Tekst `#4a5a52` na beloj 7,3:1, pill `#1f6b4a` na `#eaf7f0` 5,9:1: u redu.
- Banner je na kraju stranice u Tab redosledu (isto kao sada).

## Usklađenost sa sajtom

- Navy `#0d1928`, mint `#5bd3a9` (`--mint-green`), off-white `#fbfaf7` postoje na sajtu.
- Ne postoje: `#4a5a52`, `#e3eae6`, `#f1f4f1`, `#eaf7f0`, `#1f6b4a`, `#a7e0bf`. Trebaju nove varijable.
- Figma frejmovi su u Inter, kod prototipa u Aeonik. Sajt koristi Aeonik.
- Figma je snimak kodiranog prototipa: slojevi su "Container/Text". Stanja (uključen prekidač, hover, otvorena tabela, telefon) postoje samo u kodu, nisu nacrtana.
- "No choice yet / Reset consent" u headeru prototipa je samo demo.
- Modal ima zamućenu pozadinu (`backdrop-filter: blur`), na slabijim telefonima može da koči (sitno).

## Odluke pre rada

1. Decline na banneru (preporuka: da, jednako kao Accept).
2. Marketing kategorija (preporuka: izbaciti dok ne postoji marketing tag).
3. US varijanta ili svima isti opt-in.
4. gtag tek posle pristanka (preporuka) ili samo promena teksta.
5. Laptop i telefon: dizajner da smanji ili spusti banner (npr. dugmad u jednom redu na telefonu).
6. Tekstovi idu preko Danila (copy nije finalan).
