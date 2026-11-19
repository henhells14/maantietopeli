// Taso 3: Tunnista kaupunki
//
// Pelaaja näkee kuvan kaupungin maamerkistä ja valitsee neljästä vaihtoehdosta
// oikean pääkaupungin. Yhdessä pelissä on 5 kuvaa, ja oikeasta vastauksesta
// saa yhden pisteen. Kuvat haetaan Wikipedian API:sta.

const ROUNDS = 5; // kuvien määrä yhdessä pelissä
const SCORE_KEY = "tunnistakaupunki"; // localStorage-avain, jota kooste.js lukee (paras tulos 0-5)

// Pääkaupungit: city = vastausvaihtoehto, country = maa (näytetään palautteessa),
// wikiTitle = Wikipedia-artikkeli, jonka kuvaa käytetään (tunnettu maamerkki)
const CITIES = [
    { city: "Pariisi", country: "Ranska", wikiTitle: "Eiffel Tower" },
    { city: "Lontoo", country: "Iso-Britannia", wikiTitle: "Big Ben" },
    { city: "Rooma", country: "Italia", wikiTitle: "Colosseum" },
    { city: "Berliini", country: "Saksa", wikiTitle: "Brandenburg Gate" },
    { city: "Madrid", country: "Espanja", wikiTitle: "Royal Palace of Madrid" },
    { city: "Ateena", country: "Kreikka", wikiTitle: "Parthenon" },
    { city: "Moskova", country: "Venäjä", wikiTitle: "Saint Basil's Cathedral" },
    { city: "Wien", country: "Itävalta", wikiTitle: "Schönbrunn Palace" },
    { city: "Praha", country: "Tšekki", wikiTitle: "Charles Bridge" },
    { city: "Amsterdam", country: "Alankomaat", wikiTitle: "Canals of Amsterdam" },
    { city: "Tukholma", country: "Ruotsi", wikiTitle: "Stockholm Palace" },
    { city: "Helsinki", country: "Suomi", wikiTitle: "Helsinki Cathedral" },
    { city: "Kööpenhamina", country: "Tanska", wikiTitle: "The Little Mermaid (statue)" },
    { city: "Lissabon", country: "Portugali", wikiTitle: "Belém Tower" },
    { city: "Budapest", country: "Unkari", wikiTitle: "Hungarian Parliament Building" },
    { city: "Kairo", country: "Egypti", wikiTitle: "Great Pyramid of Giza" },
    { city: "Tokio", country: "Japani", wikiTitle: "Tokyo Tower" },
    { city: "Peking", country: "Kiina", wikiTitle: "Forbidden City" },
    { city: "Washington", country: "Yhdysvallat", wikiTitle: "Washington Monument" },
    { city: "Ottawa", country: "Kanada", wikiTitle: "Parliament Hill" },
    { city: "Brasilia", country: "Brasilia", wikiTitle: "Cathedral of Brasília" }
];

// Pelin tila
let gameRounds = []; // arvotut kaupungit kuvineen
let roundIndex = 0;
let score = 0;

// Sivun elementit
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const gameEl = document.getElementById("game");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");
const imageEl = document.getElementById("game-image");
const creditEl = document.getElementById("image-credit");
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

// Lataa kuvan selaimen muistiin etukäteen, jotta se näkyy heti kierroksen alkaessa
function preloadImage(src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = src;
    });
}

// Hakee kaupungin maamerkin kuvan Wikipedian API:sta.
// Palauttaa kaupungin tiedot ja kuvan osoitteen, tai null jos haku epäonnistuu.
async function loadCityImage(cityData) {
    try {
        const params = new URLSearchParams({
            action: "query",
            titles: cityData.wikiTitle,
            prop: "pageimages",
            pithumbsize: "800",
            redirects: "1",
            format: "json",
            origin: "*" // sallii haun suoraan selaimesta (CORS)
        });
        const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`);
        if (!response.ok) {
            throw new Error(`Haku epäonnistui: ${response.status}`);
        }
        const data = await response.json();
        const page = Object.values(data.query.pages)[0];
        const imageUrl = page && page.thumbnail && page.thumbnail.source;
        if (!imageUrl || !(await preloadImage(imageUrl))) {
            return null;
        }
        const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`;
        return { ...cityData, imageUrl, pageUrl };
    } catch (error) {
        console.error(`Kuvan haku epäonnistui (${cityData.wikiTitle}):`, error);
        return null;
    }
}

// Arpoo pelin kaupungit ja hakee niiden kuvat.
// Jos jonkin kuvan haku epäonnistuu, tilalle haetaan seuraava kaupunki listasta.
async function prepareRounds() {
    const shuffled = shuffle(CITIES);
    const ready = [];
    let next = 0;

    while (ready.length < ROUNDS && next < shuffled.length) {
        const missing = ROUNDS - ready.length;
        const batch = shuffled.slice(next, next + missing);
        next += missing;
        const results = await Promise.all(batch.map(loadCityImage));
        results.forEach((result) => {
            if (result) {
                ready.push(result);
            }
        });
    }

    if (ready.length < ROUNDS) {
        throw new Error("Kuvia ei saatu ladattua tarpeeksi");
    }
    return ready;
}

// Näyttää vain yhden pelin osan kerrallaan (lataus, virhe, peli tai tulos)
function showSection(section) {
    loadingEl.hidden = section !== "loading";
    errorEl.hidden = section !== "error";
    gameEl.hidden = section !== "game";
    resultEl.hidden = section !== "result";
}

// Aloittaa uuden pelin
async function startGame() {
    showSection("loading");
    roundIndex = 0;
    score = 0;
    try {
        gameRounds = await prepareRounds();
        showRound();
    } catch (error) {
        console.error("Pelin aloitus epäonnistui:", error);
        showSection("error");
    }
}

// Näyttää nykyisen kierroksen kuvan ja vastausvaihtoehdot
function showRound() {
    const current = gameRounds[roundIndex];

    statusEl.textContent = `Kuva ${roundIndex + 1}/${ROUNDS} | Pisteet: ${score}`;
    imageEl.src = current.imageUrl;
    creditEl.href = current.pageUrl;
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    nextBtn.hidden = true;

    // Oikea vastaus ja kolme väärää samasta listasta, satunnaisessa järjestyksessä
    const wrongAnswers = shuffle(CITIES.filter((c) => c.city !== current.city)).slice(0, 3);
    const choices = shuffle([current, ...wrongAnswers]);

    optionsEl.replaceChildren();
    choices.forEach((choice) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option-btn";
        button.textContent = choice.city;
        button.addEventListener("click", () => checkAnswer(button, choice.city));
        optionsEl.appendChild(button);
    });

    showSection("game");
}

// Tarkistaa vastauksen, lukitsee painikkeet ja näyttää palautteen
function checkAnswer(clickedButton, chosenCity) {
    const current = gameRounds[roundIndex];
    const isCorrect = chosenCity === current.city;

    // Lukitaan kaikki painikkeet ja väritetään oikea vastaus
    optionsEl.querySelectorAll(".option-btn").forEach((button) => {
        button.disabled = true;
        if (button.textContent === current.city) {
            button.classList.add("correct");
        }
    });

    if (isCorrect) {
        score++;
        feedbackEl.textContent = `Oikein! ${current.city} on maan ${current.country} pääkaupunki.`;
    } else {
        clickedButton.classList.add("wrong");
        feedbackEl.textContent = `Ei aivan. Oikea vastaus on ${current.city} (${current.country}).`;
    }

    statusEl.textContent = `Kuva ${roundIndex + 1}/${ROUNDS} | Pisteet: ${score}`;
    nextBtn.textContent = roundIndex === ROUNDS - 1 ? "Näytä tulos" : "Seuraava";
    nextBtn.hidden = false;
    nextBtn.focus();
}

// Siirtyy seuraavaan kuvaan tai tulosnäkymään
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
document.getElementById("retry-btn").addEventListener("click", startGame);

startGame();
