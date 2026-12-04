# Opi Maantietoa Hauskasti 🌍

Peruskoululaisille suunnattu interaktiivinen web-sovellus, joka opettaa maantietoa pelillistämisen avulla. Projekti on toteutettu osana ohjelmoinnin kurssityötä 4–5 hengen tiimissä.

  

Sovellus hyödyntää avoimia rajapintoja (REST API) ja tarjoaa erilaisia oppimistasoja, joissa kerätään pisteitä. Pisteet tallentuvat selaimen paikalliseen muistiin (Local Storage) ja ne kootaan lopuksi yhteiselle tulossivulle.

  

## 🛠 Teknologiat

- **HTML5 & CSS3:** Sivuston perusrakenne ja tyylittely.
    
      
    
- **Vanilla JavaScript (ES6):** Dynaamiset ominaisuudet ja pelilogiikka (ei käytetty Reactia, jQueryä tai muita ohjelmointikehyksiä).
    
      
    
- **Oma CSS (mobile-first):** Responsiivinen asettelu ilman kirjastoja. Perustyylit on tehty mobiilille, ja media queryt laajentavat asettelun tabletille (600 px) ja työpöydälle (900 px). Alle 900 px leveillä näytöillä navigaatio on hampurilaisvalikko (`js/main.js`).
    
      
    
- **Avoimet rajapinnat:**
    - [Flag CDN](https://flagcdn.com/) (liput ja maalista, ilmainen, ei vaadi API-avainta).
    - [Wikipedia API](https://www.mediawiki.org/wiki/API:Main_page) (kaupunkien kuvat tasolla 3, ilmainen, ei vaadi API-avainta).
    - [World Bank API](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation) (väkiluvut ja pinta-alat tasolla 4, ilmainen, ei vaadi API-avainta).
    - Huom: [REST Countries API](https://restcountries.com/) v3.1 on poistettu käytöstä, ja uusi v5 vaatii API-avaimen. Sitä ei siksi käytetä.
    
      
    
- **Fontit:** Google Fonts (Nunito ja Rubik).
    
      
    

## 📂 Sivuston rakenne ja työnjako

Projekti on jaettu yhteisiin sivuihin sekä jokaisen tiimiläisen omaan interaktiiviseen pelitasoon.

  

### Yhteiset sivut

- **`index.html` (Etusivu):** Maapallohahmo, tervetuloteksti ja pokaali (CSS Grid) sekä viisi pelikorttia, jotka nousevat footerista hiirellä, näppäimistöllä tai napautuksella (`css/etusivu.css`, `js/etusivu.js`).
    
      
    
- **`kooste.html` (Tulostaulu):** Lukee JavaScriptillä kaikkien pelitasojen parhaat pisteet `localStorage`-muistista (`js/kooste.js`). Näyttää kokonaispisteet, edistymispalkin, arvonimen ja sen hahmokuvan (Aloittelija alle 34 %, Harjoittelija alle 67 %, muuten Mestari) ja pelikohtaiset pisteet sekä linkit peleihin. Sivulla on myös painike, joka nollaa kaikki pisteet vahvistuksen jälkeen.
    
      
    
- **`info.html` (Tietoa meistä):** Esittelee tekijät, vastuualueet sekä käytettyjen kuvien ja avoimen datan lähteet ja lisenssit.

- **`tietosuoja.html` (Tietosuoja):** Kertoo, että sivusto ei kerää henkilötietoja eikä käytä evästeitä, pisteet pysyvät vain käyttäjän selaimessa ja mitä ulkopuolisia palveluja sivusto käyttää.
    
      
    

### Pelitasot (Opiskelijoiden omat vastuualueet)

1. **Taso 1: Lippupeli (API & Monivalinta) – _[Tekijän nimi]_**
    
      
    - Peli näyttää maan lipun (kuva haetaan Flag CDN -palvelusta, flagcdn.com) ja neljä vastausvaihtoehtoa: oikean maan ja kolme väärää. Käyttäjä valitsee oikean maan painikkeista. Yhdessä pelissä on 10 lippua, ja jokaisesta oikeasta vastauksesta saa yhden pisteen (enintään 10 pistettä). Maat ovat omassa listassa suomenkielisin nimin (~60 tunnettua maata). Paras tulos tallentuu `localStorage`en avaimella `lippupeli`.
        
          
        
2. **Taso 2: Karttataituri (SVG-interaktio) – _[Tekijän nimi]_**
    
      
    - Käyttäjän tulee etsiä ja klikata pyydetty maa interaktiivisesta SVG-kartasta (Wikimedia Commonsin `BlankMap-World.svg`, public domain, tiedosto `assets/BlankMap-World.svg`). Yhdessä pelissä on 5 maata ja jokaiseen kaksi yritystä: oikea ensimmäisellä yrityksellä antaa 2 pistettä ja toisella 1 pisteen (enintään 10 pistettä). Karttaa voi zoomata painikkeilla ja vierittää, mikä helpottaa pelaamista mobiilissa. Paras tulos tallentuu `localStorage`en avaimella `mikamaa`. Kartta ei ole käytettävissä näppäimistöllä.
        
          
        
3. **Taso 3: Kaupunkigalleria (Kuvan tunnistus & Monivalinta) – _[Tekijän nimi]_**
    
      
    - Ruudulla näytetään kuva pääkaupungin tunnetusta maamerkistä, joka haetaan Wikipedian API:sta. Käyttäjä valitsee neljästä vaihtoehdosta oikean kaupungin. Yhdessä pelissä on 5 kuvaa, ja jokaisesta oikeasta vastauksesta saa yhden pisteen. Paras tulos tallentuu `localStorage`en avaimella `tunnistakaupunki`. "Uusi peli" arpoo uudet kaupungit.
        
          
        
4. **Taso 4: Arvaa suurempi (Datan vertailu) – _[Tekijän nimi]_**
    
      
    - World Bankin API:sta haetaan maiden väkiluvut ja pinta-alat (jos haku epäonnistuu, käytetään varakopiota `assets/maatiedot-varakopio.json`). Peli näyttää kaksi maata, ja pelaaja arvaa, kummassa on enemmän asukkaita tai kumpi on pinta-alaltaan suurempi (kysymys vaihtelee satunnaisesti). Yhdessä pelissä on 10 kysymystä: oikeasta vastauksesta saa yhden pisteen, ja jokainen kolmas oikea vastaus peräkkäin antaa lisäpisteen (putkibonus), joten enimmäispisteet ovat 13. Paras tulos tallentuu `localStorage`en avaimella `tietovisa`.
        
          
        
5. **Taso 5: Pääkaupunkivisa (Drag & Drop) – _[Tekijän nimi]_**
    
      
    - HTML5 Drag & Drop -ominaisuutta hyödyntävä yhdistelytehtävä, jossa raahataan pääkaupungit oikeiden maiden kohdalle. Yhdessä pelissä on 5 maata ja 5 pääkaupunkia. Oikein yhdistetty kaupunki jää paikalleen ja väärä palaa takaisin heti pudotuksessa. Piste tulee, jos pari meni oikein ensimmäisellä yrityksellä (enintään 5 pistettä). Koska natiivi raahaus ei toimi luotettavasti kaikilla kosketusnäytöillä, kaupungin voi vaihtoehtoisesti valita napauttamalla ensin kaupunkia ja sitten maata (toimii myös näppäimistöllä). Maiden liput haetaan Flag CDN -palvelusta. Paras tulos tallentuu `localStorage`en avaimella `yhdistapaakaupunki`.
        
          
        

## 🏆 Pisteet ja `localStorage`-avaimet

Jokainen peli tallentaa **parhaan tuloksensa** selaimen `localStorage`en numerona. Avain on sama kuin pelin sivun tiedostonimi ilman `.html`-päätettä. Koostesivu lukee nämä avaimet ja sen pelilista (`GAMES`) on tiedostossa `js/kooste.js`. Kun peliin tulee muutoksia, päivitä sen enimmäispisteet sinne.

| Peli | Sivu | Avain | Enimmäispisteet |
| --- | --- | --- | --- |
| Lippupeli | `lippupeli.html` | `lippupeli` | 10 |
| Karttataituri | `mikamaa.html` | `mikamaa` | 10 |
| Kaupunkigalleria | `tunnistakaupunki.html` | `tunnistakaupunki` | 5 |
| Pääkaupunkivisa | `yhdistapaakaupunki.html` | `yhdistapaakaupunki` | 5 |
| Arvaa suurempi | `tietovisa.html` | `tietovisa` | 13 |

## 📁 Tiedostorakenne

Koodiristiriitojen (merge conflict) välttämiseksi jokainen pelitaso on eriytetty omiin tiedostoihinsa.

  

Plaintext

```
/
├── index.html
├── kooste.html
├── info.html
├── tietosuoja.html
├── lippupeli.html
├── mikamaa.html
├── tunnistakaupunki.html
├── tietovisa.html
├── yhdistapaakaupunki.html
├── css/
│   ├── style.css            (Yhteinen tyylitiedosto)
│   ├── etusivu.css          (Etusivun asettelu)
│   ├── kooste.css           (Koostesivun tyylit)
│   ├── lippupeli.css        (Lippupelin omat tyylit)
│   ├── mikamaa.css          (Karttataituri-pelin tyylit)
│   ├── tunnistakaupunki.css (Kaupunkigalleria -pelin tyylit)
│   ├── tietovisa.css        (Arvaa suurempi -pelin tyylit)
│   └── yhdistapaakaupunki.css (Pääkaupunkivisan tyylit)
├── js/
│   ├── main.js              (Yhteiset toiminnot: hampurilaisvalikko)
│   ├── index.js             (Lippuviirin satunnaiset liput, ladataan kaikilla sivuilla)
│   ├── etusivu.js           (Pelikorttien napautus kosketusnäytöllä)
│   ├── kooste.js            (Pisteiden luku localStoragesta, arvonimi, nollaus)
│   ├── lippupeli.js         (Lippupelin pelilogiikka ja pisteiden tallennus)
│   ├── mikamaa.js           (Karttataituri-pelin logiikka)
│   ├── tunnistakaupunki.js  (Kaupunkigalleria -pelin logiikka)
│   ├── tietovisa.js         (Arvaa suurempi -pelin logiikka)
│   └── yhdistapaakaupunki.js (Pääkaupunkivisan logiikka)
├── assets/                  (Kuvat ja SVG-kartat, lähteet info.html:ssä)
└── docs/
    └── suunnitelmat.md      (Suunnitteluratkaisut ja avoimet asiat)
```

## 🚀 Asennus ja käyttö

Koska projekti käyttää pelkkää Vanilla JavaScriptiä, sen ajaminen ei vaadi Node.js:ää tai erillisiä rakennustyökaluja.

  

1. Kloonaa repositorio:
    
      
    
    Bash
    
    ```
    git clone https://github.com/[KÄYTTÄJÄ]/opi-maantietoa.git
    ```
    
2. Avaa projekti koodieditorissa (esim. VS Code).
    
      
    
3. Käynnistä paikallinen palvelin (esim. VS Coden _Live Server_ -laajennus), jotta REST API -haut ja CORS-käytännöt toimivat oikein.
    
      
    
4. Avaa `index.html` selaimessa.
    
      
    

## 📜 Koodikäytänteet ja säännöt

- Koodauksessa noudatetaan [JavaScript.info Coding Style](https://javascript.info/coding-style) -ohjeistusta.
    
      
    
- Kommentointi: Kokonaisuudet ja funktiot kommentoidaan selkeästi (esim. mitä API-haku tekee ja miten pisteet tallennetaan).
    
      
    
- AI:ta on käytetty oppimisen tukena ja koodin rakenteen suunnittelussa, pelilogiikka tehty Clauden avustuksella, tekijä on käynyt koodin läpi ja kommentoinut sen. Claudea käytetty myös opettajana koodin kirjoittamisen apuna. 
    
      
    
- Jokaisen kuvan ja datan alkuperä, tekijä ja lisenssi dokumentoidaan `info.html`-sivulle. Osan lisensseistä tarkistus on vielä kesken, ja ne on merkitty sivulle ja tiedostoon `docs/suunnitelmat.md`.