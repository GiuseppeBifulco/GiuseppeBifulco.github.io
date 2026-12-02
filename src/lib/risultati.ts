// Calcoli sui risultati di gara: massimali, totale migliore, ultima categoria.
import { getCollection, type CollectionEntry } from 'astro:content';
import { PR_MANUALI, ATHLETE } from '../config/site';

export type Gara = CollectionEntry<'gare'>;

const EVENTI: Record<string, string> = {
  SBD: 'Powerlifting',
  S: 'Solo squat',
  B: 'Solo panca',
  D: 'Solo stacco',
  BD: 'Panca + stacco',
  SB: 'Squat + panca',
  SD: 'Squat + stacco',
};
export const evento = (e?: string) => (e ? EVENTI[e] ?? e : '');

/** Data in italiano. Accetta "AAAA-MM-GG" oppure solo "AAAA-MM" (mese da confermare). */
export function formatData(d: string | null | undefined, month: 'short' | 'long' = 'long') {
  if (!d) return 'Da definire';
  if (/^\d{4}-\d{2}$/.test(d)) {
    return new Date(`${d}-01`).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  }
  return new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month, year: 'numeric' });
}

/** Date della gara: singolo giorno oppure intervallo ("15–17 gennaio 2027"). */
export function formatGara(g: { data: string | null; dataFine?: string }, month: 'short' | 'long' = 'long') {
  if (!g.data || !g.dataFine || g.dataFine === g.data) return formatData(g.data, month);
  const a = new Date(g.data);
  const b = new Date(g.dataFine);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    const meseAnno = b.toLocaleDateString('it-IT', { month, year: 'numeric' });
    return `${a.getDate()}–${b.getDate()} ${meseAnno}`;
  }
  const da = a.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
  return `${da} – ${formatData(g.dataFine, 'short')}`;
}

/** Totale della gara: quello registrato, oppure la somma se ci sono tutte e tre le alzate. */
export const totaleGara = (g: Gara['data']) =>
  g.totale ?? (g.squat != null && g.panca != null && g.stacco != null ? g.squat + g.panca + g.stacco : null);

export async function getGare() {
  const tutte = await getCollection('gare');
  const byDate = (a: Gara, b: Gara) => (a.data.data ?? '9999').localeCompare(b.data.data ?? '9999');
  return {
    tutte,
    prossime: tutte.filter((g) => g.data.stato === 'prossima').sort(byDate),
    completate: tutte.filter((g) => g.data.stato === 'completata').sort(byDate).reverse(),
  };
}

const max = (vals: (number | null | undefined)[]) => {
  const n = vals.filter((v): v is number => v != null);
  return n.length ? Math.max(...n) : null;
};

export async function getPR() {
  const { completate } = await getGare();
  const d = completate.map((g) => g.data);
  const gara = {
    squat: max(d.map((g) => g.squat)),
    panca: max(d.map((g) => g.panca)),
    stacco: max(d.map((g) => g.stacco)),
  };
  const pick = (k: keyof typeof gara) => max([PR_MANUALI[k], gara[k]]);
  const squat = pick('squat');
  const panca = pick('panca');
  const stacco = pick('stacco');
  // Totale: quello di una gara completa (SBD) se esiste, altrimenti la somma dei tre PR.
  const totaleGare = max(d.filter((g) => !g.evento || g.evento === 'SBD').map(totaleGara));
  const somma = squat != null && panca != null && stacco != null ? squat + panca + stacco : null;
  const ultima = d[0];
  return {
    squat,
    panca,
    stacco,
    totale: totaleGare ?? somma,
    totaleDaGara: totaleGare != null,
    dots: max(d.map((g) => g.dots)),
    categoria: ATHLETE.categoria || ultima?.categoria || '',
    gareDisputate: d.length,
  };
}
