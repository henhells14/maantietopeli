# Suunnitelmat ja tehdyt ratkaisut

Päivitetty 2026-12-04. Yhteenveto etusivun, viiden pelin ja muiden sivujen suunnitteluratkaisuista sekä avoimista asioista.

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

## 2b. Taso 2: Mikä maa? (mikamaa.html, css/mikamaa.css, js/mikamaa.js)

**Päätökset (käyttäjän valinnat)**
- Pisteytys: **kaksi yritystä** (oikea 1. yrityksellä 2 p, 2. yrityksellä 1 p). 5 maata, enintään 10 pistettä. `js/kooste.js`:ssä `mikamaa`-pelin `max` on 10.
- Mobiili: **zoom-painikkeet + vieritys**.

**Kartta:** Wikimedia Commonsin `BlankMap-World.svg` (public domain, 1,1 MB, ISO-kaksikirjaimiset maakoodit id-attribuutteina), tallennettu `assets/BlankMap-World.svg`. `assets/`-kansion muut kartat (openclipart, gdj-international, clker) eivät kelvanneet, koska niissä ei ole maakohtaisia tunnisteita tai ne ovat liian raskaita.

**Toteutuksen huomioita**
- Kartta haetaan `fetch`illä ja liitetään sivulle DOM:iin (`DOMParser`), jotta maat ovat klikattavia.
- Kartan `<title>`-elementit poistetaan, koska ne näyttäisivät maan nimen vihjeenä hiiren alla.
- Näkymättömät ympyrät pienten valtioiden ympärillä saavat `pointer-events: none`, ettei ne sieppaa klikkauksia.
- Sisäkkäiset alueet (esim. Länsi-Sahara Marokon sisällä) tulkitaan uloimman maan osaksi.
- Pelin perustyylit on kopioitu `css/mikamaa.css`:ään, koska jokaisella tasolla on oma tyylitiedosto.

## 2c. Taso 1: Lippupeli (lippupeli.html, css/lippupeli.css, js/lippupeli.js)

**Päätökset (käyttäjän valinnat)**
- **10 lippua, 1 piste** oikeasta vastauksesta, yksi yritys. Enintään 10 pistettä. `js/kooste.js`:ssä `lippupeli`-pelin `max` on 10.
- Maalista: **tunnetut maat** (63 maata), suomenkieliset nimet.

**Datalähde:** Flag CDN (`https://flagcdn.com/w640/<koodi>.png`). Maalista on pelin omassa tiedostossa, koska `codes.json` antaa vain englanninkieliset nimet ja sisältää hämäriä alueita. Kaikki koodit on tarkistettu `codes.json`:sta, eikä listassa ole tuplakoodeja eikä tuplanimiä.

**Toteutuksen huomioita**
- Lippu esiladataan ennen kierroksen näyttämistä. Jos lataus epäonnistuu, näytetään virhe ja "Yritä uudelleen" yrittää samaa lippua uudelleen (peli jatkuu siitä, mihin jäi). Lippua ei korvata toisella maalla.
- Kuvan `alt` on neutraali ("Maan lippu"), jottei se paljasta vastausta.
- Pelin perustyylit on kopioitu `css/lippupeli.css`:ään, koska jokaisella tasolla on oma tyylitiedosto.

## 2d. Taso 5: Yhdistä pääkaupunki (yhdistapaakaupunki.html, css/yhdistapaakaupunki.css, js/yhdistapaakaupunki.js)

**Päätökset (käyttäjän valinnat)**
- Palaute **heti pudotuksessa**: oikea jää paikalleen, väärä palaa takaisin.
- **5 paria**, enintään 5 pistettä (piste vain, jos pari meni oikein ensimmäisellä yrityksellä). `js/kooste.js`:n `max` 5 sopii sellaisenaan.

**Data:** oma lista `PAIRS` (60 maa–pääkaupunki-paria suomeksi). REST Countries ei käy. Maiden nimet ovat samat kuin `js/lippupeli.js`:ssä, ja koodit on tarkistettu Flag CDN:n `codes.json`:sta. Epäselvät tapaukset (Etelä-Afrikka, Israel, Meksiko) on jätetty pois. Maakorteissa näkyvä lippu on vain apuna: jos sen lataus epäonnistuu, kuva piilotetaan.

**Toteutuksen huomioita**
- HTML5 Drag & Drop toimii työpöydällä. Kosketusnäytöillä natiivi raahaus on epäluotettava, joten rinnalla on napautusvaihtoehto (valitse kaupunki, sitten maa), joka toimii myös näppäimistöllä. Sama funktio `tryMatch()` hoitaa molemmat.
- Kaupunkikortit ja maakortit ovat `div`-elementtejä (`role="button"`, `tabindex`), koska `<button>`-elementin raahaus ei toimi Firefoxissa.
- Pelin perustyylit on kopioitu `css/yhdistapaakaupunki.css`:ään, koska jokaisella tasolla on oma tyylitiedosto.

## 2e. Tietovisa: Suurempi vai pienempi? (tietovisa.html, css/tietovisa.css, js/tietovisa.js)

**Päätökset (käyttäjän valinnat)**
- Pelityyppi: **vain Suurempi vai pienempi** (README:n alkuperäinen idea).
- Lisäjännitys: **putkibonus** (ei 50/50-apukeinoa, ei aikarajaa).
- 10 kysymystä, 1 piste oikeasta, joka kolmas oikea putkeen antaa +1. Enimmäispisteet **13**. `js/kooste.js`:ssä `tietovisa`-pelin `max` on 13.

**Datalähde:** World Bank API (väkiluku `SP.POP.TOTL`, pinta-ala `AG.SRF.TOTL.K2`). Ilmainen, ei avainta, CORS sallittu. REST Countries ei käy (v3.1 poistettu, v5 vaatii avaimen).
- Haetaan `country/all` (per_page=400) ja suodatetaan oma maalista. **Yksittäisten maakoodien haku oli hidas (7–14 s), `country/all` vastaa noin 0,1 s:ssa.** Peliin pääsee 63 maata, joille on molemmat arvot.
- Kysymysten rakennus tarkistettu simulaatiolla (500 peliä): aina 10 kysymystä, ei tuplamaita, maiden arvojen suhde vähintään 1,5.
- Aineiston tarkka lisenssi on vielä varmistamatta. `info.html`:ssä on muistutus tarkistaa se World Bankin dataluettelosta ennen julkaisua.

**Toteutuksen huomioita**
- World Bankin vastauksesta puuttuu välillä CORS-otsake (todettu curlilla 4.12.2026), jolloin selain estää haun. Peli käyttää silloin varakopiota `assets/maatiedot-varakopio.json`.
- Kortit ovat `<button>`-elementtejä (napautus riittää), mobiilissa allekkain ja 600 px:stä ylöspäin vierekkäin.
- Vastauksen jälkeen molempien maiden arvot näytetään, jotta pelaaja oppii.
- Pelin perustyylit on kopioitu `css/tietovisa.css`:ään, koska jokaisella tasolla on oma tyylitiedosto.

## 3. Muut sivut

- `info.html`: lähteet ja lisenssit (Wikipedia/Wikimedia Commons, Flag CDN, Google Fonts, karttakuva). Tekijät-osio on vielä paikkateksti.
- `tietosuoja.html`: yleinen pohja, ei evästeitä eikä henkilötietoja, pisteet vain selaimen Local Storagessa, ulkopuoliset palvelut luetteloitu.
- `README.md`: taso 3 päivitetty monivalinnaksi, REST Countries korvattu maininnalla Flag CDN:stä ja Wikipedia API:sta.

## Etusivun uusi layout (2026-12-04, haara etusivu-layout)

- Mockup: `docs/mock-up/`. Tyylit `css/etusivu.css`, napautus `js/etusivu.js`.
- Pelien näkyvät nimet: Karttataituri, Kaupunkigalleria, Lippupeli, Pääkaupunkivisa, Arvaa suurempi. Tiedostonimet ja `localStorage`-avaimet ennallaan.
- Kuvat: hahmot, pokaalit ja arvonimikuvat Maria Vilen; maapallohahmo, pokaali ja puolipallo Google Gemini.

## Avoimet asiat

- **Lisenssit:** flagcdn.comin lisenssi on tarkistettava ennen julkaisua. Headerin karttakuva: Pixabay Content License (OpenClipart-Vectors), kirjattu `info.html`:ään 2026-12-07 käyttäjän selvityksen perusteella.
- **Etusivun kuvien lähteet ja lisenssit:** `Man_suicase.png`, `clker-free-vector-images-map-29903.svg`, `godsfavoritearts-ai-generated-8861653-2.webp` (pienennetty versio kuvasta `godsfavoritearts-ai-generated-8861653.svg`, tiedostonimen mukaan tekoälyllä tuotettu), `gdj-international2.webp` (pienennetty versio kuvasta `gdj-international-1751293.svg`). Tekijä ja lisenssi tuntematta. Merkitty `info.html`:ään, täydennettävä ennen julkaisua.
- **Flag CDN:** tekijä Flagpedia.net toivoo takaisinlinkkiä (lisätty `info.html`:ään). Käyttöehdot tarkistettava ennen julkaisua.
- **Etusivun kuvien koko:** Korttikuvat pienennettiin: `gdj-international-1751293.svg` 5,2 MB -> `gdj-international2.webp` 80 kt ja `godsfavoritearts-ai-generated-8861653.svg` 696 kt -> `godsfavoritearts-ai-generated-8861653-2.webp` 34 kt. Alkuperäiset tiedostot ovat vain git-historiassa.
- **Tekijät:** `info.html`:n "Tekijät"-osio ja README:n `[Tekijän nimi]` -paikkatekstit täydennettävä.
- **World Bank -aineiston lisenssi:** tarkistettava ennen julkaisua (Tietovisa käyttää sen väkilukuja ja pinta-aloja).
- **Tason 3 yksinkertaistus (harkinnassa):** `prepareRounds()`:n korvauslogiikan ja `preloadImage()`:n poisto vähentäisi noin 80 riviä. Kompromissi: yksittäinen epäonnistunut kuva keskeyttäisi pelin aloituksen, kun nyt tilalle haetaan toinen kaupunki. Päätös on kesken.
