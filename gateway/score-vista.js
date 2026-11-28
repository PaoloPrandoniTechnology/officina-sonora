// Pentagramma in SVG e confronto fra due score, senza pagina: li usano l'editor della dashboard e i test.
// Lo score è quello strutturato di abc.js (che viene passato come «A»).
// shortcut: chiave di violino per tutte le voci, travature orizzontali, niente gruppi irregolari (lo score non li ha);
// per un'edizione a stampa si scarica l'.abc e lo si apre in un programma di notazione.
(function (radice) {
  'use strict';

  const LETTERE = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const BASE = [0, 2, 4, 5, 7, 9, 11];
  const QUINTE = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7,
    Am: 0, Em: 1, Bm: 2, 'F#m': 3, 'C#m': 4, 'G#m': 5, 'D#m': 6, 'A#m': 7, Dm: -1, Gm: -2, Cm: -3, Fm: -4, Bbm: -5, Ebm: -6, Abm: -7 };
  const SEGNO = { '-1': '♭', 0: '♮', 1: '♯' };
  const SEZIONI_IT = { intro: 'Introduzione', verse: 'Strofa', 'pre-chorus': 'Lancio', chorus: 'Ritornello', bridge: 'Ponte', interlude: 'Interludio', outro: 'Finale', instrumental: 'Strumentale' };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // alterazioni dell'armatura, per lettera (0 = Do)
  function armatura(tonalita) {
    const q = QUINTE[tonalita] || 0, alt = [0, 0, 0, 0, 0, 0, 0];
    const ordine = q > 0 ? [3, 0, 4, 1, 5, 2, 6] : [6, 2, 5, 1, 4, 0, 3];
    for (let i = 0; i < Math.abs(q); i++) alt[ordine[i]] = Math.sign(q);
    return alt;
  }

  // Nota MIDI -> posizione (passo diatonico: Do4 = 28) e alterazione da scrivere. «stato» vale per la battuta.
  function grafia(midi, tonalita, stato) {
    const chiave = armatura(tonalita);
    const pc = ((midi % 12) + 12) % 12;
    const di = (l, alt) => (BASE[l] + alt + 12) % 12 === pc;
    const verso = (QUINTE[tonalita] || 0) < 0 ? -1 : 1;
    let l = BASE.findIndex((_, i) => di(i, chiave[i])), alt;
    if (l >= 0) alt = chiave[l];
    else {
      l = BASE.indexOf(pc);
      alt = 0;
      if (l < 0) { alt = verso; l = BASE.findIndex((_, i) => di(i, verso)); }
    }
    const passo = (Math.round((midi - alt - BASE[l]) / 12) - 1) * 7 + l;
    const prima = stato && stato.has(passo) ? stato.get(passo) : chiave[l];
    if (stato) stato.set(passo, alt);
    return { passo, segno: alt === prima ? '' : SEGNO[alt] };
  }

  // ---------- disegno ----------
  const RIGO = 8, PRIMA = 30, MEZZA = 34; // distanza tra le righe; passo della prima riga (Mi4) e di quella centrale
  const FIGURE = [48, 32, 24, 16, 12, 8, 6, 4, 3, 2, 1];
  const PAUSE = { 8: '\u{1D13D}', 4: '\u{1D13E}', 2: '\u{1D13F}', 1: '\u{1D140}' };
  const base = (d) => (d % 3 === 0 ? (d * 2) / 3 : d); // durata senza il punto
  const puntata = (d) => d % 3 === 0;

  // una durata qualsiasi come somma di figure scrivibili
  function figure(durata) {
    const out = [];
    for (let resto = durata; resto > 0;) { const f = FIGURE.find((x) => x <= resto); out.push(f); resto -= f; }
    return out;
  }

  const larghezzaBattuta = (b, voci) => Math.max(76, 26 + Math.max(...voci.map((v) => (b[v] || [{ durata: 32 }]).reduce((n, e) => n + figure(e.durata).length, 0))) * 21, (b.accordi || []).length * 38 + 20);

  function pentagramma(A, score, { larghezza = 900, segnate = new Set(), scelta = null } = {}) {
    const battute = score.sezioni.flatMap((s, si) => s.battute.map((b, bi) => ({
      b, s: si, i: bi, metro: s.metro || score.metro, tonalita: s.tonalita || score.tonalita, titolo: bi ? '' : SEZIONI_IT[s.nome] || s.nome,
    })));
    const voci = battute.some((x) => (x.b.vocal || []).some((e) => e.midi !== null)) ? ['vocal', 'ins'] : ['ins'];
    // a capo: le battute che stanno in una riga, poi si allargano fino al margine
    const righe = [];
    let riga = null, metroPrima = null, chiavePrima = null;
    for (const x of battute) {
      const w = larghezzaBattuta(x.b, voci);
      const cambia = x.metro !== metroPrima || x.tonalita !== chiavePrima;
      if (!riga || riga.usata + w + (cambia ? 40 : 0) > larghezza) {
        const testa = 34 + Math.abs(QUINTE[x.tonalita] || 0) * 9;
        righe.push((riga = { testa, usata: testa, battute: [] }));
      }
      const extra = (x.metro !== metroPrima ? 22 : 0) + (x.tonalita !== chiavePrima && riga.battute.length ? Math.abs(QUINTE[x.tonalita] || 0) * 9 + 8 : 0);
      riga.battute.push({ ...x, w, extra, cambiaMetro: x.metro !== metroPrima, cambiaChiave: x.tonalita !== chiavePrima && riga.battute.length > 0 });
      riga.usata += w + extra;
      metroPrima = x.metro; chiavePrima = x.tonalita;
    }

    const out = [];
    const aperte = {}; // legature in attesa della nota successiva, per voce
    let alto = 0, massima = larghezza;
    righe.forEach((r, ri) => {
      // si allargano le battute, non gli spazi di metro e armatura: la riga finisce giusta al margine
      const larghezze = r.battute.reduce((n, x) => n + x.w, 0), fissi = r.usata - larghezze;
      const stira = ri === righe.length - 1 && r.usata < larghezza * 0.75 ? 1 : Math.max(1, (larghezza - 2 - fissi) / Math.max(1, larghezze));
      // spazio sopra e sotto secondo le note più alte e più basse della riga
      const piani = voci.map((voce) => {
        const passi = r.battute.flatMap((x) => (x.b[voce] || []).filter((e) => e.midi !== null).map((e) => grafia(e.midi, x.tonalita).passo));
        return { voce, sopra: Math.max(30, (Math.max(38, ...passi) - 38) * 4 + 30), sotto: Math.max(30, (30 - Math.min(30, ...passi)) * 4 + 22) };
      });
      let y = alto + 34;
      for (const p of piani) { p.y0 = y + p.sopra; y = p.y0 + 4 * RIGO + p.sotto; } // y0: riga più alta
      const larga = r.testa + r.battute.reduce((n, x) => n + x.w * stira + x.extra, 0);
      massima = Math.max(massima, larga);
      const yDi = (p, passo) => p.y0 + 4 * RIGO - (passo - PRIMA) * (RIGO / 2);
      const armaturaA = (p, tonalita, x) => {
        const q = QUINTE[tonalita] || 0;
        const posti = q > 0 ? [38, 35, 39, 36, 33, 37, 34] : [34, 37, 33, 36, 32, 35, 31];
        for (let i = 0; i < Math.abs(q); i++) out.push(`<text class="p-segno" x="${x + i * 9}" y="${yDi(p, posti[i]) + 5}">${q > 0 ? '♯' : '♭'}</text>`);
      };
      for (const p of piani) {
        for (let k = 0; k < 5; k++) out.push(`<line class="p-rigo" x1="2" x2="${larga}" y1="${p.y0 + k * RIGO}" y2="${p.y0 + k * RIGO}"/>`);
        out.push(`<text class="p-chiave" x="4" y="${p.y0 + 4 * RIGO}">\u{1D11E}</text>`);
        armaturaA(p, r.battute[0].tonalita, 28);
        if (voci.length > 1) out.push(`<text class="p-voce" x="4" y="${p.y0 - 8}">${p.voce === 'vocal' ? 'Voce' : 'Strumenti'}</text>`);
      }
      const cima = piani[0].y0, fondo = piani[piani.length - 1].y0 + 4 * RIGO;
      let x = r.testa;
      for (const m of r.battute) {
        const w = m.w * stira, chiaveBattuta = `${m.s},${m.i}`;
        if (m.cambiaChiave) for (const p of piani) armaturaA(p, m.tonalita, x + 6);
        const dopoChiave = x + (m.cambiaChiave ? Math.abs(QUINTE[m.tonalita] || 0) * 9 + 8 : 0);
        if (m.cambiaMetro) {
          const [su, giu] = m.metro.split('/');
          for (const p of piani) out.push(`<text class="p-metro" x="${dopoChiave + 11}" y="${p.y0 + 14}">${esc(su)}</text><text class="p-metro" x="${dopoChiave + 11}" y="${p.y0 + 30}">${esc(giu)}</text>`);
        }
        const x0 = x + m.extra;
        out.unshift(`<rect class="p-battuta${segnate.has(chiaveBattuta) ? ' segnata' : ''}" data-bat="${chiaveBattuta}" x="${x0}" y="${cima - 20}" width="${w}" height="${fondo - cima + 28}"/>`);
        if (m.titolo) out.push(`<text class="p-sezione" x="${x0 + 3}" y="${alto + 14}">${esc(m.titolo)}</text>`);
        const unita = A.unita(m.metro) || 32;
        const xDi = (pos) => x0 + 14 + (pos / unita) * (w - 18);
        // un accordo ripetuto nella stessa battuta si scrive una volta sola
        for (const [k, a] of (m.b.accordi || []).entries()) if (!k || a.sigla !== m.b.accordi[k - 1].sigla) out.push(`<text class="p-accordo" x="${xDi(a.pos) - 4}" y="${cima - 22}">${esc(a.sigla)}</text>`);
        for (const p of piani) disegnaBattuta(p, m, unita, xDi, yDi);
        x = x0 + w;
        out.push(`<line class="p-stanghetta" x1="${x}" x2="${x}" y1="${cima}" y2="${fondo}"/>`);
      }
      alto = y + 6;
    });

    function disegnaBattuta(p, m, unita, xDi, yDi) {
      const eventi = m.b[p.voce];
      if (!eventi) { // battuta vuota: pausa di semibreve al centro
        out.push(`<rect class="p-testa" x="${xDi(unita / 2) - 6}" y="${p.y0 + RIGO}" width="12" height="4"/>`);
        delete aperte[p.voce];
        return;
      }
      const stato = new Map(), note = [];
      let pos = 0;
      eventi.forEach((e, i) => {
        const pezzi = figure(e.durata);
        pezzi.forEach((d, k) => {
          const g = e.midi === null ? null : grafia(e.midi, m.tonalita, stato);
          note.push({ e, i, d, pos, g, lega: e.midi !== null && (k < pezzi.length - 1 || !!e.lega) });
          pos += d;
        });
      });
      // travature: figure sotto il quarto, consecutive, nello stesso quarto
      const gruppi = [];
      for (const n of note) {
        const stretta = n.g && base(n.d) <= 4;
        const ultimo = gruppi[gruppi.length - 1];
        if (stretta && ultimo && ultimo.quarto === Math.floor(n.pos / 8) && ultimo.fine === n.pos) { ultimo.note.push(n); ultimo.fine += n.d; }
        else if (stretta) gruppi.push({ quarto: Math.floor(n.pos / 8), fine: n.pos + n.d, note: [n] });
      }
      for (const g of gruppi.filter((x) => x.note.length > 1)) {
        const giu = g.note.reduce((a, n) => a + n.g.passo, 0) / g.note.length >= MEZZA;
        const ys = g.note.map((n) => yDi(p, n.g.passo));
        const yt = giu ? Math.max(...ys) + 24 : Math.min(...ys) - 24;
        g.note.forEach((n) => { n.trave = { giu, y: yt }; });
      }
      for (const n of note) {
        const chiave = `${m.s},${m.i},${p.voce},${n.i}`;
        const x = xDi(n.pos);
        const classe = `p-nota ${p.voce}${scelta === chiave ? ' scelta' : ''}`;
        if (!n.g) {
          const b = base(n.d);
          const segno = b >= 16 ? `<rect class="p-testa" x="${x - 5}" y="${p.y0 + (b >= 32 ? RIGO : 2 * RIGO - 4)}" width="12" height="4"/>`
            : `<text class="p-pausa" x="${x - 4}" y="${p.y0 + 3 * RIGO - 2}">${PAUSE[b] || PAUSE[8]}</text>`;
          out.push(`<g class="${classe}" data-ev="${chiave}"><rect class="p-presa" x="${x - 8}" y="${p.y0}" width="18" height="${4 * RIGO}"/>${segno}${puntata(n.d) ? `<circle class="p-testa" cx="${x + 10}" cy="${p.y0 + 12}" r="1.6"/>` : ''}</g>`);
          delete aperte[p.voce];
          continue;
        }
        const y = yDi(p, n.g.passo), b = base(n.d), giu = n.trave ? n.trave.giu : n.g.passo >= MEZZA;
        let s = '';
        for (let k = PRIMA - 2; k >= n.g.passo; k -= 2) s += `<line class="p-rigo" x1="${x - 8}" x2="${x + 8}" y1="${yDi(p, k)}" y2="${yDi(p, k)}"/>`;
        for (let k = PRIMA + 10; k <= n.g.passo; k += 2) s += `<line class="p-rigo" x1="${x - 8}" x2="${x + 8}" y1="${yDi(p, k)}" y2="${yDi(p, k)}"/>`;
        if (n.g.segno) s += `<text class="p-segno" x="${x - 15}" y="${y + 5}">${n.g.segno}</text>`;
        s += `<ellipse class="${b >= 16 ? 'p-vuota' : 'p-testa'}" cx="${x}" cy="${y}" rx="4.8" ry="3.6" transform="rotate(-18 ${x} ${y})"/>`;
        if (puntata(n.d)) s += `<circle class="p-testa" cx="${x + 9}" cy="${n.g.passo % 2 ? y : y - 3}" r="1.6"/>`;
        if (b < 32) {
          const xs = x + (giu ? -4.4 : 4.4), yt = n.trave ? n.trave.y : y + (giu ? 28 : -28);
          s += `<line class="p-gambo" x1="${xs}" x2="${xs}" y1="${y}" y2="${yt}"/>`;
          n.xs = xs;
          const code = b <= 1 ? 3 : b <= 2 ? 2 : b <= 4 ? 1 : 0;
          if (!n.trave) for (let k = 0; k < code; k++) { const yc = yt + (giu ? -k * 6 : k * 6); s += `<path class="p-coda" d="M${xs} ${yc}q9 ${giu ? -6 : 6} 6 ${giu ? -17 : 17}"/>`; }
        }
        out.push(`<g class="${classe}" data-ev="${chiave}"><title>${n.d}/32</title><rect class="p-presa" x="${x - 8}" y="${y - 7}" width="16" height="14"/>${s}</g>`);
        const da = aperte[p.voce];
        if (da) {
          const arco = (x1, x2, yy) => `<path class="p-legatura" d="M${x1} ${yy + 6}q${(x2 - x1) / 2} 8 ${x2 - x1} 0"/>`;
          // a capo: mezzo arco alla fine della riga di partenza e mezzo all'inizio di quella nuova
          out.push(da.y0 === p.y0 ? arco(da.x + 4, x - 4, y) : arco(da.x + 4, da.x + 22, da.y) + arco(x - 18, x - 4, y));
          delete aperte[p.voce];
        }
        if (n.lega) aperte[p.voce] = { x, y, y0: p.y0 };
      }
      for (const g of gruppi.filter((q) => q.note.length > 1)) {
        const { giu, y } = g.note[0].trave;
        const trave = (a, b, piano) => `<rect class="p-trave${piano ? ' seconda' : ''}" x="${a}" y="${y + (giu ? -3 - piano * 6 : piano * 6)}" width="${Math.max(5, b - a)}" height="3"/>`;
        out.push(trave(g.note[0].xs, g.note[g.note.length - 1].xs, 0));
        for (const [piano, limite] of [[1, 2], [2, 1]]) {
          g.note.forEach((n, i) => {
            if (base(n.d) > limite) return;
            const dopo = g.note[i + 1], prima = g.note[i - 1];
            if (dopo && base(dopo.d) <= limite) out.push(trave(n.xs, dopo.xs, piano).replace('p-trave', 'p-sotto-trave'));
            else if (!(prima && base(prima.d) <= limite)) out.push(trave(dopo ? n.xs : n.xs - 6, dopo ? n.xs + 6 : n.xs, piano).replace('p-trave', 'p-sotto-trave'));
          });
        }
      }
    }

    return `<svg class="pentagramma" width="${Math.ceil(massima) + 4}" height="${Math.ceil(alto) + 4}" role="img" aria-label="Pentagramma dello score">${out.join('')}</svg>`;
  }

  // ---------- confronto ----------
  // Le battute di uno score, ognuna con la sua impronta (metro, tonalità, accordi, note delle due voci)
  function piatte(A, score) {
    return score.sezioni.flatMap((s, si) => s.battute.map((b, bi) => ({
      s: si, b: bi, sezione: s.nome,
      firma: JSON.stringify([s.metro || score.metro, s.tonalita || score.tonalita, (b.accordi || []).map((a) => [a.pos, a.sigla]),
        ...['vocal', 'ins'].map((v) => (b[v] && b[v].some((e) => e.midi !== null) ? b[v].map((e) => [e.midi, e.durata, !!e.lega]) : null))]),
    })));
  }

  // Allinea le battute (sottosequenza comune più lunga): una battuta inserita non fa risultare diverse le seguenti
  function confronta(A, scoreA, scoreB) {
    const a = piatte(A, scoreA), b = piatte(A, scoreB);
    const t = Array.from({ length: a.length + 1 }, () => new Int32Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i].firma === b[j].firma ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const righe = [];
    let sa = [], sb = []; // battute senza gemella tra due uguali: si accoppiano come «diverse»
    const scarica = () => {
      for (let k = 0; k < Math.max(sa.length, sb.length); k++) righe.push({ tipo: sa[k] && sb[k] ? 'diversa' : sa[k] ? 'solo-a' : 'solo-b', a: sa[k] || null, b: sb[k] || null });
      sa = []; sb = [];
    };
    for (let i = 0, j = 0; i < a.length || j < b.length;) {
      if (i < a.length && j < b.length && a[i].firma === b[j].firma) { scarica(); righe.push({ tipo: 'uguale', a: a[i++], b: b[j++] }); }
      else if (j >= b.length || (i < a.length && t[i + 1][j] >= t[i][j + 1])) sa.push(a[i++]);
      else sb.push(b[j++]);
    }
    scarica();
    const diverse = righe.filter((r) => r.tipo !== 'uguale');
    const segnate = (lato) => new Set(diverse.filter((r) => r[lato]).map((r) => `${r[lato].s},${r[lato].b}`));
    return { righe, diverse: diverse.length, segnateA: segnate('a'), segnateB: segnate('b') };
  }

  const ScoreVista = { grafia, pentagramma, confronta };
  if (typeof module !== 'undefined' && module.exports) module.exports = ScoreVista; else radice.ScoreVista = ScoreVista;
})(this);
