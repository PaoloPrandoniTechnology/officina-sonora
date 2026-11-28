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
      assert.ok(a.estensione[0] >= 52 && a.estensione[1] <= 91, `${chi}: ${a.estensione}`);
      assert.ok(a.ripetizione <= 0.65, `${chi}: ripetizione ${a.ripetizione}`);
      assert.ok(a.score.sezioni.some((x) => ['interlude', 'bridge'].includes(x.nome)), chi);
      assert.ok(!a.score.sezioni[0].metro && !a.score.sezioni.at(-1).metro, chi);
      assert.ok(!r.trovate.includes('modulazione') && !r.trovate.includes('riarmonizzazione'), chi);
      a.score.sezioni.forEach((x) => viste.add(x.metro || '4/4'));
      r.trovate.forEach((x) => viste.add(x));
    }
  }
  for (const x of ['4/4', '6/8', '7/4', 'richiamo', 'solo', 'cameo']) assert.ok(viste.has(x), x);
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
