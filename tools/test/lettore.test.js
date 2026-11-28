// Coda di ascolto (casuale, ripeti, coda a mano) e playlist salvate dal gateway.
//   node --test tools/test/lettore.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const GW = path.join(__dirname, '..', '..', 'gateway');
const C = require(path.join(GW, 'coda.js'));
const playlist = require(path.join(GW, 'playlist.js'));

const caso = () => 0; // mescolanza prevedibile
const parti = (lista, numero, extra = {}) => { const s = Object.assign(C.nuova(), extra); C.avvia(s, lista, numero, 'Prova', caso); return s; };
const giro = (s, quanti, auto = true) => Array.from({ length: quanti }, () => C.avanti(s, auto, caso));

test('coda: scorre l\'elenco e si ferma in fondo', () => {
  const s = parti([1, 2, 3], 2);
  assert.deepEqual(giro(s, 2), [3, null]);
  assert.equal(s.corrente, 3);
  assert.equal(C.indietro(s), 2);
  assert.equal(C.indietro(s), 1);
  assert.equal(C.indietro(s), null);
});

test('coda: ripeti tutto ricomincia, ripeti uno resta ma «avanti» passa oltre', () => {
  const s = parti([1, 2], 2, { ripeti: 'tutti' });
  assert.deepEqual(giro(s, 3), [1, 2, 1]);
  assert.equal(C.indietro(s), 2);
  s.ripeti = 'uno';
  assert.deepEqual(giro(s, 2), [2, 2]);
  assert.equal(C.avanti(s, false), 1);
});

test('coda: i brani messi in coda passano davanti, poi l\'elenco riprende', () => {
  const s = parti([1, 2, 3], 1);
  C.accoda(s, [8], false);
  C.accoda(s, [9], true);
  assert.deepEqual(giro(s, 4), [9, 8, 2, 3]);
  const t = parti([1, 2], 1);
  C.accoda(t, [9], false);
  C.avanti(t, false);
  assert.equal(C.indietro(t), 1);
  assert.equal(C.avanti(t, false), 9);
});

test('coda: casuale tiene il brano in corso, suona tutti una volta, e spento torna in ordine', () => {
  const s = parti([1, 2, 3, 4, 5], 3);
  C.casuale(s, true, Math.random);
  assert.equal(s.ordine[0], 3);
  const suonati = giro(s, 4);
  assert.deepEqual([3, ...suonati].sort(), [1, 2, 3, 4, 5]);
  assert.equal(C.avanti(s, true), null);
  C.casuale(s, false);
  assert.deepEqual(s.ordine, [1, 2, 3, 4, 5]);
  assert.equal(s.ordine[s.i], s.corrente);
  const t = parti([1, 2, 3], null, { casuale: true, ripeti: 'tutti' });
  let prima = t.corrente;
  for (let i = 0; i < 40; i++) { const n = C.avanti(t, true); assert.notEqual(n, prima); prima = n; }
});

test('coda: togli, sposta e salta valgono su coda a mano ed elenco', () => {
  const s = parti([1, 2, 3, 4], 1);
  C.accoda(s, [7, 8, 9], false);
  C.sposta(s, 'coda', 2, 0);
  C.togli(s, 'coda', 1);
  assert.deepEqual(s.prossimi, [9, 8]);
  C.sposta(s, 'dopo', 2, 0);
  C.togli(s, 'dopo', 1);
  assert.deepEqual(C.dopo(s), [4, 3]);
  C.casuale(s, true, caso);
  C.casuale(s, false);
  assert.deepEqual(C.dopo(s), [4, 3]); // l'ordine scelto a mano resta
  assert.equal(C.salta(s, 'coda', 1), 8);
  assert.deepEqual(s.prossimi, []);
  assert.equal(C.salta(s, 'dopo', 1), 3);
  assert.equal(C.salta(s, 'dopo', 5), null);
});

test('coda: i brani spariti si tolgono e lo stato salvato rovinato si scarta', () => {
  const s = parti([1, 2, 3, 4], 3);
  C.accoda(s, [2, 9], false);
  C.pulisci(s, (n) => n !== 2);
  assert.deepEqual([s.ordine, s.ordine[s.i], s.prossimi], [[1, 3, 4], 3, [9]]);
  assert.deepEqual(C.ripristina(JSON.parse(JSON.stringify(s))), s);
  for (const rotto of [null, 'x', { lista: 'no' }, { lista: [], ordine: [{}], prossimi: [] }]) assert.deepEqual(C.ripristina(rotto), C.nuova());
});

const file = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pl-')), 'playlist.json');

test('playlist: crea, aggiunge senza doppioni, riordina, toglie, elimina', () => {
  const f = file();
  const { id } = playlist.gestisci('crea', { nome: '  Lezione  ', brani: [2, 2, 1] }, f);
  assert.equal(playlist.gestisci('aggiungi', { id, brani: [1, 3] }, f).aggiunti, 1);
  playlist.gestisci('ordina', { id, brani: [3, 1, 2] }, f);
  assert.throws(() => playlist.gestisci('ordina', { id, brani: [3, 1] }, f), /cambiata/);
  playlist.gestisci('togli', { id, brani: [1] }, f);
  playlist.gestisci('modifica', { id, nome: 'Yin', descrizione: 'sera' }, f);
  const [p] = playlist.leggi(f).playlist;
  assert.deepEqual([p.nome, p.descrizione, p.brani], ['Yin', 'sera', [3, 2]]);
  assert.deepEqual(playlist.gestisci('elimina', { id }, f).dati.playlist, []);
  assert.throws(() => playlist.gestisci('elimina', { id }, f), /non trovata/);
});

test('playlist: i preferiti vanno in testa e si tolgono', () => {
  const f = file();
  playlist.gestisci('preferito', { brani: [1], si: true }, f);
  playlist.gestisci('preferito', { brani: [2], si: true }, f);
  playlist.gestisci('preferito', { brani: [2], si: true }, f);
  assert.deepEqual(playlist.leggi(f).preferiti, [2, 1]);
  assert.deepEqual(playlist.gestisci('preferito', { brani: [2], si: false }, f).dati.preferiti, [1]);
});

test('cronologia sul gateway: l’ultimo ascolto in testa, importazione dal browser, cancellazione', () => {
  const f = file();
  fs.writeFileSync(f, JSON.stringify({ preferiti: [], playlist: [] })); // file di prima, senza cronologia
  playlist.gestisci('ascoltato', { brani: [1] }, f);
  playlist.gestisci('ascoltato', { brani: [2] }, f);
  assert.deepEqual(playlist.gestisci('ascoltato', { brani: [1] }, f).dati.cronologia.map((x) => x.n), [1, 2]);
  // un altro browser porta la sua: per ogni brano resta l'ascolto più recente
  const ora = Date.now();
  const r = playlist.gestisci('cronologia', { voci: [{ n: 2, t: ora + 5000 }, { n: 7, t: 1000 }, { n: 'x', t: 1 }, { n: 8, t: ora * 10 }, null] }, f);
  assert.deepEqual(r.dati.cronologia.map((x) => x.n), [2, 1, 7]);
  assert.equal(playlist.gestisci('cronologia', { voci: Array.from({ length: 300 }, (_, i) => ({ n: i + 100, t: i + 1 })) }, f).dati.cronologia.length, 100);
  assert.deepEqual(playlist.gestisci('scorda', {}, f).dati.cronologia, []);
  assert.throws(() => playlist.gestisci('ascoltato', { brani: ['x'] }, f));
});

test('playlist su iBroadcast: crea la prima volta, poi aggiorna; esclude i brani non online', async () => {
  const ib = require(path.join(GW, 'playlist-ib.js'));
  const f = file();
  const { id } = playlist.gestisci('crea', { nome: 'Sera', descrizione: 'calma', brani: [3, 1, 2, 4] }, f);
  const schede = [
    { meta: { numero_traccia: 1, ibroadcast: { track_id: '101' } } }, { meta: { numero_traccia: 2, ibroadcast: { track_id: '102', rimosso: 'ieri' } } },
    { meta: { numero_traccia: 3, ibroadcast: { track_id: '103' } } }, { meta: { numero_traccia: 4 } }, { scartato: true, meta: { numero_traccia: 1, ibroadcast: { track_id: '999' } } },
  ];
  const chiamate = [];
  const online = {};
  const api = {
    schede: () => schede,
    libreria: async () => ({ status: 200, json: { library: { playlists: online } } }),
    chiama: async (mode, args) => {
      chiamate.push([mode, args]);
      if (mode === 'createplaylist') { online[55] = []; return { status: 200, json: { result: true, playlist_id: 55 } }; }
      return { status: 200, json: { result: Boolean(online[args.playlist]) } };
    },
  };
  const r = await ib.invia(id, api, f);
  assert.deepEqual([r.inviati, r.saltati], [2, 2]);
  assert.deepEqual(chiamate[0], ['createplaylist', { name: 'Officina - Sera', description: 'calma', make_public: false, tracks: [103, 101] }]);
  assert.deepEqual([r.dati.playlist[0].ib.id, r.dati.playlist[0].ib.brani], [55, 2]);
  await ib.invia(id, api, f);
  assert.deepEqual([chiamate[1][0], chiamate[1][1].playlist, chiamate[1][1].tracks], ['updateplaylist', 55, [103, 101]]);
  // cancellata dall'app: se ne crea una nuova
  delete online[55];
  await ib.invia(id, api, f);
  assert.deepEqual(chiamate.slice(2).map((c) => c[0]), ['updateplaylist', 'createplaylist']);
  // rifiuto con la playlist ancora presente: errore, nessun doppione
  online[55] = [];
  api.chiama = async (mode) => ({ status: 200, json: { result: false, message: 'no' } });
  await assert.rejects(ib.invia(id, api, f), /iBroadcast non ha accettato/);
  // preferiti e playlist senza brani online
  playlist.gestisci('preferito', { brani: [4], si: true }, f);
  await assert.rejects(ib.invia('preferiti', api, f), /nessun brano/i);
  await assert.rejects(ib.invia('sconosciuta', api, f), /non trovata/);
});

test('playlist: dati non validi rifiutati; un file rovinato non viene sovrascritto', () => {
  const f = file();
  for (const [azione, r] of [['crea', { nome: ' ' }], ['crea', { nome: 'x'.repeat(81) }], ['crea', { nome: 'a', brani: ['1'] }], ['preferito', { brani: [-1], si: true }], ['boh', {}]]) {
    assert.throws(() => playlist.gestisci(azione, r, f));
  }
  assert.equal(fs.existsSync(f), false);
  fs.writeFileSync(f, '{ rotto');
  assert.throws(() => playlist.gestisci('crea', { nome: 'a' }, f), /illeggibile/);
  assert.equal(fs.readFileSync(f, 'utf8'), '{ rotto');
});

test('esportazione M3U: una riga di descrizione e il percorso per brano', () => {
  assert.equal(playlist.m3u([{ titolo: 'Alba\nnuova', durata_s: 61.4, percorso: 'E:\\a.mp3' }]), '#EXTM3U\r\n#EXTINF:61,Alba nuova\r\nE:\\a.mp3\r\n');
});
