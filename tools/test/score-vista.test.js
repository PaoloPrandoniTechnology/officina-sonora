// Pentagramma e confronto fra due score: solo funzioni, senza pagina
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../../src/compositore/abc.js');
const E = require('../../src/compositore/estro.js');
const V = require('../../gateway/score-vista.js');

const battuta = (ins, accordo = 'C', vocal = null) => ({ accordi: [{ pos: 0, sigla: accordo }], vocal, ins });
const nota = (midi, durata) => ({ midi, durata });
const score = (battute, extra = {}) => ({ bpm: 100, metro: '4/4', tonalita: 'C', sezioni: [{ nome: 'verse', battute }], ...extra });
const quante = (svg, re) => (svg.match(re) || []).length;

test('posizione sul pentagramma: nome, alterazione secondo l’armatura', () => {
  assert.deepEqual(V.grafia(64, 'C'), { passo: 30, segno: '' }); // Mi4: prima riga
  assert.deepEqual(V.grafia(60, 'C'), { passo: 28, segno: '' }); // Do4
  assert.deepEqual(V.grafia(61, 'C'), { passo: 28, segno: '♯' });
  assert.deepEqual(V.grafia(61, 'F'), { passo: 29, segno: '♭' }); // in Fa si scrive Re♭
  assert.deepEqual(V.grafia(66, 'G'), { passo: 31, segno: '' }); // Fa# già in armatura
  assert.deepEqual(V.grafia(65, 'G'), { passo: 31, segno: '♮' });
  assert.deepEqual(V.grafia(70, 'Dm'), { passo: 34, segno: '' }); // Si♭ in armatura
  assert.deepEqual(V.grafia(59, 'Cb'), { passo: 28, segno: '' }); // Do♭ = Si
});

test('pentagramma: note cliccabili, accordi, sezioni, alterazioni valide fino a fine battuta', () => {
  const s = score([battuta([nota(61, 8), nota(61, 8), nota(null, 8), nota(72, 8)], 'Am7'), battuta([nota(61, 32)], 'G')]);
  const svg = V.pentagramma(A, s, { larghezza: 900 });
  assert.match(svg, /^<svg /);
  assert.equal(quante(svg, /data-ev="0,[01],ins,\d"/g), 5); // 4 note e la pausa
  assert.equal(quante(svg, /♯/g), 2, 'il diesis si ripete solo alla battuta dopo');
  assert.match(svg, /Am7/);
  assert.match(svg, /Strofa|verse/);
  assert.match(svg, /data-bat="0,1"/);
  assert.doesNotMatch(svg, /NaN|undefined/);
});

test('pentagramma: travature per quarto, legature, due voci, battute evidenziate, a capo', () => {
  const ottavi = Array.from({ length: 8 }, (_, i) => nota(64 + (i % 3), 4));
  const lunga = [{ midi: 67, durata: 32, lega: true }];
  const s = score([battuta(ottavi), battuta(lunga), battuta([nota(67, 5), nota(null, 27)]), battuta(null, 'C', [nota(60, 32)])]);
  const svg = V.pentagramma(A, s, { larghezza: 420, segnate: new Set(['0,2']) });
  assert.equal(quante(svg, /class="p-trave"/g), 5, 'quattro coppie di ottavi e la durata 5 spezzata');
  assert.ok(quante(svg, /class="p-legatura"/g) >= 2, 'legatura tra battute e dentro la durata 5');
  assert.equal(quante(svg, /class="p-battuta segnata"/g), 1);
  assert.ok(quante(svg, /class="p-chiave"/g) >= 4, 'due voci su più righe');
  assert.doesNotMatch(svg, /NaN|undefined/);
});

test('pentagramma: i testi dello score non diventano marcatura', () => {
  const s = score([battuta([nota(60, 32)])]);
  s.sezioni[0].nome = '<img src=x>';
  assert.doesNotMatch(V.pentagramma(A, s, {}), /<img/);
});

test('pentagramma: reggono gli score veri del compositore (metri dispari e armature)', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const r = E.componi({ cat: { carattere: 'floyd-classico', energia: 3 }, bpm: 70, tonalita: 'Fa diesis minore', durata_s: 300, estro: 2, seed, candidati: 3 });
    const svg = V.pentagramma(A, A.leggiAbc(r.abc).score, { larghezza: 1000 });
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  }
});

test('confronto: identici, una nota cambiata, una battuta inserita non segna tutte le altre', () => {
  const base = [60, 62, 64, 65].map((m) => battuta([nota(m, 32)]));
  const copia = () => JSON.parse(JSON.stringify(score(base)));
  assert.equal(V.confronta(A, copia(), copia()).diverse, 0);
  const cambiato = copia();
  cambiato.sezioni[0].battute[2].ins[0].midi = 71;
  const r = V.confronta(A, copia(), cambiato);
  assert.deepEqual(r.righe.map((x) => x.tipo), ['uguale', 'uguale', 'diversa', 'uguale']);
  assert.deepEqual([...r.segnateA], ['0,2']);
  assert.deepEqual([...r.segnateB], ['0,2']);
  const inserito = copia();
  inserito.sezioni[0].battute.splice(1, 0, battuta([nota(79, 32)]));
  const i = V.confronta(A, copia(), inserito);
  assert.deepEqual(i.righe.map((x) => x.tipo), ['uguale', 'solo-b', 'uguale', 'uguale', 'uguale']);
  assert.equal(i.diverse, 1);
  const tolto = V.confronta(A, inserito, copia());
  assert.deepEqual(tolto.righe.map((x) => x.tipo), ['uguale', 'solo-a', 'uguale', 'uguale', 'uguale']);
});

test('confronto: contano anche accordi e tonalità', () => {
  const a = score([battuta([nota(60, 32)], 'C')]);
  const b = score([battuta([nota(60, 32)], 'Am')]);
  assert.equal(V.confronta(A, a, b).diverse, 1);
  assert.equal(V.confronta(A, a, score([battuta([nota(60, 32)], 'C')], { tonalita: 'G' })).diverse, 1);
});
