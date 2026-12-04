// Tietovisa: Suurempi vai pienempi?
//
// Pelaaja näkee kaksi maata ja valitsee, kummassa on enemmän asukkaita tai
// kumpi on pinta-alaltaan suurempi. Yhdessä pelissä on 10 kysymystä.
// Oikeasta vastauksesta saa yhden pisteen, ja jokainen kolmas oikea vastaus
// peräkkäin antaa vielä yhden lisäpisteen (putkibonus). Enimmäispisteet: 13.
//
// Data haetaan World Bankin API:sta (api.worldbank.org), joka on ilmainen
// eikä vaadi API-avainta:
//   SP.POP.TOTL   = väkiluku
//   AG.SRF.TOTL.K2 = pinta-ala (km²)
// Liput ovat Flag CDN -palvelusta (flagcdn.com).

const QUESTIONS_PER_GAME = 10;
const STREAK_FOR_BONUS = 3; // joka kolmas oikea vastaus putkeen antaa bonuksen
const MIN_RATIO = 1.5; // maiden arvojen suhde vähintään tämä, ettei vastaus ole arvausta
const MAX_SCORE = QUESTIONS_PER_GAME + Math.floor(QUESTIONS_PER_GAME / STREAK_FOR_BONUS);
const SCORE_KEY = "tietovisa"; // localStorage-avain, jota kooste.js lukee (paras tulos 0-13)
const FLAG_URL = "https://flagcdn.com/w320/"; // + maakoodi + ".png"
// "all" on paljon nopeampi kuin yksittäisten maiden haku, joten haetaan kaikki ja suodatetaan itse
const WORLD_BANK_URL = "https://api.worldbank.org/v2/country/all/indicator/";

// Varakopio datasta. Käytetään, jos World Bankin haku epäonnistuu: palvelin jättää
// välillä CORS-otsakkeen pois vastauksesta, jolloin selain estää haun.
const BACKUP_URL = "assets/maatiedot-varakopio.json";
const API_TIMEOUT_MS = 8000;

// Mittarit: key = tunniste, indicator = World Bankin indikaattori
const METRICS = {
    population: {
        indicator: "SP.POP.TOTL",
        question: "Kummassa maassa on enemmän asukkaita?",
        format: (value) => `${Math.round(value).toLocaleString("fi-FI")} asukasta`
    },
    area: {
        indicator: "AG.SRF.TOTL.K2",
        question: "Kumpi maa on pinta-alaltaan suurempi?",
        format: (value) => `${Math.round(value).toLocaleString("fi-FI")} km²`
    }
};

// Maat: code = ISO-maakoodi (World Bank ja Flag CDN), name = nimi suomeksi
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
let countryData = []; // maat, joille on sekä väkiluku että pinta-ala: {code, name, population, area}
let questions = []; // arvotut kysymykset
let questionIndex = 0;
let score = 0;
let streak = 0; // oikeita vastauksia peräkkäin
let bonuses = 0; // ansaitut putkibonukset
let answered = false;

// Sivun elementit
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const gameEl = document.getElementById("game");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");
const questionEl = document.getElementById("question");
const cardEls = [document.getElementById("card-a"), document.getElementById("card-b")];
const feedbackEl = document.getElementById("feedback");
const bonusEl = document.getElementById("bonus");
const nextBtn = document.getElementById("next-btn");
const resultTextEl = document.getElementById("result-text");
const resultDetailEl = document.getElementById("result-detail");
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

// Hakee yhden indikaattorin kaikille maille.
// Palauttaa kartan: maakoodi (pienillä kirjaimilla) -> arvo.
async function fetchIndicator(indicator) {
    const response = await fetch(`${WORLD_BANK_URL}${indicator}?format=json&mrnev=1&per_page=400`, {
        signal: AbortSignal.timeout(API_TIMEOUT_MS)
    });
    if (!response.ok) {
        throw new Error(`World Bank -haku epäonnistui: ${response.status}`);
    }
    const data = await response.json();
    const rows = data[1];
    if (!Array.isArray(rows)) {
        throw new Error("World Bank palautti odottamattoman vastauksen");
    }
    const values = new Map();
    rows.forEach((row) => {
        if (row.value !== null && row.value !== undefined) {
            values.set(row.country.id.toLowerCase(), row.value);
        }
    });
    return values;
}

// Hakee väkiluvut ja pinta-alat World Bankin API:sta.
// Palauttaa listan maista, joilta löytyvät molemmat arvot.
async function loadFromApi() {
    const [populations, areas] = await Promise.all([
        fetchIndicator(METRICS.population.indicator),
        fetchIndicator(METRICS.area.indicator)
    ]);
    return COUNTRIES
        .filter((c) => populations.has(c.code) && areas.has(c.code))
        .map((c) => ({ ...c, population: populations.get(c.code), area: areas.get(c.code) }));
}

// Lukee samat tiedot projektiin tallennetusta varakopiosta
async function loadFromBackup() {
    const response = await fetch(BACKUP_URL);
    if (!response.ok) {
        throw new Error(`Varakopion haku epäonnistui: ${response.status}`);
    }
    const { countries } = await response.json();
    return COUNTRIES
        .filter((c) => countries[c.code])
        .map((c) => ({ ...c, ...countries[c.code] }));
}

// Lataa pelin datan: ensisijaisesti API:sta, virheen sattuessa varakopiosta
async function loadData() {
    try {
        countryData = await loadFromApi();
    } catch (error) {
        console.warn("World Bank -haku epäonnistui, käytetään varakopiota:", error);
        countryData = await loadFromBackup();
    }

    // Peliin tarvitaan 2 maata per kysymys, ja yhtä maata ei käytetä kahdesti
    if (countryData.length < QUESTIONS_PER_GAME * 2) {
        throw new Error("Maita ei saatu ladattua tarpeeksi");
    }
}

// Arpoo pelin kysymykset: jokaisessa kaksi maata ja mittari.
// Maiden arvojen suhteen pitää olla vähintään MIN_RATIO. Yhtä maata ei käytetä kahdesti.
function buildQuestions() {
    const pool = shuffle(countryData);
    const result = [];

    while (result.length < QUESTIONS_PER_GAME) {
        const metricKey = Math.random() < 0.5 ? "population" : "area";
        const first = pool.pop();

        // Etsitään toinen maa, jonka arvo eroaa tarpeeksi
        let index = pool.findIndex((other) => {
            const ratio = Math.max(first[metricKey], other[metricKey]) / Math.min(first[metricKey], other[metricKey]);
            return ratio >= MIN_RATIO;
        });
        if (index === -1) {
            index = 0; // varavaihtoehto, jos sopivaa paria ei löydy
        }
        const second = pool.splice(index, 1)[0];

        result.push({ metricKey, countries: shuffle([first, second]) });
    }
    return result;
}

// Aloittaa uuden pelin (data on jo ladattu)
function startGame() {
    questions = buildQuestions();
    questionIndex = 0;
    score = 0;
    streak = 0;
    bonuses = 0;
    showQuestion();
}

// Lataa datan ja aloittaa pelin. Virheen sattuessa näytetään virheviesti.
async function loadAndStart() {
    showSection("loading");
    try {
        if (countryData.length === 0) {
            await loadData();
        }
        startGame();
    } catch (error) {
        console.error("Pelin aloitus epäonnistui:", error);
        showSection("error");
    }
}

// Päivittää tilarivin
function updateStatus() {
    statusEl.textContent = `Kysymys ${questionIndex + 1}/${QUESTIONS_PER_GAME} | Pisteet: ${score} | Putki: ${streak}`;
}

// Näyttää nykyisen kysymyksen
function showQuestion() {
    const question = questions[questionIndex];
    answered = false;

    questionEl.textContent = METRICS[question.metricKey].question;
    question.countries.forEach((country, index) => {
        const card = cardEls[index];
        card.disabled = false;
        card.classList.remove("correct", "wrong");
        card.querySelector(".compare-flag").src = `${FLAG_URL}${country.code}.png`;
        card.querySelector(".compare-name").textContent = country.name;
        card.querySelector(".compare-value").textContent = "";
    });

    feedbackEl.textContent = "";
    bonusEl.textContent = "";
    nextBtn.hidden = true;
    updateStatus();
    showSection("game");
}

// Tarkistaa vastauksen, laskee pisteet ja putken ja näyttää molempien maiden arvot
function checkAnswer(chosenIndex) {
    if (answered) {
        return;
    }
    answered = true;

    const question = questions[questionIndex];
    const metric = METRICS[question.metricKey];
    const [a, b] = question.countries;
    const correctIndex = a[question.metricKey] > b[question.metricKey] ? 0 : 1;
    const isCorrect = chosenIndex === correctIndex;

    // Lukitaan kortit, väritetään ne ja näytetään arvot
    question.countries.forEach((country, index) => {
        const card = cardEls[index];
        card.disabled = true;
        card.classList.add(index === correctIndex ? "correct" : "wrong");
        card.querySelector(".compare-value").textContent = metric.format(country[question.metricKey]);
    });

    if (isCorrect) {
        score++;
        streak++;
        feedbackEl.textContent = `Oikein! ${question.countries[correctIndex].name} on suurempi.`;
        // Joka kolmas oikea vastaus putkeen antaa bonuspisteen
        if (streak % STREAK_FOR_BONUS === 0) {
            score++;
            bonuses++;
            bonusEl.textContent = `Putkibonus! ${streak} oikein putkeen, +1 lisäpiste.`;
        }
    } else {
        const streakBroken = streak > 0;
        streak = 0;
        feedbackEl.textContent = `Ei aivan. ${question.countries[correctIndex].name} on suurempi.${streakBroken ? " Putki katkesi." : ""}`;
    }

    updateStatus();
    nextBtn.textContent = questionIndex === QUESTIONS_PER_GAME - 1 ? "Näytä tulos" : "Seuraava";
    nextBtn.hidden = false;
    nextBtn.focus();
}

// Siirtyy seuraavaan kysymykseen tai tulosnäkymään
function goToNext() {
    questionIndex++;
    if (questionIndex < QUESTIONS_PER_GAME) {
        showQuestion();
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
    resultDetailEl.textContent = `Putkibonuksia: ${bonuses}`;
    bestTextEl.textContent = `Paras tuloksesi: ${best}/${MAX_SCORE}`;
    showSection("result");
}

cardEls.forEach((card, index) => card.addEventListener("click", () => checkAnswer(index)));
nextBtn.addEventListener("click", goToNext);
document.getElementById("restart-btn").addEventListener("click", loadAndStart);
document.getElementById("retry-btn").addEventListener("click", loadAndStart);

loadAndStart();
