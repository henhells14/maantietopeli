// Etusivu: kosketusnäytöllä ei ole hiirtä, joten ensimmäinen napautus
// nostaa pelikortin ja toinen napautus avaa pelin.
const gameCards = document.querySelectorAll(".game-card");

gameCards.forEach((card) => {
    card.addEventListener("click", (event) => {
        const touchOnly = window.matchMedia("(hover: none)").matches;
        if (!touchOnly || card.classList.contains("raised")) {
            return;
        }
        event.preventDefault();
        gameCards.forEach((other) => other.classList.remove("raised"));
        card.classList.add("raised");
    });
});
