// Stili Floyd: metri dispari, forme proprie, richiamo interno; gli altri stili restano identici
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const A = require('../../src/compositore/abc.js');
const E = require('../../src/compositore/estro.js');
const M = require('../../src/compositore/melodia.js');
const Mat = require('../../src/compositore/materiale.js');

const STILI = ['floyd-psy', 'floyd-classico', 'floyd-gilmour'];
const brano = (carattere, extra = {}) => E.componi({ cat: { carattere, energia: 3 }, bpm: 72, tonalita: 'Mi minore', durata_s: 320, estro: 2, seed: 3, candidati: 6, ...extra });

test('gli stili di prima compongono gli stessi score', () => {
  const h = crypto.createHash('sha1');
  for (const s of ['rock', 'blues', 'jazz', 'funk', 'elettro', 'cine', 'folk', 'balcanico', 'flamenco']) {
    for (const t of ['La minore', 'Do maggiore']) for (const seed of [1, 2]) h.update(E.componi({ cat: { carattere: s, energia: 3 }, bpm: 100, tonalita: t, durata_s: 200, estro: 2, seed, candidati: 6 }).abc);
  }
  assert.equal(h.digest('hex'), '5e40a4a83fb65cebef31578bbdaded6ed72628b5');
});

test('motivo portato in 6/8 e 7/4: ogni battuta somma al metro e nessuna nota attraversa gli appoggi', () => {
  const testi = [...Object.values(M.MOTIVI).flat(), ...M.CADENZE, ...Object.values(M.CADENZE_DI).flat()];
  for (const testo of testi) {
    for (const lunghezza of [24, 56]) {
      const m = M.adatta(M.motivo(() => 0.5, testo), lunghezza);
      for (const b of [0, 1]) {
        const note = m.note.filter((e) => Math.floor(e.inizio / lunghezza) === b);
        assert.equal(note.reduce((a, n) => a + n.durata, 0), lunghezza, `${testo} @${lunghezza}`);
        const appoggio = b * lunghezza + M.appoggio(lunghezza);
        assert.ok(note.every((n) => n.inizio >= appoggio || n.inizio + n.durata <= appoggio), testo);
      }
      assert.equal(m.gesti.length, m.note.length);
    }
  }
});

test('materiale di serie: motivi, chiusure e assoli Floyd completi', () => {
  for (const a of ['floydpsy', 'floyd', 'floydgil']) {
    assert.deepEqual([M.MOTIVI[a].length, M.CADENZE_DI[a].length, M.LICK_DI[a].length], [8, 5, 12], a);
    for (const testo of [...M.MOTIVI[a], ...M.CADENZE_DI[a], ...M.LICK_DI[a].map((x) => x[0])]) {
      for (const b of testo.split('|')) assert.equal(M.leggiMotivo(b).reduce((s, n) => s + n.durata, 0), 32, b);
    }
    for (const [ritmo, gesti] of M.LICK_DI[a]) assert.equal(gesti.length, ritmo.split(' ').length, ritmo);
  }
  const p = Mat.pronto({});
  for (const s of STILI) {
    assert.equal(p.formePerStile[s].length, 4, s);
    assert.equal(p.cameiPerStile[s].length, 4, s);
    for (const modo of ['m', 'M']) assert.deepEqual(['strofa', 'pre', 'rit', 'ponte'].map((r) => p.armonia[s][modo][r].length), [4, 3, 3, 2], `${s} ${modo}`);
  }
});

test('molti semi: score validi, in durata e in estensione, con metri, assolo e richiamo interno', () => {
  const viste = new Set();
  for (const s of STILI) {
    for (let seed = 1; seed <= 24; seed++) {
      const bpm = [62, 76, 92][seed % 3];
      const durata = 200 + (seed % 5) * 35;
      const r = brano(s, { seed, bpm, durata_s: durata, tonalita: seed % 2 ? 'Re minore' : 'Re maggiore' });
      const chi = `${s}/${seed}`;
      const a = A.analizza(r.abc);
      assert.deepEqual(a.errori, [], chi);
      assert.ok(Math.abs(r.durata_s - durata) / durata <= 0.08, `${chi}: ${r.durata_s} invece di ${durata}`);
      assert.ok(a.estensione[0] >= 40 && a.estensione[1] <= 91, `${chi}: ${a.estensione}`);
      // il riff apre il brano; la chitarra resta la voce principale
      const battute = r.score.sezioni.flatMap((x) => x.battute);
      assert.ok(r.score.sezioni[0].battute.some((b) => b.riff) || r.trovate.includes('cameo'), chi);
      const quota = battute.filter((b) => b.riff).length / battute.length;
      assert.ok(quota >= 0.1 && quota < 0.5, `${chi}: riff ${quota}`);
      assert.ok(a.ripetizione <= 0.65, `${chi}: ripetizione ${a.ripetizione}`);
      assert.ok(a.score.sezioni.some((x) => ['interlude', 'bridge'].includes(x.nome)), chi);
      assert.ok(!a.score.sezioni[0].metro && !a.score.sezioni.at(-1).metro, chi);
      assert.ok(!r.trovate.includes('modulazione') && !r.trovate.includes('riarmonizzazione'), chi);
      a.score.sezioni.forEach((x) => viste.add(x.metro || '4/4'));
      r.trovate.forEach((x) => viste.add(x));
    }
  }
  for (const x of ['4/4', '6/8', '7/4', 'richiamo', 'riff', 'solo', 'cameo']) assert.ok(viste.has(x), x);
});

test('«Cambi di metro» spento: tutto in 4/4', () => {
  for (let seed = 1; seed <= 12; seed++) assert.ok(brano('floyd-classico', { seed, metri: false }).score.sezioni.every((x) => !x.metro));
});

test('forme: il metro si scrive, si rilegge e non va su apertura e finale', () => {
  const E2 = require('../../gateway/composizione-editor.js');
  const testo = 'gancio:4:0 solo:8:0:7/4 rit:8:1:6/8 finale:4:0';
  assert.equal(E2.scriviForma(E2.leggiForma(testo)), testo);
  assert.equal(Mat.formaDi(testo)[1].metro, '7/4');
  assert.throws(() => Mat.formaDi('gancio:4:0:6/8 rit:8:0 finale:4:0'), /restano in 4\/4/);
  assert.throws(() => Mat.formaDi('gancio:4:0 rit:8:0:5/4 finale:4:0'), /metro non ammesso/);
});

test('migrazione: sei generi sospesi, rilanciabile senza doppioni e senza rispegnere quelli accesi', () => {
  const fs = require('fs');
  const path = require('path');
  const { migra } = require('../migra-floyd.js');
  const RADICE = path.join(__dirname, '..', '..');
  const dir = fs.mkdtempSync(path.join(RADICE, 'state', 'prova-floyd-'));
  try {
    fs.writeFileSync(path.join(dir, 'catalogo.json'), JSON.stringify({ raccolte: [], categories: [] }));
    fs.writeFileSync(path.join(dir, 'parametri.json'), '{}');
    assert.equal(migra(dir).length, 6);
    const par = JSON.parse(fs.readFileSync(path.join(dir, 'parametri.json'), 'utf8'));
    assert.ok(Object.values(par.generi).every((g) => g.attivo === false));
    par.generi['Floyd-classico'].attivo = true;
    fs.writeFileSync(path.join(dir, 'parametri.json'), JSON.stringify(par));
    assert.equal(migra(dir).length, 0);
    const cat = JSON.parse(fs.readFileSync(path.join(dir, 'catalogo.json'), 'utf8'));
    assert.deepEqual([cat.categories.length, cat.raccolte.length], [6, 1]);
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'parametri.json'), 'utf8')).generi['Floyd-classico'].attivo, true);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('schede Floyd: varianti vere con colore e forme proprie al posto dei segnaposto; le scelte dell’utente restano', () => {
  const fs = require('fs');
  const path = require('path');
  const { migra } = require('../migra-floyd.js');
  const RADICE = path.join(__dirname, '..', '..');
  const dir = fs.mkdtempSync(path.join(RADICE, 'state', 'prova-floyd-'));
  const leggi = (n) => JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
  try {
    const segnaposto = { name: 'Floyd-classico', strutture: ['arco', 'crescendo'], varianti: [{ nome: 'base', keywords: 'x' }], en: { genre: 'mio' } };
    const mio = { name: 'Floyd-Gilmour', strutture: ['onda'], varianti: [{ nome: 'mia', keywords: 'y' }] };
    fs.writeFileSync(path.join(dir, 'catalogo.json'), JSON.stringify({ raccolte: [], categories: [segnaposto, mio], strutture: { arco: ['[intro]'] } }));
    fs.writeFileSync(path.join(dir, 'parametri.json'), '{}');
    migra(dir);
    migra(dir);
    const cat = leggi('catalogo.json');
    const classico = cat.categories.find((c) => c.name === 'Floyd-classico');
    assert.equal(classico.varianti.length, 4);
    assert.ok(classico.varianti.every((v) => v.colore && v.keywords === v.colore && v.nome !== 'base'));
    assert.deepEqual(classico.en, { genre: 'mio' }, 'il resto della scheda non si tocca');
    assert.deepEqual(classico.strutture, ['suite', 'ballata']);
    assert.deepEqual([cat.categories.find((c) => c.name === 'Floyd-Gilmour').strutture, cat.categories.find((c) => c.name === 'Floyd-Gilmour').varianti.length], [['onda'], 1]);
    assert.ok(cat.strutture.arco);
    for (const n of ['suite', 'viaggio', 'ballata']) {
      assert.ok(cat.strutture[n].filter((x) => x === '[verse]').length >= 3, n);
      assert.deepEqual([cat.strutture[n][0], cat.strutture[n].at(-1)], ['[intro]', '[outro]'], n);
    }
    for (const c of cat.categories.filter((c) => c.name !== 'Floyd-classico' && c.name !== 'Floyd-Gilmour')) {
      assert.equal(c.varianti.length, 4, c.name);
      assert.equal(c.strutture.length, 2, c.name);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('il colore di una variante entra nello stile anche con l’organico, senza nominare strumenti o voci', () => {
  const fs = require('fs');
  const path = require('path');
  const L = new Function('CFG', 'path', fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'lib-apprendimento.js'), 'utf8') + '\nreturn { componiStile, erroreBlocco };')({ dir: path.join(__dirname, '..', '..'), lingue: [] }, path);
  const cat = { en: { genre: 'rock', instruments: { a: 'loud guitar' } }, organico: { fissi: ['a'] }, stile: 'rock' };
  const stile = (v) => L.componiStile(cat, v, ['a'], '', {}, {});
  assert.match(stile({ nome: 'x', keywords: 'wide open horizons', colore: 'wide open horizons' }), /loud guitar, wide open horizons/);
  assert.doesNotMatch(stile({ nome: 'y', keywords: 'banjo picking' }), /banjo/, 'senza colore le varianti restano fuori come prima');
  const { EPOCHE } = require('../migra-floyd.js');
  for (const t of EPOCHE.flatMap((e) => e.colori_stile.flatMap(([, c]) => c.split(', ')))) {
    assert.equal(L.erroreBlocco(t, { strumentale: true }), '', t);
    assert.doesNotMatch(t, /guitar|bass|drum|organ|synth|piano|sax|string/i, t);
  }
});

test('durata: il genere che scrive la sua supera il massimo generale (fino a 360 s), gli altri no', () => {
  const fs = require('fs');
  const path = require('path');
  const lib = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'lib.js'), 'utf8');
  const pezzo = lib.slice(lib.indexOf('function clampDur'), lib.indexOf('\n}', lib.indexOf('function durRange')) + 2);
  const generi = { lungo: { durata: '300-355' }, troppo: { durata: '300-500' }, corto: { durata: '160-220' } };
  const L = new Function('CFG', 'genereDi', `${pezzo}\nreturn { durRange };`)({ durMin: 120, durMax: 270, durDefault: 180 }, (n) => generi[n] || {});
  assert.deepEqual(L.durRange({}, 'lungo'), [300, 355]);
  assert.deepEqual(L.durRange({}, 'troppo'), [300, 360]);
  assert.deepEqual(L.durRange({}, 'corto'), [160, 220]);
  assert.deepEqual(L.durRange({}, 'senza'), [120, 270]);
});

test('cantati lunghi: parole con sezioni strumentali, durata del genere e minimo imposto al motore', async () => {
  const fs = require('fs');
  const path = require('path');
  const RADICE = path.join(__dirname, '..', '..');
  const base = fs.mkdtempSync(path.join(RADICE, 'state', 'prova-floyd-'));
  try {
    fs.mkdirSync(path.join(base, 'config'));
    const generi = [{ name: 'Lungo', voce: 'testo', durata: '300-355', bpm: [64, 92] }, { name: 'Corto', voce: 'testo', durata: '160-220', bpm: [90, 110] }];
    fs.writeFileSync(path.join(base, 'config', 'catalogo.json'), JSON.stringify({ categories: generi }));
    const righe = ['one two', 'three four'];
    const chiesto = [];
    const testi = { chiedi: async ({ user }) => { chiesto.push(user); return { dati: { titolo: 'T', sezioni: ['verse', 'chorus', 'verse', 'chorus', 'bridge', 'chorus'].map((tipo) => ({ tipo, righe })) } }; } };
    const P = require('../../gateway/parole.js').crea({ base, testi });
    const lungo = (await P.gestisci('proponi', { genere: 'Lungo' })).sezioni;
    assert.deepEqual(lungo.map((s) => `${s.tipo}${s.righe.length ? '' : '-'}`), ['intro-', 'verse', 'chorus', 'bridge-', 'verse', 'chorus', 'bridge', 'bridge-', 'chorus', 'outro-']);
    assert.match(chiesto[0], /verse, pre-chorus, chorus, verse, chorus, bridge, verse, chorus/);
    const corto = (await P.gestisci('proponi', { genere: 'Corto' })).sezioni;
    assert.ok(corto.every((s) => s.righe.length));
  } finally { fs.rmSync(base, { recursive: true, force: true }); }

  const lib = fs.readFileSync(path.join(RADICE, 'src', 'lib.js'), 'utf8');
  const funzione = (nome) => lib.slice(lib.indexOf(`function ${nome}(`), lib.indexOf('\n}', lib.indexOf(`function ${nome}(`)) + 2);
  const generi = { lungo: { durata: '300-355' }, corto: { durata: '160-220' } };
  const L = new Function('genereDi', `${['minimoLungo', 'richiestaBase', 'corpoRender'].map(funzione).join('\n')}\nreturn { minimoLungo, corpoRender };`)((n) => generi[n] || {});
  assert.deepEqual(['lungo', 'corto', 'senza'].map(L.minimoLungo), [300, 0, 0]);
  const corpo = (extra, secondi) => L.corpoRender({ durata_s: 300, categoria: 'lungo', ...extra }, [], 1, null, secondi).semantic_sampling.min_tokens;
  assert.equal(corpo({ testo: 'a' }), 6750);
  assert.equal(corpo({ testo: 'a', categoria: 'corto' }), undefined);
  assert.equal(corpo({}), undefined);
  assert.equal(corpo({}, 200), 4500);
});

test('riff: di serie validi, sull’accordo del momento, nel registro grave e interi nei metri dispari', () => {
  const p = Mat.pronto({});
  assert.deepEqual(['floydpsy', 'floyd', 'floydgil'].map((a) => p.riffDi[a].length), [4, 5, 4]);
  const accordo = (pcs) => ({ pcs });
  for (const riff of Object.values(p.riffDi).flat()) {
    for (let radice = 0; radice < 12; radice++) {
      for (const terza of [3, 4]) {
        for (const lunghezza of [24, 32, 56]) {
          const note = M.riffSu(riff, accordo([radice, (radice + terza) % 12, (radice + 7) % 12]), 0, lunghezza);
          assert.equal(note.reduce((a, n) => a + n.durata, 0), lunghezza);
          assert.ok(note.every((n) => n.midi === null || (n.midi >= 40 && n.midi <= 68)), note.map((n) => n.midi).join());
          assert.ok(note.every((n) => n.midi === null || (n.midi - radice + 120) % 12 !== 7 - terza), 'la terza segue il modo');
        }
      }
    }
  }
  const primo = M.riffSu(p.riffDi.floyd[0], accordo([4, 7, 11]), 0)[0];
  assert.equal(primo.midi % 12, 4, 'parte dalla fondamentale');
});

test('chitarra protagonista: stile con chitarra e riff per primi, synth solo sullo sfondo, aggiornamento rilanciabile', () => {
  const CAT = require('../../config/catalogo.json').categories.filter((c) => c.raccolta === 'Floyd');
  assert.equal(CAT.length, 6);
  for (const c of CAT) {
    const [primo, secondo] = c.organico.fissi.map((s) => c.en.instruments[s]);
    assert.match(primo, /lead electric guitar/, c.name);
    assert.match(secondo, /bass guitar riff/, c.name);
    assert.ok(c.organico.scelta.every((s) => /background/.test(c.en.instruments[s])), c.name);
    assert.ok(c.organico.fissi.every((s) => !/synth|pad|organ/.test(c.en.instruments[s])), c.name);
    assert.match(c.en.space, /guitar forward/, c.name);
  }
});
