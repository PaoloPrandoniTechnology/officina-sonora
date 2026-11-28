// Gateway locale: unico processo che conosce i token (Telegram, iBroadcast).
// I blocchi di n8n chiamano questo servizio su 127.0.0.1 e non vedono mai i token.
// Avviato dal watchdog con i token nel proprio ambiente; non passano a n8n.
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { leggiStato } = require('./stato');
const { datiAnalisi, scadi } = require('./analisi');
const controllo = require('./controllo');
const voti = require('./voti');
const playlist = require('./playlist');
const score = require('./score');
const composizione = require('./composizione');
const andamento = require('./andamento');
const parole = require('./parole');
const generi = require('./generi');
const { crea: creaTesti, lms } = require('./testi');
const { ammessa } = require('./protezione');
const { scriviAtomico } = require('./disco');
const { copertinaDi } = require('./id3');
const libreria = require('./libreria');
const playlistIb = require('./playlist-ib');

// Un errore imprevisto resta scritto (il gateway parte senza finestra); il watchdog lo riavvia
process.on('uncaughtException', (e) => {
  try { fs.appendFileSync(path.join(__dirname, '..', 'state', 'gateway-errori.log'), `${new Date().toISOString()} ${e.stack}\n`); } catch (x) { /* nulla da fare */ }
  process.exit(1);
});
const STATICI = { '/dashboard': ['dashboard.html', 'text/html'], '/dashboard.css': ['dashboard.css', 'text/css'], '/dashboard.js': ['dashboard.js', 'text/javascript'],
  '/coda.js': ['coda.js', 'text/javascript'], '/lettore.js': ['lettore.js', 'text/javascript'], '/lettore.css': ['lettore.css', 'text/css'],
  '/score-pagina.js': ['score-pagina.js', 'text/javascript'], '/score-vista.js': ['score-vista.js', 'text/javascript'], '/ricerca-pagina.js': ['ricerca-pagina.js', 'text/javascript'], '/parole-modello.js': ['parole-modello.js', 'text/javascript'],
  '/parole-pagina.js': ['parole-pagina.js', 'text/javascript'], '/generi-editor.js': ['generi-editor.js', 'text/javascript'], '/parole.css': ['parole.css', 'text/css'], '/composizione-pagina.js': ['composizione-pagina.js', 'text/javascript'], '/composizione-editor.js': ['composizione-editor.js', 'text/javascript'], '/composizione-lettore.js': ['composizione-lettore.js', 'text/javascript'], '/composizione-banco.js': ['composizione-banco.js', 'text/javascript'], '/score.css': ['score.css', 'text/css'] };
const MAX_CORPO = 300 * 1024 * 1024;

const PORT = process.env.OFS_PORTA || 5790;
const TOKEN_FILE = path.join(__dirname, 'token.json');
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const IB_CLIENT = process.env.IBROADCAST_CLIENT_ID || '';
const TG_METODI = new Set(['sendMessage', 'getUpdates', 'answerCallbackQuery']);
const IB_MODI = new Set(['createtag', 'tagtracks', 'createplaylist', 'appendplaylist', 'updateplaylist', 'trash', 'empty_trash', 'ratetrack']);

let cache = { access: null, scadenza: 0 };

function leggiRefresh() {
  try { return JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8')).refresh; } catch (e) { return process.env.IBROADCAST_REFRESH || ''; }
}
function salvaRefresh(refresh) {
  scriviAtomico(TOKEN_FILE, JSON.stringify({ refresh, aggiornato: new Date().toISOString() }));
}

// Richiesta HTTPS generica: ritorna {status, json, buf}
function httpsReq(hostname, pathname, headers, body) {
  return new Promise((resolve, reject) => {
    const r = https.request({ hostname, path: pathname, method: 'POST', headers: { ...headers, 'Content-Length': body.length }, timeout: 900000 }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        let json = null;
        try { json = JSON.parse(buf.toString('utf8')); } catch (e) { /* non JSON */ }
        resolve({ status: res.statusCode, json, buf });
      });
    });
    r.on('timeout', () => r.destroy(new Error('timeout')));
    r.on('error', reject);
    r.write(body);
    r.end();
  });
}

async function accessToken() {
  if (cache.access && Date.now() < cache.scadenza - 60000) return cache.access;
  const refresh = leggiRefresh();
  if (!refresh || !IB_CLIENT) throw new Error('iBroadcast non configurato');
  const enc = (s) => encodeURIComponent(s).replace(/%20/g, '+');
  const body = Buffer.from(`grant_type=refresh_token&client_id=${enc(IB_CLIENT)}&refresh_token=${enc(refresh)}`);
  const r = await httpsReq('oauth.ibroadcast.com', '/token', { 'Content-Type': 'application/x-www-form-urlencoded' }, body);
  if (!r.json || !r.json.access_token) throw new Error(`refresh non valido (HTTP ${r.status}): ${r.json ? r.json.error : ''}`);
  // il refresh token ruota: il nuovo va salvato subito
  salvaRefresh(r.json.refresh_token || refresh);
  cache = { access: r.json.access_token, scadenza: Date.now() + (r.json.expires_in || 3600) * 1000 };
  return cache.access;
}

// Lettura della libreria (sola lettura): brani, playlist, tag e ascolti
async function ibLibrary() {
  const access = await accessToken();
  const body = Buffer.from(JSON.stringify({ client: 'officina-sonora', version: '1.0', device_name: 'officina-sonora', user_agent: 'officina-sonora', mode: 'library' }));
  const r = await httpsReq('library.ibroadcast.com', '/library', { 'Content-Type': 'application/json', 'User-Agent': 'officina-sonora', Authorization: 'Bearer ' + access }, body);
  return { status: r.status, json: r.json };
}

async function ibApi(mode, args) {
  if (!IB_MODI.has(mode)) throw new Error(`operazione non permessa: ${mode}`);
  const access = await accessToken();
  const body = Buffer.from(JSON.stringify({ client: 'officina-sonora', version: '1.0', device_name: 'officina-sonora', user_agent: 'officina-sonora', mode, ...args }));
  const r = await httpsReq('api.ibroadcast.com', `/${mode}`, { 'Content-Type': 'application/json', 'User-Agent': 'officina-sonora', Authorization: `Bearer ${access}` }, body);
  return { status: r.status, json: r.json };
}

function multipart(fields, fileName, fileData) {
  const boundary = '----gw' + Date.now().toString(16);
  const parts = [];
  for (const [k, v] of Object.entries(fields)) parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
  parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${fileName}"\r\nContent-Type: application/octet-stream\r\n\r\n`));
  parts.push(fileData);
  parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));
  return { body: Buffer.concat(parts), contentType: `multipart/form-data; boundary=${boundary}` };
}

async function upload(fileName, data) {
  const access = await accessToken();
  const m = multipart({ client: 'officina-sonora', version: '1.0', file_path: fileName, method: 'officina-sonora' }, fileName, data);
  const r = await httpsReq('upload.ibroadcast.com', '/', { 'Content-Type': m.contentType, Authorization: `Bearer ${access}` }, m.body);
  return { status: r.status, json: r.json };
}

async function telegram(method, body) {
  if (!TG_METODI.has(method)) throw new Error(`metodo Telegram non permesso: ${method}`);
  const data = Buffer.from(JSON.stringify(body || {}));
  const r = await httpsReq('api.telegram.org', `/bot${TG_TOKEN}/${method}`, { 'Content-Type': 'application/json' }, data);
  return r.json || { ok: false, status: r.status };
}

function leggiCorpo(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let n = 0;
    req.on('data', (c) => {
      n += c.length;
      if (n > MAX_CORPO) { reject(new Error('richiesta troppo grande')); req.destroy(); } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// Analisi PCM di un brano della libreria: livello, silenzi e clipping. Il decoder si carica solo qui.
const LIBRERIA = 'e:\\musica di sottofondo';
function inLibreria(file) {
  const abs = path.resolve(String(file || ''));
  if (!abs.toLowerCase().startsWith(LIBRERIA + path.sep)) throw new Error('file fuori dalla libreria');
  return abs;
}
const testi = creaTesti();
const schedeGeneri = generi.crea({ testi, brani: () => Object.fromEntries(datiAnalisi().generi.map((g) => [g.nome, g.brani])) });
const archivioParole = parole.crea({ testi });
// L'agente di ricerca scrive i descrittori approvati dalle stesse regole delle Linee guida
const agente = require('./ricerca').crea({
  testi,
  guida: {
    leggi(genere) {
      let b = {};
      try { b = (JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'guidance.json'), 'utf8')).blocchi_generi || {})[genere] || {}; } catch (e) { /* nessuna linea guida */ }
      return { aggiunti: b.aggiunti || [], esclusi: b.esclusi || [] };
    },
    async salva(genere, blocchi) {
      const r = await controllo.gestisci('/api/controllo/guida', { campo: 'blocchi', ambito: genere, ...blocchi });
      if (r.codice !== 200) throw new Error(r.corpo.error);
    },
  },
});
async function analizzaAudio(file) {
  const abs = inLibreria(file);
  const { MPEGDecoder } = require('mpg123-decoder');
  const dec = new MPEGDecoder();
  await dec.ready;
  try {
    const out = dec.decode(new Uint8Array(fs.readFileSync(abs)));
    const canali = out.channelData;
    const n = out.samplesDecoded;
    const blocco = Math.round(out.sampleRate * 0.5); // blocchi da mezzo secondo per cercare i silenzi
    let sommaQuadr = 0, picco = 0, clip = 0, blocchi = 0, silenziosi = 0, quadrBlocco = 0, contaBlocco = 0;
    for (let i = 0; i < n; i++) {
      let v = 0;
      for (let c = 0; c < canali.length; c++) v += canali[c][i];
      v /= canali.length;
      const a = Math.abs(v);
      if (a > picco) picco = a;
      if (a >= 0.999) clip++;
      sommaQuadr += v * v;
      quadrBlocco += v * v;
      contaBlocco++;
      if (contaBlocco === blocco || i === n - 1) {
        const db = 10 * Math.log10(quadrBlocco / contaBlocco + 1e-12);
        blocchi++;
        if (db < -50) silenziosi++;
        quadrBlocco = 0; contaBlocco = 0;
      }
    }
    const db = (x) => Math.round(10 * Math.log10(x + 1e-12) * 10) / 10;
    return {
      durata_s: Math.round(n / out.sampleRate),
      rms_db: db(sommaQuadr / Math.max(1, n)),
      picco_db: db(picco * picco),
      frazione_silenzio: blocchi ? silenziosi / blocchi : 0,
      frazione_clip: n ? clip / (n * canali.length) : 0,
    };
  } finally {
    dec.free();
  }
}

const server = http.createServer(async (req, res) => {
  const rispondi = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  try {
    if (req.socket.remoteAddress !== '127.0.0.1' && req.socket.remoteAddress !== '::ffff:127.0.0.1') return rispondi(403, { ok: false });
    if (!ammessa(req.method, req.headers)) return rispondi(403, { ok: false });
    // Dashboard (solo da questo PC)
    const pagina = req.url.split('?')[0];
    if (req.method === 'GET' && Object.hasOwn(STATICI, pagina)) {
      const [nome, tipo] = STATICI[pagina];
      const testo = fs.readFileSync(path.join(__dirname, nome));
      res.writeHead(200, { 'Content-Type': `${tipo}; charset=utf-8`, 'Cache-Control': 'no-store' });
      return res.end(testo);
    }
    if (req.method === 'GET' && req.url === '/api/stato') return rispondi(200, await leggiStato());
    if (req.method === 'GET' && req.url === '/api/dati') return rispondi(200, datiAnalisi());
    if (req.method === 'GET' && req.url === '/api/controllo') return rispondi(200, controllo.lettura());
    if (req.method === 'GET' && req.url.startsWith('/api/controllo/stile?')) {
      const q = new URL(req.url, 'http://localhost').searchParams;
      try { return rispondi(200, controllo.stile(q.get('genere'), Number(q.get('variante')) || 0)); }
      catch (e) { return rispondi(400, { error: e.message }); }
    }
    if (req.method === 'GET' && req.url === '/api/voti') return rispondi(200, voti.elenco(Date.now()));
    if (req.method === 'GET' && /^\/(audio\/brano|api\/brano|api\/copertina)\?/.test(req.url)) {
      const q = new URLSearchParams(req.url.slice(req.url.indexOf('?')));
      const n = q.get('n');
      if (!/^\d{1,9}$/.test(n || '')) return rispondi(400, { ok: false, error: 'numero di brano non valido' });
      if (req.url.startsWith('/audio/')) return voti.inviaAudio(req, res, Number(n), q.has('scarica'));
      if (req.url.startsWith('/api/brano')) {
        const b = voti.scheda(Number(n));
        return b ? rispondi(200, b) : rispondi(404, { ok: false, error: 'brano non trovato' });
      }
      const file = voti.audioDi(voti.trova(Number(n)));
      const img = file && /\.mp3$/.test(file) ? copertinaDi(file) : null;
      if (!img) return rispondi(404, { ok: false, error: 'copertina assente' });
      // la copertina di un brano può cambiare: il browser la tiene ma chiede ogni volta se è ancora quella
      const etag = '"' + Math.round(fs.statSync(file).mtimeMs) + '"';
      const intestazioni = { 'Content-Type': img.mime, 'Cache-Control': 'private, no-cache', ETag: etag, 'X-Content-Type-Options': 'nosniff' };
      if (req.headers['if-none-match'] === etag) { res.writeHead(304, intestazioni); return res.end(); }
      res.writeHead(200, intestazioni);
      return res.end(img.dati);
    }
    if (req.method === 'GET' && pagina === '/abc.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(score.perBrowser());
    }
    if (req.method === 'GET' && req.url === '/api/score') return rispondi(200, score.lettura());
    if (req.method === 'GET' && req.url === '/api/score/brani') return rispondi(200, score.brani());
    if (req.method === 'GET' && (pagina === '/api/score/brano' || pagina === '/api/score/scartato')) {
      const q = new URLSearchParams(req.url.slice(req.url.indexOf('?')));
      const d = pagina.endsWith('brano') ? score.brano(Number(q.get('n'))) : score.scartato(q.get('id'));
      return d ? rispondi(200, d) : rispondi(404, { ok: false, error: 'score non trovato' });
    }
    if (req.method === 'GET' && req.url === '/api/composizione') return rispondi(200, composizione.lettura());
    if (req.method === 'GET' && req.url === '/api/playlist') return rispondi(200, playlist.leggi());
    if (req.method === 'GET' && req.url === '/api/generi') return rispondi(200, schedeGeneri.lettura());
    if (req.method === 'GET' && req.url === '/api/parole') return rispondi(200, archivioParole.lettura());
    if (req.method === 'GET' && req.url === '/api/ricerca') return rispondi(200, agente.lettura());
    if (req.method === 'GET' && req.url.startsWith('/api/playlist/m3u?')) {
      const id = new URLSearchParams(req.url.slice(req.url.indexOf('?'))).get('id');
      const d = playlist.leggi();
      const p = id === 'preferiti' ? { nome: 'Brani che ti piacciono', brani: d.preferiti } : d.playlist.find((x) => x.id === id);
      if (!p) return rispondi(404, { ok: false, error: 'playlist non trovata' });
      res.writeHead(200, { 'Content-Type': 'audio/x-mpegurl; charset=utf-8', 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(p.nome)}.m3u8` });
      return res.end(playlist.m3u(voti.percorsi(p.brani)));
    }
    if (req.method === 'GET' && (req.url === '/api/andamento' || req.url.startsWith('/api/andamento?'))) {
      const q = new URLSearchParams(req.url.slice('/api/andamento'.length));
      return rispondi(200, andamento.leggi(Object.fromEntries(q)));
    }
    if (req.method !== 'POST') return rispondi(405, { ok: false });
    const corpo = await leggiCorpo(req);
    // Plancia di controllo: le scritture richiedono l'intestazione X-Controllo (un sito esterno non puo' inviarla)
    // /voto e' il voto da Telegram (blocco 8a): stessa validazione e stesso Storico
    const daTelegram = req.url === '/voto';
    if (daTelegram || req.url.startsWith('/api/controllo/')) {
      if (!daTelegram && req.headers['x-controllo'] !== '1') return rispondi(403, { ok: false, error: 'intestazione mancante' });
      let dati;
      try { dati = JSON.parse(corpo.toString('utf8') || '{}'); } catch (e) { return rispondi(400, { ok: false, error: 'JSON non valido' }); }
      const r = await controllo.gestisci(daTelegram ? '/api/controllo/voto' : req.url, dati);
      return rispondi(r.codice, r.corpo);
    }
    if (req.url === '/api/playlist/ibroadcast') {
      if (req.headers['x-controllo'] !== '1') return rispondi(403, { ok: false, error: 'intestazione mancante' });
      try {
        const { id } = JSON.parse(corpo.toString('utf8') || '{}');
        return rispondi(200, await playlistIb.invia(id, { schede: () => libreria.schede(process.env.OFS_LIBRERIA || 'E:\\Musica di sottofondo'), libreria: ibLibrary, chiama: ibApi }));
      } catch (e) { return rispondi(400, { ok: false, error: e.message }); }
    }
    const archivio = req.url.startsWith('/api/playlist/') ? [playlist, '/api/playlist/'] : req.url.startsWith('/api/score/') ? [score, '/api/score/']
      : req.url.startsWith('/api/composizione/') ? [composizione, '/api/composizione/'] : req.url.startsWith('/api/testi/') ? [testi, '/api/testi/']
      : req.url.startsWith('/api/generi/') ? [schedeGeneri, '/api/generi/'] : req.url.startsWith('/api/parole/') ? [archivioParole, '/api/parole/']
      : req.url.startsWith('/api/ricerca/') ? [agente, '/api/ricerca/'] : null;
    if (archivio) {
      if (req.headers['x-controllo'] !== '1') return rispondi(403, { ok: false, error: 'intestazione mancante' });
      try {
        const r = await archivio[0].gestisci(req.url.slice(archivio[1].length), JSON.parse(corpo.toString('utf8') || '{}'));
        if (archivio[0] === schedeGeneri || archivio[0] === agente) scadi();
        return rispondi(200, r);
      }
      catch (e) { return rispondi(400, { ok: false, error: e.message }); }
    }
    if (req.url === '/tg') {
      const { method, body } = JSON.parse(corpo.toString('utf8'));
      return rispondi(200, await telegram(method, body));
    }
    if (req.url === '/ib/api') {
      const { mode, args } = JSON.parse(corpo.toString('utf8'));
      return rispondi(200, await ibApi(mode, args || {}));
    }
    if (req.url === '/audio/analizza') {
      const { file } = JSON.parse(corpo.toString('utf8'));
      return rispondi(200, await analizzaAudio(file));
    }
    if (req.url === '/audio/master') {
      const { file, uscita } = JSON.parse(corpo.toString('utf8'));
      const sorgente = inLibreria(file);
      const destinazione = inLibreria(uscita);
      if (path.extname(sorgente).toLowerCase() !== '.wav' || path.extname(destinazione).toLowerCase() !== '.mp3') throw new Error('formati non ammessi');
      return rispondi(200, { ok: true, ...(await require('./master').master(sorgente, destinazione)) });
    }
    // Testi: servizi cloud in catena e, se non rispondono, gemma
    if (req.url === '/llm/chat') {
      const { system, user, maxTokens, solo } = JSON.parse(corpo.toString('utf8'));
      try { return rispondi(200, { ok: true, ...(await testi.chiedi({ system, user, maxTokens, solo })) }); }
      catch (e) { return rispondi(200, { ok: false, error: e.message }); }
    }
    // bozza di testo chiesta dalla produzione (generi cantati)
    if (req.url === '/parole/bozza') {
      const { genere, approvata } = JSON.parse(corpo.toString('utf8'));
      try { return rispondi(200, { ok: true, testo: await archivioParole.bozza({ genere, approvata }) }); }
      catch (e) { return rispondi(200, { ok: false, error: e.message }); }
    }
    // gemma e il motore audio non stanno insieme in 6 GB: si scarica prima di un render
    if (req.url === '/llm/scarica') return rispondi(200, await lms(['unload', '--all']));
    if (req.url === '/copertina') {
      const r = await require('./copertina').componi(JSON.parse(corpo.toString('utf8')));
      return rispondi(200, r ? { ok: true, jpeg: r.jpeg.toString('base64') } : { ok: false, error: 'nessuno sfondo per il genere' });
    }
    if (req.url === '/ib/library') {
      return rispondi(200, await ibLibrary());
    }
    if (req.url === '/ib/upload') {
      const nome = path.basename(String(req.headers['x-file-name'] || 'brano.mp3'));
      return rispondi(200, await upload(nome, corpo));
    }
    return rispondi(404, { ok: false });
  } catch (e) {
    return rispondi(500, { ok: false, error: e.message });
  }
});

// porta occupata: c'è già un gateway attivo, questo si chiude senza segnalare nulla
server.on('error', (e) => { if (e.code !== 'EADDRINUSE') throw e; process.exit(0); });
server.listen(PORT, '127.0.0.1', () => {
  console.log(`gateway in ascolto su 127.0.0.1:${PORT}`);
  // la ricerca del giorno parte solo dal gateway di produzione, non da quelli di prova su altre porte
  if (String(PORT) !== '5790') return;
  setInterval(() => agente.seDovuta().catch((e) => {
    try { fs.appendFileSync(path.join(__dirname, '..', 'state', 'gateway-errori.log'), `${new Date().toISOString()} ricerca: ${e.message}\n`); } catch (x) { /* nulla da fare */ }
  }), 10 * 60000).unref();
});
