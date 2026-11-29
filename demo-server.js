// Server della demo: gateway/server.js vero, eseguito nel browser sopra moduli Node simulati e un file system
// in memoria. Nessuna richiesta esce: rete, processi e database sono finti.
// Uso: creaDemo(file di testo, file binari) -> { richiesta }
(function (radice) {
'use strict';

const cod = new TextEncoder();
const APP = '/app';

class Buffer extends Uint8Array {
  static from(v, enc) {
    if (typeof v !== 'string') return new Buffer(Uint8Array.from(v).buffer);
    let b;
    if (enc === 'latin1' || enc === 'binary') b = Uint8Array.from(v, (c) => c.charCodeAt(0) & 255);
    else if (enc === 'base64') b = Uint8Array.from(atob(v), (c) => c.charCodeAt(0));
    else if (enc === 'hex') b = Uint8Array.from(v.match(/../g) || [], (x) => parseInt(x, 16));
    else b = cod.encode(v);
    return new Buffer(b.buffer);
  }
  static alloc(n) { return new Buffer(n); }
  static byteLength(v) { return cod.encode(v).length; }
  static concat(lista) {
    const out = new Buffer(lista.reduce((a, b) => a + b.length, 0));
    let i = 0;
    for (const b of lista) { out.set(b, i); i += b.length; }
    return out;
  }
  toString(enc, da = 0, a = this.length) {
    const b = this.subarray(da, a);
    if (enc === 'hex') return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    if (enc === 'latin1' || enc === 'binary' || enc === 'base64') {
      let s = '';
      for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
      return enc === 'base64' ? btoa(s) : s;
    }
    return new TextDecoder('utf-8', { ignoreBOM: true }).decode(b);
  }
  readUInt32BE(i) { return new DataView(this.buffer, this.byteOffset).getUint32(i); }
  writeUInt32BE(v, i) { new DataView(this.buffer, this.byteOffset).setUint32(i, v); }
}

const normale = (p) => {
  const parti = [];
  const s = String(p).replace(/\\/g, '/').replace(/^e:\/n8n\/officina-sonora(?=\/|$)/i, APP);
  for (const x of s.split('/')) {
    if (x === '..') parti.pop(); else if (x && x !== '.') parti.push(x);
  }
  return (/^[a-z]:/i.test(s) ? '' : '/') + parti.join('/');
};
const path = {
  sep: '/',
  join: (...p) => normale(p.filter(Boolean).join('/')),
  resolve: (...p) => normale(p.reduce((a, b) => (/^([a-z]:|[\\/])/i.test(b) ? b : `${a}/${b}`), APP)),
  dirname: (p) => normale(p).replace(/\/[^/]*$/, '') || '/',
  basename: (p, est) => { const n = String(p).split(/[\\/]/).pop(); return est && n.endsWith(est) ? n.slice(0, -est.length) : n; },
  extname: (p) => { const m = /[^/\\](\.[^./\\]*)$/.exec(String(p)); return m ? m[1] : ''; },
  relative: (da, a) => {
    const x = normale(da).split('/'), y = normale(a).split('/');
    let i = 0;
    while (i < x.length && x[i] === y[i]) i++;
    return [...x.slice(i).map(() => '..'), ...y.slice(i)].join('/');
  },
};

function filesystem(testi, binari) {
  const file = new Map(), cartelle = new Set(['/']), aperti = new Map();
  const manca = (p) => Object.assign(new Error(`ENOENT: ${p}`), { code: 'ENOENT' });
  const registra = (d) => { for (; d && !cartelle.has(d); d = d.includes('/') ? d.slice(0, d.lastIndexOf('/')) : '') cartelle.add(d); };
  const metti = (p, dati) => { const k = normale(p); registra(path.dirname(k)); file.set(k, { dati, t: Date.now() }); };
  const inByte = (d) => (typeof d === 'string' ? Buffer.from(d) : Buffer.from(d));
  const prendi = (p) => { const v = file.get(normale(p)); if (!v) throw manca(p); return v; };
  for (const [p, t] of Object.entries(testi)) metti(p, inByte(t));
  for (const [p, b] of Object.entries(binari)) metti(p, b instanceof Buffer ? b : new Buffer(b.buffer, b.byteOffset, b.length));
  const fs = {
    existsSync: (p) => file.has(normale(p)) || cartelle.has(normale(p)),
    readFileSync: (p, enc) => { const d = prendi(p).dati; return enc ? d.toString(typeof enc === 'string' ? enc : enc.encoding) : Buffer.from(d); },
    writeFileSync: (p, d) => metti(p, inByte(d)),
    appendFileSync: (p, d) => { const v = file.get(normale(p)); metti(p, v ? Buffer.concat([v.dati, inByte(d)]) : inByte(d)); },
    renameSync: (a, b) => { const v = prendi(a); file.delete(normale(a)); metti(b, v.dati); },
    copyFileSync: (a, b) => metti(b, prendi(a).dati),
    rmSync: (p, o) => { if (!file.delete(normale(p)) && !(o && o.force)) throw manca(p); },
    unlinkSync: (p) => { if (!file.delete(normale(p))) throw manca(p); },
    mkdirSync: (p) => registra(normale(p)),
    readdirSync: (p, o) => {
      const k = normale(p);
      if (!cartelle.has(k)) throw manca(p);
      const nomi = new Map();
      const sotto = (x) => (x !== k && x.startsWith(k + '/') && !x.slice(k.length + 1).includes('/') ? x.slice(k.length + 1) : null);
      for (const x of cartelle) { const n = sotto(x); if (n) nomi.set(n, true); }
      for (const x of file.keys()) { const n = sotto(x); if (n) nomi.set(n, false); }
      const ordinati = [...nomi.keys()].sort();
      return o && o.withFileTypes ? ordinati.map((name) => ({ name, isDirectory: () => nomi.get(name), isFile: () => !nomi.get(name) })) : ordinati;
    },
    statSync: (p) => {
      const v = file.get(normale(p));
      if (!v && !cartelle.has(normale(p))) throw manca(p);
      const t = v ? v.t : Date.now();
      return { size: v ? v.dati.length : 0, mtimeMs: t, ctimeMs: t, mtime: new Date(t), isDirectory: () => !v, isFile: () => !!v };
    },
    statfsSync: () => ({ bavail: 412e9 / 4096, bsize: 4096 }),
    openSync: (p, modo) => { if (!file.has(normale(p))) { if (!/[aw]/.test(modo || '')) throw manca(p); metti(p, Buffer.alloc(0)); } const n = aperti.size + 3; aperti.set(n, normale(p)); return n; },
    fstatSync: (n) => fs.statSync(aperti.get(n)),
    readSync: (n, buf, off, len, pos) => { const d = prendi(aperti.get(n)).dati.subarray(pos || 0, (pos || 0) + len); buf.set(d, off); return d.length; },
    closeSync: () => {},
    createReadStream: (p, r = {}) => ({ dati: prendi(p).dati.subarray(r.start || 0, r.end === undefined ? undefined : r.end + 1) }),
    tocca: (p) => { const v = file.get(normale(p)); if (v) v.t = Date.now(); },
  };
  return fs;
}

// ---------- servizi esterni finti ----------
// Risposta del modello di testo, nella forma che ogni funzione si aspetta
function rispostaModello(system, user) {
  const versi = ['La sera scende piano sul cortile', 'e il vento porta voci da lontano', 'rimane accesa solo una finestra', 'dove ti aspetto con la luce in mano'];
  if (/"ok":true/.test(user)) return { ok: true };
  if (/paroliere/.test(system)) {
    if (/"proposte"/.test(user)) return { proposte: /rimano/.test(user) ? ['mano', 'lontano', 'piano', 'invano', 'umano', 'sovrano'] : versi };
    if (/Riscrivi la sezione/.test(user)) return { righe: versi };
    return { titolo: 'Prova in modalità demo', sezioni: ['verse', 'chorus', 'verse', 'chorus', 'bridge', 'chorus'].map((tipo) => ({ tipo, righe: tipo === 'chorus' ? [...versi].reverse() : versi })) };
  }
  if (/ricercatore/.test(system)) {
    const elenco = /copiato ESATTAMENTE da questo elenco: ([^}]*)\}/.exec(user);
    const termini = elenco ? elenco[1].split('; ').sort(() => Math.random() - 0.5).slice(0, 3) : [];
    return { proposte: termini.map((termine) => ({ tipo: 'descrittore', termine, motivo: 'Proposta di esempio della modalità demo.' })) };
  }
  if (/produttore musicale/.test(system)) {
    return { genere: 'Genere di prova', famiglia: 'demo', attivita: 'provare la modalità demo', energia: 3, estro: 1, carattere: 'melodico', bpm: [80, 100],
      strutture: ['arco'], tonalita: ['La minore', 'Do maggiore'],
      strumenti: [['pianoforte', 'warm piano'], ['basso', 'round bass'], ['batteria', 'soft drums'], ['chitarra', 'clean guitar'], ['archi', 'soft strings']].map(([it, en], i) => ({ it, en, ruolo: i < 3 ? 'fisso' : 'scelta' })),
      en: { genre: 'demo ambient pop', rhythm: 'steady gentle beat', mood: 'calm, warm', space: 'soft room' }, stile: 'calm warm demo ambient pop', vietati: ['voce'],
      copertina: { etichetta: 'Demo', prompt: 'soft abstract shapes, no text' } };
  }
  return 'warm and gentle, soft dynamics (demo translation)';
}

async function fintoFetch(url, o = {}) {
  const m = JSON.parse(o.body || '{}').messages || [{}, {}];
  const r = rispostaModello(m[0].content || '', m[1].content || '');
  await new Promise((x) => setTimeout(x, 600));
  const content = typeof r === 'string' ? r : JSON.stringify(r);
  return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ model: 'modello-demo', choices: [{ finish_reason: 'stop', message: { content } }] }) };
}

const PAGINA = 'Pagina di esempio della modalità demo: armonia, struttura e arrangiamento del genere. '.repeat(8);
const web = {
  testoDi: (s) => String(s),
  scarica: async (u) => (u.includes('list=search') ? JSON.stringify({ query: { search: [{ title: 'Ambient music' }] } })
    : u.includes('wikipedia') ? JSON.stringify({ query: { pages: { 1: { extract: PAGINA } } } }) : ''),
};

// risposta di una richiesta Node finta, consegnata al prossimo giro
function risposta(cb, status, corpo) {
  const ascolti = {};
  const res = { statusCode: status, headers: {}, resume() {}, on(e, f) { ascolti[e] = f; return res; } };
  setTimeout(() => { cb(res); if (ascolti.data) ascolti.data(Buffer.from(JSON.stringify(corpo))); if (ascolti.end) ascolti.end(); }, 0);
}

function creaDemo(testi, binari = {}) {
  const fs = filesystem(testi, binari);
  let gestore;
  let remota = 1000;
  const http = {
    createServer: (f) => { gestore = f; return { on() {}, listen() {} }; },
    get: (url, o, cb) => { risposta(cb || o, 200, String(url).includes('/job') ? { status: 'running' } : { ok: true }); return { on() {}, destroy() {} }; },
  };
  const https = {
    request: (o, cb) => ({
      on() {}, write() {}, destroy() {},
      end() { risposta(cb, 200, o.hostname.startsWith('oauth') ? { access_token: 'demo', expires_in: 3600 } : { result: true, playlist_id: ++remota }); },
    }),
  };
  const child = {
    execFile: (cmd, args, o, cb) => {
      const cifra = String(args.at(-1)).includes('ReadToEnd');
      const fine = () => setTimeout(() => cb(null, cmd.includes('powershell') ? 'demo' : '', ''), 0);
      if (!cifra) fine();
      return { stdin: { end: fine } }; // il valore digitato non si conserva
    },
    execFileSync: () => { throw new Error('non disponibile nella demo'); },
    spawn: () => ({ pid: 4242, unref() {}, on() {} }),
  };
  const casuali = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));
  const moduli = {
    fs, path, http, https, child_process: child, './web': web,
    os: { homedir: () => '/demo', tmpdir: () => '/demo/tmp' },
    crypto: { randomBytes: (n) => Buffer.from(casuali(n)), randomInt: (a, b) => (b === undefined ? Math.floor(Math.random() * a) : a + Math.floor(Math.random() * (b - a))), randomUUID: () => globalThis.crypto.randomUUID() },
    stream: { pipeline: (origine, res, cb) => { res.end(origine.dati); cb(); } },
    'node:sqlite': { DatabaseSync: class {
      prepare() { return { all: () => Array.from({ length: 5 }, (_, i) => ({ id: 5000 - i, status: 'success', startedAt: new Date(Date.now() - (i + 1) * 60000).toISOString(), stoppedAt: new Date(Date.now() - (i + 1) * 60000 + 4000).toISOString() })) }; }
      close() {}
    } },
  };
  const process = { env: { OFS_LIBRERIA: '/demo/libreria', IBROADCAST_CLIENT_ID: 'demo' }, on() {}, exit() {}, kill() {}, execPath: 'node', platform: 'win32' };
  // nel browser i timer non hanno unref, usato dai moduli del gateway
  const ripeti = () => ({ unref() {} });
  const caricati = new Map();
  function carica(file) {
    if (caricati.has(file)) return caricati.get(file).exports;
    const module = { exports: {} };
    caricati.set(file, module);
    const dir = path.dirname(file);
    const require = (id) => {
      if (moduli[id]) return moduli[id];
      if (!id.startsWith('.')) throw new Error(`modulo non disponibile nella demo: ${id}`);
      const f = path.join(dir, id);
      return carica(f.endsWith('.js') ? f : `${f}.js`);
    };
    new Function('require', 'module', 'exports', '__dirname', '__filename', 'process', 'Buffer', 'fetch', 'setInterval', fs.readFileSync(file, 'utf8'))(
      require, module, module.exports, dir, file, process, Buffer, fintoFetch, ripeti);
    return module.exports;
  }
  carica(`${APP}/gateway/server.js`);

  // La produzione finta avanza: finito un brano, comincia il successivo della coda
  function avanza() {
    for (const f of ['watchdog.heartbeat', 'supervisore.log', 'pipeline.lock']) fs.tocca(`${APP}/state/${f}`);
    const file = `${APP}/state/state.json`;
    if (!fs.existsSync(file)) return;
    const s = JSON.parse(fs.readFileSync(file, 'utf8'));
    const fermo = (JSON.parse(fs.existsSync(`${APP}/state/comandi.json`) ? fs.readFileSync(`${APP}/state/comandi.json`, 'utf8') : '{}')).pausa;
    if (s.job && Date.now() - s.job.submittedAt < 300000) return;
    if (s.job) { s.done = (s.done || 0) + 1; (s.queue = s.queue || []).push(s.job.concept); s.job = null; }
    if (!fermo && s.queue && s.queue.length) s.job = { id: 'demo', fase: 'audio', submittedAt: Date.now() - 60000, concept: s.queue.shift() };
    fs.writeFileSync(file, JSON.stringify(s));
  }

  function richiesta({ method = 'GET', url, headers = {}, body }) {
    if (url === '/api/stato') avanza();
    return new Promise((resolve) => {
      const corpo = body && body.byteLength ? Buffer.from(new Uint8Array(body)) : null;
      const ascolti = {};
      const req = {
        method, url, socket: { remoteAddress: '127.0.0.1' }, headers: { ...headers, host: '127.0.0.1:5790', origin: undefined },
        on(evento, f) { ascolti[evento] = f; if (evento === 'end') setTimeout(() => { if (corpo) ascolti.data(corpo); f(); }, 0); },
        destroy() {},
      };
      let status = 200, intestazioni = {};
      const res = {
        writeHead: (c, h) => { status = c; intestazioni = h || {}; },
        end: (d) => resolve({ status, headers: intestazioni, body: d === undefined ? null : typeof d === 'string' ? Buffer.from(d) : d }),
      };
      gestore(req, res);
    });
  }
  return { richiesta, fs };
}

if (typeof module !== 'undefined' && module.exports) module.exports = creaDemo; else radice.creaDemo = creaDemo;
})(globalThis);
