// Koostesivu: kerää pisteet kaikista peleistä
//
// Jokainen peli tallentaa parhaan tuloksensa localStorageen numerona
// avaimella, joka on sama kuin pelin sivun tiedostonimi (esim. "lippupeli").
// Tämä tiedosto vain lukee ne. Uuden pelin lisäys = yksi rivi listaan GAMES.

// key = localStorage-avain, name = pelin nimi, max = pelin enimmäispisteet,
// href = linkki peliin. Muuta max-arvot, kun pelit valmistuvat.
const GAMES = [
    { key: "mikamaa", name: "Karttataituri", max: 10, href: "mikamaa.html" },
    { key: "tunnistakaupunki", name: "Kaupunkigalleria", max: 5, href: "tunnistakaupunki.html" },
    { key: "lippupeli", name: "Lippupeli", max: 10, href: "lippupeli.html" },
    { key: "yhdistapaakaupunki", name: "Pääkaupunkivisa", max: 5, href: "yhdistapaakaupunki.html" },
    { key: "tietovisa", name: "Arvaa suurempi", max: 13, href: "tietovisa.html" }
];

// Arvonimet kokonaispisteiden prosenttiosuuden mukaan.
// Lista käydään läpi järjestyksessä: ensimmäinen, jonka raja ei ylity, voittaa.
const TITLES = [
    { below: 34, title: "Aloittelija", image: "assets/aloittelija.webp" },
    { below: 67, title: "Harjoittelija", image: "assets/harjoittelija.webp" },
    { below: Infinity, title: "Mestari", image: "assets/mestari.webp" }
];

// Sivun elementit
const totalScoreEl = document.getElementById("total-score");
const totalMaxEl = document.getElementById("total-max");
const totalBarEl = document.getElementById("total-bar");
const totalTitleEl = document.getElementById("total-title");
const totalImageEl = document.getElementById("total-image");
const cardsEl = document.getElementById("game-cards");
const resetBtn = document.getElementById("reset-btn");

// Lukee pelin parhaan tuloksen. Palauttaa null, jos peliä ei ole pelattu.
// Tulos rajataan välille 0 - max, jos muistissa on jotain outoa.
function readScore(game) {
    try {
        const raw = localStorage.getItem(game.key);
        if (raw === null) {
            return null;
        }
        const value = Number(raw);
        if (!Number.isFinite(value)) {
            return null;
        }
        return Math.min(Math.max(value, 0), game.max);
    } catch (error) {
        console.error("Pisteiden luku epäonnistui:", error);
        return null;
    }
}

// Palauttaa arvonimen (nimi ja kuva) prosenttiosuuden perusteella
function getTitle(percent) {
    return TITLES.find((entry) => percent < entry.below);
}

// Luo yhden pelin kortin
function createGameCard(game, score) {
    const card = document.createElement("article");
    card.className = "score-card";

    const name = document.createElement("h3");
    name.textContent = game.name;
    card.appendChild(name);

    const result = document.createElement("p");
    result.className = "score-card-result";
    if (score === null) {
        result.textContent = "Ei vielä pelattu";
        card.classList.add("unplayed");
    } else {
        result.textContent = `${score} / ${game.max}`;
    }
    card.appendChild(result);

    const bar = document.createElement("progress");
    bar.max = game.max;
    bar.value = score === null ? 0 : score;
    bar.setAttribute("aria-label", `${game.name}: pisteet`);
    card.appendChild(bar);

    const link = document.createElement("a");
    link.className = "score-card-link";
    link.href = game.href;
    link.textContent = score === null ? "Pelaa" : "Pelaa uudestaan";
    card.appendChild(link);

    return card;
}

// Piirtää koko sivun: kokonaispisteet, arvonimi ja pelikortit
function render() {
    let total = 0;
    let totalMax = 0;

    cardsEl.replaceChildren();
    GAMES.forEach((game) => {
        const score = readScore(game);
        total += score === null ? 0 : score;
        totalMax += game.max;
        cardsEl.appendChild(createGameCard(game, score));
    });

    const percent = totalMax > 0 ? Math.round((total / totalMax) * 100) : 0;
    totalScoreEl.textContent = total;
    totalMaxEl.textContent = totalMax;
    totalBarEl.value = percent;
    const rank = getTitle(percent);
    totalTitleEl.textContent = `${rank.title} (${percent} %)`;
    totalImageEl.src = rank.image;
}

// Nollaa kaikkien pelien pisteet vahvistuksen jälkeen
resetBtn.addEventListener("click", () => {
    if (!confirm("Haluatko varmasti nollata kaikki pisteet?")) {
        return;
    }
    try {
        GAMES.forEach((game) => localStorage.removeItem(game.key));
    } catch (error) {
        console.error("Pisteiden nollaus epäonnistui:", error);
    }
    render();
});

render();
