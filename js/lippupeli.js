// Taso 1: Lippupeli
//
// Pelaaja näkee maan lipun ja valitsee neljästä vaihtoehdosta oikean maan.
// Yhdessä pelissä on 10 lippua ja oikeasta vastauksesta saa yhden pisteen.
// Liput haetaan Flag CDN -palvelusta (flagcdn.com): osoite on
// https://flagcdn.com/w640/<maakoodi>.png, esim. .../w640/fi.png

const ROUNDS = 10; // lippujen määrä yhdessä pelissä
const SCORE_KEY = "lippupeli"; // localStorage-avain, jota kooste.js lukee (paras tulos 0-10)
const FLAG_URL = "https://flagcdn.com/w640/"; // + maakoodi + ".png"

// Maat, joita kysytään: code = ISO-maakoodi (Flag CDN), name = nimi suomeksi
const COUNTRIES = [
    { code: "fi", name: "Suomi" },
    { code: "se", name: "Ruotsi" },
    { code: "no", name: "Norja" },
    { code: "dk", name: "Tanska" },
    { code: "is", name: "Islanti" },
    { code: "de", name: "Saksa" },
    { code: "fr", name: "Ranska" },
    { code: "es", name: "Espanja" },
    { code: "pt", name: "Portugali" },
    { code: "it", name: "Italia" },
    { code: "gb", name: "Iso-Britannia" },
    { code: "ie", name: "Irlanti" },
    { code: "nl", name: "Alankomaat" },
    { code: "be", name: "Belgia" },
    { code: "ch", name: "Sveitsi" },
    { code: "at", name: "Itävalta" },
    { code: "pl", name: "Puola" },
    { code: "cz", name: "Tšekki" },
    { code: "hu", name: "Unkari" },
    { code: "gr", name: "Kreikka" },
    { code: "tr", name: "Turkki" },
    { code: "ua", name: "Ukraina" },
    { code: "ru", name: "Venäjä" },
    { code: "ee", name: "Viro" },
    { code: "lv", name: "Latvia" },
    { code: "lt", name: "Liettua" },
    { code: "ro", name: "Romania" },
    { code: "bg", name: "Bulgaria" },
    { code: "hr", name: "Kroatia" },
    { code: "eg", name: "Egypti" },
    { code: "ng", name: "Nigeria" },
    { code: "za", name: "Etelä-Afrikka" },
    { code: "ke", name: "Kenia" },
    { code: "ma", name: "Marokko" },
    { code: "dz", name: "Algeria" },
    { code: "et", name: "Etiopia" },
    { code: "gh", name: "Ghana" },
    { code: "sn", name: "Senegal" },
    { code: "tn", name: "Tunisia" },
    { code: "sa", name: "Saudi-Arabia" },
    { code: "ir", name: "Iran" },
    { code: "il", name: "Israel" },
    { code: "pk", name: "Pakistan" },
    { code: "in", name: "Intia" },
    { code: "cn", name: "Kiina" },
    { code: "jp", name: "Japani" },
    { code: "kr", name: "Etelä-Korea" },
    { code: "th", name: "Thaimaa" },
    { code: "vn", name: "Vietnam" },
    { code: "ph", name: "Filippiinit" },
    { code: "id", name: "Indonesia" },
    { code: "au", name: "Australia" },
    { code: "nz", name: "Uusi-Seelanti" },
    { code: "ca", name: "Kanada" },
    { code: "us", name: "Yhdysvallat" },
    { code: "mx", name: "Meksiko" },
    { code: "cu", name: "Kuuba" },
    { code: "jm", name: "Jamaika" },
    { code: "br", name: "Brasilia" },
    { code: "ar", name: "Argentiina" },
    { code: "cl", name: "Chile" },
    { code: "pe", name: "Peru" },
    { code: "co", name: "Kolumbia" }
];

// Pelin tila
let gameRounds = []; // arvotut maat
let roundIndex = 0;
let score = 0;

// Sivun elementit
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const gameEl = document.getElementById("game");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");
const flagEl = document.getElementById("flag-image");
const optionsEl = document.getElementById("options");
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

// Lataa kuvan selaimen muistiin etukäteen, jotta se näkyy heti kierroksen alkaessa.
// Palauttaa true, jos lataus onnistui.
function preloadImage(src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = src;
    });
}

// Näyttää vain yhden pelin osan kerrallaan (lataus, virhe, peli tai tulos)
function showSection(section) {
    loadingEl.hidden = section !== "loading";
    errorEl.hidden = section !== "error";
    gameEl.hidden = section !== "game";
    resultEl.hidden = section !== "result";
}

// Aloittaa uuden pelin: arpoo maat ja näyttää ensimmäisen lipun
function startGame() {
    gameRounds = shuffle(COUNTRIES).slice(0, ROUNDS);
    roundIndex = 0;
    score = 0;
    showRound();
}

// Näyttää nykyisen kierroksen lipun ja vastausvaihtoehdot
async function showRound() {
    const current = gameRounds[roundIndex];

    showSection("loading");
    const flagUrl = `${FLAG_URL}${current.code}.png`;
    const loaded = await preloadImage(flagUrl);
    if (!loaded) {
        console.error(`Lipun lataus epäonnistui: ${flagUrl}`);
        showSection("error");
        return;
    }

    statusEl.textContent = `Lippu ${roundIndex + 1}/${ROUNDS} | Pisteet: ${score}`;
    flagEl.src = flagUrl;
    feedbackEl.textContent = "";
    nextBtn.hidden = true;

    // Oikea vastaus ja kolme väärää samasta listasta, satunnaisessa järjestyksessä
    const wrongAnswers = shuffle(COUNTRIES.filter((c) => c.code !== current.code)).slice(0, 3);
    const choices = shuffle([current, ...wrongAnswers]);

    optionsEl.replaceChildren();
    choices.forEach((choice) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option-btn";
        button.textContent = choice.name;
        button.addEventListener("click", () => checkAnswer(button, choice.code));
        optionsEl.appendChild(button);
    });

    showSection("game");
}

// Tarkistaa vastauksen, lukitsee painikkeet ja näyttää palautteen
function checkAnswer(clickedButton, chosenCode) {
    const current = gameRounds[roundIndex];
    const isCorrect = chosenCode === current.code;

    // Lukitaan kaikki painikkeet ja väritetään oikea vastaus
    optionsEl.querySelectorAll(".option-btn").forEach((button) => {
        button.disabled = true;
        if (button.textContent === current.name) {
            button.classList.add("correct");
        }
    });

    if (isCorrect) {
        score++;
        feedbackEl.textContent = `Oikein! Tämä on ${current.name}.`;
    } else {
        clickedButton.classList.add("wrong");
        feedbackEl.textContent = `Ei aivan. Oikea vastaus on ${current.name}.`;
    }

    statusEl.textContent = `Lippu ${roundIndex + 1}/${ROUNDS} | Pisteet: ${score}`;
    nextBtn.textContent = roundIndex === ROUNDS - 1 ? "Näytä tulos" : "Seuraava";
    nextBtn.hidden = false;
    nextBtn.focus();
}

// Siirtyy seuraavaan lippuun tai tulosnäkymään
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
    resultTextEl.textContent = `${score}/${ROUNDS}`;
    bestTextEl.textContent = `Paras tuloksesi: ${best}/${ROUNDS}`;
    showSection("result");
}

nextBtn.addEventListener("click", goToNext);
document.getElementById("restart-btn").addEventListener("click", startGame);
// Virheen jälkeen yritetään samaa lippua uudelleen (peli jatkuu siitä, mihin jäi)
document.getElementById("retry-btn").addEventListener("click", showRound);

startGame();
