// Melodia dei generi creativi, in due strati come lavora un compositore:
// 1. scheletro: una nota d'arrivo sul primo e sul terzo quarto, scelta tra le note dell'accordo lungo un percorso
//    che sale verso un apice e poi scende, con movimenti piccoli (programmazione dinamica);
// 2. superficie: un motivo di due battute (ritmo scritto a mano e "gesti") collega gli arrivi con note di passaggio,
//    di volta, arpeggi, appoggiature che risolvono e anticipi legati oltre la stanghetta.

// Motivi di due battute in trentaduesimi (8 = quarto). "|" stanghetta, negativo = pausa,
// "~" = anticipo legato alla battuta dopo, "v" = appoggiatura sull'arrivo.
const MOTIVI = {
  dritto: ['-4 4 4 4 6 6 4~ | 8 4 4 -8 8', 'v8 4 4 8 4 4~ | 12 4 16', '6 6 4 8 4 4 | -4 4 8 8 4 4~', '12 4 4 4 8 | 6 6 4 -16', '-8 4 4 4 8 4~ | 4 4 8 v8 8', '8 8 6 6 4~ | 16 -4 4 4 4'],
  swing: ['-4 4 6 2 6 2 8~ | 12 4 -16', 'v12 4 6 2 8 | -8 6 2 6 2 8~', '6 2 6 2 12 4~ | 8 6 2 v8 8', '-8 6 2 8 6 2~ | 6 2 8 -16', '16 -4 4 6 2 | 12 4 6 2 8~', '8 6 2 -4 4 6 2~ | v16 8 -8'],
  sincopato: ['-4 4 4 -2 6 4 8~ | 6 6 4 -16', '6 6 4 -4 4 4 4~ | 12 -4 2 2 4 8', '-8 2 2 4 6 6 4~ | 4 -4 8 v8 8', 'v8 -2 2 4 -4 4 8 | -4 2 2 4 4 4 12~', '4 -4 4 2 2 -4 8 4~ | 8 -8 6 2 8', '-2 2 4 4 -2 6 12~ | 6 2 8 -16'],
  ampio: ['16 8 8 | 24 8~', 'v16 16 | 12 4 16', '-8 8 12 4~ | 16 8 8', '24 4 4~ | v16 8 8', '12 4 8 8 | 32', '-16 8 4 4~ | 12 4 16'],
  danza: ['4 4 4 4 8 4 4 | 6 2 8 16', '8 6 2 4 4 4 4~ | 8 8 v8 8', '6 2 4 4 6 2 4 4 | 12 4 8 8', 'v8 4 4 4 4 8~ | 4 4 4 4 16', '-4 4 4 4 6 6 4~ | 8 4 4 16', '4 4 8 4 4 8 | 6 2 4 4 8 8'],
};
// chiusure di periodo: respirano
const CADENZE = ['8 8 4 4 8 | 24 -8', '12 4 v8 8 | 32', '6 6 4 8 8~ | 24 -8', '-8 8 8 8 | v16 16', '4 4 4 4 16 | 28 -4'];
// frasi d'assolo di una battuta: ritmo e gesti insieme (p passaggio, n volta, a arpeggio, s salto, c cromatica d'approccio, r ribattuta)
const LICK = [
  ['4 4 4 4 4 4 4 4', 'xapxpapc'], ['2 2 4 4 4 8 4 4', 'xppaxcxp'], ['-4 4 2 2 4 8 8', 'xxppaxx'], ['6 2 4 4 6 2 4 4', 'xnxaxpxc'], ['8 4 4 2 2 2 2 8', 'xsxpppcx'],
  ['4 -4 4 4 -4 4 8', 'xxrsxax'], ['12 4 4 4 4 4', 'xcxaap'], ['2 2 2 2 4 4 -4 4 8', 'xpppxaxcx'], ['4 4 4 4 16', 'xssnx'], ['-8 4 4 4 4 8', 'xxapac'], ['16 -8 2 2 4', 'xxppc'], ['4 2 2 4 4 4 4 4 4', 'xnnxaxpxc'],
];

// ---- stili Floyd: motivi, chiusure e frasi d'assolo originali ----
Object.assign(MOTIVI, {
  // psichedelico: cellule ostinate che girano, strappi, silenzi
  floydpsy: ['4 4 4 4 8 8 | 4 4 4 4 16', '-8 6 2 16 | 6 2 8 -16', '8 2 2 4 8 2 2 4 | 24 -8', '12 4 12 4~ | 16 -16',
    '-4 4 4 4 -4 4 4 4 | 16 16', 'v16 8 8 | -8 8 4 4 8', '2 2 2 2 8 -16 | -8 2 2 4 16~', '6 6 4 6 6 4 | 32'],
  // classico: frasi di chitarra che attaccano, tengono la nota e respirano
  floyd: ['-4 4 4 4 12 4~ | 12 4 -8 4 4', 'v8 4 4 6 2 8 | 16 -8 4 4~', '-8 4 4 8 4 4~ | 8 4 4 16', '12 4 4 4 8 | v12 4 8 -8',
    '6 2 8 4 4 4 4~ | 20 -4 4 4', '-4 4 8 6 2 8 | 4 4 8 -4 4 8', '8 8 4 4 4 4~ | 12 4 v8 8', 'v16 4 4 4 4 | -4 4 4 4 16'],
  // Gilmour: arcate ampie con slanci
  floydgil: ['-4 4 4 4 v12 4~ | 16 4 4 8', '8 4 4 12 4~ | 12 -4 8 8', 'v8 4 4 4 4 8 | 24 -4 4~', '-8 6 2 8 8~ | 8 4 4 v8 8',
    '4 4 8 4 4 8 | 20 4 8', '16 4 4 4 4~ | 8 8 -8 4 4', '-4 4 8 8 4 4~ | 4 4 8 16', 'v12 4 8 4 4 | -4 4 4 4 16~'],
});
const CADENZE_DI = {
  floydpsy: ['16 -16 | 32', '4 4 4 4 16 | -16 16', 'v16 16 | 24 -8', '-8 8 16 | 32', '8 8 8 8 | 28 -4'],
  floyd: ['24 8 | 32', 'v16 16 | 28 -4', '-8 8 16~ | 24 -8', '16 12 4 | 32', '-16 v16 | 32'],
  floydgil: ['v24 8 | 32', '12 4 16 | 28 -4', '-8 16 8~ | 32', '16 8 8 | v16 16', '-4 4 8 16 | 24 -8'],
};
const LICK_DI = {
  floydpsy: [['16 -16', 'xx'], ['8 8 16', 'xrx'], ['4 4 4 4 16', 'xnnnx'], ['-8 4 4 16', 'xxcx'], ['2 2 4 8 16', 'xppax'],
    ['6 2 6 2 16', 'xnxnx'], ['4 4 4 4 4 4 4 4', 'xrnrxrnc'], ['12 4 12 4', 'xcxc'], ['-4 4 8 -4 4 8', 'xxsxxa'],
    ['2 2 2 2 2 2 2 2 16', 'xppppppcx'], ['8 -8 4 4 8', 'xxrcx'], ['24 4 4', 'xpc']],
  floyd: [['-4 4 4 4 16', 'xxppx'], ['12 4 4 4 8', 'xpapx'], ['4 4 8 4 4 8', 'xpxapc'], ['6 2 8 6 2 8', 'xnxxpx'],
    ['-8 4 4 4 4 8', 'xxapac'], ['2 2 4 8 4 4 8', 'xppxpcx'], ['4 4 4 4 4 4 8', 'xapxpax'], ['8 4 4 2 2 4 8', 'xsxpppx'],
    ['-4 4 2 2 4 8 8', 'xxppaxx'], ['6 2 4 4 4 4 8', 'xpxapcx'], ['4 -4 4 4 4 4 8', 'xxrsxax'], ['2 2 2 2 4 4 4 4 8', 'xpppxaxcx']],
  floydgil: [['-4 4 8 16', 'xxsx'], ['8 4 4 8 8', 'xpxsx'], ['12 4 8 4 4', 'xpxap'], ['4 4 4 4 16', 'xaapx'],
    ['6 2 8 8 8', 'xpxax'], ['-8 8 4 4 8', 'xxapx'], ['4 4 8 4 4 8', 'xsxppx'], ['2 2 4 8 8 8', 'xppxsx'],
    ['4 4 4 4 8 8', 'xpapxn'], ['8 8 4 4 4 4', 'xsxpcx'], ['-4 4 4 4 4 4 8', 'xxaxppx'], ['2 2 4 4 4 4 4 8', 'xppaxpcx']],
};

function leggiMotivo(testo, lunghezza = 32) {
  return testo.split('|').flatMap((battuta, b) => {
    let pos = b * lunghezza;
    return battuta.trim().split(/\s+/).map((t) => {
      const durata = Math.abs(parseInt(t.replace('v', ''), 10));
      const e = { inizio: pos, durata, pausa: t.startsWith('-'), appoggia: t.startsWith('v'), anticipo: t.endsWith('~') };
      pos += durata;
      return e;
    });
  });
}

const PESI_GESTI = [['p', 45], ['a', 22], ['n', 14], ['r', 11], ['s', 8]];
function motivo(r, testo) {
  const note = leggiMotivo(testo);
  const gesto = () => { let x = r() * 100; return (PESI_GESTI.find(([, p]) => (x -= p) < 0) || PESI_GESTI[0])[0]; };
  return { testo, note, gesti: note.map(gesto), verso: note.map(() => (r() < 0.5 ? 1 : -1)) };
}

// metà della battuta, dove cade il secondo appoggio: in 7/4 il metro si sente 4+3
const appoggio = (lunghezza) => (lunghezza === 56 ? 32 : lunghezza / 2);

// Un motivo scritto in 4/4 portato in un altro metro: ogni battuta si riempie ripartendo dalle proprie figure,
// tagliate sugli appoggi
function adatta(m, lunghezza) {
  const note = [], gesti = [], verso = [];
  for (let b = 0; b < 2; b++) {
    const suoi = m.note.map((e, k) => k).filter((k) => Math.floor(m.note[k].inizio / 32) === b);
    for (let pos = 0, i = 0; suoi.length && pos < lunghezza; i++) {
      const k = suoi[i % suoi.length];
      const confine = pos < appoggio(lunghezza) ? appoggio(lunghezza) : lunghezza;
      const durata = Math.min(m.note[k].durata, confine - pos);
      note.push({ ...m.note[k], inizio: b * lunghezza + pos, durata, anticipo: m.note[k].anticipo && pos + durata === lunghezza });
      gesti.push(m.gesti[k]);
      verso.push(m.verso[k]);
      pos += durata;
    }
  }
  return { testo: `${m.testo}@${lunghezza}`, note, gesti, verso };
}

// Il riff (due battute scritte in Do, note come in materiale.noteDi) spostato sull'accordo del momento:
// resta nel registro del basso e della chitarra grave, e la terza segue il modo dell'accordo
function riffSu(riff, accordo, k, lunghezza = 32) {
  const radice = accordo.pcs[0];
  let sposta = radice > 6 ? radice - 12 : radice;
  const grave = Math.min(...riff.flat().filter((x) => x[0] !== null).map((x) => 60 + x[0]));
  while (grave + sposta < 40) sposta += 12; // Mi2, la corda più grave
  const ha = (semi) => accordo.pcs.includes((radice + semi) % 12);
  const battuta = riff[k % riff.length];
  const out = [];
  for (let pos = 0, i = 0; pos < lunghezza; i++) {
    const [x, figura] = battuta[i % battuta.length];
    const confine = pos < appoggio(lunghezza) && lunghezza !== 32 ? appoggio(lunghezza) : lunghezza;
    const durata = Math.min(figura, confine - pos);
    let midi = x === null ? null : 60 + x + sposta;
    if (midi !== null) {
      const intervallo = ((midi - radice) % 12 + 12) % 12;
      if ((intervallo === 3 && ha(4)) || (intervallo === 10 && ha(11))) midi += 1;
      else if (intervallo === 4 && ha(3)) midi -= 1;
    }
    out.push({ midi, durata });
    pos += durata;
  }
  return out;
}

// Riff di basso originali, in Do: due battute in ottavi e sedicesimi, con il vuoto che li rende orecchiabili
const RIFF = {
  floydpsy: ['Do3:4 Do3:4 -:4 Do3:4 Do#3:4 Do3:4 Sib2:8 | Do3:4 Do3:4 -:4 Do4:4 Sib3:4 Sol3:4 Do3:8',
    'Do3:6 Do3:2 Do4:8 Sib3:4 Sol3:4 Fa#3:4 Sol3:4 | Do3:6 Do3:2 Mib3:8 -:4 Do#3:4 Do3:8',
    'Do3:4 -:4 Sol2:4 Do3:4 Mib3:4 -:4 Do#3:8 | Do3:4 -:4 Sol2:4 Sib2:4 Do3:16',
    'Do3:2 Do3:2 Do4:4 Do3:2 Do3:2 Sib3:4 Do3:2 Do3:2 Sol3:4 Fa3:4 Mib3:4 | Do3:2 Do3:2 Do4:4 -:8 Do#3:8 Do3:8'],
  floyd: ['Do3:6 Do3:2 -:4 Sol3:4 Sib3:4 Do4:4 -:4 Sol3:4 | Do3:6 Do3:2 -:4 Mib3:4 Fa3:8 Sol3:4 Sib2:4',
    'Do3:4 -:2 Do3:2 Mib3:4 Fa3:4 Sol3:8 Fa3:4 Mib3:4 | Do3:4 -:2 Do3:2 Sib2:4 Sol2:4 Do3:16',
    'Do3:8 Do4:4 Sib3:4 -:4 Sol3:4 La3:4 Sib3:4 | Do3:8 Sol3:4 Fa3:4 -:4 Mib3:4 Fa3:4 Sol3:4',
    'Do3:4 Do3:4 Sol3:4 -:4 Fa3:6 Mib3:2 Do3:8 | -:4 Sol2:4 Sib2:4 Do3:4 Mib3:8 Do3:8',
    'Do3:6 Mib3:2 Do3:4 Fa3:4 Fa#3:2 Sol3:6 -:8 | Sib3:6 Sol3:2 Fa3:4 Mib3:4 Do3:16'],
  floydgil: ['Do3:8 -:4 Do3:4 Sol3:8 Sib3:4 Sol3:4 | Do3:8 -:4 Do3:4 Fa3:8 Mib3:8',
    'Do3:4 Do3:4 Do4:8 -:4 Sib3:4 Sol3:8 | Do3:4 Do3:4 Mib3:8 Fa3:4 Sol3:4 Do3:8',
    'Do3:6 Do3:2 Sol3:4 Do4:4 -:4 Sib3:4 La3:4 Sol3:4 | Fa3:6 Fa3:2 Mib3:4 Sol3:4 Do3:16',
    'Do3:8 Sol2:4 Do3:4 Mib3:4 Fa3:4 Sol3:8 | Sib3:8 Sol3:4 Fa3:4 Mib3:4 Re3:4 Do3:8'],
};

const vicino = (midi, ammesse) => ammesse.reduce((a, b) => (Math.abs(b - midi) < Math.abs(a - midi) ? b : a));
const accordoA = (accordi, pos) => [...accordi].reverse().find((a) => a.pos <= pos) || accordi[0];

// La scala della tonalità, piegata sull'accordo del momento: dove l'accordo esce dalla tonalità, la scala lo segue
function scalaDi(scala, tonica, accordo, basso, alto) {
  const pcs = new Set(scala.map((x) => (tonica + x) % 12));
  for (const pc of accordo.pcs) {
    if (pcs.has(pc)) continue;
    for (const vicina of [(pc + 1) % 12, (pc + 11) % 12]) if (!accordo.pcs.includes(vicina)) pcs.delete(vicina);
    pcs.add(pc);
  }
  const out = [];
  for (let m = basso; m <= alto; m++) if (pcs.has(m % 12)) out.push(m);
  return out;
}

const COSTO_SALTO = [1.4, 0, 0, 0.4, 0.5, 1.3, 2.4, 2.8, 4.5, 5, 7, 8, 9];

// Arrivi: uno ogni mezza battuta. cadenza = classi di altezza gradite per l'ultimo (finale di frase)
function scheletro(r, { battute, centro, basso, alto, daNota, cadenza, salita = 7, lunghezza = 32 }) {
  const slot = battute.flatMap((accordi) => [0, appoggio(lunghezza)].map((pos) => accordoA(accordi, pos)));
  const percorso = (t) => (t < 0.7 ? centro - 3 + (salita * t) / 0.7 : centro - 3 + salita - ((salita - 1) * (t - 0.7)) / 0.3);
  let strati = [{ midi: daNota ?? Math.round(percorso(0)), costo: 0, da: null }];
  slot.forEach((accordo, i) => {
    const meta = percorso(slot.length > 1 ? i / (slot.length - 1) : 0);
    const voci = [];
    for (let m = basso; m <= alto; m++) if (accordo.pcs.includes(m % 12) && Math.abs(m - centro) <= 11) voci.push(m);
    const rumore = new Map(voci.map((m) => [m, r() * 1.6]));
    strati = voci.map((m) => {
      const grado = accordo.pcs.indexOf(m % 12);
      let proprio = Math.abs(m - meta) * 0.3 + rumore.get(m) - (grado === 1 || grado === 3 ? 0.6 : 0) + (grado === 0 && i < slot.length - 1 ? 0.3 : 0);
      if (i === slot.length - 1 && cadenza && !cadenza.includes(m % 12)) proprio += 7;
      let migliore = null;
      for (const prima of strati) {
        const salto = Math.abs(m - prima.midi);
        const costo = prima.costo + proprio + (COSTO_SALTO[salto] ?? 12);
        if (!migliore || costo < migliore.costo) migliore = { midi: m, costo, da: prima };
      }
      return migliore;
    });
  });
  let nodo = strati.reduce((a, b) => (b.costo < a.costo ? b : a));
  const out = [];
  while (nodo.da) { out.unshift(nodo.midi); nodo = nodo.da; }
  return out;
}

// Due battute di melodia: motivo + arrivi. dopo = l'arrivo successivo, verso cui puntare in fondo
function frase({ battute, m, arrivi, dopo, scala, tonica, basso, alto, lunghezza = 32 }) {
  const mezzoDi = (inizio) => Math.floor(inizio / lunghezza) * 2 + (inizio % lunghezza >= appoggio(lunghezza) ? 1 : 0);
  const scaleDi = battute.map((accordi) => accordi.map((a) => ({ pos: a.pos, accordo: a, note: scalaDi(scala, tonica, a, basso, alto) })));
  const qui = (inizio) => accordoA(scaleDi[Math.floor(inizio / lunghezza)].map((x) => ({ ...x, pos: x.pos })), inizio % lunghezza);
  const note = m.note.filter((e) => e.inizio < battute.length * lunghezza);
  const arrivoDi = (inizio) => arrivi[mezzoDi(inizio)] ?? dopo ?? arrivi[arrivi.length - 1];
  const prossimo = (inizio) => arrivi[mezzoDi(inizio) + 1] ?? dopo ?? arrivi[arrivi.length - 1];
  let ultima = arrivi[0];
  let risolvi = null;
  let coperto = -1; // ultimo arrivo già suonato
  const suono = note.map((e, k) => {
    if (e.pausa) return null;
    const fine = e.inizio + e.durata;
    const { note: scalaQui, accordo } = qui(e.inizio);
    const mezzo = mezzoDi(e.inizio);
    const seguente = note.slice(k + 1).find((x) => !x.pausa);
    let midi;
    if (risolvi !== null) { midi = risolvi; risolvi = null; coperto = mezzo; }
    else if (e.anticipo) midi = prossimo(e.inizio);
    else if (mezzo > coperto) {
      // la prima nota di ogni mezza battuta porta l'arrivo
      midi = arrivoDi(e.inizio);
      coperto = mezzo;
      if (e.appoggia && seguente && !seguente.pausa) {
        const sopra = scalaQui.find((x) => x > midi);
        if (sopra !== undefined && sopra - midi <= 2) { risolvi = midi; midi = sopra; }
      }
    } else {
      const meta = prossimo(e.inizio);
      const verso = meta > ultima ? 1 : meta < ultima ? -1 : m.verso[k];
      const passo = (da, d) => { const i = scalaQui.indexOf(vicino(da, scalaQui)); return scalaQui[Math.max(0, Math.min(scalaQui.length - 1, i + d))]; };
      const accordali = scalaQui.filter((x) => accordo.pcs.includes(x % 12));
      const ultimaPrimaDellArrivo = !seguente || mezzoDi(seguente.inizio) > mezzo || fine % lunghezza === 0 || fine % lunghezza === appoggio(lunghezza);
      let g = m.gesti[k];
      if (g === 'c') midi = meta - 1;
      // l'ultima nota prima di un arrivo lo prepara per grado
      else if (ultimaPrimaDellArrivo) { midi = passo(meta, ultima >= meta ? 1 : -1); if (midi === ultima) midi = passo(meta, ultima >= meta ? -1 : 1); }
      else if (g === 'a') midi = (verso > 0 ? accordali.find((x) => x > ultima) : [...accordali].reverse().find((x) => x < ultima)) ?? passo(ultima, verso);
      else if (g === 'n') midi = passo(ultima, m.verso[k]);
      else if (g === 's') midi = accordali.find((x) => x >= ultima + 5 && x <= ultima + 9) ?? passo(ultima, 2);
      else if (g === 'r') midi = ultima;
      else midi = passo(ultima, verso);
    }
    // dopo un salto largo si torna indietro per grado
    midi = Math.max(basso, Math.min(alto, midi));
    ultima = midi;
    return { midi, anticipo: e.anticipo && fine % lunghezza === 0 };
  });
  return battute.map((_, b) => {
    const eventi = [];
    note.forEach((e, k) => {
      if (Math.floor(e.inizio / lunghezza) !== b) return;
      const s = suono[k];
      eventi.push(s ? { midi: s.midi, durata: e.durata, ...(s.anticipo ? { lega: true } : {}) } : { midi: null, durata: e.durata });
    });
    return eventi;
  });
}

// Salda gli anticipi: la nota legata prosegue nella battuta dopo; se lì non c'è una nota, la legatura si toglie
function salda(battute) {
  const eventi = battute.flatMap((b) => b.ins || [{ midi: null, durata: b.lunghezza || 32 }]);
  eventi.forEach((e, i) => {
    if (!e.lega) return;
    const poi = eventi[i + 1];
    if (!poi || poi.midi === null) delete e.lega;
    else poi.midi = e.midi;
  });
  return battute;
}

if (typeof module !== 'undefined') module.exports = { MOTIVI, CADENZE, LICK, CADENZE_DI, LICK_DI, RIFF, riffSu, motivo, leggiMotivo, adatta, appoggio, scalaDi, scheletro, frase, salda };
