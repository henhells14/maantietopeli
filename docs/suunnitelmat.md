# Suunnitelmat ja tehdyt ratkaisut

Päivitetty 2026-11-09. Yhteenveto etusivun ja tason 3 (Tunnista kaupunki) suunnitteluratkaisuista sekä avoimista asioista.

## 1. Etusivu (index.html, css/style.css)

**Lähtökohta:** suunnitelmakuva etusivusta. Rakenne: header (otsikko, karttatausta), nav, esittelyosio, 3 pelikorttia ja footer.

**Ratkaisut**
- Mobile-first-CSS. Media queryt 600 px (tabletti) ja 900 px (työpöytä).
- Alle 900 px leveillä näytöillä nav on hampurilaisvalikko (`js/main.js`: avaus/sulku, Escape, linkin painallus sulkee, `aria-expanded`).
- Kartta headerin taustalla `::before`-elementissä, jotta vain kuva blurrataan eikä otsikkoteksti. Teksti erottuu valkoisella `text-shadow`-ääriviivalla.
- Bootstrapia ei ole käytetty. Riittää oma CSS.
- Footerissa tietosuojalinkki pienellä tekstillä lippujen alla.

**Lippuviiri (js/index.js)**
- Liput haetaan Flag CDN:stä (`flagcdn.com/en/codes.json` ja `flagcdn.com/w160/<koodi>.png`). Viisi satunnaista lippua joka sivun latauksella.
- Maakoodit suodatetaan pois, jos niissä on väliviiva (esim. `us-ca` ovat Yhdysvaltain osavaltioita).
- Virhetilanteessa CSS:n paikkamerkkivärit jäävät näkyviin.

**Miksi ei REST Countries:** v3.1 on poistettu käytöstä (vastaa virheilmoituksella), ja uusi v5 vaatii API-avaimen, jota ei voi piilottaa selaimessa pyörivässä koodissa. Todettu curl-testillä 2026-11-09.

## 2. Taso 3: Tunnista kaupunki (tunnistakaupunki.html, css/tunnistakaupunki.css, js/tunnistakaupunki.js)

**Päätökset (käyttäjän valinnat)**
- Vastaustapa: **monivalinta** (README:n alkuperäinen tekstisyöte vaihdettiin).
- Kuvat ja kaupunkilista: **oma lista + Wikipedia-API**.

**Pelin kulku:** 5 kuvaa, 4 vaihtoehtoa per kuva, 1 piste oikeasta. Valinnan jälkeen painikkeet lukittuvat ja oikea vastaus näkyy vihreänä. Lopussa tulos ja "Uusi peli".

**Data**
- 21 pääkaupunkia, `city`, `country` ja `wikiTitle` (maamerkin Wikipedia-artikkeli).
- Käytetään maamerkki-artikkelia, koska kaupunkiartikkelin pääkuva on usein kartta tai tunnistamaton.
- Kuva: `en.wikipedia.org/w/api.php?action=query&prop=pageimages&pithumbsize=800&redirects=1&origin=*`. Parametri `origin=*` sallii haun selaimesta.
- Jos kuvan haku epäonnistuu, tilalle haetaan seuraava kaupunki listasta. Jos kuvia ei saada tarpeeksi, näytetään virhe ja "Yritä uudelleen".
- Kaikki 21 otsikkoa testattu API:lla 2026-11-09. Nopea peräkkäinen testaus palautti muutamalle tyhjän vastauksen, mutta uusi yritys onnistui (todennäköisesti nopeusrajoitus).

**Pisteet:** paras tulos (0–5) `localStorage`n avaimeen `tunnistakaupunki`. Avain on sovittava `kooste.js`:ää tekevän tiimiläisen kanssa.

## 3. Muut sivut

- `info.html`: lähteet ja lisenssit (Wikipedia/Wikimedia Commons, Flag CDN, Google Fonts, karttakuva). Tekijät-osio on vielä paikkateksti.
- `tietosuoja.html`: yleinen pohja, ei evästeitä eikä henkilötietoja, pisteet vain selaimen Local Storagessa, ulkopuoliset palvelut luetteloitu.
- `README.md`: taso 3 päivitetty monivalinnaksi, REST Countries korvattu maininnalla Flag CDN:stä ja Wikipedia API:sta.

## Avoimet asiat

- **Lisenssit:** flagcdn.comin ja karttakuvan (`assets/openclipart-vectors-world-160811.svg`) lisenssi ja tekijä on tarkistettava ennen julkaisua.
- **Taso 4:** tarvitsee väkiluvut ja pinta-alat, mutta REST Countries ei enää toimi ilman avainta. Datan lähde on sovittava tiimin kanssa.
- **`localStorage`-avaimet:** sovittava yhdessä kooste.js:n kanssa.
- **Tason 3 yksinkertaistus (harkinnassa):** `prepareRounds()`:n korvauslogiikan ja `preloadImage()`:n poisto vähentäisi noin 80 riviä. Kompromissi: yksittäinen epäonnistunut kuva keskeyttäisi pelin aloituksen, kun nyt tilalle haetaan toinen kaupunki. Päätös on kesken.
- **Puuttuvat sivut:** `mikamaa.html` ja `yhdistapaakaupunki.html` ovat vielä tyhjiä. Sivujen nimet seuraavat navigaatiota. README:n tason 4 -sivulle (Suurempi vai pienempi?) ei ole vielä nimeä eikä navigaatiolinkkiä.
