# Demo della dashboard su GitHub Pages (progetto approvato il 2026-11-29)

## Intento
Un visitatore apre un link e usa tutta la dashboard (pagine, editor, lettore, comandi) senza produzione
vera e senza toccare il PC di produzione.

## Obiettivi, esclusioni
- Tutte le pagine navigabili; i salvataggi si comportano come nell'originale e durano fino al ricaricamento.
- Avviso «Modalità demo» sempre visibile. Nessuna richiesta esce dal sito.
- Esclusi: elaborazione vera (render, LLM, Telegram, iBroadcast, ricerca in rete: simulati), persistenza,
  cambi di comportamento della dashboard di produzione.
- Fallimento: pubblicare segreti, account, identificativi, percorsi del PC o log grezzi.

## Approcci
1. **Scelto:** server simulato nel browser che riusa i moduli veri del gateway con un file system in memoria.
   Fedele, ma richiede un piccolo adattatore dei moduli Node.
2. Risposte finte scritte a mano: più semplice all'inizio, si disallinea e molte funzioni sono solo apparenti.
3. Gateway demo su server esterno: non sta su GitHub, stato condiviso, da proteggere.

## Decisioni
- `tools/demo.mjs` genera il sito in `state/demo` (fuori da Git) e lo pubblica sul ramo `gh-pages`.
- Dati: copia di quelli attuali, ripulita (titoli, generi, voti, score, testi, andamento veri); 6-8 estratti
  audio di 30 s con le copertine. Un controllo blocca la generazione se trova segreti o percorsi.
- Pubblicazione dopo la prova in locale da parte di Paolo.

## Lasciato a chi realizza
Forma dell'adattatore, scelta dei brani, testi delle risposte simulate.
