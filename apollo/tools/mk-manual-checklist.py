"""Builds the manual accessibility test checklist (WCAG 2.0 AA) as an .xlsx.

Usage: python3 tools/mk-manual-checklist.py <out.xlsx>
Tabs: Uputstvo, Zajedničko, Strane, PDF, iPhone. Uploaded to Google Drive as a Google Sheet.
"""
import sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.formatting.rule import CellIsRule
from openpyxl.worksheet.datavalidation import DataValidation

SITE = "https://apollo-corp-v2.webflow.io"
CDN = "https://cdn.prod.website-files.com/6b1c373a8f4b49b6ee1bdaa5/"

PAGES = [
    ("Home", "/"), ("About", "/about"), ("Products", "/products"),
    ("Liquid Soap & Sanitizers", "/liquid-soap-sanitizers"), ("Body Wash", "/body-wash"),
    ("Hair Care", "/hair-care"), ("Skin Care", "/skin-care"), ("Specialty Bath", "/specialty-bath"),
    ("Kids & Baby", "/kids-baby"), ("Nutraceuticals", "/nutraceuticals"), ("Gift & Seasonal", "/gift-seasonal"),
    ("MSDS Information", "/msds-information"), ("Services", "/services"),
    ("Research & Development", "/research-development"), ("Distribution", "/distribution"),
    ("Mission", "/mission"), ("Our Commitments", "/our-commitments"), ("Animal Testing", "/animal-testing"),
    ("Green Initiative", "/green-initiative"), ("Offices & Locations", "/offices-locations"),
    ("Privacy", "/privacy"), ("Careers", "/careers"), ("Compliance", "/compliance"),
    ("Accessibility", "/accessibility"), ("Accessibility Policy", "/accessibility-policy"),
    ("Multi-Year Accessibility Plan", "/multi-year-accessibility-plan"), ("Site Map", "/site-map"),
]

# Per-page checks: (column name, how, passes if, WCAG)
PAGE_CHECKS = [
    ("Tastatura", "Tab od vrha do dna, pa Shift+Tab nazad.",
     "Prvi Tab pokaže \"Skip to main content\". Fokus se uvek vidi i ide redom kako se čita. Sve što se klikne radi i tastaturom. Nigde se ne zaglavi.",
     "2.1.1, 2.1.2, 2.4.1, 2.4.3, 2.4.7"),
    ("Naslovi", "Lista naslova (VoiceOver: VO+U, NVDA: Insert+F7).",
     "Tačno jedan H1 (ime strane). Ostali naslovi idu redom (H2, pa H3) i opisuju deo ispod sebe.",
     "1.3.1, 2.4.6"),
    ("Linkovi", "Lista linkova (VoiceOver: VO+U, NVDA: Insert+F7).",
     "Svaki link ima smisla i kad se pročita sam. PDF linkovi kažu \"(PDF)\". Link koji otvara novu karticu to i kaže.",
     "2.4.4"),
    ("Slike", "Prođi čitačem kroz stranu (VO+desna strelica, NVDA: strelica dole).",
     "Slika sa sadržajem ima opis koji kaže isto što i slika (kod banera: tekst sa banera). Ukrasne slike se preskaču.",
     "1.1.1"),
    ("Čitanje redom", "Čitaj sve (VoiceOver: VO+A, NVDA: Insert+strelica dole).",
     "Čita se istim redom kako se vidi. Ništa vidljivo ne fali i ništa skriveno se ne čita. Dugmad kažu šta rade.",
     "1.3.2, 4.1.2"),
    ("Zoom 200%", "Cmd + (Mac) ili Ctrl + (Windows) dok ne piše 200%.",
     "Ništa se ne seče i ne preklapa. Nema skrolovanja u stranu. Meni radi.",
     "1.4.4"),
    ("Izgled", "Pogledaj stranu.",
     "Tekst se lako čita na pozadini. Ništa ne treperi. Uputstva ne zavise samo od boje ili oblika. Linkovi u tekstu se vide i bez boje (podvučeni).",
     "1.4.1, 1.4.3, 1.3.3, 2.3.1"),
    ("Naslov taba", "Pogledaj tekst u kartici pregledača.",
     "Kaže koja je strana (npr. \"About Apollo | Apollo Health & Beauty Care\").",
     "2.4.2"),
]

COMMON = [
    ("Skip link", "Otvori bilo koju stranu, klikni u adresnu traku i pritisni Tab jednom.",
     "Gore levo se pojavi \"Skip to main content\". Posle Enter pa Tab fokus je u sadržaju strane, ne u meniju.", "2.4.1"),
    ("Gornji red menija (Home, Privacy, Careers, Compliance, Login)", "Tab kroz ceo red.",
     "Svaki link ima vidljiv plavi okvir. Login je običan tekst (zahtev klijenta 17. 12. 2026): Tab ga preskače, čitač ga čita kao tekst.", "2.4.7, 2.4.4"),
    ("Meni Products", "Tab do linka Products, pa još jedan Tab do malog dugmeta pored njega (čitač kaže \"Products submenu\"). Enter ili Space.",
     "Podmeni se otvori i čitač kaže \"expanded\" (prošireno). Tab ide kroz 9 stavki. Esc zatvara podmeni i fokus se vraća na dugme. "
     "Enter na samom linku Products otvara stranu Products (tako i treba).", "2.1.1, 4.1.2"),
    ("Meni Our Commitments", "Tab do linka Our Commitments, pa Tab do dugmeta \"Our Commitments submenu\". Enter ili Space.",
     "Isto kao Products, sa 2 stavke (Animal Testing, Green Initiative).", "2.1.1, 4.1.2"),
    ("Mobilni meni", "Suzi prozor (ili zoom 200%) dok se ne pojavi MENU. Tab do MENU, Enter.",
     "Meni se otvori i čitač kaže \"expanded\". Sve stavke se dohvate Tabom. Esc zatvara.", "2.1.1, 4.1.2, 1.4.4"),
    ("Trenutna strana u meniju", "Na bilo kojoj strani dođi čitačem do njenog linka u meniju.",
     "Čitač kaže \"current page\" (trenutna strana).", "1.3.1"),
    ("Hero slajder: brzina i pauza (Home)", "Gledaj slajder 15 sekundi, pa pritisni dugme \"Pause slideshow\".",
     "Slajd se menja najbrže na 5 sekundi. Posle pauze stoji, a dugme sada kaže \"Play slideshow\".", "2.2.2"),
    ("Hero strelice i tačkice (Home)", "Tab do \"Previous slide\", \"Next slide\" i tačkica (\"Show slide 1 of 3\"...), Enter na svakom.",
     "Slajd se promeni. Čitač kaže koji je slajd (npr. \"2 of 3\") i pročita tekst slajda. Dok je fokus u slajderu, ne menja se sam.", "2.1.1, 4.1.2, 2.2.2"),
    ("Citati (Home)", "Tab do \"Previous quote\" i \"Next quote\", Enter.",
     "Citat se promeni i čitač ga pročita. Citati se ne menjaju sami.", "2.1.1, 4.1.2"),
    ("Footer linkovi", "Tab kroz ceo footer.",
     "Svaki link ima vidljiv okvir. LinkedIn ikonica se čita kao \"Apollo Health and Beauty Care on LinkedIn\" i najavi novu karticu.", "2.4.7, 2.4.4, 1.1.1"),
    ("Footer kolona Accessibility", "Klikni sva 4 linka.",
     "Vode na Accessibility, Accessibility Policy, Multi-Year Accessibility Plan i (Contact Us) na sekciju \"Accessibility Assistance\" na strani Accessibility.", "2.4.4"),
    ("Copyright u footeru", "Dođi čitačem do \"@ 2026\".", "Čitač kaže \"Copyright 2026\".", "1.1.1"),
    ("PDF linkovi (MSDS Information, Compliance)", "Lista linkova na obe strane.",
     "Svaki PDF link kaže ime dokumenta i \"(PDF)\". Ako se otvara u novoj kartici, čitač to kaže.", "2.4.4"),
    ("Site Map", "Otvori /site-map i klikni nekoliko linkova.",
     "Linkovi na sve strane, poređani kao meni, svi rade.", "2.4.5"),
    ("Fokus ne menja stranu", "Tab kroz Home i jednu unutrašnju stranu.",
     "Sam dolazak fokusa ne otvara ništa novo i ne vodi na drugu stranu.", "3.2.1"),
    ("Isti meni svuda", "Uporedi meni i footer na 3 različite strane.",
     "Isti redosled i isti nazivi.", "3.2.3, 3.2.4"),
]

PDFS = [
    ("SDS - SAM 20000 Hand Sanitizer", "MSDS Information", CDN + "6b231b85045c8a750133434b_SDS%20-%20SAM%2020000%20Hand%20Sanitizer.pdf"),
    ("SDS SAM 48629 Hand Sanitizer BZK", "MSDS Information", CDN + "6b231ba6dd6b81dfec9dd6be_SDS_SAM_48629_Hand_Sanitizer_BZK.PDF"),
    ("Cleansing Dandruff Shampoo 400 ml (Drug Facts)", "Compliance", CDN + "6b231b65045c8a7501333557_Cleansing_Dandruff_Pyrithione_Zinc_Shampoo_400ml_DIN_02479079.pdf"),
    ("Sustainability Report 2016", "Compliance", CDN + "6b231b87ceadb897a880bd6b_Sustainability%20Report%202016.pdf"),
    ("Accessibility Policy (Customer Service & IASR Standard)", "Accessibility Policy", CDN + "6b22fc5245f32f49d43ea79c_Accessibility%20for%20Persons%20with%20Disabilities%20-%20Customer%20Service%20%26%20IASR%20Standard.pdf"),
    ("Multi-Year Accessibility Plan 2013-2018", "Multi-Year Accessibility Plan", CDN + "6b21c7d974ec8997b5b392c3_Multi-Year%20Accessibility%20Plan%202013-2018.pdf"),
]
PDF_CHECKS = [
    ("Naslov u traci", "Otvori PDF.", "U traci prozora piše naslov dokumenta, ne ime fajla."),
    ("Čita se redom", "Čitač ekrana (ili Acrobat: Prikaz → Čitaj naglas).", "Tekst se čita istim redom kako se vidi, bez preskakanja."),
    ("Slike imaju opis", "Prođi čitačem kroz slike i grafikone.", "Logo, piktogrami i grafikoni imaju opis. Linije i okviri se preskaču."),
    ("Tabele", "Uđi čitačem u tabelu.", "Čitač najavi tabelu i uz ćeliju čita zaglavlje kolone."),
    ("Linkovi rade", "Klikni linkove u PDF-u (ako ih ima).", "Vode gde treba. Ako linkova nema, izaberi \"Ne važi\"."),
    ("Acrobat / PAC", "Acrobat Pro: Proveri pristupačnost. Windows: PAC.", "Nema grešaka osim \"fontovi nisu ugrađeni\" (to je poznato i nije WCAG)."),
]

IPHONE = [
    ("Home od vrha do dna", "Prevlači desno kroz celu stranu.",
     "Čita redom: skip link, logo, MENU, slajder (Pause slideshow, Previous slide, Next slide), sadržaj, footer."),
    ("Mobilni meni", "Dupli tap na MENU, pa na dugme \"Products submenu\" (odmah posle linka Products).",
     "Oba kažu \"expanded\" (prošireno), stavke se čitaju, podmeni se otvara. Dupli tap na sam link Products otvara stranu."),
    ("Hero slajder", "Dupli tap na \"Pause slideshow\", pa na \"Next slide\".", "Slajd stane, pa se promeni. Čita se tekst novog slajda."),
    ("Naslovi na Products", "Rotor (okreni dva prsta) na Naslovi, prevlači dole.", "Jedan H1, ostali naslovi redom."),
    ("PDF sa MSDS Information", "Dupli tap na jedan PDF link.", "PDF se otvori i VoiceOver čita njegov tekst."),
    ("Uvećanje", "Safari: aA u adresnoj traci, uvećaj na 200%.", "Ništa se ne seče, nema skrolovanja u stranu."),
    ("Footer", "Prevlači kroz footer.", "Svi linkovi imaju smisla. LinkedIn se čita kao \"Apollo Health and Beauty Care on LinkedIn\"."),
]

KNOWN = [
    ("\"Made in Webflow\" dole desno", "Postoji samo na staging adresi (webflow.io). Na pravom domenu ga nema."),
    ("Tekst na 12 banera", "Od 17. 12. 2026 tekst na banerima je pravi tekst (Gotham) preko slike bez teksta (WCAG 1.4.5 rešen). "
     "Čitač prvo čita tekst sa banera, pa opis slike ako ga ima. Contact Us: dve sive linije (Telephone, Email) su malo tamnije nego na originalu (#767676, kontrast 4,54:1)."),
    ("MSDS: dva ista Rapidgel linka", "\"SDS - SAM 48774_48776_48833_Hand Sanitizer_Rapidgel\" postoji dva puta: dva fajla, isti sadržaj. Isto je na starom sajtu; pitanje za klijenta."),
    ("MSDS: SAM 40996 otvara drugi SDS", "Link \"SDS - SAM 40996 Liquid Hand Soap - Light Moisturizing Antibacterial\" otvara SDS za SAM 46034 Spring Fresh. Isto je na starom sajtu; pitanje za klijenta."),
    ("Plan 2013-2018", "Strana Multi-Year Accessibility Plan još prikazuje plan 2013-2018, a link u footeru kaže 2026-2031. Novi plan čeka HR."),
    ("Accessibility Policy iz 2016", "Nova verzija (HRS 014 - 2022) čeka klijenta."),
    ("\"Offices & Location\" u footeru", "Jednina, isto kao na starom sajtu."),
]

FONT = "Arial"
BLUE = "004C8F"
F_BASE = Font(name=FONT, size=10)
F_BOLD = Font(name=FONT, size=10, bold=True)
F_HEAD = Font(name=FONT, size=10, bold=True, color="FFFFFF")
F_TITLE = Font(name=FONT, size=14, bold=True, color=BLUE)
F_H2 = Font(name=FONT, size=11, bold=True, color=BLUE)
F_LINK = Font(name=FONT, size=10, color="1155CC", underline="single")
FILL_HEAD = PatternFill("solid", fgColor=BLUE)
FILL_INPUT = PatternFill("solid", fgColor="FFF2CC")
FILL_OK = PatternFill("solid", fgColor="D9EAD3")
FILL_BAD = PatternFill("solid", fgColor="F4CCCC")
FILL_NA = PatternFill("solid", fgColor="EEEEEE")
THIN = Side(style="thin", color="BFBFBF")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical="top")
RESULTS = ["OK", "Problem", "Ne važi"]


def cell(ws, r, c, v, font=F_BASE, fill=None, border=True, link=None):
    x = ws.cell(row=r, column=c, value=v)
    x.font = F_LINK if link else font
    x.alignment = WRAP
    if fill:
        x.fill = fill
    if border:
        x.border = BORDER
    if link:
        x.hyperlink = link
    return x


def header(ws, r, names):
    for i, n in enumerate(names, 1):
        cell(ws, r, i, n, F_HEAD, FILL_HEAD)


def widths(ws, ws_widths):
    for col, w in ws_widths.items():
        ws.column_dimensions[col].width = w


def results(ws, rng):
    dv = DataValidation(type="list", formula1='"' + ",".join(RESULTS) + '"', allow_blank=True)
    dv.error = "Izaberi OK, Problem ili Ne važi."
    ws.add_data_validation(dv)
    dv.add(rng)
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"OK"'], fill=FILL_OK))
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Problem"'], fill=FILL_BAD))
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Ne važi"'], fill=FILL_NA))


def build(out):
    wb = Workbook()

    # ---- Uputstvo
    u = wb.active
    u.title = "Uputstvo"
    widths(u, {"A": 24, "B": 52, "C": 58, "D": 22})
    r = 1
    u.merge_cells(start_row=r, start_column=1, end_row=r, end_column=4)
    cell(u, r, 1, "Ručni test pristupačnosti, WCAG 2.0 nivo AA (AODA)", F_TITLE, border=False)
    u.row_dimensions[r].height = 24; r += 1
    cell(u, r, 1, "Sajt:", F_BOLD, border=False)
    cell(u, r, 2, SITE, link=SITE, border=False); r += 1
    cell(u, r, 1, "Rok:", F_BOLD, border=False)
    cell(u, r, 2, "Pre 31. 12. 2026 (AODA izveštaj)", border=False); r += 2

    cell(u, r, 1, "Zašto", F_H2, border=False); r += 1
    u.merge_cells(start_row=r, start_column=1, end_row=r, end_column=4)
    cell(u, r, 1, "Automatske provere su prošle na svih 27 strana (axe-core 0 grešaka, tastatura i kontrast mereni skriptama). "
                  "Savetnik i AODA traže i ručnu proveru: ono što skripta ne može da proceni, na primer da li opis slike ima smisla "
                  "i da li se strana razume sa čitačem ekrana. Rezultati iz ove tabele idu u zapisnik audita za klijenta.", border=False)
    u.row_dimensions[r].height = 54; r += 2

    cell(u, r, 1, "Kako se popunjava", F_H2, border=False); r += 1
    for line in [
        "Žuta polja popunjavaš ti. U kolonama za rezultat izaberi iz liste: OK, Problem ili Ne važi.",
        "Kod svakog \"Problem\" upiši u Napomenu šta i gde (npr. \"druga slika u sekciji Awards se čita samo kao 'image'\") i sačuvaj snimak ekrana.",
        "Na kraju pošalji spisak problema u chat, da se poprave. Rezime ispod se sam računa.",
    ]:
        u.merge_cells(start_row=r, start_column=1, end_row=r, end_column=4)
        cell(u, r, 1, line, border=False)
        u.row_dimensions[r].height = 28; r += 1
    cell(u, r, 1, "Žuto polje = popunjava tester", F_BASE, FILL_INPUT); r += 2

    cell(u, r, 1, "Već poznato, ne prijavljivati", F_H2, border=False); r += 1
    header(u, r, ["Šta", "Objašnjenje", "", ""])
    u.merge_cells(start_row=r, start_column=2, end_row=r, end_column=4); r += 1
    for t, v in KNOWN:
        u.merge_cells(start_row=r, start_column=2, end_row=r, end_column=4)
        cell(u, r, 1, t, F_BOLD); cell(u, r, 2, v)
        u.row_dimensions[r].height = 28; r += 1
    r += 1

    cell(u, r, 1, "Redosled i vreme", F_H2, border=False); r += 1
    header(u, r, ["Tab", "Šta", "Vreme", ""]); r += 1
    for t, s, v in [
        ("Zajedničko", "Meni, footer, slajder, skip link: delovi koji su isti na svim stranama. Radi se jednom.", "30 min"),
        ("Strane", "Svih 27 strana, 8 provera po strani. Može na dvoje: strane 1 do 13 i 14 do 27.", "oko 2 h 15 min"),
        ("PDF", "6 PDF-ova (uzorak svih vrsta dokumenata).", "30 min"),
        ("iPhone", "VoiceOver na telefonu.", "20 min"),
        ("Ukupno", "", "oko 3 h 30 min"),
    ]:
        cell(u, r, 1, t, F_BOLD); cell(u, r, 2, s); cell(u, r, 3, v); r += 1
    r += 1

    cell(u, r, 1, "Priprema alata", F_H2, border=False); r += 1
    header(u, r, ["Alat", "Kako se uključuje", "Najvažnije komande", ""]); r += 1
    for t, s, v in [
        ("Tastatura", "Koristi Chrome. Safari po defaultu preskače linkove na Tab.",
         "Tab napred, Shift+Tab nazad, Enter otvara link ili dugme, Space pritiska dugme, Esc zatvara meni."),
        ("VoiceOver (Mac)", "Cmd+F5 uključi i isključi. Koristi Safari.",
         "VO = Control+Option. VO+desna strelica: sledeće. VO+A: čitaj sve. Control: stani. VO+U: liste (levo/desno: Naslovi, Linkovi, Orijentiri)."),
        ("NVDA (Windows)", "Besplatno sa nvaccess.org. Ctrl+Alt+N pokreće. Koristi Chrome.",
         "H: sledeći naslov. K: sledeći link. D: sledeći orijentir. Insert+F7: lista elemenata. Insert+strelica dole: čitaj sve. Control: stani."),
        ("VoiceOver (iPhone)", "Podešavanja → Pristupačnost → VoiceOver.",
         "Prevuci desno: sledeće. Dupli tap: otvori. Dva prsta nadole: čitaj sve. Okretanje dva prsta: rotor (Naslovi, Linkovi)."),
        ("Zoom 200%", "U pregledaču.", "Cmd + ili Ctrl + dok ne piše 200%. Cmd 0 ili Ctrl 0 vraća na 100%."),
        ("PDF", "Adobe Acrobat Reader (besplatan). Za proveru: Acrobat Pro ili PAC (Windows, besplatan).",
         "Acrobat Pro: Sve alatke → Pripremi za pristupačnost → Proveri pristupačnost."),
    ]:
        cell(u, r, 1, t, F_BOLD); cell(u, r, 2, s); cell(u, r, 3, v); r += 1
    r += 1

    cell(u, r, 1, "Provere na svakoj strani (tab Strane)", F_H2, border=False); r += 1
    header(u, r, ["Kolona", "Kako", "Prolazi ako", "WCAG"]); r += 1
    for name, how, ok, w in PAGE_CHECKS:
        cell(u, r, 1, name, F_BOLD); cell(u, r, 2, how); cell(u, r, 3, ok); cell(u, r, 4, w); r += 1
    r += 1

    cell(u, r, 1, "Provere PDF-a (tab PDF)", F_H2, border=False); r += 1
    header(u, r, ["Kolona", "Kako", "Prolazi ako", ""]); r += 1
    for name, how, ok in PDF_CHECKS:
        cell(u, r, 1, name, F_BOLD); cell(u, r, 2, how); cell(u, r, 3, ok); r += 1
    r += 1

    cell(u, r, 1, "Primer popunjenog reda (tab Strane)", F_H2, border=False); r += 1
    header(u, r, ["Strana", "Rezultati", "Napomena", ""]); r += 1
    cell(u, r, 1, "About")
    cell(u, r, 2, "Tastatura OK, Naslovi OK, Linkovi OK, Slike Problem, ostalo OK")
    cell(u, r, 3, "Slike: logo nagrade u sekciji Awards se čita samo kao \"image\", bez opisa."); r += 2

    cell(u, r, 1, "Rezime", F_H2, border=False)
    cell(u, r, 2, "Računa se samo iz ostalih tabova.", border=False); r += 1
    header(u, r, ["Tab", "OK", "Problem", "Nepopunjeno"]); r += 1
    n = len(PAGES) + 1
    for t, rng in [("Zajedničko", f"'Zajedničko'!E2:E{len(COMMON) + 1}"),
                   ("Strane", f"Strane!F2:M{n}"),
                   ("PDF", f"PDF!E2:J{len(PDFS) + 1}"),
                   ("iPhone", f"iPhone!E2:E{len(IPHONE) + 1}")]:
        cell(u, r, 1, t, F_BOLD)
        cell(u, r, 2, f'=COUNTIF({rng},"OK")')
        cell(u, r, 3, f'=COUNTIF({rng},"Problem")')
        cell(u, r, 4, f"=COUNTBLANK({rng})")
        r += 1

    # ---- Zajedničko
    z = wb.create_sheet("Zajedničko")
    header(z, 1, ["#", "Deo sajta", "Šta uraditi", "Šta treba da se desi", "Rezultat", "Napomena", "Tester", "WCAG"])
    for i, (part, how, ok, w) in enumerate(COMMON, 1):
        rr = i + 1
        cell(z, rr, 1, i); cell(z, rr, 2, part, F_BOLD); cell(z, rr, 3, how); cell(z, rr, 4, ok)
        cell(z, rr, 5, None, fill=FILL_INPUT); cell(z, rr, 6, None, fill=FILL_INPUT); cell(z, rr, 7, None, fill=FILL_INPUT)
        cell(z, rr, 8, w)
    results(z, f"E2:E{len(COMMON) + 1}")
    widths(z, {"A": 4, "B": 26, "C": 36, "D": 46, "E": 11, "F": 36, "G": 12, "H": 14})
    z.freeze_panes = "C2"

    # ---- Strane
    s = wb.create_sheet("Strane")
    header(s, 1, ["#", "Strana", "Link", "Tester", "Datum"] + [c[0] for c in PAGE_CHECKS] + ["Napomena (šta i gde)"])
    for i, (name, path) in enumerate(PAGES, 1):
        rr = i + 1
        cell(s, rr, 1, i); cell(s, rr, 2, name, F_BOLD)
        cell(s, rr, 3, SITE + path, link=SITE + path)
        for c in range(4, 6 + len(PAGE_CHECKS) + 1):
            cell(s, rr, c, None, fill=FILL_INPUT)
    last_col = 5 + len(PAGE_CHECKS)  # M
    results(s, f"F2:{chr(64 + last_col)}{n}")
    widths(s, {"A": 4, "B": 26, "C": 40, "D": 12, "E": 11, "N": 48})
    for c in range(6, last_col + 1):
        s.column_dimensions[chr(64 + c)].width = 12
    s.freeze_panes = "C2"

    # ---- PDF
    p = wb.create_sheet("PDF")
    header(p, 1, ["#", "Dokument", "Gde je link", "Link na PDF"] + [c[0] for c in PDF_CHECKS] + ["Napomena", "Tester"])
    for i, (name, page, url) in enumerate(PDFS, 1):
        rr = i + 1
        cell(p, rr, 1, i); cell(p, rr, 2, name, F_BOLD); cell(p, rr, 3, page)
        cell(p, rr, 4, "Otvori PDF", link=url)
        for c in range(5, 5 + len(PDF_CHECKS) + 2):
            cell(p, rr, c, None, fill=FILL_INPUT)
    results(p, f"E2:J{len(PDFS) + 1}")
    widths(p, {"A": 4, "B": 34, "C": 22, "D": 12, "E": 12, "F": 12, "G": 12, "H": 12, "I": 12, "J": 12, "K": 40, "L": 12})
    p.freeze_panes = "C2"

    # ---- iPhone
    ip = wb.create_sheet("iPhone")
    header(ip, 1, ["#", "Šta", "Kako", "Šta treba da se desi", "Rezultat", "Napomena", "Tester"])
    for i, (what, how, ok) in enumerate(IPHONE, 1):
        rr = i + 1
        cell(ip, rr, 1, i); cell(ip, rr, 2, what, F_BOLD); cell(ip, rr, 3, how); cell(ip, rr, 4, ok)
        for c in (5, 6, 7):
            cell(ip, rr, c, None, fill=FILL_INPUT)
    results(ip, f"E2:E{len(IPHONE) + 1}")
    widths(ip, {"A": 4, "B": 26, "C": 38, "D": 46, "E": 11, "F": 36, "G": 12})
    ip.freeze_panes = "C2"

    wb.save(out)


if __name__ == "__main__":
    build(sys.argv[1])
