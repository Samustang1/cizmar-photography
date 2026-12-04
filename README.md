# Cizmar Photography

Osobné fotoportfólio — automobilová a motorsportová fotografia z Popradu.
Jednostránkový statický web s rezervačným kalendárom Cal.com.

- **Live:** https://samustang1.github.io/cizmar-photography/
- **Zdroj:** priečinok `docs/` (odsiaľto sa nasadzuje cez GitHub Actions)
- **Fotky:** dočasne ukážkové (Unsplash), pripravené na výmenu za vlastné

## Dizajn — „Betón“

Svetlý betón, grafit a asfalt. Fotky sú hlavná vec, okolo nich je pokojný rám.

- písmo **Archivo** (variabilná šírka 62–125), jedna rodina na všetko
- veľké meno `Cizmar` v hero sa pri scrollovaní zužuje (šírka 125 → 62), ako pri rýchlosti
- farby: betón `#D9D9D4`, grafit `#1C1F22`, asfalt `#2E3236`, akcent žltá `#F2B705` len pre aktívny filter a fokus
- práca: mriežka 9 fotiek s filtrom Exteriér / Motorsport / Detaily a lightbox (šípky, swipe, Esc)
- O mne s výbavou (Sony A7R III, Sony 50 mm), Služby, Kontakt s Cal.com a formulárom (FormSubmit)
- `prefers-reduced-motion` vypne animáciu mena aj zoom fotiek

## Štruktúra

```
docs/
├─ index.html                      # úvod: hero, vybraná práca, CTA
├─ fotky.html                      # samostatná galéria všetkých fotiek (filter, lightbox)
├─ praca.html                      # presmerovanie na fotky.html (stará adresa)
├─ o-mne.html
├─ sluzby.html                     # služby, dĺžka fotenia (max 1 h + cesta), priebeh
├─ kontakt.html                    # kalendár, formulár, identifikačné údaje
├─ ochrana-osobnych-udajov.html    # GDPR
├─ podmienky-fotenia.html          # cena, storno, odstúpenie, licencia, reklamácie
└─ assets/
   ├─ css/beton.css
   ├─ js/photos.js                 # ZOZNAM FOTIEK (featured: true = aj na úvode)
   ├─ js/beton.js
   ├─ fonts/archivo-var.woff       # písmo hostované lokálne (nie Google Fonts)
   ├─ config/booking.json
   └─ img/
```

Hlavička a pätička sú na každej stránke rovnaké. Keď meníš menu alebo pätičku,
zmeň ju vo všetkých `.html` súboroch.

## Formulár

Formulár ukladá dopyty do databázy a posiela ti e-mail cez Bird. Nastavenie je v [server/README.md](server/README.md).

## Instagram

Odkaz na Instagram sa mení na **jednom mieste**: `docs/assets/js/nastavenia.js`

```js
window.INSTAGRAM = "https://www.instagram.com/tvojnick/";
```

Kým je prázdny, odkazy na Instagram sa na webe nezobrazia. Po vyplnení sa ukážu
v pätičke, na stránke Fotky aj v Kontakte (ako @tvojnick).

## Fotenie zadarmo (bez živnosti)

Web ponúka fotenie **bez poplatku** výmenou za súhlas s použitím fotiek v portfóliu
(nie je to podnikanie, preto na webe nie sú ceny, IČO ani údaje pre podnikateľa).
Ak by si raz fotil za peniaze, treba živnosť (od 18 rokov) a doplniť identifikačné
údaje, cenu a obchodné podmienky (pozri správu z právneho prieskumu).

Kým sú na webe ukážkové fotky, je v hlavičke `<meta name="robots" content="noindex">`
— po výmene fotiek ho zmaž.

## Rezervácia

Klient si vyberá termín priamo na stránke cez Cal.com:
`https://cal.com/cizmar.photo/automobilove-fotenie`

Embed sa načíta až pri priblížení ku sekcii Kontakt (IntersectionObserver).
Ak sa kalendár nezobrazí, v karte je odkaz na otvorenie v novom okne.
Kalendár je zámerne kompaktný — na desktope má vnútorný posuv.

## Pridávanie fotiek (jednoducho, aj z mobilu)

Fotky sa **nepridávajú do kódu**. Stačí ich nahrať do priečinka `fotky/` na GitHube:

- `fotky/exterier/`, `fotky/interier/`, `fotky/motorsport/`, `fotky/detaily/`
- `fotky/uvod.jpg` = veľká fotka na úvodnej stránke

Na GitHube otvor priečinok → **Add file → Upload files** → **Commit changes**.
GitHub Actions potom sám fotky zmenší, odstráni z nich GPS polohu, zapíše ich do
`docs/assets/js/photos.js` a nasadí web (cca 1–2 minúty). Názov súboru je popis
pod fotkou, za ` - ` je miesto: `BMW M3 E46 - Štrbské Pleso.jpg`.
Podrobný návod je v [fotky/README.md](fotky/README.md).

Kým v `fotky/` nie je žiadna fotka, web ukazuje ukážkové fotky z Unsplash.
Po nahraní vlastných fotiek zmaž z HTML stránok riadok
`<meta name="robots" content="noindex">`, aby ťa našiel Google.

## Archív

- `archive/portfolio-v1/` — pôvodná viacstránková verzia
- `archive/portfolio-v2/` — druhá verzia
- `archive/v2/` — medziverzia
- `archive/portfolio-v3/` — verzia pred v4 (editoriálny štýl)
- `archive/portfolio-v4/` — off-white editorial pred Nocturne
- `archive/portfolio-v5/` — Nocturne (zamietnutá ako „až príliš“)
- `archive/portfolio-v6-photofirst/` — čierny photo-first rám pred Betónom

Archív nie je súčasťou nasadenej stránky.

## Lokálne spustenie

Statický web — stačí ho otvoriť cez lokálny server, napr.:

```
npx serve docs
```

alebo v MAMP: `http://localhost/cizmar-photography/docs/`
