// Configurazione centrale del sito: modifica qui nome, record, social e contatti.
// I campi con TODO vanno compilati con i dati reali.

// Interruttori delle sezioni del sito.
// coaching: true → riappaiono pagina Coaching, menu, lista d'attesa e testi relativi.
export const FEATURES = {
  coaching: false,
};

// Colore d'accento: 'volt' (giallo-verde acido) oppure 'fuoco' (rosso-arancio).
export const THEME: { accent: 'volt' | 'fuoco' } = {
  accent: 'volt',
};

export const SITE = {
  name: 'Giuseppe Bifulco',
  shortName: 'GB',
  title: FEATURES.coaching ? 'Giuseppe Bifulco · Powerlifter & Coaching' : 'Giuseppe Bifulco · Powerlifter',
  description: FEATURES.coaching
    ? 'Atleta di powerlifting e personal trainer in formazione. Allenamenti, gare e un coaching sulla forza.'
    : 'Atleta di powerlifting: allenamenti, gare, risultati e tutto il percorso raccontato su Instagram, TikTok e YouTube.',
  // Indirizzo pubblico (anche in astro.config.mjs)
  url: 'https://giuseppebifulco.github.io',
  locale: 'it_IT',
  email: 'giuseppebifulco.fit994@gmail.com',
  // TODO: endpoint del modulo contatti (es. Formspree "https://formspree.io/f/xxxx").
  // Finché è vuoto il modulo mostra l'invito a scrivere via email.
  formEndpoint: '',
} as const;

export const NAV = [
  { label: 'Chi sono', href: '/chi-sono' },
  { label: 'Gare', href: '/gare' },
  ...(FEATURES.coaching ? [{ label: 'Coaching', href: '/coaching' }] : []),
  { label: 'Contenuti', href: '/contenuti' },
];

// Pulsante principale in alto a destra.
export const HEADER_CTA = FEATURES.coaching
  ? { label: 'Lista d’attesa', href: '/contatti' }
  : { label: 'Contattami', href: '/contatti' };

// Username del profilo OpenPowerlifting (openpowerlifting.org/u/<username>).
// I risultati vengono scaricati da lì con `npm run sync` (e prima di ogni build).
export const OPENPOWERLIFTING_USER = 'giuseppebifulco';

// Massimali (kg), allineati alla bio Instagram. null = usa il migliore in gara (calcolato in automatico).
// Se un valore in gara supera quello qui, vince comunque il più alto.
export const PR_MANUALI: { squat: number | null; panca: number | null; stacco: number | null } = {
  squat: 162.5,
  panca: 92.5,
  stacco: 190,
};

// Vuoto = ricavato in automatico dall'ultima gara.
export const ATHLETE = {
  categoria: '-93 kg',
  federazioni: ['FIPL', 'FIPE'], // federazioni in cui gareggi (testo libero)
  // Frase del canale YouTube: usata in Chi sono.
  motto: 'Il mio primo anno di powerlifting, senza filtri: allenamenti, PR e gare FIPL.',
  // Obiettivo attuale (bio Instagram).
  obiettivo: '1ª gara FIPL di panca: gennaio 2027',
};

// Canale YouTube: gli ultimi Shorts vengono scaricati con `npm run sync` (e prima di ogni build).
export const YOUTUBE = {
  channelId: 'UCWxqyCwaXgZvvefc2sJoRnA',
  shorts: 6, // quanti Shorts mostrare in home
};

// Link aggregatore (bio Instagram).
export const LINKTREE = 'https://linktr.ee/giuseppebifulco.fit';

// Formazione: Corso Istruttori AIF 2027, edizione di Lodi Vecchio (PalaFipl).
// Lo stato si aggiorna da solo in base alle date; quando hai il diploma metti diplomato: true.
export const FORMAZIONE = {
  ente: 'Accademia Italiana Forza',
  sigla: 'AIF',
  corso: 'Corso Istruttori AIF',
  diploma: 'Diploma riconosciuto CSEN – CONI',
  sede: 'PalaFipl, Lodi Vecchio (LO)',
  periodo: 'febbraio – aprile 2027',
  inizio: '2027-02-27',
  fine: '2027-04-18', // giornata d'esame
  diplomato: false,
};

// Seminari e workshop (attestati di partecipazione): formazione continua, NON titoli abilitanti.
// Per aggiungerne uno: copia un blocco e cambia i dati (data AAAA-MM-GG).
export const SEMINARI = [
  {
    titolo: 'Workshop Powerlifting “Dalla teoria al bilanciere”',
    ente: 'CSEN · Settore Nazionale Powerlifting',
    data: '2026-12-12',
    attestato: 'Attestato di partecipazione',
  },
];

/** Stato della formazione calcolato al momento della build. */
export function statoFormazione(oggi = new Date()) {
  if (FORMAZIONE.diplomato) return 'Diplomato';
  const d = oggi.toISOString().slice(0, 10);
  // Prima del corso: se hai già seminari alle spalle la formazione è comunque partita.
  if (d < FORMAZIONE.inizio) return SEMINARI.some((x) => x.data <= d) ? 'Formazione continua' : 'Da febbraio 2027';
  if (d <= FORMAZIONE.fine) return 'In corso';
  return 'Esame sostenuto';
}

export const SOCIALS = [
  {
    label: 'Instagram',
    handle: '@giuseppe_bifulco_fit',
    href: 'https://www.instagram.com/giuseppe_bifulco_fit/',
    desc: 'Il percorso settimana per settimana. In evidenza: Gare, Squat, Panca, Stacco.',
  },
  {
    label: 'TikTok',
    handle: '@giuseppefit4',
    href: 'https://www.tiktok.com/@giuseppefit4',
    desc: 'Clip brevi: alzate, tecnica e vita da powerlifter.',
  },
  {
    label: 'YouTube',
    handle: '@giuseppe_fit',
    href: 'https://www.youtube.com/@giuseppe_fit',
    desc: 'Shorts: diario gara, settimane di scheda e tentativi di PR.',
  },
] as const;

// Numeri in formato italiano (162,5) come nella bio.
export const kg = (n: number | null | undefined) =>
  n == null ? '—' : n.toLocaleString('it-IT', { maximumFractionDigits: 1 });
