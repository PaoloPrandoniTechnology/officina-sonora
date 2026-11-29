# Demo su GitHub Pages: piano

Progetto: `docs/superpowers/specs/2026-11-29-demo-pages-design.md`. Esecuzione in sessione.

La dashboard resta invariata. Un service worker passa `/api/*` e `/audio/*` alla pagina, dove
`gateway/server.js` gira vero sopra moduli Node simulati e un file system in memoria.

| File | Compito | Interfaccia |
|---|---|---|
| `tools/demo/server.js` | moduli Node simulati, file in memoria, servizi esterni finti | `creaDemo(file, binari) -> { richiesta({method,url,headers,body}) -> {status,headers,body} }` |
| `tools/demo/boot.js`, `sw.js` | avvio pagina, inoltro richieste, avviso, download | messaggio `{method,url,headers,body}` su `MessageChannel` |
| `tools/demo.mjs` | genera `state/demo`, ripulisce i dati, controlla la privacy, `--pubblica` | `ripulisci(oggetto)`, `controlla(testi, vietati)` |
| `tools/test/demo.test.js` | server simulato senza moduli Node veri, pulizia, controllo privacy | |

Punti da verificare: salvataggi senza rete; chiave API digitata dal visitatore non conservata; audio
con spostamento nel brano (206); collegamenti «Scarica» ed «Esporta»; ricarica forzata della pagina.
