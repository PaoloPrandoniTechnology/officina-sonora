// ---- Libreria condivisa: viene incollata in testa a ogni blocco dal build-workflow.mjs ----
const fs = require('fs');
const path = require('path');
const http = require('http');

// Confinamento: i blocchi possono scrivere solo nelle cartelle del progetto
const ZONE_SCRITTURA = ['E:\\Musica di sottofondo', 'E:\\n8n\\officina-sonora'].map((p) => p.toLowerCase());
if (!fs.__osGuard) {
  const dentro = (p) => {
    const abs = path.resolve(String(p)).toLowerCase();
    return ZONE_SCRITTURA.some((z) => abs === z || abs.startsWith(z + path.sep));
  };
  for (const nome of ['writeFileSync', 'appendFileSync', 'renameSync', 'mkdirSync', 'unlinkSync', 'rmSync', 'copyFileSync']) {
    const originale = fs[nome];
    fs[nome] = function (...args) {
      const destinazioni = nome === 'renameSync' || nome === 'copyFileSync' ? [args[1]] : [args[0]];
      for (const d of destinazioni) {
        if (!dentro(d)) throw new Error(`scrittura fuori dalle cartelle del progetto bloccata: ${d}`);
      }
      return originale.apply(this, args);
    };
  }
  fs.__osGuard = true;
}
// Lettura: le cartelle dei segreti e del gateway non sono leggibili dai blocchi
const LETTURA_VIETATA = ['E:\\n8n\\officina-sonora\\secrets', 'E:\\n8n\\officina-sonora\\gateway'].map((p) => p.toLowerCase());
if (!fs.__osReadGuard) {
  const letturaOriginale = fs.readFileSync;
  fs.readFileSync = function (p, ...args) {
    if (typeof p === 'string' && LETTURA_VIETATA.some((z) => path.resolve(p).toLowerCase().startsWith(z))) {
      throw new Error(`lettura bloccata: ${p}`);
    }
    return letturaOriginale.call(this, p, ...args);
  };
  fs.__osReadGuard = true;
}

const CFG = {
  root: 'E:\\Musica di sottofondo',
  dir: 'E:\\n8n\\officina-sonora',
  llm: 'http://127.0.0.1:1234/v1',
  llmModel: 'google/gemma-4-e4b',
  yue: 'http://127.0.0.1:18087',
  maxAttempts: 3,
  jobTimeoutMs: 4 * 3600 * 1000,
  resultFailsMax: 5,
  reviewEvery: 5,
  durMin: 120,
  durMax: 270,
  durDefault: 180,
  // i generi stanno in config\catalogo.json (dalla dashboard o da Telegram): senza catalogo non si produce
  categories: [],
  // raccolte: cartella della libreria e prefisso di playlist e tag. Lingue: per i generi con testo cantato
  raccolte: [{ nome: 'Sottofondo', playlist: 'Musica' }],
  lingue: [{ codice: 'it', nome: 'Italiano', en: 'Italian', id3: 'ita' }, { codice: 'en', nome: 'Inglese', en: 'English', id3: 'eng' }],
  tipi: ['ambient-pad', 'ambient-profondo', 'melodico-dolce', 'drone-spaziale', 'ritmico-leggero', 'ritmico-energico'],
  // Strutture: sezioni in ordine. Ogni categoria ne usa solo alcune.
  strutture: {
    piatto: ['[intro]', '[verse]', '[bridge]', '[verse]', '[outro]'],
    onda: ['[intro]', '[verse]', '[chorus]', '[verse]', '[bridge]', '[chorus]', '[outro]'],
    arco: ['[intro]', '[verse]', '[pre-chorus]', '[chorus]', '[verse]', '[bridge]', '[chorus]', '[outro]'],
    crescendo: ['[intro]', '[verse]', '[verse]', '[pre-chorus]', '[chorus]', '[bridge]', '[pre-chorus]', '[chorus]', '[outro]'],
    loop: ['[intro]', '[verse]', '[chorus]', '[verse]', '[bridge]', '[verse]', '[chorus]', '[chorus]', '[outro]'],
  },
  // solo i tag che la LoRA strumentale conosce
  sections: ['[intro]', '[verse]', '[pre-chorus]', '[chorus]', '[bridge]', '[outro]'],
  artista: 'Officina Sonora',
};
CFG.stateFile = path.join(CFG.dir, 'state', 'state.json');
CFG.logFile = path.join(CFG.dir, 'state', 'tick.log');
CFG.guidanceFile = path.join(CFG.dir, 'config', 'guidance.json');
CFG.historyDir = path.join(CFG.dir, 'config', 'history');
CFG.ffmpeg = 'E:\\MusicAI\\ffmpeg\\bin\\ffmpeg.exe';
CFG.scartati = path.join(CFG.root, '_scartati');
CFG.catalogoFile = path.join(CFG.dir, 'config', 'catalogo.json');
CFG.telegramFile = path.join(CFG.dir, 'config', 'telegram.json');
CFG.errorsFile = path.join(CFG.dir, 'state', 'errori.jsonl');
// Categorie, tipi, strutture e artista sono nel catalogo modificabile (anche da Telegram)
(function caricaCatalogo() {
  try {
    const c = JSON.parse(fs.readFileSync(CFG.catalogoFile, 'utf8'));
    for (const k of ['artista', 'categories', 'raccolte', 'lingue', 'strutture', 'tag_extra', 'tassonomia']) if (c[k] !== undefined) CFG[k] = c[k];
    // i tipi sono oggetti {name, palette}; nel resto del codice servono i nomi
    if (c.tipi) {
      CFG.tipiPalette = Object.fromEntries(c.tipi.map((t) => [typeof t === 'string' ? t : t.name, typeof t === 'string' ? '' : t.palette]));
      CFG.tipi = Object.keys(CFG.tipiPalette);
    }
  } catch (e) { /* catalogo assente: restano i default del codice */ }
})();

// Parametri modificabili dalla dashboard (config/parametri.json) e comandi di produzione (state/comandi.json).
// Ogni valore e' accettato solo entro i limiti: un valore fuori scala viene ignorato e resta quello di default.
const LIMITI_PARAMETRI = {
  durMin: [60, 240], durMax: [120, 600], durDefault: [60, 600],
  maxAttempts: [1, 10], reviewEvery: [1, 50],
  pesoVoto: [0, 1000], minVotiAffidabili: [1, 20], maxEsperimenti: [0, 10],
  esplorazione: [0, 2], durataEsperimentoBrani: [1, 100],
  qcSilenzioDb: [-80, -20], qcSilenzioFrazione: [0.1, 1], qcDurataMin: [0.5, 1], qcDurataMax: [1, 2],
};
(function caricaParametri() {
  const p = readJsonSafe(path.join(CFG.dir, 'config', 'parametri.json'), {});
  for (const [k, [min, max]] of Object.entries(LIMITI_PARAMETRI)) {
    if (typeof p[k] === 'number' && p[k] >= min && p[k] <= max) CFG[k] = p[k];
  }
  // Generi: peso (0..5) e attivo (true/false) per nome di categoria
  CFG.generiOverride = {};
  for (const [nome, v] of Object.entries(p.generi || {})) {
    if (!v || typeof v !== 'object') continue;
    const peso = typeof v.peso === 'number' && v.peso >= 0 && v.peso <= 5 ? v.peso : 1;
    // Direttive scritte dal produttore per questo genere (in inglese se tradotte), massimo 10
    const direttive = (Array.isArray(v.note) ? v.note : [])
      .map((n) => String((n && (n.inglese || n.testo)) || '').trim()).filter(Boolean).slice(0, 10);
    CFG.generiOverride[nome] = { peso, attivo: v.attivo !== false, direttive };
  }
  CFG.comandi = readJsonSafe(path.join(CFG.dir, 'state', 'comandi.json'), {});
})();

// Scrittura atomica: file temporaneo e rinomina. Su Windows la rinomina fallisce per un istante se il file
// è aperto da un altro processo (antivirus, dashboard): si riprova.
function scriviAtomico(file, testo) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, testo);
  for (let i = 0; ; i++) {
    try { return fs.renameSync(tmp, file); } catch (e) {
      if (i >= 40 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
      const fine = Date.now() + 25;
      while (Date.now() < fine); // i blocchi sono sincroni: attesa breve
    }
  }
}

// Aggiorna state\comandi.json: null/false/undefined rimuovono la chiave. Scrittura atomica.
function aggiornaComandi(patch) {
  const file = path.join(CFG.dir, 'state', 'comandi.json');
  const cur = readJsonSafe(file, {});
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined || v === false) delete cur[k];
    else cur[k] = v;
  }
  scriviAtomico(file, JSON.stringify(cur, null, 2));
  CFG.comandi = cur;
}

const DEFAULT_GUIDANCE = {
  versione: 1,
  style_extra: [], // parole per tutti i generi
  stile_generi: {}, // categoria -> parole solo per quel genere
  style_avoid: [], // blocchi tolti dallo stile di tutti i generi
  blocchi_generi: {}, // categoria -> { aggiunti, esclusi } scelti dalla dashboard
  durata_hint: {}, // categoria -> 'min-max' secondi; senza, vale la durata scritta nel genere
  bpm_range: {},
  struttura_pref: {},
  note: 'linee guida iniziali',
  aggiornato: null,
};

function log(msg) {
  fs.mkdirSync(path.dirname(CFG.logFile), { recursive: true });
  const ts = new Date().toISOString();
  // Rotazione: oltre 5 MB il log corrente viene archiviato (si tiene solo l'ultimo archivio)
  try {
    if (fs.statSync(CFG.logFile).size > 5 * 1024 * 1024) fs.renameSync(CFG.logFile, CFG.logFile + '.1');
  } catch (e) { /* log non ancora creato */ }
  try {
    if (fs.statSync(CFG.errorsFile).size > 2 * 1024 * 1024) fs.renameSync(CFG.errorsFile, CFG.errorsFile + '.1');
  } catch (e) { /* file non ancora creato */ }
  fs.appendFileSync(CFG.logFile, `${ts} ${msg}\n`);
  // Gli errori vengono anche registrati a parte: il bot Telegram avvisa quando si ripetono
  if (/fallit|errore|non riuscit|non valid|rifiutat|non raggiungibile|non attivo|scartat/i.test(msg)) {
    const key = msg.replace(/[0-9a-f]{12,}|\d+(\.\d+)?/gi, '#').slice(0, 160);
    fs.appendFileSync(CFG.errorsFile, JSON.stringify({ ts, key }) + '\n');
  }
}

function readJsonSafe(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return fallback;
  }
}

function loadState() {
  let s = readJsonSafe(CFG.stateFile, null);
  if (!s && fs.existsSync(CFG.stateFile)) {
    // illeggibile: se ne tiene una copia invece di sovrascriverlo con uno stato vuoto
    fs.copyFileSync(CFG.stateFile, `${CFG.stateFile}.${Date.now()}.corrotto`);
    log('errore: state.json non leggibile, copia messa da parte e stato ricreato');
  }
  s = s || {};
  return { cursor: 0, queue: [], job: null, done: 0, failed: [], recent: [], lastReview: 0, ...s };
}

function saveState(s) {
  fs.mkdirSync(path.dirname(CFG.stateFile), { recursive: true });
  scriviAtomico(CFG.stateFile, JSON.stringify(s, null, 2));
}

// Lock contro esecuzioni sovrapposte: un file con token. Scade dopo maxMs, cosi' un crash non blocca per sempre.
const LOCK_MAX_MS = 15 * 60 * 1000;
function lockFile(nome) {
  return path.join(CFG.dir, 'state', nome + '.lock');
}
function acquireLock(nome, maxMs = LOCK_MAX_MS) {
  const file = lockFile(nome);
  const token = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  for (let giro = 0; giro < 2; giro++) {
    try {
      fs.writeFileSync(file, JSON.stringify({ token, creato: new Date().toISOString() }), { flag: 'wx' });
      return token;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let eta;
      try { eta = Date.now() - fs.statSync(file).mtimeMs; } catch (e2) { continue; } // rilasciato nel frattempo: riprova
      if (eta < maxMs) return null; // occupato da un'altra esecuzione
      try { fs.unlinkSync(file); } catch (e3) { /* gia' rimosso */ }
    }
  }
  return null;
}
function releaseLock(nome, token) {
  const file = lockFile(nome);
  if (token && readJsonSafe(file, {}).token === token) fs.unlinkSync(file);
}
function lockOccupato(nome, maxMs = LOCK_MAX_MS) {
  try { return Date.now() - fs.statSync(lockFile(nome)).mtimeMs < maxMs; } catch (e) { return false; }
}

function readGuidance() {
  return readJsonSafe(CFG.guidanceFile, DEFAULT_GUIDANCE);
}
// Nuove linee guida: la versione precedente va nello storico, poi scrittura atomica
function scriviGuida(prossima, precedente) {
  fs.mkdirSync(CFG.historyDir, { recursive: true });
  fs.writeFileSync(path.join(CFG.historyDir, `guidance-v${precedente.versione}.json`), JSON.stringify(precedente, null, 2));
  scriviAtomico(CFG.guidanceFile, JSON.stringify(prossima, null, 2));
}

// Richiesta HTTP con modulo 'http' (la sandbox di n8n non ha fetch/URL).
// Ritorna {status, ok, headers, buf} senza lanciare su 4xx/5xx.
function req(method, url, { body, ms = 20000 } = {}) {
  return new Promise((resolve, reject) => {
    const m = /^http:\/\/([^:\/]+):(\d+)(\/.*)?$/.exec(url);
    if (!m) return reject(new Error(`URL non valido: ${url}`));
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const headers = data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {};
    const r = http.request(
      { hostname: m[1], port: Number(m[2]), path: m[3] || '/', method, headers, timeout: ms },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const code = res.statusCode;
          resolve({ status: code, ok: code >= 200 && code < 300, headers: res.headers, buf: Buffer.concat(chunks) });
        });
      }
    );
    r.on('timeout', () => r.destroy(new Error(`timeout ${ms}ms`)));
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

// Chiamate al gateway locale (token non presenti nei blocchi)
function gw(route, body) {
  return new Promise((resolve, reject) => {
    const data = Buffer.from(JSON.stringify(body || {}));
    const r = http.request({ hostname: '127.0.0.1', port: 5790, path: route, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': data.length }, timeout: 900000 }, (res) => {
      const ch = [];
      res.on('data', (c) => ch.push(c));
      res.on('end', () => {
        try { resolve({ status: res.statusCode, ...JSON.parse(Buffer.concat(ch).toString('utf8')) }); } catch (e) { reject(new Error('risposta gateway non valida')); }
      });
    });
    r.on('timeout', () => r.destroy(new Error('timeout gateway')));
    r.on('error', reject);
    r.write(data);
    r.end();
  });
}
// Upload di un brano: il gateway aggiunge l'autenticazione
function gwUpload(nome, buf) {
  return new Promise((resolve, reject) => {
    const r = http.request({ hostname: '127.0.0.1', port: 5790, path: '/ib/upload', method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': buf.length, 'x-file-name': nome }, timeout: 900000 }, (res) => {
      const ch = [];
      res.on('data', (c) => ch.push(c));
      res.on('end', () => {
        try { resolve({ status: res.statusCode, ...JSON.parse(Buffer.concat(ch).toString('utf8')) }); } catch (e) { reject(new Error('risposta gateway non valida')); }
      });
    });
    r.on('timeout', () => r.destroy(new Error('timeout gateway')));
    r.on('error', reject);
    r.write(buf);
    r.end();
  });
}

async function getJson(url, ms = 20000) {
  const r = await req('GET', url, { ms });
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status} ${url}`), { status: r.status });
  return JSON.parse(r.buf.toString('utf8'));
}

async function engineUp() {
  try {
    await getJson(`${CFG.yue}/health`, 5000);
    return true;
  } catch (e) {
    return false;
  }
}

// Il testo passa dal gateway: servizi cloud gratuiti in catena, poi gemma (gateway\testi.js).
// Se il gateway è spento si chiama direttamente il modello locale.
async function llmJson(system, user, maxTokens = 1200) {
  let r;
  try {
    r = await gw('/llm/chat', { system, user, maxTokens });
  } catch (e) {
    if (e.code !== 'ECONNREFUSED') throw e;
    log('gateway spento: chiedo direttamente al modello locale');
    llmJson.ultimo = { servizio: 'locale', modello: CFG.llmModel };
    return llmLocale(system, user, maxTokens);
  }
  if (!r.ok) throw new Error(r.error || `catena dei testi HTTP ${r.status}`);
  if (r.motivi && r.motivi.length) log(`servizi di testo non disponibili (${r.motivi.join('; ')}): ha risposto gemma`);
  else if (r.servizio !== 'locale') log(`testo scritto da ${r.servizio}`);
  llmJson.ultimo = { servizio: r.servizio, modello: r.modello, ms: r.ms }; // chi ha scritto: finisce nella scheda del brano
  return r.dati;
}

// Chiamata diretta al modello locale: ritorna il primo oggetto JSON presente nella risposta.
// gemma ragiona prima di rispondere e il ragionamento consuma max_tokens (visti circa 1500 token):
// al tetto per la risposta si aggiunge questo margine.
const RAGIONAMENTO_TOKEN = 6000;
async function llmLocale(system, user, maxTokens = 1200) {
  const r = await req('POST', `${CFG.llm}/chat/completions`, {
    ms: 600000,
    body: {
      model: CFG.llmModel,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      temperature: 0.8,
      max_tokens: maxTokens + RAGIONAMENTO_TOKEN,
    },
  });
  if (!r.ok) throw new Error(`LLM HTTP ${r.status}`);
  const scelta = JSON.parse(r.buf.toString('utf8')).choices[0];
  if (scelta.finish_reason === 'length') throw new Error('risposta del modello troncata (max_tokens)');
  const text = scelta.message.content || '';
  const a = text.indexOf('{');
  const b = text.lastIndexOf('}');
  if (a === -1 || b === -1) throw new Error('nessun JSON nella risposta del modello');
  return JSON.parse(text.slice(a, b + 1));
}

function slugify(s) {
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'brano';
}

function uniquePath(dir, base, ext) {
  let name = base;
  let i = 2;
  while (fs.existsSync(path.join(dir, name + ext))) name = `${base}-${i++}`;
  return path.join(dir, name + ext);
}

// ---- Genere: voce, raccolta, lingua. Nessun genere e' trattato per nome. ----
function genereDi(nome) { return (CFG.categories || []).find((x) => x.name === nome) || {}; }
// Tag e playlist creati dal sistema (di ogni raccolta): non sono voti dell'utente
function nostroNome(nome) {
  const raccolte = [{ playlist: 'Yoga' }, { playlist: 'Musica' }, ...(CFG.raccolte || [])];
  const n = String(nome || '').toLowerCase();
  // «officina - …» sono le playlist inviate dalla dashboard
  return /^(famiglia-|categoria-|energia-|struttura-|tipo-|officina - )/.test(n)
    || raccolte.some((r) => n === slugNome(r.playlist) || n.startsWith(`${String(r.playlist).toLowerCase()} - `));
}

// ---- Testi cantati: li scrive solo il gateway (state\parole.json); l'uso si segna in state.testiUsati ----
CFG.paroleFile = path.join(CFG.dir, 'state', 'parole.json');
function testiLiberi(cat, state) {
  const usati = (state || {}).testiUsati || {};
  return (readJsonSafe(CFG.paroleFile, {}).testi || [])
    .filter((t) => t.genere === cat.name && t.stato === 'approvato' && t.lingua === linguaDi(cat).codice && t.lyrics && !usati[t.id])
    .sort((a, b) => String(a.creato).localeCompare(String(b.creato)));
}
// Un genere cantato entra in produzione solo se le parole ci sono o se le puo' scrivere da solo
function generePronto(cat, state) {
  return voceDi(cat) !== 'testo' || cat.testi === 'auto' || testiLiberi(cat, state).length > 0;
}

// Cartella di un brano: radice / raccolta / famiglia / categoria / tipo
function cartellaBrano(categoria, tipo) {
  const c = genereDi(categoria);
  return path.join(CFG.root, raccoltaDi(c).nome, c.famiglia || 'generale', categoria || 'senza-categoria', tipo || 'senza-tipo');
}

// Slot deterministico: ruota su categoria, tipo e struttura, cosi' i brani sono variati.
function slotFor(cursor, guidance = DEFAULT_GUIDANCE) {
  const n = CFG.categories.length;
  const category = CFG.categories[cursor % n];
  const round = Math.floor(cursor / n);
  const allowed = (guidance.struttura_pref && guidance.struttura_pref[category.name]) || category.strutture;
  const structure = allowed[round % allowed.length];
  const tipo = CFG.tipi[round % CFG.tipi.length];
  return { category: { ...category, bpm: bpmRangeOf(guidance, category) }, tipo, struttura: structure, sezioni: CFG.strutture[structure] };
}

// Intervallo bpm "min-max" da guidance, o il default della categoria
function bpmRangeOf(guidance, category) {
  const m = /^(\d+)\s*-\s*(\d+)$/.exec((guidance.bpm_range || {})[category.name] || '');
  return m ? [Number(m[1]), Number(m[2])] : category.bpm;
}

function clampDur(v, tetto = CFG.durMax) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return CFG.durDefault;
  return Math.min(tetto, Math.max(CFG.durMin, n));
}

// Un genere che scrive la propria durata può superare il «Durata massima» generale (fino al limite del motore, 360 s)
function tettoDi(category) {
  const sua = /-\s*(\d+)\s*$/.exec(genereDi(category).durata || '');
  return Math.max(CFG.durMax, Math.min(360, sua ? Number(sua[1]) : 0));
}

// Intervallo "min-max" dal suggerimento di durata per categoria (default: intero range).
function durRange(guidance, category) {
  const h = (guidance.durata_hint || {})[category] || genereDi(category).durata;
  const m = /^(\d+)\s*-\s*(\d+)$/.exec(h || '');
  if (!m) return [CFG.durMin, CFG.durMax];
  const tetto = tettoDi(category);
  return [clampDur(m[1], tetto), clampDur(m[2], tetto)];
}

// ---- Richieste al motore: prima il solo score (lo scrive il modello), poi il render dell'audio ----
// Brani lunghi: un genere la cui durata minima è di almeno 270 s. Nei cantati la lunghezza delle parole non basta
function minimoLungo(category) {
  const sua = /^\s*(\d+)\s*-/.exec(genereDi(category).durata || '');
  return sua && Number(sua[1]) >= 270 ? Math.min(360, Number(sua[1])) : 0;
}

function richiestaBase(concept, adapters, seed) {
  return {
    style: concept.style,
    lyrics: concept.lyrics,
    cot: (concept.attempts || 0) >= 2 ? 'melody' : 'full', // full: score con melodia e accordi
    ...(adapters.length ? { adapters } : {}),
    seed,
  };
}

// Come nascono gli score (config\score.json, dalla dashboard) e score scelti a mano (state\score.json)
function confScore() { return readJsonSafe(path.join(CFG.dir, 'config', 'score.json'), {}); }
function archivioScore() { return readJsonSafe(path.join(CFG.dir, 'state', 'score.json'), {}); }

// Solo lo score, senza LoRA (agiscono sul render): un secondo di audio e un passo, il resto si butta
function corpoPiano(concept, seed, scrittura) {
  return {
    ...richiestaBase(concept, [], seed),
    duration: 1,
    steps: 1,
    semantic_sampling: { min_tokens: 1, max_tokens: 25 },
    // predefinito 6000 simboli, circa 6 minuti: oltre, il modello sta girando a vuoto
    ...(scrittura || { abc_sampling: { max_tokens: 6000 } }),
    output_format: 'mp3',
  };
}

// Render dell'audio. secondi = durata dello score, se nota: il motore non puo' chiudere prima del 90%.
function corpoRender(concept, adapters, seed, abc, secondi) {
  // 360 s: limite del motore. Si chiede piu' durata dello score, cosi' il brano si chiude da solo
  const durata = Math.min(360, secondi ? Math.ceil(secondi * 1.15) : Math.round(concept.durata_s * 1.2));
  const token = Math.min(9000, Math.round(durata * 25 * 1.2));
  // sotto questi secondi il motore non può chiudere: lo score, se nostro; il minimo del genere, nei cantati lunghi
  const minimo = secondi ? secondi * 0.9 : concept.testo ? minimoLungo(concept.categoria) * 0.9 : 0;
  return {
    ...richiestaBase(concept, adapters, seed),
    duration: durata,
    semantic_sampling: { max_tokens: token, ...(minimo ? { min_tokens: Math.floor(minimo * 25) } : {}) },
    ...(abc ? { abc } : { abc_sampling: { max_tokens: Math.max(512, token) } }),
    // WAV per il mastering; dopo un fallimento si chiede l'MP3, che ne puo' fare a meno
    output_format: concept.attempts ? 'mp3' : 'wav32',
  };
}

// Invia una richiesta al motore; ritorna l'id del job, o null se rifiutata
async function inviaSynth(body) {
  const r = await req('POST', `${CFG.yue}/synth`, { body, ms: 20000 });
  inviaSynth.ultimoStato = r.status;
  if (!r.ok) { log(`/synth rifiutato (HTTP ${r.status}): riprovo al prossimo giro`); return null; }
  return JSON.parse(r.buf.toString('utf8')).id;
}

const nuovoSeed = () => Math.floor(Math.random() * 2147483647);

// Rimette in coda il concept del job corrente, o lo scarta dopo maxAttempts tentativi.
function requeue(state, reason) {
  const c = state.job.concept;
  state.job = null;
  c.attempts = (c.attempts || 0) + 1;
  if (c.attempts >= CFG.maxAttempts) {
    state.failed.push({ titolo: c.titolo, categoria: c.categoria, tipo: c.tipo, motivo: reason, at: new Date().toISOString() });
    log(`scartato "${c.titolo}" dopo ${c.attempts} tentativi: ${reason}`);
  } else {
    state.queue.unshift(c);
    log(`riaccodo "${c.titolo}" (tentativo ${c.attempts}): ${reason}`);
  }
}

// Lo score ABC che il motore ha seguito, dalle parti JSON della risposta; null se assente.
function extractAbc(buf, ct) {
  const m = /boundary="?([^";]+)"?/i.exec(ct || '');
  if (!m) return null;
  // si leggono come testo solo le parti JSON: l'audio WAV pesa oltre 100 MB
  const sep = Buffer.from('--' + m[1]);
  for (let da = buf.indexOf(sep); da !== -1;) {
    const a = buf.indexOf(sep, da + sep.length);
    const parte = buf.subarray(da + sep.length, a === -1 ? buf.length : a);
    da = a;
    const i = parte.indexOf('\r\n\r\n');
    if (i === -1 || !/application\/json/i.test(parte.subarray(0, i).toString('utf8'))) continue;
    try {
      const abc = JSON.parse(parte.subarray(i + 4).toString('utf8').trim()).abc;
      if (abc) return abc;
    } catch (e) { /* parte JSON non valida */ }
  }
  return null;
}

// Estrae la traccia audio dalla risposta multipart del motore.
function extractAudio(buf, ct) {
  const m = /boundary="?([^";]+)"?/i.exec(ct || '');
  if (!m) return { data: buf, ext: 'mp3' };
  const sep = Buffer.from('--' + m[1]);
  const parts = [];
  let idx = buf.indexOf(sep);
  while (idx !== -1) {
    const start = idx + sep.length;
    const next = buf.indexOf(sep, start);
    parts.push(buf.subarray(start, next === -1 ? buf.length : next));
    idx = next;
  }
  for (const p of parts) {
    const hEnd = p.indexOf('\r\n\r\n');
    if (hEnd === -1) continue;
    const head = p.subarray(0, hEnd).toString('utf8').toLowerCase();
    if (!(head.includes('audio/') || head.includes('filename'))) continue;
    let data = p.subarray(hEnd + 4);
    if (data.length >= 2 && data[data.length - 2] === 13 && data[data.length - 1] === 10) data = data.subarray(0, -2);
    const ext = /flac/.test(head) ? 'flac' : /wav/.test(head) ? 'wav' : /ogg/.test(head) ? 'ogg' : 'mp3';
    return { data, ext };
  }
  throw new Error('nessuna traccia audio nella risposta');
}
