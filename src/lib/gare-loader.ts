// Loader per la collezione "gare": unisce
//  1. src/data/openpowerlifting.csv  → risultati scaricati in automatico (npm run sync)
//  2. src/data/gare.json             → gare inserite a mano (prossime gare, gare non ancora su OpenPowerlifting)
// Se una gara manuale "completata" ha la stessa data di una di OpenPowerlifting, vince quella manuale.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { Loader } from 'astro/loaders';

const CSV = 'src/data/openpowerlifting.csv';
const JSON_FILE = 'src/data/gare.json';

/** Parser CSV minimale (gestisce campi tra virgolette). */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const [header = [], ...data] = rows;
  return data.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const num = (v: string) => (v === '' || Number.isNaN(Number(v)) ? null : Number(v));
// In OpenPowerlifting un valore negativo = alzata nulla; il "Best3" è sempre >= 0.
const best = (v: string) => { const n = num(v); return n != null && n > 0 ? n : null; };

const classe = (wc: string) => (!wc ? undefined : wc.endsWith('+') ? `+${wc.slice(0, -1)} kg` : `-${wc} kg`);

const FED: Record<string, string> = { 'Italy-UA': 'Indipendente' };

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function fromOpl(r: Record<string, string>) {
  return {
    id: `opl-${r.Date}-${slug(r.MeetName)}`,
    data: {
      nome: r.MeetName,
      data: r.Date || null,
      luogo: r.MeetTown || r.MeetCountry || undefined,
      federazione: FED[r.Federation] ?? r.Federation,
      categoria: classe(r.WeightClassKg),
      divisione: r.Division || undefined,
      evento: r.Event || undefined,
      equipaggiamento: r.Equipment || undefined,
      peso: num(r.BodyweightKg),
      stato: 'completata',
      squat: best(r.Best3SquatKg),
      panca: best(r.Best3BenchKg),
      stacco: best(r.Best3DeadliftKg),
      totale: best(r.TotalKg),
      piazzamento: r.Place ? (/^\d+$/.test(r.Place) ? `${r.Place}°` : r.Place) : undefined,
      dots: num(r.Dots),
      fonte: 'openpowerlifting',
    },
  };
}

export function gareLoader(): Loader {
  return {
    name: 'gare-loader',
    async load({ store, parseData, logger, watcher, config }) {
      const abs = (p: string) => fileURLToPath(new URL(p, config.root));

      async function sync() {
        const csv = await readFile(abs(CSV), 'utf8').catch(() => '');
        const opl = parseCsv(csv).map(fromOpl);

        const manualRaw = JSON.parse(await readFile(abs(JSON_FILE), 'utf8').catch(() => '[]')) as Array<
          Record<string, unknown> & { id: string }
        >;
        const manual = manualRaw.map(({ id, ...data }) => ({
          id,
          data: { fonte: 'manuale', ...data } as Record<string, unknown>,
        }));
        const dateManuali = new Set(
          manual.filter((m) => m.data.stato === 'completata' && m.data.data).map((m) => m.data.data),
        );

        store.clear();
        for (const entry of [...opl.filter((o) => !dateManuali.has(o.data.data)), ...manual]) {
          const data = await parseData({ id: entry.id, data: entry.data });
          store.set({ id: entry.id, data });
        }
        logger.info(`${opl.length} gare da OpenPowerlifting, ${manual.length} manuali`);
      }

      await sync();

      // In sviluppo: ricarica quando cambiano i file dati.
      watcher?.add([abs(CSV), abs(JSON_FILE)]);
      watcher?.on('change', async (p) => {
        if ([abs(CSV), abs(JSON_FILE)].includes(p)) await sync();
      });
    },
  };
}
