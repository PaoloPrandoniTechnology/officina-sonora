// Genera la demo della dashboard per GitHub Pages in state\demo e, con --pubblica, la mette sul ramo gh-pages.
// Uso: node tools/demo.mjs [--pubblica]
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIBRERIA = process.env.OFS_LIBRERIA || 'E:\\Musica di sottofondo';
const FFMPEG = process.env.OFS_FFMPEG || 'E:\\MusicAI\\ffmpeg\\bin\\ffmpeg.exe';
const USCITA = join(BASE, 'state', 'demo');
const QUANTI_ESTRATTI = 8;

// Identificativi di account e di lavorazione: tolti o sostituiti
const TOLTI = new Set(['job_id', 'jobId', 'hash_audio', 'chat_id', 'message_id', 'telegram']);
export function ripulisci(v, numero) {
  if (Array.isArray(v)) return v.map((x) => ripulisci(x, numero));
  if (!v || typeof v !== 'object') {
    return typeof v === 'string' ? v.replace(/[A-Z]:\\+(?:[^\\"\n:]+\\+)+/gi, '') : v; // dei percorsi resta il nome del file
  }
  const n = Number.isInteger(v.numero_traccia) ? v.numero_traccia : numero;
  const out = {};
  for (const [k, x] of Object.entries(v)) {
    if (TOLTI.has(k)) continue;
    if (k === 'track_id') out[k] = String(n ?? 1);
    else if (k === 'account') out[k] = x ? '0'.repeat(32) : x;
    else if ((k === 'ib' || k === 'preferitiIb') && x && x.id) out[k] = { ...ripulisci(x, n), id: 1 };
    else out[k] = ripulisci(x, n);
  }
  return out;
}

const SOSPETTI = [
  ['indirizzo email', /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i], ['cartella utente', /[\\/]Users[\\/]+/i], ['percorso del PC', /\b[A-Z]:\\\\?(?:n8n|MusicAI|Musica)/i],
  ['chiave API', /AIza[\w-]{30}|\bgsk_\w{20}|\bsk-[\w-]{20}|\bcfut_\w{20}/], ['token', /Bearer [\w.-]{20}|\b\d{8,10}:[\w-]{35}\b/],
];
// testi: { nome: contenuto }; vietati: valori veri (identificativi, nome utente) che non devono comparire
export function controlla(testi, vietati = [], conPercorsi = true) {
  const trovati = [];
  for (const [nome, t] of Object.entries(testi)) {
    for (const [cosa, re] of SOSPETTI) if ((conPercorsi || cosa !== 'percorso del PC') && re.test(t)) trovati.push(`${nome}: ${cosa}`);
    for (const v of vietati) if (v && t.includes(v)) trovati.push(`${nome}: valore riservato`);
  }
  return trovati;
}

const leggi = (f) => readFileSync(f, 'utf8').replace(/^﻿/, '');
const json = (f, vuoto) => { try { return JSON.parse(leggi(f)); } catch { return vuoto; } };
function albero(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((v) => (v.isDirectory() ? albero(join(dir, v.name)) : [join(dir, v.name)]));
}
const pulito = (testo, file) => (file.endsWith('.jsonl')
  ? testo.split('\n').filter(Boolean).map((r) => JSON.stringify(ripulisci(JSON.parse(r)))).join('\n') + '\n'
  : JSON.stringify(ripulisci(JSON.parse(testo))));

function genera() {
  const ora = new Date();
  rmSync(USCITA, { recursive: true, force: true });
  mkdirSync(join(USCITA, 'audio-demo'), { recursive: true });
  const codice = {}, dati = {}, binari = {};
  const vietati = [process.env.USERNAME];

  // codice (già pubblico nella repo)
  for (const f of albero(join(BASE, 'gateway')).filter((f) => !f.includes('node_modules') && f.endsWith('.js'))) codice[`/app/gateway/${basename(f)}`] = leggi(f);
  for (const f of ['lib-messaggi.js', 'lib-apprendimento.js', ...readdirSync(join(BASE, 'src', 'compositore')).map((n) => `compositore/${n}`)]) codice[`/app/src/${f}`] = leggi(join(BASE, 'src', f));

  // configurazione
  for (const f of albero(join(BASE, 'config'))) {
    const nome = relative(BASE, f).replace(/\\/g, '/');
    if (nome.endsWith('telegram.json')) { vietati.push(String(json(f, {}).chat_id || '')); dati['/app/config/telegram.json'] = '{"chat_id":0}'; continue; }
    if (nome.endsWith('servizi.json')) vietati.push(...json(f, { testi: [] }).testi.map((s) => s.account));
    if (/\.jsonl?$/.test(nome)) dati[`/app/${nome}`] = pulito(leggi(f), nome);
    else if (nome.endsWith('.txt')) dati[`/app/${nome}`] = leggi(f);
  }

  // libreria
  const brani = [];
  for (const f of albero(LIBRERIA)) {
    if (!/\.(json|abc)$/.test(f) || basename(f) === 'feedback.json') continue;
    const virtuale = `/demo/libreria/${relative(LIBRERIA, f).replace(/\\/g, '/')}`;
    if (f.endsWith('.abc')) { dati[virtuale] = leggi(f); continue; }
    const meta = json(f, null);
    if (!meta) continue;
    if (meta.ibroadcast && meta.ibroadcast.track_id) vietati.push(String(meta.ibroadcast.track_id));
    dati[virtuale] = JSON.stringify(ripulisci(meta));
    if (meta.titolo) brani.push({ meta, mp3: f.replace(/json$/, 'mp3'), virtuale: virtuale.replace(/json$/, 'mp3'), scartato: virtuale.includes('/_scartati/') });
  }

  // estratti: i più recenti di raccolte e famiglie diverse, con la loro copertina
  const scelti = [], famiglie = new Set();
  for (const b of brani.filter((b) => !b.scartato && b.meta.copertina && existsSync(b.mp3)).sort((a, b) => String(b.meta.generato_il).localeCompare(String(a.meta.generato_il)))) {
    const k = relative(LIBRERIA, b.mp3).split(/[\\/]/).slice(0, 2).join('/');
    if (famiglie.has(k) || /floyd/i.test(k)) continue;
    famiglie.add(k); scelti.push(b);
    if (scelti.length === QUANTI_ESTRATTI) break;
  }
  const ffmpeg = (...a) => execFileSync(FFMPEG, ['-y', '-loglevel', 'error', ...a]);
  scelti.forEach((b, i) => {
    const grezzo = join(USCITA, 'audio-demo', 'grezzo.mp3'), jpg = join(USCITA, 'audio-demo', 'copertina.jpg');
    ffmpeg('-ss', '30', '-t', '30', '-i', b.mp3, '-map', '0:a', '-map_metadata', '-1', '-af', 'afade=t=in:d=1,afade=t=out:st=28:d=2', '-b:a', '96k', grezzo);
    ffmpeg('-i', b.mp3, '-an', '-frames:v', '1', '-vf', 'scale=400:400', jpg);
    ffmpeg('-i', grezzo, '-i', jpg, '-map', '0:a', '-map', '1:v', '-c', 'copy', '-id3v2_version', '3', '-metadata:s:v', 'comment=Cover (front)', join(USCITA, 'audio-demo', `${i + 1}.mp3`));
    rmSync(grezzo); rmSync(jpg);
    b.estratto = i + 1;
  });
  if (!scelti.length) throw new Error('nessun brano con copertina per gli estratti');
  brani.forEach((b, i) => { binari[b.virtuale] = b.estratto ? { url: `audio-demo/${b.estratto}.mp3` } : { url: `audio-demo/${(i % scelti.length) + 1}.mp3`, spoglio: true }; });

  // stato: copia ripulita dei soli archivi che la dashboard mostra; log ed errori sono inventati
  const stato = join(BASE, 'state');
  for (const n of ['parole.json', 'playlist.json', 'ricerca.json', 'score.json', 'memoria-composizione.json', 'riflessione.json', 'riepilogo.json', 'testi.json']) {
    if (existsSync(join(stato, n))) dati[`/app/state/${n}`] = pulito(leggi(join(stato, n)), n);
  }
  if (existsSync(join(stato, 'score-scartati'))) for (const n of readdirSync(join(stato, 'score-scartati'))) {
    const f = join(stato, 'score-scartati', n);
    dati[`/app/state/score-scartati/${n}`] = n.endsWith('.json') ? pulito(leggi(f), n) : leggi(f);
  }
  const vero = json(join(stato, 'state.json'), {});
  const coda = ripulisci(vero.queue || []).slice(0, 6);
  const [primo, ...resto] = coda.length ? coda : ripulisci(brani.slice(0, 4).map((b) => b.meta));
  dati['/app/state/state.json'] = JSON.stringify({ done: vero.done || brani.length, scartati: vero.scartati || 0, queue: resto, failed: [], uploadQueue: [], job: { id: 'demo', fase: 'audio', submittedAt: ora.getTime() - 90000, concept: primo } });
  const ib = json(join(stato, 'voti-ibroadcast.json'), {});
  dati['/app/state/voti-ibroadcast.json'] = JSON.stringify({ lastRun: ora.getTime(), tempoApplicati: [], ultimoEsito: ib.ultimoEsito, spazio: ib.spazio });
  const recenti = brani.filter((b) => !b.scartato && b.meta.generato_il).sort((a, b) => a.meta.generato_il.localeCompare(b.meta.generato_il)).slice(-60);
  dati['/app/state/tick.log'] = recenti.flatMap(({ meta, mp3 }) => {
    const t = meta.generato_il, f = basename(mp3);
    return [`${t} salvato ${f} (render ${meta.render_s || 250}s, durata richiesta ${meta.durata_s || 180}s)`, `${t} qualità ok: ${f}`, `${t} iBroadcast: caricato ${f}`];
  }).join('\n') + '\n';
  dati['/app/state/errori.jsonl'] = JSON.stringify({ ts: ora.toISOString(), key: 'esempio (demo): servizio di testo non raggiungibile, riprovo' }) + '\n';
  dati['/app/state/supervisore.log'] = `${ora.toISOString()} tutto regolare (demo)\n`;
  dati['/app/state/comandi.json'] = '{}';
  for (const f of ['watchdog.heartbeat', 'pipeline.lock']) dati[`/app/state/${f}`] = '';
  // chiavi finte: i servizi risultano configurati
  for (const s of json(join(BASE, 'config', 'servizi.json'), { testi: [] }).testi) dati[`/app/secrets/${s.chiave}.dpapi`] = 'demo';
  dati['/app/gateway/token.json'] = '{"refresh":"demo"}';
  for (const c of json(join(BASE, 'config', 'catalogo.json'), { categories: [] }).categories) {
    for (const l of c.lora || []) dati[`E:/MusicAI/YuE2 Studio/data/adapters/${l.name || l}/demo`] = '';
  }

  const guai = [...controlla(dati, vietati), ...controlla(codice, vietati, false)];
  if (guai.length) throw new Error(`dati riservati, demo non generata:\n${[...new Set(guai)].slice(0, 20).join('\n')}`);

  // sito
  writeFileSync(join(USCITA, 'dati.json'), JSON.stringify({ file: { __creata: ora.toISOString(), ...codice, ...dati }, binari }));
  for (const n of readdirSync(join(BASE, 'gateway')).filter((n) => /\.(css|js)$/.test(n))) cpSync(join(BASE, 'gateway', n), join(USCITA, n));
  const perBrowser = createRequire(import.meta.url)('../gateway/score.js').perBrowser();
  writeFileSync(join(USCITA, 'abc.js'), perBrowser);
  const script = [];
  const html = leggi(join(BASE, 'gateway', 'dashboard.html'))
    .replace(/<script src="\/([\w-]+\.js)"><\/script>\r?\n?/g, (_, s) => { script.push(s); return ''; })
    .replace(/href="\/([\w-]+\.css)"/g, 'href="$1"')
    .replace('Raggiungibile solo da questo PC', 'Demo pubblica: dati di esempio')
    .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob:">`)
    .replace('</body>', `<script>window.DEMO_SCRIPT = ${JSON.stringify(script)};</script>\n<script src="demo-server.js"></script>\n<script src="demo-boot.js"></script>\n</body>`);
  writeFileSync(join(USCITA, 'index.html'), html);
  for (const [da, a] of [['server.js', 'demo-server.js'], ['boot.js', 'demo-boot.js'], ['sw.js', 'sw.js']]) cpSync(join(BASE, 'tools', 'demo', da), join(USCITA, a));
  writeFileSync(join(USCITA, '.nojekyll'), '');
  const peso = albero(USCITA).reduce((a, f) => a + statSync(f).size, 0);
  console.log(`demo generata in state\\demo: ${brani.length} brani, ${scelti.length} estratti, ${(peso / 1e6).toFixed(1)} MB`);
}

// Il ramo gh-pages ha un solo commit, rifatto a ogni pubblicazione
function pubblica() {
  const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();
  const origine = git(BASE, 'remote', 'get-url', 'origin');
  const dir = mkdtempSync(join(tmpdir(), 'os-demo-'));
  try {
    cpSync(USCITA, dir, { recursive: true });
    git(dir, 'init', '-q', '-b', 'gh-pages');
    for (const k of ['user.name', 'user.email']) git(dir, 'config', k, git(BASE, 'config', k));
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', 'Demo della dashboard');
    git(dir, 'push', '-q', '-f', origine, 'gh-pages');
  } finally { rmSync(dir, { recursive: true, force: true }); }
  console.log('pubblicata sul ramo gh-pages');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === join(process.argv[1])) {
  genera();
  if (process.argv.includes('--pubblica')) pubblica();
}
