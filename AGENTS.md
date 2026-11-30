# Cizmar Photography — pravidlá pre prácu v tomto repozitári

## Povinné po každej zmene (bez výnimky)
1. **Vždy `git add` + `git commit` + `git push`** na `origin/main` po každej zmene, ktorú spravím.
   - Nikdy nenechávaj zmeny necommitnuté ani lokálne.
   - Platí to aj pre malé úpravy, opravy preklepov a jednosúborové zmeny.
2. Po pushi **over nasadenie** cez GitHub Actions API a skontroluj, že workflow `Deploy portfolio to GitHub Pages` skončil so `success`.
3. Nakoniec over, že **live stránka** (GitHub Pages) vracia HTTP 200 a obsahuje očakávaný obsah.
3. Komunikuj po slovensky.

## Projekt
- Repo: `Samustang1/cizmar-photography` (verejné), vetva `main`.
- GitHub Pages sa nasadzuje z priečinka `docs/` (workflow `.github/workflows/deploy-pages.yml`).
- Live: `https://samustang1.github.io/cizmar-photography/`

## Štruktúra
- `docs/*.html` — viacstránkový web „Betón“: index, fotky (galéria; praca.html je presmerovanie), o-mne, sluzby, kontakt, ochrana-osobnych-udajov, podmienky-fotenia (hlavička/pätička sú v každom súbore)
- Fotenie trvá max 1 h, celkový čas a cena závisia od lokality (cesta)
- `docs/assets/css/beton.css`, `docs/assets/js/beton.js` — assety
- `fotky/<kategoria>/` — sem sa nahrávajú fotky; workflow spustí `tools/spracuj_fotky.py`, ktorý vytvorí `docs/assets/img/fotky/` a prepíše `docs/assets/js/photos.js` a commitne to ako github-actions[bot]
- `docs/assets/js/photos.js` — generovaný zoznam fotiek; ručne needitovať
- `archive/*` — staršie verzie (nepublikujú sa), posledná `archive/portfolio-v6-photofirst`
- `TEXTY-NA-PREPIS.md` — šablóna textov na prepis

## Poznámky
- Pred pushom spraviť `git pull --rebase`, workflow môže pridať vlastný commit so spracovanými fotkami.
- Cache-busting cez `?v=N` na CSS/JS; po zmene assetu zvýšiť `N`.
- Formulár: `docs/assets/js/nastavenia.js` (FORM_API, INSTAGRAM). Server je `server/` (Cloudflare Worker + D1 `cizmar-rezervacie` + Bird e-mail), nasadzuje `.github/workflows/deploy-worker.yml` (secrets CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, BIRD_API_KEY). Bez FORM_API ide formulár náhradne cez FormSubmit.
- Pri commite sa hlási `LF will be replaced by CRLF` — neškodné.
