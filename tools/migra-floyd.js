// Aggiunge la raccolta Floyd e i sei generi in stile Pink Floyd, sospesi. Si può rilanciare: i generi presenti
// restano come sono. Uso: node tools/migra-floyd.js [cartella-config]; poi node tools/genera-vocabolario.js
const fs = require('fs');
const path = require('path');
const { scriviAtomico } = require('../gateway/disco');

// Organico: [nome italiano, descrizione inglese per il motore, ruolo]. La chitarra guida, il basso porta il riff,
// synth e organo sono l'unico colore a scelta e stanno dietro
const SPAZIO = 'guitar forward rock mix with the bass up front';
const RITMICA = ['chitarra ritmica', 'crunchy electric rhythm guitar power chords', 'fisso'];
const EPOCHE = [
  {
    nome: 'Floyd psichedelico', carattere: 'floyd-psy', bpm: [70, 110], energia: 4,
    tonalita: ['Mi minore', 'La minore', 'Mi maggiore'],
    en: { genre: 'guitar driven psychedelic rock', rhythm: 'hypnotic bass riff groove, tom driven drums', mood: 'mysterious, raw, trance like', space: `${SPAZIO}, vintage tape echo` },
    strumenti: [
      ['chitarra solista', 'dominant fuzz lead electric guitar upfront, slide with tape echo', 'fisso'], ['basso con riff', 'loud catchy bass guitar riff, punchy and prominent', 'fisso'],
      RITMICA, ['batteria con tom', 'tom heavy drums with mallets and cymbal swells', 'fisso'],
      ['organo di sottofondo', 'quiet organ far in the background', 'scelta'], ['rumori di nastro', 'faint tape effects in the background', 'scelta'],
    ],
    forme: ['viaggio', 'suite'],
    // [nome della variante, colore: atmosfera e andamento, mai strumenti]
    colori_stile: [['cosmica', 'cosmic atmosphere, long hypnotic build'], ['febbrile', 'urgent restless momentum, fuzzy raw energy'],
      ['sognante', 'dreamy pastoral calm, gentle drifting passages'], ['rituale', 'ritualistic tension, slowly swelling crescendo']],
    colori: ['#14062b', '#7b2fbf', '#f2a33a'], immagine: 'swirling liquid light show nebula over a dark planet, 1960s psychedelic poster art, deep violet and orange',
    temi: 'distant planets, a childhood garden at night, strange machines dreaming, voices from the radio, getting lost on purpose',
  },
  {
    nome: 'Floyd classico', carattere: 'floyd-classico', bpm: [60, 80], energia: 4,
    tonalita: ['Mi minore', 'Re minore', 'Sol minore', 'Si minore', 'Fa diesis minore', 'Re maggiore'],
    en: { genre: 'guitar driven 1970s progressive rock', rhythm: 'powerful bass riff groove, slow heavy backbeat', mood: 'melancholic, powerful, introspective', space: `${SPAZIO}, warm analog 1970s studio` },
    strumenti: [
      ['chitarra solista', 'dominant lead electric guitar upfront, expressive bends, long guitar solos', 'fisso'], ['basso con riff', 'loud catchy bass guitar riff, punchy and prominent', 'fisso'],
      RITMICA, ['batteria larga', 'relaxed roomy drums with soft toms', 'fisso'],
      ['synth di sottofondo', 'subtle synth pad far in the background', 'scelta'], ['organo di sottofondo', 'quiet organ far in the background', 'scelta'],
    ],
    forme: ['suite', 'ballata'],
    colori_stile: [['dramma', 'brooding verses, huge dramatic climax'], ['graffiante', 'bluesy swagger, gritty and confident'],
      ['malinconica', 'wistful hushed verses, swelling emotional chorus'], ['inesorabile', 'relentless mechanical drive, ominous tension']],
    colori: ['#05070d', '#1f6f8b', '#f4d35e'], immagine: 'lone beam of light crossing a vast black space into a faint spectrum, surreal 1970s album art, minimal',
    temi: 'the weight of passing time, an empty chair where a friend used to be, money and machines, a wall built one small refusal at a time, the quiet before a mind gives way',
  },
  {
    nome: 'Floyd Gilmour', carattere: 'floyd-gilmour', bpm: [64, 92], energia: 4,
    tonalita: ['Do minore', 'Mi minore', 'Si minore', 'Re maggiore'],
    en: { genre: 'guitar driven atmospheric rock', rhythm: 'driving bass riff, broad steady backbeat', mood: 'soaring, emotional, nostalgic', space: `${SPAZIO}, wide polished studio sound` },
    strumenti: [
      ['chitarra solista', 'soaring overdriven lead electric guitar upfront, wide bends and vibrato', 'fisso'], ['basso con riff', 'loud catchy bass guitar riff, punchy and prominent', 'fisso'],
      RITMICA, ['batteria ampia', 'big reverberant drums', 'fisso'],
      ['synth di sottofondo', 'subtle synth pad far in the background', 'scelta'], ['organo di sottofondo', 'quiet organ far in the background', 'scelta'],
    ],
    forme: ['ballata', 'viaggio'],
    colori_stile: [['orizzonte', 'wide open horizons, patient soaring climax'], ['intima', 'intimate quiet opening, warm reflective feel'],
      ['trionfale', 'uplifting anthemic lift, bright triumphant finale'], ['crepuscolare', 'twilight melancholy, aching slow build']],
    colori: ['#0e2233', '#4b8bbe', '#f6e7c1'], immagine: 'endless calm sea of clouds at dawn with a small boat, painterly surreal landscape, blue and pale gold',
    temi: 'silence between two people, signals sent and never answered, the river of youth, starting again, high hills seen from far away',
  },
];

// Forme lunghe, con tre strofe
const sez = (t) => t.split(' ').map((x) => `[${x}]`);
const FORME = {
  suite: sez('intro verse verse chorus bridge verse chorus outro'),
  viaggio: sez('intro verse chorus verse bridge verse chorus outro'),
  ballata: sez('intro verse pre-chorus chorus verse pre-chorus chorus bridge verse chorus outro'),
};
const variantiDi = (e) => e.colori_stile.map(([nome, colore]) => ({ nome, keywords: colore, colore }));
const segnaposto = (c) => (c.varianti || []).length === 1 && c.varianti[0].nome === 'base';

function genere(e, cantato) {
  const nome = cantato ? `${e.nome} cantato` : e.nome;
  return {
    name: nome.replace(/ /g, '-'),
    genere: nome,
    raccolta: 'Floyd',
    famiglia: 'rock',
    voce: cantato ? 'testo' : 'strumentale',
    ...(cantato ? { testi: 'auto', lingua: 'en', timbro: 'maschile', temi: e.temi } : {}),
    energia: e.energia,
    estro: cantato ? 0 : 2,
    carattere: e.carattere,
    bpm: e.bpm,
    durata: '300-355',
    attivita: 'ascolto attento',
    strutture: e.forme,
    stile: `${e.en.genre}, ${e.en.mood}`,
    tonalita: e.tonalita,
    strumenti: e.strumenti.map((s) => s[0]),
    organico: { fissi: e.strumenti.filter((s) => s[2] === 'fisso').map((s) => s[0]), scelta: e.strumenti.filter((s) => s[2] === 'scelta').map((s) => s[0]) },
    vietati: ['batteria elettronica da ballo', 'autotune', 'ritmo frenetico', 'synth dominante'],
    influenze: [],
    enfasi: 'chitarra protagonista, riff di basso potente e orecchiabile',
    melodia: 'frasi di chitarra con bending, riff di basso che ritorna',
    accordi: 'accordi tenuti, vamp e sospesi',
    ritmica: 'tempo lento e spazioso',
    varianti: variantiDi(e),
    colori: e.colori,
    copertina: { font: 'Georgia', corsivo: false, etichetta: nome, prompt: `${e.immagine}, no text` },
    en: { ...e.en, instruments: Object.fromEntries(e.strumenti.map((s) => [s[0], s[1]])), influences: {} },
  };
}

// Porta il suono scritto qui (strumenti, descrittori, riff in primo piano) sui generi già presenti,
// lasciando il resto della scheda com'è
const SUONO = ['strumenti', 'organico', 'en', 'stile', 'varianti', 'vietati', 'enfasi', 'melodia', 'ritmica'];

function migra(dir, { suono = false } = {}) {
  const FILE = path.join(dir, 'catalogo.json');
  const PARAMETRI = path.join(dir, 'parametri.json');
  const cat = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const par = JSON.parse(fs.readFileSync(PARAMETRI, 'utf8'));
  if (!(cat.raccolte || []).some((r) => r.nome === 'Floyd')) cat.raccolte = [...(cat.raccolte || []), { nome: 'Floyd', playlist: 'Floyd' }];
  const aggiornatiSchede = new Set();
  const nuovi = EPOCHE.flatMap((e) => [genere(e, false), genere(e, true)]).filter((g) => !cat.categories.some((c) => c.name === g.name));
  par.generi = par.generi || {};
  const aggiornati = suono ? EPOCHE.flatMap((e) => [genere(e, false), genere(e, true)]).filter((g) => {
    const c = cat.categories.find((x) => x.name === g.name);
    if (c) for (const k of SUONO) c[k] = g[k];
    return c;
  }) : [];
  for (const g of nuovi) par.generi[g.name] = { peso: 1, attivo: false, note: [] };
  cat.categories.push(...nuovi);
  // le forme si aggiungono a quelle del catalogo; un catalogo che non le elenca usa quelle di serie del codice
  if (cat.strutture) cat.strutture = { ...FORME, ...cat.strutture };
  // schede ancora con la variante segnaposto: varianti e forme vere, il resto resta com'è
  for (const e of EPOCHE) {
    for (const g of [genere(e, false), genere(e, true)]) {
      const c = cat.categories.find((x) => x.name === g.name);
      if (!c || !segnaposto(c)) continue;
      c.varianti = g.varianti;
      if (cat.strutture && String(c.strutture) === 'arco,crescendo') c.strutture = [...g.strutture];
      aggiornatiSchede.add(g.name);
    }
  }
  // prima i parametri: un genere non deve mai comparire acceso
  if (nuovi.length) scriviAtomico(PARAMETRI, JSON.stringify(par, null, 2));
  scriviAtomico(FILE, JSON.stringify(cat, null, 2));
  return [...new Set([...nuovi, ...aggiornati].map((g) => g.name).concat([...aggiornatiSchede]))];
}

if (require.main === module) {
  const suono = process.argv.includes('--suono');
  const dir = process.argv.slice(2).find((a) => !a.startsWith('--')) || path.join(__dirname, '..', 'config');
  console.log('aggiunti o aggiornati:', migra(dir, { suono }).join(', ') || 'nessuno');
}
module.exports = { migra, EPOCHE };
