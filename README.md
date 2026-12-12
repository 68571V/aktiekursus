# Aktier fra bunden – app

Et aktiekursus for begyndere bygget på **direkte instruktion** som installerbar mobil-app (PWA).

**Åbn appen:** https://68571v.github.io/aktiekursus/

## Installér på mobilen
- **iPhone:** Åbn linket i Safari, og vælg **Del → Føj til hjemmeskærm**.
- **Android:** Åbn linket i Chrome, og vælg **⋮ → Installer app**.

## Sådan virker den
Hver lektion: Mål → Repetition → Jeg viser → Stop og tjek → Vi gør det sammen → Du gør det selv → Tjek (80 % for at låse næste lektion op). Forkerte svar under øvelserne får en forklaring og stilles igen. Appen virker også offline, når den først er åbnet.

Svar og fremdrift gemmes kun på din enhed (localStorage). Knappen "Send mine svar til Claude" kopierer dem til personlig feedback.

## Filer
- `indhold.js` – alle lektioner og spørgsmål
- `app.js` – forløbet (direkte instruktion, retning, gemning)
- `styles.css`, `index.html`, `manifest.webmanifest`, `sw.js` (offline), `ikoner/`

Ændringer på `main` udgives automatisk på GitHub Pages via `.github/workflows/udgiv-app.yml`. Hæv `VERSION` i `sw.js`, når indholdet ændres.

Undervisning, ikke investeringsrådgivning. Skattetal er fra indkomståret 2026.
