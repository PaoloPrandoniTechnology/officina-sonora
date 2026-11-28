// Aggiunge la raccolta Floyd e i sei generi in stile Pink Floyd, sospesi. Si può rilanciare: i generi presenti
// restano come sono. Uso: node tools/migra-floyd.js [cartella-config]; poi node tools/genera-vocabolario.js
const fs = require('fs');
const path = require('path');
const { scriviAtomico } = require('../gateway/disco');

// Organico: [nome italiano, descrizione inglese per il motore, ruolo]
const EPOCHE = [
  {
    nome: 'Floyd psichedelico', carattere: 'floyd-psy', bpm: [70, 110], energia: 3,
    tonalita: ['Mi minore', 'La minore', 'Mi maggiore'],
    en: { genre: '1960s psychedelic space rock', rhythm: 'hypnotic ostinato groove, tom driven drums', mood: 'cosmic, mysterious, trance like', space: 'vintage tape echo, wide experimental stereo mix' },
    strumenti: [
      ['organo a transistor', 'reedy transistor combo organ drones', 'fisso'], ['chitarra con eco a nastro', 'electric guitar with tape echo and slide', 'fisso'],
      ['basso ostinato', 'picked electric bass ostinato', 'fisso'], ['batteria con tom', 'tom heavy drums with mallets and cymbal swells', 'fisso'],
      ['vibrafono', 'shimmering vibraphone and celesta', 'scelta'], ['rumori di nastro', 'tape loops and eerie electronic swoops', 'scelta'], ['gong', 'deep gong and cymbal washes', 'scelta'],
    ],
    colori: ['#14062b', '#7b2fbf', '#f2a33a'], immagine: 'swirling liquid light show nebula over a dark planet, 1960s psychedelic poster art, deep violet and orange',
    temi: 'distant planets, a childhood garden at night, strange machines dreaming, voices from the radio, getting lost on purpose',
  },
  {
    nome: 'Floyd classico', carattere: 'floyd-classico', bpm: [60, 80], energia: 3,
    tonalita: ['Mi minore', 'Re minore', 'Sol minore', 'Si minore', 'Fa diesis minore', 'Re maggiore'],
    en: { genre: '1970s atmospheric progressive rock', rhythm: 'slow spacious half time groove', mood: 'melancholic, vast, introspective, long slow build', space: 'warm analog 1970s studio, deep plate reverb, wide dynamic range' },
    strumenti: [
      ['chitarra solista cantabile', 'expressive sustained lead guitar with wide bends and echo', 'fisso'], ['organo Hammond', 'warm Hammond organ pads', 'fisso'],
      ['basso rotondo', 'round melodic electric bass', 'fisso'], ['batteria larga', 'relaxed roomy drums with soft toms', 'fisso'],
      ['piano elettrico', 'mellow electric piano with jazz colored chords', 'scelta'], ['synth analogico', 'analog synth string pads and gliding lead', 'scelta'],
      ['sassofono tenore', 'breathy tenor saxophone solo', 'scelta'], ['lap steel', 'weeping lap steel guitar swells', 'scelta'],
    ],
    colori: ['#05070d', '#1f6f8b', '#f4d35e'], immagine: 'lone beam of light crossing a vast black space into a faint spectrum, surreal 1970s album art, minimal',
    temi: 'the weight of passing time, an empty chair where a friend used to be, money and machines, a wall built one small refusal at a time, the quiet before a mind gives way',
  },
  {
    nome: 'Floyd Gilmour', carattere: 'floyd-gilmour', bpm: [64, 92], energia: 3,
    tonalita: ['Do minore', 'Mi minore', 'Si minore', 'Re maggiore'],
    en: { genre: 'cinematic atmospheric art rock', rhythm: 'broad steady mid slow groove', mood: 'reflective, soaring, nostalgic', space: 'lush polished mix, huge ambient reverb, spacious stereo' },
    strumenti: [
      ['chitarra solista ampia', 'soaring clean to overdriven lead guitar with delay and vibrato', 'fisso'], ['pad digitali', 'lush digital synth pads', 'fisso'],
      ['basso profondo', 'deep sustained bass', 'fisso'], ['batteria ampia', 'big reverberant drums', 'fisso'],
      ['chitarra classica', 'nylon string guitar figures', 'scelta'], ['archi ampi', 'wide cinematic string section', 'scelta'],
      ['pianoforte', 'sparse reflective piano', 'scelta'], ['campane', 'distant tolling church bell', 'scelta'],
    ],
    colori: ['#0e2233', '#4b8bbe', '#f6e7c1'], immagine: 'endless calm sea of clouds at dawn with a small boat, painterly surreal landscape, blue and pale gold',
    temi: 'silence between two people, signals sent and never answered, the river of youth, starting again, high hills seen from far away',
  },
];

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
    strutture: ['arco', 'crescendo'],
    stile: `${e.en.genre}, ${e.en.mood}`,
    tonalita: e.tonalita,
    strumenti: e.strumenti.map((s) => s[0]),
    organico: { fissi: e.strumenti.filter((s) => s[2] === 'fisso').map((s) => s[0]), scelta: e.strumenti.filter((s) => s[2] === 'scelta').map((s) => s[0]) },
    vietati: ['batteria elettronica da ballo', 'autotune', 'ritmo frenetico'],
    influenze: [],
    enfasi: 'introduzione lunga, crescita lenta, assolo che canta',
    melodia: 'poche note lunghe, pentatonica con bending, motivo che ritorna',
    accordi: 'accordi tenuti, vamp e sospesi',
    ritmica: 'tempo lento e spazioso',
    varianti: [{ nome: 'base', keywords: `${e.en.genre}, ${e.en.mood}` }],
    colori: e.colori,
    copertina: { font: 'Georgia', corsivo: false, etichetta: nome, prompt: `${e.immagine}, no text` },
    en: { ...e.en, instruments: Object.fromEntries(e.strumenti.map((s) => [s[0], s[1]])), influences: {} },
  };
}

function migra(dir) {
  const FILE = path.join(dir, 'catalogo.json');
  const PARAMETRI = path.join(dir, 'parametri.json');
  const cat = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const par = JSON.parse(fs.readFileSync(PARAMETRI, 'utf8'));
  if (!(cat.raccolte || []).some((r) => r.nome === 'Floyd')) cat.raccolte = [...(cat.raccolte || []), { nome: 'Floyd', playlist: 'Floyd' }];
  const nuovi = EPOCHE.flatMap((e) => [genere(e, false), genere(e, true)]).filter((g) => !cat.categories.some((c) => c.name === g.name));
  par.generi = par.generi || {};
  for (const g of nuovi) par.generi[g.name] = { peso: 1, attivo: false, note: [] };
  cat.categories.push(...nuovi);
  // prima i parametri: un genere non deve mai comparire acceso
  scriviAtomico(PARAMETRI, JSON.stringify(par, null, 2));
  scriviAtomico(FILE, JSON.stringify(cat, null, 2));
  return nuovi.map((g) => g.name);
}

if (require.main === module) console.log('aggiunti:', migra(process.argv[2] || path.join(__dirname, '..', 'config')).join(', ') || 'nessuno');
module.exports = { migra };
