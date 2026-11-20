// Taso 5: Yhdistä pääkaupunki
//
// Pelaaja yhdistää 5 pääkaupunkia oikeisiin maihin. Kaupungin voi raahata
// maan kohdalle (HTML5 Drag & Drop, työpöytä) tai valita napauttamalla ensin
// kaupungin ja sitten maan (kosketusnäyttö ja näppäimistö), koska raahaus ei
// toimi luotettavasti kaikilla mobiililaitteilla.
//
// Pisteet: jokaisesta parista saa yhden pisteen, jos kaupunki meni oikein
// ensimmäisellä yrityksellä. Väärä yritys palauttaa kaupungin takaisin.

const PAIR_COUNT = 5; // parien määrä yhdessä pelissä
const SCORE_KEY = "yhdistapaakaupunki"; // localStorage-avain, jota kooste.js lukee (paras tulos 0-5)
const FLAG_URL = "https://flagcdn.com/w160/"; // + maakoodi + ".png"
const WRONG_FLASH_MS = 600; // väärän yrityksen punaisen välähdyksen kesto

// Maat ja pääkaupungit: code = ISO-maakoodi (Flag CDN), country ja capital suomeksi.
// Epäselvät tapaukset (esim. Etelä-Afrikka, Israel) on jätetty pois.
const PAIRS = [
    { code: "fi", country: "Suomi", capital: "Helsinki" },
    { code: "se", country: "Ruotsi", capital: "Tukholma" },
    { code: "no", country: "Norja", capital: "Oslo" },
    { code: "dk", country: "Tanska", capital: "Kööpenhamina" },
    { code: "is", country: "Islanti", capital: "Reykjavik" },
    { code: "de", country: "Saksa", capital: "Berliini" },
    { code: "fr", country: "Ranska", capital: "Pariisi" },
    { code: "es", country: "Espanja", capital: "Madrid" },
    { code: "pt", country: "Portugali", capital: "Lissabon" },
    { code: "it", country: "Italia", capital: "Rooma" },
    { code: "gb", country: "Iso-Britannia", capital: "Lontoo" },
    { code: "ie", country: "Irlanti", capital: "Dublin" },
    { code: "nl", country: "Alankomaat", capital: "Amsterdam" },
    { code: "be", country: "Belgia", capital: "Bryssel" },
    { code: "ch", country: "Sveitsi", capital: "Bern" },
    { code: "at", country: "Itävalta", capital: "Wien" },
    { code: "pl", country: "Puola", capital: "Varsova" },
    { code: "cz", country: "Tšekki", capital: "Praha" },
    { code: "hu", country: "Unkari", capital: "Budapest" },
    { code: "gr", country: "Kreikka", capital: "Ateena" },
    { code: "tr", country: "Turkki", capital: "Ankara" },
    { code: "ua", country: "Ukraina", capital: "Kiova" },
    { code: "ru", country: "Venäjä", capital: "Moskova" },
    { code: "ee", country: "Viro", capital: "Tallinna" },
    { code: "lv", country: "Latvia", capital: "Riika" },
    { code: "lt", country: "Liettua", capital: "Vilna" },
    { code: "ro", country: "Romania", capital: "Bukarest" },
    { code: "bg", country: "Bulgaria", capital: "Sofia" },
    { code: "hr", country: "Kroatia", capital: "Zagreb" },
    { code: "eg", country: "Egypti", capital: "Kairo" },
    { code: "ng", country: "Nigeria", capital: "Abuja" },
    { code: "ke", country: "Kenia", capital: "Nairobi" },
    { code: "ma", country: "Marokko", capital: "Rabat" },
    { code: "dz", country: "Algeria", capital: "Alger" },
    { code: "et", country: "Etiopia", capital: "Addis Abeba" },
    { code: "gh", country: "Ghana", capital: "Accra" },
    { code: "sn", country: "Senegal", capital: "Dakar" },
    { code: "tn", country: "Tunisia", capital: "Tunis" },
    { code: "sa", country: "Saudi-Arabia", capital: "Riad" },
    { code: "ir", country: "Iran", capital: "Teheran" },
    { code: "pk", country: "Pakistan", capital: "Islamabad" },
    { code: "in", country: "Intia", capital: "New Delhi" },
    { code: "cn", country: "Kiina", capital: "Peking" },
    { code: "jp", country: "Japani", capital: "Tokio" },
    { code: "kr", country: "Etelä-Korea", capital: "Soul" },
    { code: "th", country: "Thaimaa", capital: "Bangkok" },
    { code: "vn", country: "Vietnam", capital: "Hanoi" },
    { code: "ph", country: "Filippiinit", capital: "Manila" },
    { code: "id", country: "Indonesia", capital: "Jakarta" },
    { code: "au", country: "Australia", capital: "Canberra" },
    { code: "nz", country: "Uusi-Seelanti", capital: "Wellington" },
    { code: "ca", country: "Kanada", capital: "Ottawa" },
    { code: "us", country: "Yhdysvallat", capital: "Washington" },
    { code: "cu", country: "Kuuba", capital: "Havanna" },
    { code: "jm", country: "Jamaika", capital: "Kingston" },
    { code: "br", country: "Brasilia", capital: "Brasilia" },
    { code: "ar", country: "Argentiina", capital: "Buenos Aires" },
    { code: "cl", country: "Chile", capital: "Santiago" },
    { code: "pe", country: "Peru", capital: "Lima" },
    { code: "co", country: "Kolumbia", capital: "Bogota" }
];

// Pelin tila
let gamePairs = []; // arvotut maat ja pääkaupungit
let matched = 0; // oikein yhdistetyt parit
let score = 0;
let missed = new Set(); // koodit, joille on tehty virhe (ei pistettä)
let draggedChip = null; // parhaillaan raahattava kaupunki
let selectedChip = null; // napauttamalla valittu kaupunki

// Sivun elementit
const gameEl = document.getElementById("game");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");
const countriesEl = document.getElementById("countries");
const bankEl = document.getElementById("bank");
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

// Päivittää tilarivin
function updateStatus() {
    statusEl.textContent = `Yhdistetty ${matched}/${PAIR_COUNT} | Pisteet: ${score}`;
}

// Valitsee kaupungin napauttamalla (tai poistaa valinnan)
function selectChip(chip) {
    if (chip.classList.contains("placed")) {
        return; // jo paikalleen asetettua kaupunkia ei voi valita
    }
    if (selectedChip) {
        selectedChip.setAttribute("aria-pressed", "false");
        selectedChip.classList.remove("selected");
    }
    if (selectedChip === chip) {
        selectedChip = null;
        return;
    }
    selectedChip = chip;
    chip.setAttribute("aria-pressed", "true");
    chip.classList.add("selected");
    feedbackEl.textContent = `Valittu: ${chip.textContent}. Valitse nyt maa.`;
}

// Luo yhden maan kortin, jonka päälle kaupunki pudotetaan
function createCountrySlot(pair) {
    const item = document.createElement("li");

    const slot = document.createElement("div");
    slot.className = "country-slot";
    slot.dataset.code = pair.code;
    slot.setAttribute("role", "button");
    slot.tabIndex = 0;
    slot.setAttribute("aria-label", `Maa ${pair.country}`);

    const flag = document.createElement("img");
    flag.className = "slot-flag";
    flag.src = `${FLAG_URL}${pair.code}.png`;
    flag.alt = "";
    // Lippu on vain apuna: jos lataus epäonnistuu, kuva piilotetaan eikä peli kärsi
    flag.addEventListener("error", () => { flag.hidden = true; });
    slot.appendChild(flag);

    const name = document.createElement("span");
    name.className = "slot-name";
    name.textContent = pair.country;
    slot.appendChild(name);

    const drop = document.createElement("span");
    drop.className = "slot-drop";
    slot.appendChild(drop);

    // Raahaus: pudotus sallitaan vain, jos maalle ei ole vielä kaupunkia
    slot.addEventListener("dragover", (event) => {
        if (slot.dataset.matched) {
            return;
        }
        event.preventDefault();
        slot.classList.add("over");
    });
    slot.addEventListener("dragleave", () => slot.classList.remove("over"));
    slot.addEventListener("drop", (event) => {
        event.preventDefault();
        slot.classList.remove("over");
        if (draggedChip) {
            tryMatch(draggedChip, slot);
        }
    });

    // Napautus ja näppäimistö (Enter tai välilyönti)
    const activate = () => {
        if (slot.dataset.matched) {
            return;
        }
        if (selectedChip) {
            tryMatch(selectedChip, slot);
        } else {
            feedbackEl.textContent = "Valitse ensin kaupunki.";
        }
    };
    slot.addEventListener("click", activate);
    slot.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            activate();
        }
    });

    item.appendChild(slot);
    return item;
}

// Luo yhden pääkaupungin kortin
function createCityChip(pair) {
    const chip = document.createElement("div");
    chip.className = "city-chip";
    chip.dataset.code = pair.code;
    chip.textContent = pair.capital;
    chip.draggable = true;
    chip.setAttribute("role", "button");
    chip.setAttribute("aria-pressed", "false");
    chip.tabIndex = 0;

    chip.addEventListener("dragstart", (event) => {
        draggedChip = chip;
        chip.classList.add("dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", pair.code); // Firefox vaatii datan
    });
    chip.addEventListener("dragend", () => {
        draggedChip = null;
        chip.classList.remove("dragging");
        countriesEl.querySelectorAll(".over").forEach((el) => el.classList.remove("over"));
    });
    chip.addEventListener("click", () => selectChip(chip));
    chip.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            selectChip(chip);
        }
    });

    return chip;
}

// Aloittaa uuden pelin
function startGame() {
    gamePairs = shuffle(PAIRS).slice(0, PAIR_COUNT);
    matched = 0;
    score = 0;
    missed = new Set();
    draggedChip = null;
    selectedChip = null;

    countriesEl.replaceChildren();
    bankEl.replaceChildren();
    // Maat ja kaupungit näytetään eri järjestyksessä, jotta pari ei ole vierekkäin
    gamePairs.forEach((pair) => countriesEl.appendChild(createCountrySlot(pair)));
    shuffle(gamePairs).forEach((pair) => bankEl.appendChild(createCityChip(pair)));

    feedbackEl.textContent = "";
    nextBtn.hidden = true;
    updateStatus();
    gameEl.hidden = false;
    resultEl.hidden = true;
}

// Yrittää yhdistää kaupungin maahan (yhteinen raahaukselle ja napautukselle)
function tryMatch(chip, slot) {
    if (slot.dataset.matched) {
        return;
    }
    const code = chip.dataset.code;
    const pair = gamePairs.find((p) => p.code === slot.dataset.code);

    if (code === slot.dataset.code) {
        // Oikein: kaupunki jää maan paikalle ja lukittuu
        if (!missed.has(code)) {
            score++;
        }
        matched++;
        chip.classList.remove("dragging", "selected");
        chip.classList.add("placed");
        chip.draggable = false;
        chip.removeAttribute("role");
        chip.removeAttribute("aria-pressed");
        chip.removeAttribute("tabindex");
        slot.querySelector(".slot-drop").appendChild(chip);

        slot.classList.add("correct");
        slot.dataset.matched = "true";
        slot.removeAttribute("role");
        slot.removeAttribute("tabindex");

        selectedChip = null;
        feedbackEl.textContent = `Oikein! ${pair.capital} on maan ${pair.country} pääkaupunki.`;
        updateStatus();

        if (matched === PAIR_COUNT) {
            nextBtn.hidden = false;
            nextBtn.focus();
        }
    } else {
        // Väärin: kaupunki pysyy pankissa, maa välähtää punaisena, eikä paria enää pisteytetä
        missed.add(code);
        if (selectedChip) {
            selectedChip.setAttribute("aria-pressed", "false");
            selectedChip.classList.remove("selected");
            selectedChip = null;
        }
        slot.classList.add("wrong");
        setTimeout(() => slot.classList.remove("wrong"), WRONG_FLASH_MS);
        feedbackEl.textContent = "Ei oikein. Kokeile toista maata.";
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
    resultTextEl.textContent = `${score}/${PAIR_COUNT}`;
    bestTextEl.textContent = `Paras tuloksesi: ${best}/${PAIR_COUNT}`;
    gameEl.hidden = true;
    resultEl.hidden = false;
}

nextBtn.addEventListener("click", showResult);
document.getElementById("restart-btn").addEventListener("click", startGame);

startGame();
