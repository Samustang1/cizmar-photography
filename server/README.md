# Formulár s databázou (Cloudflare Worker + D1 + Bird)

Formulár na stránke Kontakt posiela dopyty na malý server (Cloudflare Worker), ktorý:

- uloží dopyt do databázy **D1 `cizmar-rezervacie`** (Cloudflare, západná Európa),
- pošle ti e-mail cez **Bird** s celým dopytom (stačí dať Odpovedať a ide to klientovi),
- chráni proti spamu (skryté pole + max. 5 správ za hodinu z jednej IP),
- každý deň zmaže dopyty staršie ako 1 rok (tak to sľubuje stránka Ochrana osobných údajov).

Kým server nie je nasadený, formulár funguje náhradne cez FormSubmit.

## Jednorazové nastavenie (3 kľúče)

Kľúče si vytvor a vlož sám. Sú to heslá k tvojim účtom, nikomu ich neposielaj.

1. **Cloudflare API token**
   dash.cloudflare.com → vpravo hore profil → **My Profile → API Tokens → Create Token**
   → šablóna **Edit Cloudflare Workers** → Continue → Create Token → skopíruj.
2. **Cloudflare Account ID**
   dash.cloudflare.com → **Workers & Pages** → vpravo **Account ID** → skopíruj.
3. **Bird API kľúč**
   bird.com/dashboard → **Platform tools → API keys → Create** (stačí oprávnenie na e-maily) → skopíruj.
   Začína sa `bk_eu1_` alebo `bk_us1_`.

Potom na GitHube: repo **cizmar-photography → Settings → Secrets and variables → Actions
→ New repository secret** a pridaj tri secrets s presne týmito názvami:

| Názov | Hodnota |
|---|---|
| `CLOUDFLARE_API_TOKEN` | token z bodu 1 |
| `CLOUDFLARE_ACCOUNT_ID` | ID z bodu 2 |
| `BIRD_API_KEY` | kľúč z bodu 3 |

Nakoniec **Actions → Deploy formulár (Cloudflare Worker) → Run workflow**.
Server dostane adresu `https://cizmar-formular.<tvoj-ucet>.workers.dev`.
Tú zapíš do `docs/assets/js/nastavenia.js`:

```js
window.FORM_API = "https://cizmar-formular.<tvoj-ucet>.workers.dev/dopyt";
```

## E-maily klientom

Bird bez vlastnej domény posiela len členom tvojho workspace (teda tebe), max. 50 za deň.
Na potvrdenie klientovi treba vlastnú doménu (napr. cizmarphoto.sk), overiť ju v Bird
a v `wrangler.toml` zmeniť `FROM_EMAIL` na adresu z nej. Potom server pošle aj klientovi
potvrdenie so zhrnutím a odkazom na podmienky.

## Kde vidím dopyty

- v e-maile (každý dopyt príde hneď),
- v Cloudflare: **Workers & Pages → D1 → cizmar-rezervacie → Console**:
  `SELECT * FROM dopyty ORDER BY id DESC;`
