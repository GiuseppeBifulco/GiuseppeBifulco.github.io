// Scarica i risultati da OpenPowerlifting e li salva in src/data/openpowerlifting.csv.
// Uso: `npm run sync` (errore se il download fallisce)
//      `node scripts/sync-opl.ts --soft` (usato prima della build: se fallisce tiene il file esistente)
// Dati OpenPowerlifting: pubblico dominio — https://openpowerlifting.gitlab.io/opl-csv/

import { readFile, writeFile } from 'node:fs/promises';
import { OPENPOWERLIFTING_USER } from '../src/config/site.ts';

const soft = process.argv.includes('--soft');
const out = new URL('../src/data/openpowerlifting.csv', import.meta.url);
const url = `https://www.openpowerlifting.org/api/liftercsv/${encodeURIComponent(OPENPOWERLIFTING_USER)}`;

function fail(msg: string): never | void {
  if (soft) {
    console.warn(`[sync-opl] ${msg} — mantengo i dati esistenti.`);
    return;
  }
  console.error(`[sync-opl] ${msg}`);
  process.exit(1);
}

try {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'personal-site-results-sync' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    fail(`HTTP ${res.status} da ${url}`);
  } else {
    const csv = (await res.text()).replace(/\r\n/g, '\n').trim() + '\n';
    if (!csv.startsWith('Name,Sex,Event,')) {
      fail('risposta inattesa (non è il CSV di OpenPowerlifting)');
    } else {
      const prev = await readFile(out, 'utf8').catch(() => '');
      const rows = csv.trim().split('\n').length - 1;
      if (prev === csv) {
        console.log(`[sync-opl] nessuna novità (${rows} gare).`);
      } else {
        await writeFile(out, csv);
        console.log(`[sync-opl] aggiornato: ${rows} gare.`);
      }
    }
  }
} catch (err) {
  fail(`download non riuscito: ${(err as Error).message}`);
}
