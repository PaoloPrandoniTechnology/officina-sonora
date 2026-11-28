// Invio di una playlist (o dei preferiti) a iBroadcast: la prima volta si crea, poi si aggiorna la stessa.
// Va in una direzione sola: le modifiche fatte nell'app di iBroadcast vengono sovrascritte al prossimo invio.
const playlist = require('./playlist');

// il prefisso dice al blocco 10 che è nostra: un nome con «ok» o «top» non deve diventare un voto
const PREFISSO = 'Officina - ';

async function invia(id, { schede, libreria, chiama }, file) {
  const d = playlist.leggi(file);
  const p = id === 'preferiti' ? { nome: 'Brani che ti piacciono', descrizione: 'I brani con il cuore.', brani: d.preferiti, ib: d.preferitiIb } : d.playlist.find((x) => x.id === id);
  if (!p) throw new Error('playlist non trovata');
  const online = new Map();
  for (const { meta, scartato } of schede()) {
    const ib = meta.ibroadcast;
    if (!scartato && ib && ib.track_id && !ib.rimosso) online.set(meta.numero_traccia, Number(ib.track_id));
  }
  const tracks = p.brani.map((n) => online.get(n)).filter(Boolean);
  if (!tracks.length) throw new Error('nessun brano di questa playlist è su iBroadcast');
  const campi = { name: PREFISSO + p.nome, description: p.descrizione || '' };
  const accettata = (r) => r.status === 200 && r.json && r.json.result !== false;
  const rifiuto = (r) => new Error('iBroadcast non ha accettato la playlist: ' + ((r.json && r.json.message) || 'HTTP ' + r.status));
  let remota = p.ib && p.ib.id;
  if (remota) {
    const r = await chiama('updateplaylist', { playlist: remota, ...campi, tracks });
    if (!accettata(r)) {
      // se esiste ancora è un errore vero; se l'hai cancellata nell'app se ne crea una nuova
      const l = await libreria();
      const elenco = l.json && l.json.library && l.json.library.playlists;
      if (!elenco || elenco[remota]) throw rifiuto(r);
      remota = null;
    }
  }
  if (!remota) {
    const r = await chiama('createplaylist', { ...campi, make_public: false, tracks });
    if (!accettata(r) || !r.json.playlist_id) throw rifiuto(r);
    remota = r.json.playlist_id;
  }
  const dati = playlist.segnaInviata(id, { id: remota, il: new Date().toISOString(), brani: tracks.length }, file);
  return { ok: true, inviati: tracks.length, saltati: p.brani.length - tracks.length, dati };
}

module.exports = { invia, PREFISSO };
