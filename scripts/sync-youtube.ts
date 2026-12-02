// Scarica gli ultimi Shorts dal feed RSS pubblico di YouTube (nessuna chiave API).
// Salva: src/data/youtube.json + miniature verticali in public/youtube/<id>.webp
// Le miniature sono copiate in locale: il sito non carica nulla da YouTube finché non si clicca.
// Uso: `node scripts/sync-youtube.ts` (errore se fallisce) · `--soft` (prima della build: tiene i dati esistenti)

import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { YOUTUBE } from '../src/config/site.ts';

const soft = process.argv.includes('--soft');
const dataFile = new URL('../src/data/youtube.json', import.meta.url);
const thumbDir = new URL('../public/youtube/', import.meta.url);
// Playlist "UUSH…" = solo gli Shorts del canale.
const feed = `https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH${YOUTUBE.channelId.slice(2)}`;
const UA = { 'User-Agent': 'personal-site-shorts-sync' };

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
const tag = (xml: string, re: RegExp) => decode(xml.match(re)?.[1] ?? '');

async function run() {
  const res = await fetch(feed, { headers: UA, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} dal feed`);
  const xml = await res.text();

  const shorts = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
    .map(([, e]) => {
      const titoloRaw = tag(e, /<title>([^<]*)<\/title>/);
      return {
        id: tag(e, /<yt:videoId>([^<]+)<\/yt:videoId>/),
        // Toglie gli hashtag (#shorts, #powerlifting…) ma non i numeri tipo "Diario gara #2".
        titolo: titoloRaw.replace(/#\p{L}[\p{L}\p{N}_]*/gu, '').replace(/\s{2,}/g, ' ').trim() || titoloRaw,
        pubblicato: tag(e, /<published>([^<]+)<\/published>/),
        views: Number(tag(e, /<media:statistics views="(\d+)"/)) || null,
      };
    })
    .filter((s) => s.id)
    .slice(0, YOUTUBE.shorts);

  if (!shorts.length) throw new Error('nessuno Short nel feed');

  // Miniature: oar2 = copertina verticale 1080x1920 degli Shorts (non documentata);
  // se manca, hqdefault (4:3 con bande laterali) con ritaglio centrale 9:16.
  await mkdir(thumbDir, { recursive: true });
  const get = async (url: string) => {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15_000) });
    return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
  };
  for (const s of shorts) {
    const buf = (await get(`https://i.ytimg.com/vi/${s.id}/oar2.jpg`)) ?? (await get(`https://i.ytimg.com/vi/${s.id}/hqdefault.jpg`));
    if (!buf) throw new Error(`miniatura ${s.id} non disponibile`);
    const { width = 480, height = 360 } = await sharp(buf).metadata();
    const w = Math.min(width, Math.round((height * 9) / 16));
    await sharp(buf)
      .extract({ left: Math.round((width - w) / 2), top: 0, width: w, height })
      .resize(360, 640)
      .webp({ quality: 78 })
      .toFile(new URL(`${s.id}.webp`, thumbDir).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  }
  // Rimuove miniature di Shorts non più in lista.
  const keep = new Set(shorts.map((s) => `${s.id}.webp`));
  for (const f of await readdir(thumbDir)) if (!keep.has(f)) await rm(new URL(f, thumbDir));

  const json = JSON.stringify(shorts, null, 2) + '\n';
  const prev = await readFile(dataFile, 'utf8').catch(() => '');
  if (prev === json) console.log(`[sync-youtube] nessuna novità (${shorts.length} Shorts).`);
  else {
    await writeFile(dataFile, json);
    console.log(`[sync-youtube] aggiornato: ${shorts.length} Shorts.`);
  }
}

try {
  await run();
} catch (err) {
  const msg = `[sync-youtube] ${(err as Error).message}`;
  if (soft) console.warn(`${msg} — mantengo i dati esistenti.`);
  else {
    console.error(msg);
    process.exit(1);
  }
}
