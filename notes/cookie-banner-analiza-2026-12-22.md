# Cookie banner: analiza dizajna i rada (22.12.2026, www.nues.agency)

Provereno uživo na www.nues.agency. Region je zadavan u testu (zamenjen odgovor Cloudflare-a), kao 04.12. Moji testovi nisu slali posete u GA4. Ovaj kontejner ne pušta Google adrese, pa samo slanje u GA4 danas nisam merio. To je izmereno 04.12. na stagingu, a kod na www je znak po znak isti kao tada (proveren head i footer blok). Snimci i skripte: `notes/cookie-banner-analiza-2026-12-22/`.

## Kako radi: sve ispravno

| Slučaj | Banner | GA4 | Kolačić `nues_consent` |
|---|---|---|---|
| EU (Nemačka), bez klika | EU, na svakoj stranici dok ne izabere | isključen (ga-disable + consent denied) | nema |
| EU, Decline | nestaje, ne vraća se | isključen | `analytics=0`, 365 dana |
| EU, Accept | nestaje | uključen odmah, na sledećoj stranici odmah od starta | `analytics=1`, 365 dana |
| SAD | obaveštenje jednom | uključen | `analytics=1` odmah |
| SAD + Global Privacy Control | obaveštenje jednom | isključen | `analytics=0` |
| Srbija | kao SAD | uključen | `analytics=1` |
| nepoznata zemlja (XX) | EU | isključen | nema |
| Povlačenje: Accept, pa footer „Cookie settings“ → Analytics off → Save | – | isključen, `_ga` kolačići obrisani | `analytics=0` |

- Reklamni pristanak (ad_storage, ad_user_data, ad_personalization) uvek je odbijen.
- Banner se pojavi oko 0,6 s od otvaranja stranice (stvarno prepoznavanje zemlje preko Cloudflare-a).
- Svih 44 stranica iz sitemap-a: banner se prikazuje i „Cookie settings“ je u footeru.
- Pre pristanka (EU) jedini kolačić je `_cfuvid` (Cloudflare, neophodan). Vimeo se učitava tek na klik i sa „do not track“. Nijedan drugi servis ne postavlja kolačić.
- Servisi koje stranica kontaktira pre pristanka: Webflow CDN (sve), googletagmanager.com (biblioteka GA4, svih 44 stranica), Cloudflare Turnstile (Let's talk, Our Work, Careers), Cal.com (Let's talk), jsDelivr (Our Work, Blog). Ovo se slaže sa Cookie Policy stranicom.
- Prozor „Cookie settings“: Tab ostaje unutra, Esc zatvara, fokus je vidljiv; na telefonu 360×640 staje ceo bez skrola.

## Dizajn: dobro
- Fontovi i boje sajta (Aeonik, tamnoplava #0D1928), bela kartica sa zaobljenjem 16 px i mekom senkom; na tamnom heru se jasno vidi.
- EU: Decline i Accept izgledaju potpuno isto. Odbijanje je jednako lako kao prihvatanje, bez „trikova“.
- Dugmad su visoka 44 px (dovoljno za prst), kontrast teksta oko 7,9:1.

## Dizajn: problemi

**1. Na laptopovima banner pokriva glavno dugme na početnoj i servisnim stranicama.** Ovo je najveći problem. Banner je dole levo, a hero dugme je takođe levo.

| Ekran | „Meet Your Strategist“ (početna) pokriven |
|---|---|
| 1280×720 | 100% |
| 1280×800 | 100% |
| 1366×768 | 100% |
| 1440×900 | 45% |
| 1536×864 | 75% |
| 1680×1050 i veći | 0% |

- Na 1366×768 isto se dešava sa „Book a Free Strategy Call“ na sve 4 servisne stranice.
- Posetilac iz EU to vidi na svakoj stranici dok ne klikne; ostali samo na prvoj.
- 04.12. sam proverio samo 1440 širinu, zato ovo tada nije uočeno.

Ugao dole desno nije rešenje: tamo bi pokrio „Continue“ u formi na Let's talk i „See live website“ na case studijama.

Predlog: na desktopu (od 992 px) banner postaje tanka traka preko širine ekrana, sa tekstom levo i dugmadima desno, visoka 78 px umesto 220 px. Glavna dugmad na početnoj i servisnim stranicama ostaju vidljiva. Slika: `poredjenje-1366.png`. Tekst i dugmad se ne menjaju, samo raspored (stil u Webflow-u). Telefon ostaje kao sada.

**2. Na malim telefonima (360×640, 375×667) banner zauzima trećinu ekrana** (234 px). Na 390×844 je 26%. Opcija: manji razmaci i naslov, oko 190 px. Manje važno od tačke 1.

**3. Sitnice (opciono):**
- Pojavi se naglo, bez animacije. Može kratak ulazak odozdo, isključen za one koji su u sistemu isključili animacije.
- Okvir dugmeta Settings je vrlo svetao (20% providnosti).
- Banner je na kraju stranice u redosledu tastature (na početnoj 77 pritisaka Tab do njega). Može da se premesti na početak koda, a izgled ostaje isti.

## Za pravni pregled (nije dizajn)
- Biblioteka GA4 se preuzima sa Google-a na svakoj stranici i pre pristanka. Ne šalje podatke i ne postavlja kolačiće, ali Google vidi IP adresu posetioca. Neka tumačenja u EU i to smatraju nečim za šta treba pristanak. Ako pravnik tako kaže: GA4 se učitava tek posle Accept (premestiti ga iz Webflow integracije u naš kod).
- Srbija i ostatak sveta dobijaju samo obaveštenje, a GA4 je uključen odmah. Da li neka zemlja (npr. Srbija) treba na listu „prvo pristanak“: pravnik. Dodavanje zemlje je jedna izmena u kodu.
- Tekstovi bannera i Cookie Policy su i dalje nacrt (copy nije finalan).
