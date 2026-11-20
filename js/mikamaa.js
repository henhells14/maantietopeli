// Taso 2: Mikä maa?
//
// Pelaaja klikkaa pyydetyn maan maailmankartalta. Yhdessä pelissä on 5 maata
// ja jokaiseen on kaksi yritystä: oikea ensimmäisellä yrityksellä antaa
// 2 pistettä ja toisella 1 pisteen. Enimmäispisteet ovat siis 10.
//
// Kartta on Wikimedia Commonsin BlankMap-World.svg (public domain). Jokaisen
// maan elementillä on id, joka on maan kaksikirjaiminen ISO-koodi (esim. "fi").

const ROUNDS = 5; // maiden määrä yhdessä pelissä
const POINTS_FIRST_TRY = 2;
const POINTS_SECOND_TRY = 1;
const MAX_SCORE = ROUNDS * POINTS_FIRST_TRY;
const SCORE_KEY = "mikamaa"; // localStorage-avain, jota kooste.js lukee (paras tulos 0-10)
const MAP_URL = "assets/BlankMap-World.svg";

// Zoom prosentteina säiliön leveydestä
const ZOOM_MIN = 100;
const ZOOM_MAX = 600;
const ZOOM_STEP = 50;
const ZOOM_START_DESKTOP = 100;
const ZOOM_START_MOBILE = 250;

// Maat, joita kysytään: code = ISO-koodi kartan id:ssä, name = nimi suomeksi
const COUNTRIES = [
    { code: "fi", name: "Suomi" },
    { code: "se", name: "Ruotsi" },
    { code: "no", name: "Norja" },
    { code: "de", name: "Saksa" },
    { code: "fr", name: "Ranska" },
    { code: "es", name: "Espanja" },
    { code: "it", name: "Italia" },
    { code: "gb", name: "Iso-Britannia" },
    { code: "pl", name: "Puola" },
    { code: "ua", name: "Ukraina" },
    { code: "ru", name: "Venäjä" },
    { code: "tr", name: "Turkki" },
    { code: "eg", name: "Egypti" },
    { code: "ng", name: "Nigeria" },
    { code: "za", name: "Etelä-Afrikka" },
    { code: "ke", name: "Kenia" },
    { code: "ma", name: "Marokko" },
    { code: "dz", name: "Algeria" },
    { code: "sa", name: "Saudi-Arabia" },
    { code: "in", name: "Intia" },
    { code: "cn", name: "Kiina" },
    { code: "jp", name: "Japani" },
    { code: "kz", name: "Kazakstan" },
    { code: "id", name: "Indonesia" },
    { code: "au", name: "Australia" },
    { code: "nz", name: "Uusi-Seelanti" },
    { code: "ca", name: "Kanada" },
    { code: "us", name: "Yhdysvallat" },
    { code: "mx", name: "Meksiko" },
    { code: "br", name: "Brasilia" },
    { code: "ar", name: "Argentiina" },
    { code: "cl", name: "Chile" },
    { code: "pe", name: "Peru" },
    { code: "co", name: "Kolumbia" }
];

// Pelin tila
let rounds = []; // arvotut maat
let roundIndex = 0;
let score = 0;
let attempts = 0; // yritykset nykyisellä kierroksella
let roundOver = false; // true, kun kierros on päättynyt eikä klikkaus enää kelpaa
let zoom = ZOOM_START_DESKTOP;
let mapSvg = null; // ladattu kartta
let wrongEl = null; // viimeksi väärin klikattu maa

// Sivun elementit
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const gameEl = document.getElementById("game");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");
const targetNameEl = document.getElementById("target-name");
const viewportEl = document.getElementById("map-viewport");
const feedbackEl = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const resultTextEl = document.getElementById("result-text");
const bestTextEl = document.getElementById("best-text");

// Sekoittaa taulukon satunnaiseen järjestykseen (Fisher-Yates)
function shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

// Näyttää vain yhden pelin osan kerrallaan (lataus, virhe, peli tai tulos)
function showSection(section) {
    loadingEl.hidden = section !== "loading";
    errorEl.hidden = section !== "error";
    gameEl.hidden = section !== "game";
    resultEl.hidden = section !== "result";
}

// Etsii klikatun maan elementin. Maalla on id, joka on kaksikirjaiminen koodi.
// Jotkut maat sisältävät toisia koodattuja alueita (esim. Marokon sisällä
// Länsi-Sahara), joten otetaan uloin elementti, jolla on koodi.
function findCountryElement(target) {
    let found = null;
    for (let el = target; el && el !== viewportEl; el = el.parentElement) {
        if (/^[a-z]{2}$/.test(el.id)) {
            found = el;
        }
    }
    return found;
}

// Hakee kartan (vain kerran) ja valmistelee sen peliä varten
async function loadMap() {
    if (mapSvg) {
        return;
    }
    const response = await fetch(MAP_URL);
    if (!response.ok) {
        throw new Error(`Kartan haku epäonnistui: ${response.status}`);
    }
    const text = await response.text();
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    const svg = document.importNode(doc.documentElement, true);

    // Karttatiedoston <title>-elementit näyttäisivät maan nimen vihjeenä,
    // kun hiiri viedään maan päälle, joten ne poistetaan.
    svg.querySelectorAll("title").forEach((title) => title.remove());

    // Kartasta puuttuu viewBox, jotta se skaalautuu leveyden mukaan
    svg.setAttribute("viewBox", `0 0 ${svg.getAttribute("width")} ${svg.getAttribute("height")}`);
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Maailmankartta");

    // Merkitään maat luokalla "country", jotta CSS voi värittää ne
    // (vain uloin koodattu elementti, ei sen sisällä olevia alueita)
    svg.querySelectorAll("[id]").forEach((el) => {
        if (!/^[a-z]{2}$/.test(el.id)) {
            return;
        }
        let nested = false;
        for (let parent = el.parentElement; parent && parent !== svg; parent = parent.parentElement) {
            if (/^[a-z]{2}$/.test(parent.id)) {
                nested = true;
            }
        }
        if (!nested) {
            el.classList.add("country");
        }
    });

    viewportEl.replaceChildren(svg);
    mapSvg = svg;
    svg.addEventListener("click", handleMapClick);
}

// Asettaa kartan zoomin (prosentteina säiliön leveydestä)
function setZoom(value) {
    zoom = Math.min(Math.max(value, ZOOM_MIN), ZOOM_MAX);
    if (mapSvg) {
        mapSvg.style.width = `${zoom}%`;
    }
}

// Vierittää kartan niin, että annettu maa on keskellä
function scrollToCountry(el) {
    const rect = el.getBoundingClientRect();
    const box = viewportEl.getBoundingClientRect();
    const left = viewportEl.scrollLeft + (rect.left - box.left) - (viewportEl.clientWidth - rect.width) / 2;
    const top = viewportEl.scrollTop + (rect.top - box.top) - (viewportEl.clientHeight - rect.height) / 2;
    viewportEl.scrollTo({ left, top, behavior: "smooth" });
}

// Poistaa edellisen kierroksen värit kartalta
function clearColors() {
    mapSvg.querySelectorAll(".correct, .wrong").forEach((el) => {
        el.classList.remove("correct", "wrong");
    });
    wrongEl = null;
}

// Aloittaa uuden pelin
async function startGame() {
    showSection("loading");
    roundIndex = 0;
    score = 0;
    try {
        await loadMap();
        rounds = shuffle(COUNTRIES).slice(0, ROUNDS);
        setZoom(window.innerWidth < 600 ? ZOOM_START_MOBILE : ZOOM_START_DESKTOP);
        showRound();
    } catch (error) {
        console.error("Pelin aloitus epäonnistui:", error);
        showSection("error");
    }
}

// Päivittää tilarivin (kierros ja pisteet)
function updateStatus() {
    statusEl.textContent = `Maa ${roundIndex + 1}/${ROUNDS} | Pisteet: ${score}`;
}

// Näyttää nykyisen kierroksen tehtävän
function showRound() {
    clearColors();
    attempts = 0;
    roundOver = false;
    updateStatus();
    targetNameEl.textContent = rounds[roundIndex].name;
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    nextBtn.hidden = true;
    viewportEl.scrollTo({ left: 0, top: 0 });
    showSection("game");
}

// Käsittelee kartan klikkauksen
function handleMapClick(event) {
    if (roundOver) {
        return;
    }
    const clicked = findCountryElement(event.target);
    if (!clicked) {
        return; // klikattiin merta tai muuta kuin maata, ei kuluta yritystä
    }

    const current = rounds[roundIndex];
    attempts++;

    // Poistetaan edellisen väärän yrityksen punainen väri
    if (wrongEl) {
        wrongEl.classList.remove("wrong");
        wrongEl = null;
    }

    if (clicked.id === current.code) {
        const points = attempts === 1 ? POINTS_FIRST_TRY : POINTS_SECOND_TRY;
        score += points;
        clicked.classList.add("correct");
        feedbackEl.textContent = points === POINTS_FIRST_TRY
            ? `Oikein! ${current.name}. +${points} pistettä`
            : `Oikein toisella yrityksellä! ${current.name}. +${points} piste`;
        endRound();
    } else if (attempts === 1) {
        clicked.classList.add("wrong");
        wrongEl = clicked;
        feedbackEl.textContent = "Ei ollut oikein. Yritä vielä kerran (1 piste jäljellä).";
    } else {
        clicked.classList.add("wrong");
        wrongEl = clicked;
        const correctEl = mapSvg.querySelector(`#${current.code}`);
        correctEl.classList.add("correct");
        feedbackEl.textContent = `Ei ollut oikein. Oikea vastaus on ${current.name}.`;
        scrollToCountry(correctEl);
        endRound();
    }
    updateStatus();
}

// Päättää kierroksen ja näyttää "Seuraava"-painikkeen
function endRound() {
    roundOver = true;
    nextBtn.textContent = roundIndex === ROUNDS - 1 ? "Näytä tulos" : "Seuraava";
    nextBtn.hidden = false;
    nextBtn.focus();
}

// Siirtyy seuraavaan maahan tai tulosnäkymään
function goToNext() {
    roundIndex++;
    if (roundIndex < ROUNDS) {
        showRound();
    } else {
        showResult();
    }
}

// Tallentaa parhaan tuloksen selaimen muistiin (kooste.js lukee sen)
function saveScore() {
    try {
        const best = Number(localStorage.getItem(SCORE_KEY)) || 0;
        const newBest = Math.max(best, score);
        localStorage.setItem(SCORE_KEY, String(newBest));
        return newBest;
    } catch (error) {
        console.error("Pisteiden tallennus epäonnistui:", error);
        return score;
    }
}

// Näyttää lopputuloksen
function showResult() {
    const best = saveScore();
    resultTextEl.textContent = `${score}/${MAX_SCORE}`;
    bestTextEl.textContent = `Paras tuloksesi: ${best}/${MAX_SCORE}`;
    showSection("result");
}

nextBtn.addEventListener("click", goToNext);
document.getElementById("restart-btn").addEventListener("click", startGame);
document.getElementById("retry-btn").addEventListener("click", startGame);
document.getElementById("zoom-in").addEventListener("click", () => setZoom(zoom + ZOOM_STEP));
document.getElementById("zoom-out").addEventListener("click", () => setZoom(zoom - ZOOM_STEP));
document.getElementById("zoom-reset").addEventListener("click", () => {
    setZoom(ZOOM_MIN);
    viewportEl.scrollTo({ left: 0, top: 0 });
});

startGame();
