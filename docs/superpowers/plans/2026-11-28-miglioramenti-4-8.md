# Piano: miglioramenti futuri 4-8

> Esecuzione diretta in sessione (piano approvato in anticipo dall'utente). Un blocco alla volta: test prima,
> codice, test, README, commit e push. La produzione resta accesa.

**Obiettivo:** realizzare le sei voci 4, 5, 6 (rotazione), 6 (schede), 7 e 8 della tabella «Miglioramenti futuri».

## Analisi

| Voce | Stato di partenza | Cosa manca |
|---|---|---|
| 4 Score | piano roll in `score-pagina.js`; `abc.js` dà già lo score strutturato anche nel browser | pentagramma; confronto |
| 5 Lettore | due elementi `audio`; playlist in `state\playlist.json`; cronologia in `localStorage`; gateway con `ibApi` limitata da `IB_MODI` | equalizzatore; invio playlist; cronologia sul gateway |
| 6 Rotazione | blocco 10 elimina oltre 4,7 GB; **mai scattata** (oggi circa 2,4 GB) | controllo automatico dopo l'eliminazione, spazio visibile |
| 6 Schede | attivi solo i 6 generi Floyd, con variante unica `base` segnaposto e forme `arco`/`crescendo`; con organico le varianti non entrano nello stile | varianti e forme vere |
| 7 Ricerca | assente; progetto in `specs/2026-11-27-processo-artistico-design.md` §12 | agente, pagina, approvazione, annullo |
| 8 Servizi | ordine e accensione solo in `config\servizi.json`; chiavi già in dashboard | comandi in dashboard; Cloudflare |

## Vincoli
- Nessuna dipendenza nuova e nessun download: il pentagramma è disegnato in SVG dal progetto.
- Nulla di quanto propone la ricerca entra in produzione senza approvazione; il testo delle pagine è solo dato.
- La ricerca invia in rete solo nomi di genere e parole di teoria musicale.
- Prove su iBroadcast: solo su una playlist di prova creata e poi eliminata. Nessun brano viene eliminato per prova.
- Backup in `state\backup\<data>\` prima di modificare (fatto: `20261128-213231`).
- Ordine: dal meno al più legato alla produzione; gateway riavviato dal watchdog solo fuori da caricamenti.

## Cosa non deve rompersi (da coprire con test)
1. `state\playlist.json` senza `cronologia` si legge e si salva come prima.
2. Playlist inviata a iBroadcast: il blocco 10 non la legge come voto (nomi con «ok», «top», «fav»…).
3. Servizi: file `servizi.json` senza campi nuovi; Cloudflare senza account o chiave viene saltato.
4. Ricerca: URL locali o privati (anche dopo un reindirizzamento) rifiutati; proposte non valide scartate.
5. Generi non Floyd: stile identico a prima; score degli stili esistenti identici (impronta in `floyd.test.js`).

## Attività

### 1. Servizi di testo dalla dashboard e Cloudflare (voce 8)
File: `gateway/testi.js`, `config/servizi.json`, `gateway/dashboard.js`, `tools/chiavi.ps1`, `tools/test/testi.test.js`.
- `testi.gestisci('servizio', {nome, attivo})`, `('ordina', {nome, verso: -1|1})`, `('conto', {chiave: 'cloudflare', account})`; scrittura atomica di `servizi.json`.
- URL con `{account}`; servizio saltato se manca l'account (32 caratteri esadecimali).
- `riepilogo()` aggiunge `ordine`, `serveAccount`, `account` (booleano).
- Pagina Chiavi: tabella ordine con interruttore e frecce; riquadro Cloudflare con ID account.

### 2. Rotazione verificata (voce 6)
File: `src/lib-apprendimento.js`, `src/blocks/10-voti-ibroadcast.js`, `gateway/stato.js`, `gateway/dashboard.js`, `tools/test/voti.test.js`.
- `verificaRimozione(tracce, rotazione, soglia)` -> `{ rimasti, usato, esito: 'ok'|'rimasti'|'quota' }`.
- Il blocco 10 salva in `state\voti-ibroadcast.json`: `spazio {usato, brani, cestino, il}` e `rotazione {il, ids, prima, atteso, verifica}`.
- Esito negativo: riga di log «spazio iBroadcast: ... non liberato» (diventa avviso Telegram se si ripete).
- Dashboard, Log e sistema: spazio usato e ultima rotazione; avviso in Panoramica se non verificata.

### 3. Schede artistiche Floyd (voce 6)
File: `tools/migra-schede-floyd.js`, `config/catalogo.json`, `src/lib-apprendimento.js`, `gateway/parole.js`, spiegazioni e vocabolario, test.
- Variante con campo `colore` (descrittori inglesi senza strumenti): entra nello stile anche con organico.
- 4 varianti per epoca al posto di `base`; 3 forme nuove in `strutture` (tre strofe), assegnate per epoca.
- Cantati lunghi: il testo segue una forma lunga del genere (a rotazione) invece dell'unica fissa.

### 4. Pentagramma e confronto (voce 4)
File: `gateway/score-vista.js` (nuovo, funzioni pure), `score-pagina.js`, `score.css`, `server.js`, `tools/test/score-vista.test.js`.
- `ScoreVista.pentagramma(A, score, {voce, larghezza, segnate})` -> SVG (chiave, armatura, metro, note, pause, tagli addizionali, legature, travature per quarto, accordi, sezioni).
- `ScoreVista.confronta(scoreA, scoreB)` -> `{ righe:[{tipo:'uguale'|'diversa'|'solo-a'|'solo-b', a, b}], diverse }` (allineamento LCS sulle battute).
- Editor: scelta «Piano roll / Pentagramma» (clic su una nota la seleziona) e «Confronta» con versione salvata, bozza, brano, score rifiutato.

### 5. Lettore (voce 5)
File: `gateway/playlist.js`, `gateway/playlist-ib.js` (nuovo), `gateway/server.js`, `src/lib.js` (`nostroNome`), `gateway/lettore.js`, test.
- Azioni `ascoltato`, `cronologia` (importa quella del browser, una volta), `scorda`; massimo 100.
- `POST /api/playlist/ibroadcast {id}`: `createplaylist` la prima volta, poi `updateplaylist`; nome `Officina - <nome>`; salva `ib {id, il}`.
- Equalizzatore a 5 bande con predefiniti, grafo Web Audio creato solo se usato.

### 6. Agente di ricerca (voce 7)
File: `gateway/web.js` (nuovo, scaricamento protetto), `gateway/ricerca.js` (nuovo), `gateway/ricerca-pagina.js` (nuovo), `server.js`, `dashboard.html`, `dashboard.js`, test.
- Fonti: API di Wikipedia, poi DuckDuckGo (se risponde con una verifica anti-bot, si salta).
- Solo http/https verso indirizzi pubblici (controllo alla connessione), massimo 1 MB e 15 s, 3 reindirizzamenti.
- Proposte: `accordi`, `forma`, `descrittore`, `tema`; validate con `Materiale.controlla`, `erroreBlocco` e vocabolario.
- Approva / Rifiuta / Annulla; archivio in `state\ricerca.json`; ogni modifica nello Storico.
- Un genere attivo al giorno (ora scelta in pagina, spegnibile) e «Cerca ora».

### 7. Chiusura
README (sezioni, guida rapida, miglioramenti), screenshot, diagramma, `build-workflow`, import e publish, push.

### 8. Supervisione
Almeno 3 brani prodotti dopo l'ultima modifica: render, mastering, controllo qualità, caricamento, tag, errori nuovi,
pagine della dashboard senza errori in console. Un difetto causato dalle modifiche: correzione e conteggio da zero.
