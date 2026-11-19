# Opi Maantietoa Hauskasti 🌍

Peruskoululaisille suunnattu interaktiivinen web-sovellus, joka opettaa maantietoa pelillistämisen avulla. Projekti on toteutettu osana ohjelmoinnin kurssityötä 4–5 hengen tiimissä.

  

Sovellus hyödyntää avoimia rajapintoja (REST API) ja tarjoaa erilaisia oppimistasoja, joissa kerätään pisteitä. Pisteet tallentuvat selaimen paikalliseen muistiin (Local Storage) ja ne kootaan lopuksi yhteiselle tulossivulle.

  

## 🛠 Teknologiat

- **HTML5 & CSS3:** Sivuston perusrakenne ja tyylittely.
    
      
    
- **Vanilla JavaScript (ES6):** Dynaamiset ominaisuudet ja pelilogiikka (ei käytetty Reactia, jQueryä tai muita ohjelmointikehyksiä).
    
      
    
- **Bootstrap:** Responsiivinen asettelu ja käyttöliittymäkomponentit.
    
      
    
- **Avoimet rajapinnat:**
    - [Flag CDN](https://flagcdn.com/) (liput ja maalista, ilmainen, ei vaadi API-avainta).
    - [Wikipedia API](https://www.mediawiki.org/wiki/API:Main_page) (kaupunkien kuvat tasolla 3, ilmainen, ei vaadi API-avainta).
    - Huom: [REST Countries API](https://restcountries.com/) v3.1 on poistettu käytöstä, ja uusi v5 vaatii API-avaimen. Sitä ei siksi käytetä. Jos taso tarvitsee väkilukuja tai pinta-aloja (esim. taso 4), tiimin on sovittava datan lähde erikseen.
    
      
    
- **Fontit ja Ikonit:** Google Fonts ja Font Awesome.
    
      
    

## 📂 Sivuston rakenne ja työnjako

Projekti on jaettu yhteisiin sivuihin sekä jokaisen tiimiläisen omaan interaktiiviseen pelitasoon.

  

### Yhteiset sivut

- **`index.html` (Etusivu):** Sivuston esittely ja teeman mukainen visuaalinen ilme. Sisältää päänavigaation.
    
      
    
- **`kooste.html` (Tulostaulu):** Lukee JavaScriptillä kaikkien pelitasojen pisteet `localStorage`-muistista ja esittää käyttäjän kokonaispisteet.
    
      
    
- **`info.html` (Tietoa meistä):** Esittelee tekijät, vastuualueet sekä käytettyjen kuvien ja avoimen datan lähteet ja lisenssit.
    
      
    

### Pelitasot (Opiskelijoiden omat vastuualueet)

1. **Taso 1: Lippuvisa (API & Monivalinta) – _[Tekijän nimi]_**
    
      
    - Peli hakee REST API:sta oikean lipun ja kolme väärää vaihtoehtoa. Käyttäjä valitsee oikean maan painikkeista.
        
          
        
2. **Taso 2: Karttataituri (SVG-interaktio) – _[Tekijän nimi]_**
    
      
    - Käyttäjän tulee etsiä ja klikata pyydetty maa interaktiivisesta SVG-kartasta.
        
          
        
3. **Taso 3: Tunnista kaupunki (Kuvan tunnistus & Monivalinta) – _[Tekijän nimi]_**
    
      
    - Ruudulla näytetään kuva pääkaupungin tunnetusta maamerkistä, joka haetaan Wikipedian API:sta. Käyttäjä valitsee neljästä vaihtoehdosta oikean kaupungin. Yhdessä pelissä on 5 kuvaa, ja jokaisesta oikeasta vastauksesta saa yhden pisteen. Paras tulos tallentuu `localStorage`en avaimella `tunnistakaupunki`. "Uusi peli" arpoo uudet kaupungit.
        
          
        
4. **Taso 4: Suurempi vai pienempi? (Datan vertailu) – _[Tekijän nimi]_**
    
      
    - API:sta haetaan kahden maan tiedot. Pelaaja arvaa, kummassa on suurempi väkiluku tai pinta-ala.
        
          
        
5. **Taso 5: Pääkaupunkien raahaus (Drag & Drop) – _[Tekijän nimi]_**
    
      
    - HTML5 Drag & Drop -ominaisuutta hyödyntävä yhdistelytehtävä, jossa raahataan pääkaupungit oikeiden maiden kohdalle.
        
          
        

## 📁 Tiedostorakenne

Koodiristiriitojen (merge conflict) välttämiseksi jokainen pelitaso on eriytetty omiin tiedostoihinsa.

  

Plaintext

```
/
├── index.html
├── kooste.html
├── info.html
├── lippupeli.html
├── mikamaa.html
├── tunnistakaupunki.html
├── tietovisa.html
├── yhdistapaakaupunki.html
├── css/
│   ├── style.css       (Yhteinen tyylitiedosto)
│   ├── lippupeli.css     (Lippupelin omat tyylit)
│   └── ...
├── js/
│   ├── main.js         (Yhteiset toiminnot, esim. navigaatio)
│   ├── kooste.js       (Pisteiden luku localStoragesta)
│   ├── lippupeli.js      (Lippupelin pelilogiikka ja pisteiden tallennus)
│   └── ...
└── assets/             (Kuvat, SVG:t ja ikonit)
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
    
      
    
- Jokaisen kuvan alkuperä, tekijä ja lisenssi on dokumentoitu versionhallinnan `lisenssit.md` -tiedostoon (tai suoraan `info.html` -sivulle).