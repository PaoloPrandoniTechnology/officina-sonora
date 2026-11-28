// Pagina Ricerca: le proposte dell'agente, con fonte ed effetto, da approvare, rifiutare o annullare.
window.PaginaRicerca = function (app) {
  'use strict';
  const { $, esc, imposta, toast, chiedi, invia, leggi, data } = app;
  const radice = $('#riPagina');
  let dati = null;
  let errore = '';
  let attesa = null;
  let genereScelto = '';
  const nome = (g) => (((dati && dati.generi) || []).find((x) => x.nome === g) || {}).etichetta || g;
  const RUOLI = { strofa: 'strofa', pre: 'pre-ritornello', rit: 'ritornello', ponte: 'ponte' };

  const valore = (p) => (p.tipo === 'accordi' ? `${p.campi.testo}` : p.tipo === 'forma' ? `${p.campi.nome}: ${p.campi.testo}` : p.campi.termine);
  function effetto(p) {
    if (p.tipo === 'accordi') return `Nuovo giro del compositore per la parte «${RUOLI[p.campi.ruolo]}», modo ${p.campi.modo === 'm' ? 'minore' : 'maggiore'} (si vede in Composizione → Accordi).`;
    if (p.tipo === 'forma') return 'Nuova forma del compositore (si vede in Composizione → Forme).';
    if (p.tipo === 'descrittore') return 'Aggiunto allo stile del genere (si vede in Controllo → Linee guida).';
    return 'Aggiunto ai temi da cui nascono le parole (si vede nella scheda del genere).';
  }
  const carta = (p) => `<article class="card c6"><h3>${esc(nome(p.genere))} <span class="tag">${esc(dati.tipi[p.tipo] || p.tipo)}</span></h3>
    <div class="prompt">${esc(valore(p))}</div>
    <p>${esc(effetto(p))}</p>
    ${p.motivo ? `<p class="muted">${esc(p.motivo)}</p>` : ''}
    <p class="muted">Fonte: <a href="${esc(p.fonte.url)}" target="_blank" rel="noopener noreferrer">${esc(p.fonte.titolo)}</a>, ${data(p.creata)}</p>
    <p style="display:flex;gap:8px"><button type="button" class="btn small" data-ri="approva" data-id="${esc(p.id)}">Approva</button><button type="button" class="btn small ghost" data-ri="rifiuta" data-id="${esc(p.id)}">Rifiuta</button></p></article>`;
  const STATI = { approvata: ['ok', 'approvata'], rifiutata: ['w', 'rifiutata'], annullata: ['w', 'annullata'] };

  function disegna() {
    if (!dati) return imposta(radice, errore ? `<div class="empty">Impossibile leggere la ricerca: ${esc(errore)}</div>` : '<div class="empty">Caricamento…</div>');
    const nuove = dati.proposte.filter((p) => p.stato === 'nuova');
    const decise = dati.proposte.filter((p) => p.stato !== 'nuova').sort((a, b) => String(b.decisa).localeCompare(String(a.decisa))).slice(0, 60);
    if (!genereScelto) genereScelto = (dati.generi.find((g) => g.attivo) || dati.generi[0] || {}).nome || '';
    const ultima = dati.diario[0];
    // il riquadro dei comandi non si ridisegna mentre si sta scegliendo
    if (!$('#riComandi')) {
      delete radice.dataset.firma;
      radice.innerHTML = `<div class="card" id="riComandi">
        <p>Una volta al giorno l’agente cerca in rete teoria e arrangiamento di un genere attivo e ne ricava proposte. <b>Nulla cambia senza il tuo «Approva»</b>, e ogni approvazione si può annullare. In rete vanno solo il nome del genere e parole di teoria musicale; le pagine lette vengono riassunte dai <button type="button" class="link" data-vai="controllo/chiavi">servizi di testo</button>.</p>
        <div class="toolbar">
          <label class="switch"><input type="checkbox" id="riAttiva" aria-label="Cerca ogni giorno"><span></span></label><span>Cerca ogni giorno, dalle</span>
          <select class="field" id="riOra" aria-label="Ora della ricerca">${Array.from({ length: 24 }, (_, h) => `<option value="${h}">${String(h).padStart(2, '0')}:00</option>`).join('')}</select>
          <span style="flex:1"></span>
          <select class="field" id="riGenere" aria-label="Genere da cercare"></select>
          <button type="button" class="btn" data-ri="cerca">Cerca ora</button>
        </div><p class="muted" id="riStato" aria-live="polite"></p></div><div id="riElenco"></div>`;
      $('#riAttiva').onchange = $('#riOra').onchange = () => manda('impostazioni', { attiva: $('#riAttiva').checked, ora: Number($('#riOra').value) }, 'Impostazioni salvate');
      $('#riGenere').onchange = (e) => { genereScelto = e.target.value; };
    }
    $('#riAttiva').checked = dati.attiva;
    $('#riOra').value = dati.ora;
    imposta('#riGenere', dati.generi.map((g) => `<option value="${esc(g.nome)}">${esc(g.etichetta)}${g.attivo ? '' : ' (sospeso)'}</option>`).join(''));
    $('#riGenere').value = genereScelto;
    const occupata = dati.inCorso || attesa;
    radice.querySelector('[data-ri="cerca"]').disabled = !!occupata;
    $('#riStato').textContent = occupata ? `Sto cercando per ${nome(occupata)}: può richiedere qualche minuto.` : ultima ? `Ultima ricerca ${data(ultima.il)}, ${nome(ultima.genere)}: ${ultima.esito}.` : 'Non ho ancora cercato nulla.';
    imposta('#riElenco', `<h2>Da decidere${nuove.length ? ` (${nuove.length})` : ''}</h2>
      ${nuove.length ? `<div class="grid">${nuove.map(carta).join('')}</div>` : '<div class="empty">Nessuna proposta in attesa.</div>'}
      ${decise.length ? `<div class="card piatta"><div class="scroll"><table><thead><tr><th>Genere</th><th>Proposta</th><th>Decisione</th><th><span class="solo-lettore">Azioni</span></th></tr></thead><tbody>${decise.map((p) => `<tr><td>${esc(nome(p.genere))}</td><td>${esc(dati.tipi[p.tipo] || p.tipo)}: ${esc(valore(p))}</td>
        <td><span class="pill ${STATI[p.stato][0]}">${STATI[p.stato][1]}</span> ${data(p.decisa)}</td><td>${p.stato === 'approvata' ? `<button type="button" class="btn small ghost" data-ri="annulla" data-id="${esc(p.id)}">Annulla</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`);
  }

  async function aggiorna() {
    try { dati = await leggi('/api/ricerca'); errore = ''; } catch (e) { errore = e.message; }
    if ($('#t-ricerca').classList.contains('on')) disegna();
  }
  async function manda(azione, corpo, messaggio) {
    try {
      const r = await invia('/api/ricerca/' + azione, corpo, AbortSignal.timeout(azione === 'cerca' ? 900000 : 30000));
      toast(messaggio || r.esito || 'Fatto');
    } catch (e) { toast(e.message, 'err'); }
    await aggiorna();
  }
  radice.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-ri]');
    if (!b) return;
    const azione = b.dataset.ri;
    if (azione === 'cerca') {
      attesa = genereScelto;
      disegna();
      await manda('cerca', { genere: genereScelto });
      attesa = null;
      return disegna();
    }
    if (azione === 'annulla' && !(await chiedi('Annullare l’approvazione?', 'Quello che era stato aggiunto viene tolto.', 'Annulla l’approvazione'))) return;
    b.disabled = true;
    manda(azione, { id: b.dataset.id }, { approva: 'Approvata: vale dal prossimo brano', rifiuta: 'Rifiutata', annulla: 'Approvazione annullata' }[azione]);
  });
  setInterval(() => { if ($('#t-ricerca').classList.contains('on') && (attesa || (dati && dati.inCorso))) aggiorna(); }, 10000);

  return { pagina() { disegna(); aggiorna(); } };
};
