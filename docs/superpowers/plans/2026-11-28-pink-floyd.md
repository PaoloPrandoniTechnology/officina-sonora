# Generi in stile Pink Floyd — piano

> Esecuzione in sessione (superpowers:executing-plans). Spec: [design](../specs/2026-11-28-pink-floyd-design.md).

**Obiettivo:** sei generi sospesi in stile Pink Floyd con materiale proprio e un compositore esteso solo per loro.

## Vincoli
- Gli altri stili producono gli stessi score di prima: impronta `5e40a4a83fb65cebef31578bbdaded6ed72628b5`
  (9 stili × La minore/Do maggiore × semi 1,2; bpm 100, 200 s, estro 2, 6 candidati).
- Materiale originale; nessun riff, melodia o testo dei Pink Floyd.
- Durata massima 360 s. Generi nuovi sospesi. Backup in `state\backup\` prima di ogni modifica.
- Le modifiche non mie in `config\` restano fuori dal commit.

## Review Focus
1. Battute 6/8 e 7/4: ogni voce somma al metro, score valido per molti semi.
2. Impostazione «Cambi di metro» spenta: nessun metro diverso dal 4/4.
3. Genere con durata oltre il «Durata massima» generale: il brano la rispetta, gli altri no.
4. Forme con metro salvate e riaperte dall'editor senza perderlo.
5. Migrazione rilanciata due volte: nessun doppione, generi accesi dall'utente non rispenti.

## Compiti
1. **Compositore** — `abc.js` invariato. `melodia.js`: `leggiMotivo(testo, lunghezza=32)`, `adatta(motivo, lunghezza)`,
   arrivi a metà battuta (7/4: 4+3). `materiale.js`: forme `ruolo:battute:priorita[:6/8|7/4]` (non su gancio e
   finale); `andamento` facoltativo in cadenze e assoli; tre stili `floyd-psy`, `floyd-classico`, `floyd-gilmour`.
   `estro.js`: metro per sezione, niente modulazione né riarmonizzazione, introduzione rada, assolo che sale e si
   infittisce, motivo d'apertura che torna nel finale. Test: `tools/test/floyd.test.js`.
2. **Materiale** — `armonia.js`, `melodia.js`, `materiale.js`: per epoca 24 periodi, 8 motivi, 5 chiusure,
   12 assoli, 4 richiami, 4 forme. `compositore.js`: `ARMONIE` e scale dei tre stili.
3. **Generi** — `tools/migra-floyd.js` (idempotente): raccolta `Floyd`, sei generi sospesi; vocabolario e
   spiegazioni. `lib.js`: `clampDur(v, tetto)`, la durata scritta nel genere può superare `durMax`.
4. **Dashboard** — `generi.js` (caratteri), `composizione.js` (andamenti di prova), editor e banco: pulsante
   *Metro* nelle sezioni di una forma, *Andamento* in chiusure e assoli.
5. **Chiusura** — test, build, import, publish, riavvio gateway, README, screenshot, diagramma, commit e push.
