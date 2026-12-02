# Sito · Giuseppe Bifulco — Powerlifting & Coaching

Astro 7 + Tailwind CSS v4 + TypeScript. Sito statico, nessun database.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Server di sviluppo su http://localhost:4321 |
| `npm run build` | Build di produzione in `dist/` |
| `npm run preview` | Anteprima della build |
| `npx astro check` | Controllo tipi |

## Sezione coaching (disattivata)

In `src/config/site.ts`: `FEATURES.coaching = false`. Con `true` tornano la pagina `/coaching` e la voce nel menu, insieme alla lista d'attesa, ai testi "PT in formazione" e alla sitemap. Finché è `false`, `/coaching` rimanda alla home.

## Dove modificare i contenuti

| Cosa | File |
|---|---|
| Nome, email, social, massimali (PR), categoria, formazione | `src/config/site.ts` |
| Gare (prossime e risultati) | `src/data/gare.json` |
| Colori e font | `src/styles/global.css` |
| Testi delle pagine | `src/pages/*.astro` |

### Risultati automatici (OpenPowerlifting)

- `npm run sync` scarica i risultati da `openpowerlifting.org/u/<OPENPOWERLIFTING_USER>` in `src/data/openpowerlifting.csv`.
- Lo stesso succede prima di ogni `npm run build`. Se il download non riesce, la build usa l'ultimo file salvato.
- `.github/workflows/sync-risultati.yml` controlla ogni giorno e fa un commit se ci sono novità. L'hosting ripubblica il sito da solo.
- I massimali (squat, panca, stacco e totale migliore, quest'ultimo solo da gare SBD) si calcolano dai risultati. `PR_MANUALI` in `site.ts` li sovrascrive.
- Le gare che mancano su OpenPowerlifting (es. FIPE/FIPL non ancora importate) si aggiungono a mano qui sotto. Se una gara manuale "completata" ha la stessa data di una su OpenPowerlifting, viene mostrata quella manuale.
- Dati OpenPowerlifting: pubblico dominio (https://openpowerlifting.gitlab.io/opl-csv/).

### Ultimi Shorts (YouTube)

- `npm run sync` scarica anche gli ultimi Shorts (`YOUTUBE` in `site.ts`), usando il feed RSS pubblico. Non serve nessuna chiave API.
- Dati in `src/data/youtube.json` e miniature in `public/youtube/`, salvate nel progetto: il sito non carica nulla da YouTube finché qualcuno non clicca su un video.
- Il workflow GitHub controlla due volte al giorno e ripubblica il sito se ci sono video nuovi.

### Aggiungere una gara (`src/data/gare.json`)

```json
{
  "id": "regionale-2027",
  "nome": "Campionato Regionale",
  "data": "2027-03-14",
  "luogo": "Napoli",
  "federazione": "FIPL",
  "categoria": "-83 kg",
  "stato": "completata",
  "squat": 180, "panca": 120, "stacco": 220,
  "piazzamento": "2°",
  "link": "https://youtube.com/..."
}
```
`stato`: `"prossima"` oppure `"completata"`. Il totale si calcola da solo.

### Aggiungere le foto
1. Metti la foto in `src/assets/` (es. `hero.jpg`).
2. In `src/pages/index.astro` sostituisci il blocco "Spazio foto" con:
   ```astro
   ---
   import { Image } from 'astro:assets';
   import hero from '../assets/hero.jpg';
   ---
   <Image src={hero} alt="Giuseppe durante uno squat" class="aspect-[4/5] rounded-3xl object-cover" />
   ```
   Astro la ottimizza in automatico (WebP/AVIF, dimensioni).

## TODO prima di andare online
- Dominio reale in `astro.config.mjs` e `src/config/site.ts`
- Email, link social, massimali, categoria/federazione in `src/config/site.ts`
- La tua storia in `src/pages/chi-sono.astro`
- Endpoint modulo contatti (`formEndpoint`, es. Formspree) + pagina privacy policy
- Immagine per anteprime social (1200x630)
