// Etusivun toiminnot: satunnaiset liput footerin lippuviiriin
//
// Lähde: Flag CDN (flagcdn.com), ilmainen eikä vaadi API-avainta.
// REST Countries v3.1 poistettiin käytöstä, ja uusi versio vaatii API-avaimen.
//   - Maalista:  https://flagcdn.com/en/codes.json  ->  { "fi": "Finland", ... }
//   - Lippukuva: https://flagcdn.com/w160/fi.png

const COUNTRY_CODES_URL = "https://flagcdn.com/en/codes.json";

// Sekoittaa taulukon satunnaiseen järjestykseen (Fisher-Yates)
function shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

// Hakee maalistan, valitsee satunnaiset maat ja asettaa liput lippuviiriin.
// Jos haku epäonnistuu, CSS:n paikkamerkkivärit jäävät näkyviin.
async function loadFlags() {
    const flagElements = document.querySelectorAll(".bunting .flag");
    if (flagElements.length === 0) {
        return;
    }

    try {
        const response = await fetch(COUNTRY_CODES_URL);
        if (!response.ok) {
            throw new Error(`Haku epäonnistui: ${response.status}`);
        }
        const codes = await response.json();

        // Listassa on myös esim. Yhdysvaltain osavaltioita (us-ca), joten
        // otetaan vain pelkät maakoodit, joissa ei ole väliviivaa.
        const countryCodes = Object.keys(codes).filter((code) => !code.includes("-"));

        // Otetaan yhtä monta satunnaista maata kuin lippuelementtejä
        const picked = shuffle(countryCodes).slice(0, flagElements.length);

        flagElements.forEach((element, index) => {
            const code = picked[index];
            if (!code) {
                return;
            }
            element.style.backgroundImage = `url("https://flagcdn.com/w160/${code}.png")`;
            element.title = codes[code];
        });
    } catch (error) {
        console.error("Lippujen haku epäonnistui:", error);
    }
}

loadFlags();
