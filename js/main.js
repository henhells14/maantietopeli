// Yhteiset toiminnot kaikille sivuille

// Hampurilaisvalikko: avaa ja sulkee navigaation mobiilissa
const nav = document.querySelector(".main-nav");
const navToggle = document.querySelector(".nav-toggle");

if (nav && navToggle) {
    // Asettaa valikon tilan ja päivittää aria-expanded-attribuutin (saavutettavuus)
    function setMenuOpen(isOpen) {
        nav.classList.toggle("open", isOpen);
        navToggle.setAttribute("aria-expanded", String(isOpen));
    }

    navToggle.addEventListener("click", () => {
        setMenuOpen(!nav.classList.contains("open"));
    });

    // Escape sulkee valikon
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            setMenuOpen(false);
        }
    });

    // Linkin painallus sulkee valikon
    nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });
}
