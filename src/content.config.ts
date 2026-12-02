import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { gareLoader } from './lib/gare-loader';

// Gare = risultati OpenPowerlifting (automatici) + src/data/gare.json (manuali).
const gare = defineCollection({
  loader: gareLoader(),
  schema: z.object({
    nome: z.string(),
    data: z.string().nullable(), // AAAA-MM-GG (o AAAA-MM), null se da definire
    dataFine: z.string().optional(), // ultimo giorno, per gare su più giorni
    luogo: z.string().optional(),
    federazione: z.string().optional(),
    categoria: z.string().optional(), // es. "-93 kg"
    divisione: z.string().optional(),
    evento: z.string().optional(), // SBD = powerlifting, B = solo panca, D = solo stacco…
    equipaggiamento: z.string().optional(), // Raw, Wraps, Single-ply…
    peso: z.number().nullable().optional(), // peso corporeo
    stato: z.enum(['prossima', 'completata']),
    squat: z.number().nullable().optional(),
    panca: z.number().nullable().optional(),
    stacco: z.number().nullable().optional(),
    totale: z.number().nullable().optional(),
    piazzamento: z.string().optional(),
    dots: z.number().nullable().optional(),
    link: z.url().optional(),
    note: z.string().optional(),
    fonte: z.enum(['openpowerlifting', 'manuale']).default('manuale'),
  }),
});

export const collections = { gare };
