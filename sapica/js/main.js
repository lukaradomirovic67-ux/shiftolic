const meniStavke = [
    { naziv: "Početna", link: "#pocetna" },
    { naziv: "O nama", link: "#onama" },
    { naziv: "Psi", link: "#psi" },
    { naziv: "Kviz", link: "#kviz" },
    { naziv: "Priče", link: "#price" },
    { naziv: "Pitanja", link: "#pitanja" },
    { naziv: "Udomi", link: "#udomi" },
    { naziv: "Autor", link: "autor.html" },
    { naziv: "ZIP", link: "sapica.zip" }
];

const psi = [
    {
        id: 1, ime: "Reks", pol: "Muški", starost: 3, velicina: "veliki",
        rasa: "Mešanac nemačkog ovčara", energija: "visoka", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/reks.jpg",
        opis: "Pronađen je pored autoputa sa povređenom šapom. Danas je potpuno zdrav, voli duge šetnje i brzo uči komande."
    },
    {
        id: 2, ime: "Bela", pol: "Ženski", starost: 2, velicina: "srednji",
        rasa: "Mešanac", energija: "umerena", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/bela.jpg",
        opis: "Mirna i nežna kuca koja obožava maženje. Dobro se slaže sa drugim psima, pa čak i sa mačkama."
    },
    {
        id: 3, ime: "Žuća", pol: "Muški", starost: 8, velicina: "srednji",
        rasa: "Mešanac", energija: "mirna", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/zuca.jpg",
        opis: "Stariji gospodin koji najviše voli da drema na suncu. Idealan je za mirnu kuću ili za stariju osobu."
    },
    {
        id: 4, ime: "Lola", pol: "Ženski", starost: 0.5, velicina: "mali",
        rasa: "Mešanac", energija: "visoka", deca: true,
        vakcinisan: true, sterilisan: false, slika: "img/psi/lola.jpg",
        opis: "Razigrano štene koje stalno traži društvo. Uči da nosi povodac i već se odaziva na svoje ime."
    },
    {
        id: 5, ime: "Medo", pol: "Muški", starost: 4, velicina: "veliki",
        rasa: "Mešanac retrivera", energija: "mirna", deca: false,
        vakcinisan: true, sterilisan: true, slika: "img/psi/medo.jpg",
        opis: "Veliki i snažan, ali veoma blag. Najviše voli da leži u hladovini i da ga neko češka iza ušiju. Potrebno mu je dvorište i udomitelj koji ima iskustva sa velikim psima."
    },
    {
        id: 6, ime: "Nera", pol: "Ženski", starost: 5, velicina: "srednji",
        rasa: "Mešanac labradora", energija: "umerena", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/nera.jpg",
        opis: "Vraćena je u azil jer se njena porodica preselila u inostranstvo. Navikla je na život u stanu i na vožnju kolima."
    },
    {
        id: 7, ime: "Bobi", pol: "Muški", starost: 1, velicina: "mali",
        rasa: "Mešanac jazavičara", energija: "visoka", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/bobi.jpg",
        opis: "Mali po rastu, a veliki po karakteru. Obožava da kopa po dvorištu i da juri lopticu."
    },
    {
        id: 8, ime: "Luna", pol: "Ženski", starost: 3, velicina: "veliki",
        rasa: "Mešanac haskija", energija: "visoka", deca: false,
        vakcinisan: true, sterilisan: true, slika: "img/psi/luna.jpg",
        opis: "Prelepih plavih očiju i sa mnogo energije. Potreban joj je aktivan vlasnik i dobro ograđeno dvorište."
    },
    {
        id: 9, ime: "Čapi", pol: "Muški", starost: 9, velicina: "mali",
        rasa: "Mešanac pudlice", energija: "mirna", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/capi.jpg",
        opis: "Najstariji stanovnik azila. Miran je, uredan i savršeno se snalazi u stanu."
    },
    {
        id: 10, ime: "Kiki", pol: "Ženski", starost: 1, velicina: "mali",
        rasa: "Mešanac", energija: "umerena", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/kiki.jpg",
        opis: "Pronađena je u kartonskoj kutiji ispred kapije azila. Danas je vesela i radoznala kuca koja voli decu."
    },
    {
        id: 11, ime: "Džeki", pol: "Muški", starost: 2, velicina: "veliki",
        rasa: "Mešanac bernskog planinskog psa", energija: "visoka", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/dzeki.jpg",
        opis: "Pametan i poslušan, zna da sedne, legne i da da šapu. Obožava da trči po livadi, pa bi mu najbolje bilo u aktivnoj porodici sa dvorištem."
    },
    {
        id: 12, ime: "Maza", pol: "Ženski", starost: 7, velicina: "srednji",
        rasa: "Mešanac", energija: "mirna", deca: true,
        vakcinisan: true, sterilisan: true, slika: "img/psi/maza.jpg",
        opis: "Ime sve govori. Najviše voli da spava pored ljudi i da je neko češlja."
    }
];

const pitanjaKviz = [
    {
        pitanje: "Gde živiš?",
        ime: "prostor",
        odgovori: [
            { tekst: "U stanu", vrednost: "stan" },
            { tekst: "U kući sa dvorištem", vrednost: "kuca" }
        ]
    },
    {
        pitanje: "Koliko vremena dnevno možeš da provedeš u šetnji?",
        ime: "setnja",
        odgovori: [
            { tekst: "Do pola sata", vrednost: "mirna" },
            { tekst: "Oko sat vremena", vrednost: "umerena" },
            { tekst: "Više od sat vremena", vrednost: "visoka" }
        ]
    },
    {
        pitanje: "Da li u domaćinstvu ima male dece?",
        ime: "deca",
        odgovori: [
            { tekst: "Ima", vrednost: "da" },
            { tekst: "Nema", vrednost: "ne" }
        ]
    },
    {
        pitanje: "Koja veličina psa ti se najviše dopada?",
        ime: "velicina",
        odgovori: [
            { tekst: "Mali", vrednost: "mali" },
            { tekst: "Srednji", vrednost: "srednji" },
            { tekst: "Veliki", vrednost: "veliki" },
            { tekst: "Svejedno mi je", vrednost: "svejedno" }
        ]
    }
];

const price = [
    {
        tekst: "Maksa smo udomili pre dve godine kao uplašeno štene koje se krilo ispod kreveta. Danas je najglasniji član porodice i ne propušta nijednu šetnju.",
        autor: "Jelena i Nikola, Zemun"
    },
    {
        tekst: "Mislila sam da sam prestara za psa, a onda sam upoznala Bubu. Zajedno šetamo po kraju svako jutro i obe smo zdravije nego ranije.",
        autor: "Gordana, Novi Beograd"
    },
    {
        tekst: "Volonteri su nam pomogli da izaberemo psa koji se slaže sa decom. Lesi i naša ćerka su sada nerazdvojne.",
        autor: "Porodica Petrović, Pančevo"
    },
    {
        tekst: "Ceo postupak je bio jednostavan, a iz azila su nas zvali i mesec dana kasnije da pitaju kako se Šone snašao. To nam je mnogo značilo.",
        autor: "Stefan, Zvezdara"
    }
];

const pitanjaFaq = [
    {
        pitanje: "Koliko košta udomljavanje?",
        odgovor: "Udomljavanje je besplatno. Psi se predaju vakcinisani, čipovani i sa pasošem, a sa udomiteljem se potpisuje ugovor o udomljavanju."
    },
    {
        pitanje: "Ko može da udomi psa?",
        odgovor: "Svaka punoletna osoba koja može psu da obezbedi hranu, šetnju i veterinarsku negu. Pre udomljavanja volonter razgovara sa vama i, ako je potrebno, poseti vaš dom."
    },
    {
        pitanje: "Šta ako pas ne odgovara mojoj porodici?",
        odgovor: "Prvih mesec dana je period prilagođavanja. Ako se pas ni posle toga ne snađe, možete ga vratiti u azil, a mi ćemo vam pomoći da pronađete psa koji vam više odgovara."
    },
    {
        pitanje: "Mogu li da budem volonter?",
        odgovor: "Možeš. Volonteri šetaju pse vikendom i pomažu oko hranjenja i čišćenja. Potrebno je da imaš najmanje 16 godina, a maloletnicima treba saglasnost roditelja."
    },
    {
        pitanje: "Kako mogu da pomognem ako ne mogu da udomim psa?",
        odgovor: "Možeš da doneseš hranu, ćebad i igračke, da postaneš privremeni udomitelj ili da podeliš naše oglase na društvenim mrežama."
    },
    {
        pitanje: "Da li mogu da posetim azil bez najave?",
        odgovor: "Možeš u toku radnog vremena, ali je bolje da se najaviš preko forme za udomljavanje kako bi te sačekao volonter koji dobro poznaje pse."
    }
];

const radnoVreme = [
    { dan: "Ponedeljak", vreme: "zatvoreno" },
    { dan: "Utorak", vreme: "10 - 18h" },
    { dan: "Sreda", vreme: "10 - 18h" },
    { dan: "Četvrtak", vreme: "10 - 18h" },
    { dan: "Petak", vreme: "10 - 18h" },
    { dan: "Subota", vreme: "9 - 15h" },
    { dan: "Nedelja", vreme: "9 - 15h" }
];

const regIme = /^[A-ZČĆŠĐŽ][a-zčćšđž]{2,14}(\s[A-ZČĆŠĐŽ][a-zčćšđž]{2,19})+$/;
const regEmail = /^[a-z0-9]+([._-][a-z0-9]+)*@[a-z0-9]+([.-][a-z0-9]+)*\.[a-z]{2,4}$/i;
const regTelefon = /^06\d[\s\/-]?\d{3}[\s-]?\d{3,4}$/;
const regGrad = /^[A-ZČĆŠĐŽ][a-zčćšđž]{1,20}(\s[A-ZČĆŠĐŽa-zčćšđž][a-zčćšđž]{1,20}){0,3}$/;
const regPoruka = /^[^<>]{20,300}$/;

let omiljeni = JSON.parse(localStorage.getItem("omiljeniPsi")) || [];
let brojaciPokrenuti = false;
let trenutniSlajd = 0;
let tajmerSlajdera;

function napraviMeni() {
    let meni = document.getElementById("meni");
    let naAutoru = document.body.classList.contains("strana-autor");

    for (let i = 0; i < meniStavke.length; i++) {
        let li = document.createElement("li");
        let a = document.createElement("a");
        let link = meniStavke[i].link;

        if (naAutoru && link.charAt(0) == "#") {
            link = "index.html" + link;
        }

        a.href = link;
        a.textContent = meniStavke[i].naziv;

        if (meniStavke[i].naziv == "ZIP") {
            a.setAttribute("download", "");
            a.classList.add("zip-link");
        }
        if (naAutoru && meniStavke[i].naziv == "Autor") {
            a.classList.add("aktivan");
        }

        a.addEventListener("click", zatvoriMeni);
        li.appendChild(a);
        meni.appendChild(li);
    }
}

function otvoriZatvoriMeni() {
    document.querySelector("nav").classList.toggle("otvoren");
    document.getElementById("hamburger").classList.toggle("otvoren");
}

function zatvoriMeni() {
    document.querySelector("nav").classList.remove("otvoren");
    document.getElementById("hamburger").classList.remove("otvoren");
}

function oznaciAktivniLink() {
    let sekcije = document.querySelectorAll("main section");
    let linkovi = document.querySelectorAll("#meni a");
    let trenutna = "";

    for (let i = 0; i < sekcije.length; i++) {
        if (window.scrollY >= sekcije[i].offsetTop - 120) {
            trenutna = sekcije[i].id;
        }
    }

    linkovi.forEach(function (link) {
        link.classList.remove("aktivan");
        if (link.getAttribute("href") == "#" + trenutna) {
            link.classList.add("aktivan");
        }
    });
}

function ispisiRadnoVreme() {
  var lista = document.getElementById("radnoVreme");
  let danas = new Date().getDay();
  if (danas == 0) {
    danas = 7;
  }

  for (let i = 0; i < radnoVreme.length; i++) {
    let li = document.createElement("li");
    let dan = document.createElement("span");
    let vreme = document.createElement("span");
    dan.textContent = radnoVreme[i].dan;
    vreme.textContent = radnoVreme[i].vreme;
    if (i + 1 == danas) {
      li.classList.add("danas");
    }
    li.appendChild(dan);
    li.appendChild(vreme);
    lista.appendChild(li);
  }
}

function ispisStarosti(godine) {
    if (godine < 1) {
        return Math.round(godine * 12) + " meseci";
    }
    if (godine == 1) {
        return "1 godina";
    }
    if (godine < 5) {
        return godine + " godine";
    }
    return godine + " godina";
}

function velikoSlovo(tekst) {
    return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}

function napraviKarticu(pas) {
    let jeOmiljen = omiljeni.includes(pas.id);
    let srce = jeOmiljen ? "&#9829;" : "&#9825;";

    return `
        <div class="kartica-pas">
            <div class="kartica-slika">
                <img src="${pas.slika}" alt="Pas ${pas.ime}, ${pas.rasa.toLowerCase()}">
                <button class="srce ${jeOmiljen ? "puno" : ""}" data-id="${pas.id}" title="Dodaj u omiljene">${srce}</button>
            </div>
            <div class="kartica-telo">
                <div class="kartica-vrh">
                    <h3>${pas.ime}</h3>
                    <span class="oznaka">${velikoSlovo(pas.velicina)}</span>
                </div>
                <p class="kartica-info">${pas.pol}, ${ispisStarosti(pas.starost)}</p>
                <p class="kartica-opis">${pas.opis}</p>
                <button class="dugme dugme-malo dugme-vise" data-id="${pas.id}">Više o psu</button>
            </div>
        </div>`;
}

function ispisiPse(niz) {
    let lista = document.getElementById("listaPasa");
    let brojPasa = document.getElementById("brojPasa");

    if (niz.length == 0) {
        brojPasa.textContent = "";
        lista.innerHTML = `
            <div class="nema-rezultata">
                <p>Nema pasa koji odgovaraju izabranim filterima.</p>
                <button class="dugme dugme-malo" id="ponistiFiltere">Poništi filtere</button>
            </div>`;
        document.getElementById("ponistiFiltere").addEventListener("click", ponistiFiltere);
        return;
    }

    brojPasa.textContent = "Prikazano pasa: " + niz.length + " od " + psi.length;

    let html = "";
    for (let i = 0; i < niz.length; i++) {
        html += napraviKarticu(niz[i]);
    }
    lista.innerHTML = html;
}

function filtrirajPse() {
    let tekst = document.getElementById("pretraga").value.trim().toLowerCase();
    let velicina = document.getElementById("filterVelicina").value;
    let pol = document.getElementById("filterPol").value;
    let sortiranje = document.getElementById("sortiranje").value;
    let samoOmiljeni = document.getElementById("samoOmiljeni").checked;

    let rezultat = psi.filter(function (pas) {
        if (tekst != "" && !pas.ime.toLowerCase().includes(tekst)) {
            return false;
        }
        if (velicina != "svi" && pas.velicina != velicina) {
            return false;
        }
        if (pol != "svi" && pas.pol != pol) {
            return false;
        }
        if (samoOmiljeni && !omiljeni.includes(pas.id)) {
            return false;
        }
        return true;
    });

    if (sortiranje == "ime") {
        rezultat.sort(function (a, b) {
            return a.ime.localeCompare(b.ime, "sr");
        });
    } else if (sortiranje == "mladji") {
        rezultat.sort(function (a, b) {
            return a.starost - b.starost;
        });
    } else if (sortiranje == "stariji") {
        rezultat.sort(function (a, b) {
            return b.starost - a.starost;
        });
    }

    document.getElementById("brojOmiljenih").textContent = omiljeni.length;
    ispisiPse(rezultat);
}

function ponistiFiltere() {
    document.getElementById("pretraga").value = "";
    document.getElementById("filterVelicina").value = "svi";
    document.getElementById("filterPol").value = "svi";
    document.getElementById("sortiranje").value = "ime";
    document.getElementById("samoOmiljeni").checked = false;
    filtrirajPse();
}

function promeniOmiljenog(id) {
    let indeks = omiljeni.indexOf(id);
    if (indeks == -1) {
        omiljeni.push(id);
    } else {
        omiljeni.splice(indeks, 1);
    }
    localStorage.setItem("omiljeniPsi", JSON.stringify(omiljeni));
    filtrirajPse();
}

function otvoriModal(id) {
    let pas = psi.find(function (p) {
        return p.id == id;
    });
    let telo = document.getElementById("modalTelo");

    telo.innerHTML = `
        <img src="${pas.slika}" alt="Pas ${pas.ime}">
        <div class="modal-info">
            <h3>${pas.ime}</h3>
            <p class="modal-rasa">${pas.rasa}</p>
            <ul>
                <li><b>Pol:</b> ${pas.pol}</li>
                <li><b>Starost:</b> ${ispisStarosti(pas.starost)}</li>
                <li><b>Veličina:</b> ${velikoSlovo(pas.velicina)}</li>
                <li><b>Energija:</b> ${velikoSlovo(pas.energija)}</li>
                <li><b>Slaže se sa decom:</b> ${pas.deca ? "Da" : "Ne"}</li>
                <li><b>Vakcinacija:</b> ${pas.vakcinisan ? "Urađena" : "Nije urađena"}</li>
                <li><b>Sterilizacija:</b> ${pas.sterilisan ? "Urađena" : "Još nije urađena"}</li>
            </ul>
            <p>${pas.opis}</p>
            <button class="dugme" id="udomiOvogPsa">Pošalji zahtev za udomljavanje</button>
        </div>`;

    document.getElementById("modal").classList.add("otvoren");
    document.body.style.overflow = "hidden";

    document.getElementById("udomiOvogPsa").addEventListener("click", function () {
        zatvoriModal();
        document.getElementById("izborPsa").value = pas.id;
        proveriPsa();
        document.getElementById("udomi").scrollIntoView({ behavior: "smooth" });
    });
}

function zatvoriModal() {
    document.getElementById("modal").classList.remove("otvoren");
    document.body.style.overflow = "";
}

function klikNaPsa(e) {
    if (e.target.classList.contains("srce")) {
        promeniOmiljenog(parseInt(e.target.getAttribute("data-id")));
    }
    if (e.target.classList.contains("dugme-vise")) {
        otvoriModal(e.target.getAttribute("data-id"));
    }
}

function proveriBrojace() {
    let statistika = document.getElementById("statistika");
    if (brojaciPokrenuti) {
        return;
    }
    if (statistika.getBoundingClientRect().top < window.innerHeight - 80) {
        brojaciPokrenuti = true;
        let brojevi = document.querySelectorAll(".broj");
        for (let i = 0; i < brojevi.length; i++) {
            animirajBroj(brojevi[i]);
        }
    }
}

function animirajBroj(element) {
    let cilj = parseInt(element.getAttribute("data-broj"));
    let trenutno = 0;
    let korak = Math.ceil(cilj / 60);

    let interval = setInterval(function () {
        trenutno += korak;
        if (trenutno >= cilj) {
            trenutno = cilj;
            clearInterval(interval);
        }
        element.textContent = trenutno;
    }, 25);
}

function napraviKviz() {
    let kontejner = document.getElementById("kvizPitanja");

    for (let i = 0; i < pitanjaKviz.length; i++) {
        let blok = document.createElement("div");
        blok.className = "kviz-pitanje";

        let naslov = document.createElement("h3");
        naslov.textContent = (i + 1) + ". " + pitanjaKviz[i].pitanje;
        blok.appendChild(naslov);

        let odgovori = document.createElement("div");
        odgovori.className = "kviz-odgovori";

        for (let j = 0; j < pitanjaKviz[i].odgovori.length; j++) {
            let labela = document.createElement("label");
            let radio = document.createElement("input");
            radio.type = "radio";
            radio.name = pitanjaKviz[i].ime;
            radio.value = pitanjaKviz[i].odgovori[j].vrednost;
            labela.appendChild(radio);
            labela.appendChild(document.createTextNode(pitanjaKviz[i].odgovori[j].tekst));
            odgovori.appendChild(labela);
        }

        blok.appendChild(odgovori);
        kontejner.appendChild(blok);
    }
}

function izracunajKviz(e) {
    e.preventDefault();
    let greska = document.getElementById("kvizGreska");
    let odgovori = {};

    for (let i = 0; i < pitanjaKviz.length; i++) {
        let izabran = document.querySelector('input[name="' + pitanjaKviz[i].ime + '"]:checked');
        if (izabran == null) {
            greska.textContent = "Odgovori na sva pitanja. Nedostaje odgovor na pitanje broj " + (i + 1) + ".";
            document.getElementById("kvizRezultat").innerHTML = "";
            return;
        }
        odgovori[pitanjaKviz[i].ime] = izabran.value;
    }
    greska.textContent = "";

    let rezultati = [];
    for (let i = 0; i < psi.length; i++) {
        let pas = psi[i];
        let poeni = 0;

        if (odgovori.deca == "da" && !pas.deca) {
            continue;
        }
        poeni += 2;

        if (odgovori.velicina == "svejedno" || odgovori.velicina == pas.velicina) {
            poeni += 3;
        }
        if (pas.energija == odgovori.setnja) {
            poeni += 3;
        } else if (pas.energija == "umerena" || odgovori.setnja == "umerena") {
            poeni += 1;
        }
        if (odgovori.prostor == "kuca" || pas.velicina != "veliki") {
            poeni += 2;
        }

        rezultati.push({ pas: pas, procenat: Math.round(poeni / 10 * 100) });
    }

    rezultati.sort(function (a, b) {
        return b.procenat - a.procenat;
    });

    ispisiRezultatKviza(rezultati.slice(0, 3));
}

function ispisiRezultatKviza(najbolji) {
    let div = document.getElementById("kvizRezultat");
    let html = `
        <h3>Ovi psi ti najviše odgovaraju</h3>
        <p>Klikni na dugme da vidiš više informacija o psu.</p>
        <div class="kviz-kartice">`;

    for (let i = 0; i < najbolji.length; i++) {
        let pas = najbolji[i].pas;
        html += `
            <div class="kartica-pas">
                <span class="procenat">Poklapanje ${najbolji[i].procenat}%</span>
                <div class="kartica-slika">
                    <img src="${pas.slika}" alt="Pas ${pas.ime}">
                </div>
                <div class="kartica-telo">
                    <div class="kartica-vrh">
                        <h3>${pas.ime}</h3>
                        <span class="oznaka">${velikoSlovo(pas.velicina)}</span>
                    </div>
                    <p class="kartica-info">${pas.pol}, ${ispisStarosti(pas.starost)}</p>
                    <button class="dugme dugme-malo dugme-vise" data-id="${pas.id}">Više o psu</button>
                </div>
            </div>`;
    }

    html += `</div>`;
    div.innerHTML = html;
    div.scrollIntoView({ behavior: "smooth", block: "start" });
}

function napraviSlajder() {
    let slajdovi = document.getElementById("slajdovi");
    let tackice = document.getElementById("tackice");

    for (let i = 0; i < price.length; i++) {
        let slajd = document.createElement("div");
        slajd.className = "slajd";
        if (i == 0) {
            slajd.classList.add("aktivan");
        }

        let citat = document.createElement("blockquote");
        citat.textContent = "„" + price[i].tekst + "“";
        let autor = document.createElement("p");
        autor.textContent = price[i].autor;

        slajd.appendChild(citat);
        slajd.appendChild(autor);
        slajdovi.appendChild(slajd);

        let tackica = document.createElement("button");
        tackica.className = "tackica";
        tackica.setAttribute("aria-label", "Priča broj " + (i + 1));
        if (i == 0) {
            tackica.classList.add("aktivna");
        }
        tackica.addEventListener("click", function () {
            prikaziSlajd(i);
            restartujSlajder();
        });
        tackice.appendChild(tackica);
    }

    document.getElementById("prethodna").addEventListener("click", function () {
        prikaziSlajd(trenutniSlajd - 1);
        restartujSlajder();
    });
    document.getElementById("sledeca").addEventListener("click", function () {
        prikaziSlajd(trenutniSlajd + 1);
        restartujSlajder();
    });

    restartujSlajder();
}

function prikaziSlajd(indeks) {
    let slajdovi = document.querySelectorAll(".slajd");
    let tackice = document.querySelectorAll(".tackica");

    if (indeks < 0) {
        indeks = slajdovi.length - 1;
    }
    if (indeks >= slajdovi.length) {
        indeks = 0;
    }

    slajdovi[trenutniSlajd].classList.remove("aktivan");
    tackice[trenutniSlajd].classList.remove("aktivna");
    trenutniSlajd = indeks;
    slajdovi[trenutniSlajd].classList.add("aktivan");
    tackice[trenutniSlajd].classList.add("aktivna");
}

function restartujSlajder() {
    clearInterval(tajmerSlajdera);
    tajmerSlajdera = setInterval(function () {
        prikaziSlajd(trenutniSlajd + 1);
    }, 6000);
}

function ispisiPitnja() {
    let lista = document.getElementById("listaPitanja");

    for (let i = 0; i < pitanjaFaq.length; i++) {
        let faq = document.createElement("div");
        faq.className = "faq";
        faq.innerHTML = `
            <button class="faq-pitanje">${pitanjaFaq[i].pitanje}<span>+</span></button>
            <div class="faq-odgovor"><p>${pitanjaFaq[i].odgovor}</p></div>`;
        lista.appendChild(faq);
    }

    let dugmici = document.querySelectorAll(".faq-pitanje");
    dugmici.forEach(function (dugme) {
        dugme.addEventListener("click", function () {
            let faq = dugme.parentElement;
            let odgovor = dugme.nextElementSibling;

            if (faq.classList.contains("otvoreno")) {
                faq.classList.remove("otvoreno");
                odgovor.style.maxHeight = null;
            } else {
                faq.classList.add("otvoreno");
                odgovor.style.maxHeight = odgovor.scrollHeight + "px";
            }
        });
    });
}

function popuniIzborPsa() {
    let izbor = document.getElementById("izborPsa");

    for (let i = 0; i < psi.length; i++) {
        let opcija = document.createElement("option");
        opcija.value = psi[i].id;
        opcija.textContent = psi[i].ime + " (" + psi[i].rasa.toLowerCase() + ")";
        izbor.appendChild(opcija);
    }

    let neodlucan = document.createElement("option");
    neodlucan.value = "nijedan";
    neodlucan.textContent = "Još nisam odlučio/la, treba mi savet";
    izbor.appendChild(neodlucan);
}

function postaviMinDatum() {
    let sutra = new Date();
    sutra.setDate(sutra.getDate() + 1);
    let mesec = sutra.getMonth() + 1;
    let dan = sutra.getDate();
    if (mesec < 10) {
        mesec = "0" + mesec;
    }
    if (dan < 10) {
        dan = "0" + dan;
    }
    document.getElementById("datumPosete").min = sutra.getFullYear() + "-" + mesec + "-" + dan;
}

function postaviGresku(polje, greska, poruka) {
    greska.textContent = poruka;
    if (polje != null) {
        polje.classList.add("netacno");
    }
    return false;
}

function ukloniGresku(polje, greska) {
    greska.textContent = "";
    if (polje != null) {
        polje.classList.remove("netacno");
    }
    return true;
}

function proveriPolje(idPolja, regex, idGreske, poruka) {
    let polje = document.getElementById(idPolja);
    let greska = document.getElementById(idGreske);
    let vrednost = polje.value.trim();

    if (vrednost == "") {
        return postaviGresku(polje, greska, "Ovo polje je obavezno.");
    }
    if (!regex.test(vrednost)) {
        return postaviGresku(polje, greska, poruka);
    }
    return ukloniGresku(polje, greska);
}

function proveriIme() {
    return proveriPolje("imePrezime", regIme, "greskaIme", "Unesi ime i prezime, svako počinje velikim slovom (npr. Marko Marković).");
}

function proveriEmail() {
    return proveriPolje("email", regEmail, "greskaEmail", "E-mail adresa nije ispravna (npr. marko@gmail.com).");
}

function proveriTelefon() {
    return proveriPolje("telefon", regTelefon, "greskaTelefon", "Broj telefona mora biti u formatu 06x xxx xxxx.");
}

function proveriGrad() {
    return proveriPolje("grad", regGrad, "greskaGrad", "Naziv grada mora počinjati velikim slovom i sadržati samo slova.");
}

function proveriPoruku() {
    return proveriPolje("poruka", regPoruka, "greskaPoruka", "Poruka mora imati između 20 i 300 karaktera i ne sme sadržati znakove < i >.");
}

function proveriPsa() {
    let izbor = document.getElementById("izborPsa");
    let greska = document.getElementById("greskaPas");
    if (izbor.value == "0") {
        return postaviGresku(izbor, greska, "Izaberi psa ili opciju da ti je potreban savet.");
    }
    return ukloniGresku(izbor, greska);
}

function proveriDatum() {
    let polje = document.getElementById("datumPosete");
    let greska = document.getElementById("greskaDatum");

    if (polje.value == "") {
        return postaviGresku(polje, greska, "Izaberi datum posete.");
    }

    let delovi = polje.value.split("-");
    let izabrani = new Date(delovi[0], delovi[1] - 1, delovi[2]);
    let danas = new Date()
    danas.setHours(0, 0, 0, 0);

    if (izabrani <= danas) {
        return postaviGresku(polje, greska, "Datum posete mora biti posle današnjeg dana.");
    }
    if (izabrani.getDay() == 1) {
        return postaviGresku(polje, greska, "Ponedeljkom azil ne radi, izaberi neki drugi dan.");
    }
    return ukloniGresku(polje, greska);
}

function proveriStanovanje() {
    let izabran = document.querySelector('input[name="stanovanje"]:checked');
    let greska = document.getElementById("greskaStanovanje");
    if (izabran == null) {
        return postaviGresku(null, greska, "Izaberi gde živiš.");
    }
    return ukloniGresku(null, greska);
}

function proveriSaglasnost() {
    let saglasnost = document.getElementById("saglasnost");
    let greska = document.getElementById("greskaSaglasnost");
    if (!saglasnost.checked) {
        return postaviGresku(null, greska, "Moraš se složiti sa posetom volontera da bi zahtev bio prihvaćen.");
    }
    return ukloniGresku(null, greska);
}

function formatirajDatum(vrednost) {
    let delovi = vrednost.split("-");
    return delovi[2] + "." + delovi[1] + "." + delovi[0] + ".";
}

function posaljiFormu(e) {
    e.preventDefault();
    let uspeh = document.getElementById("uspeh");
    let ispravno = true;

    if (!proveriIme()) ispravno = false;
    if (!proveriEmail()) ispravno = false;
    if (!proveriTelefon()) ispravno = false;
    if (!proveriGrad()) ispravno = false;
    if (!proveriPsa()) ispravno = false;
    if (!proveriDatum()) ispravno = false;
    if (!proveriStanovanje()) ispravno = false;
    if (!proveriPoruku()) ispravno = false;
    if (!proveriSaglasnost()) ispravno = false;

    if (!ispravno) {
        uspeh.classList.remove("prikazi");
        let prvaGreska = document.querySelector(".netacno");
        if (prvaGreska != null) {
            prvaGreska.focus();
        }
        return;
    }

    let ime = document.getElementById("imePrezime").value.trim().split(" ")[0];
    let telefon = document.getElementById("telefon").value.trim();
    let datum = formatirajDatum(document.getElementById("datumPosete").value);
    let stanovanje = document.querySelector('input[name="stanovanje"]:checked').value;
    let izbor = document.getElementById("izborPsa").value;
    let tekstPas = "";

    if (izbor == "nijedan") {
        tekstPas = "Volonter će ti pomoći da izabereš psa koji ti najviše odgovara.";
    } else {
        let pas = psi.find(function (p) {
            return p.id == izbor;
        });
        tekstPas = "Izabrani pas: <b>" + pas.ime + "</b>.";
    }

    uspeh.innerHTML = `
        <h3>Hvala, ${ime}! Zahtev je uspešno poslat.</h3>
        <p>${tekstPas}</p>
        <p>Termin posete: <b>${datum}</b> Pošto živiš ${stanovanje}, volonter će te pozvati na broj <b>${telefon}</b> da potvrdi termin i dogovori posetu.</p>`;
    uspeh.classList.add("prikazi");

    document.getElementById("forma").reset();
    document.getElementById("brojacZnakova").textContent = "0/300";
    uspeh.scrollIntoView({ behavior: "smooth", block: "center" });
}

function podesiFormu() {
    popuniIzborPsa();
    postaviMinDatum();

    document.getElementById("forma").addEventListener("submit", posaljiFormu);
    document.getElementById("imePrezime").addEventListener("blur", proveriIme);
    document.getElementById("email").addEventListener("blur", proveriEmail);
    document.getElementById("telefon").addEventListener("blur", proveriTelefon);
    document.getElementById("grad").addEventListener("blur", proveriGrad);
    document.getElementById("poruka").addEventListener("blur", proveriPoruku);
    document.getElementById("izborPsa").addEventListener("change", proveriPsa);
    document.getElementById("datumPosete").addEventListener("change", proveriDatum);
    document.getElementById("saglasnost").addEventListener("change", proveriSaglasnost);

    let radioDugmici = document.querySelectorAll('input[name="stanovanje"]');
    for (let i = 0; i < radioDugmici.length; i++) {
        radioDugmici[i].addEventListener("change", proveriStanovanje);
    }

    document.getElementById("poruka").addEventListener("input", function () {
        document.getElementById("brojacZnakova").textContent = this.value.length + "/300";
    });
}

napraviMeni();
ispisiRadnoVreme();
document.getElementById("godina").textContent = new Date().getFullYear();
document.getElementById("hamburger").addEventListener("click", otvoriZatvoriMeni);

document.getElementById("naVrh").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("scroll", function () {
    let zaglavlje = document.getElementById("zaglavlje");
    let naVrh = document.getElementById("naVrh");

    if (window.scrollY > 50) {
        zaglavlje.classList.add("skrolovano");
    } else {
        zaglavlje.classList.remove("skrolovano");
    }

    if (window.scrollY > 500) {
        naVrh.classList.add("prikazi");
    } else {
        naVrh.classList.remove("prikazi");
    }

    if (document.getElementById("listaPasa") != null) {
        oznaciAktivniLink();
        proveriBrojace();
    }
});

if (document.getElementById("listaPasa") != null) {
    document.getElementById("brojUAzilu").textContent = psi.length;
    document.getElementById("statPsi").setAttribute("data-broj", psi.length);

    filtrirajPse();
    napraviKviz();
    napraviSlajder();
    ispisiPitnja();
    podesiFormu();
    proveriBrojace();

    document.getElementById("pretraga").addEventListener("input", filtrirajPse);
    document.getElementById("filterVelicina").addEventListener("change", filtrirajPse);
    document.getElementById("filterPol").addEventListener("change", filtrirajPse);
    document.getElementById("sortiranje").addEventListener("change", filtrirajPse);
    document.getElementById("samoOmiljeni").addEventListener("change", filtrirajPse);
    document.getElementById("listaPasa").addEventListener("click", klikNaPsa);
    document.getElementById("kvizRezultat").addEventListener("click", klikNaPsa);
    document.getElementById("kvizForma").addEventListener("submit", izracunajKviz);

    document.getElementById("zatvoriModal").addEventListener("click", zatvoriModal);
    document.getElementById("modal").addEventListener("click", function (e) {
        if (e.target.id == "modal") {
            zatvoriModal();
        }
    });
    document.addEventListener("keydown", function (e) {
        if (e.key == "Escape") {
            zatvoriModal();
        }
    });
}
