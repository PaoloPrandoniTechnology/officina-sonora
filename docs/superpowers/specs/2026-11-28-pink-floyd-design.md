# Generi in stile Pink Floyd (28/11/2026) — in attesa di approvazione

## Intento
Generi in produzione che ricalchino il più possibile il linguaggio dei Pink Floyd, con materiale di Composizione
proprio, ricavato dalla [ricerca](../../pink-floyd/LEGGIMI.md).

## Scelte dell'utente
| Punto | Scelta |
|---|---|
| Voce | due generi: strumentale e cantato con testi originali in inglese |
| Anima | più epoche separate |
| Compositore | si può estendere; gli altri generi non cambiano |

## Non obiettivi e vincoli
- Nessun riff, melodia, testo o tema dei Pink Floyd: materiale originale nello stile. Repository pubblico.
- Brano massimo 360 secondi (limite del motore): le suite si condensano.
- Il suono finale lo decide YuE2: non esiste una LoRA dedicata e la somiglianza si giudica solo ascoltando.
- Nei brani cantati lo score lo scrive il motore: il materiale di Composizione agisce sugli strumentali.
- Produzione accesa: i generi nuovi nascono **sospesi**.

## Approcci
| | Come | Pro / contro |
|---|---|---|
| **A (consigliato)** | tre stili nuovi nel compositore *estro* (`floyd-psy`, `floyd-classico`, `floyd-gilmour`), con le estensioni solo per loro | riusa motore, revisore, editor e test; il materiale si modifica dalla pagina Composizione |
| B | un compositore separato `floyd.js` | massima libertà, ma duplica armonia, melodia e revisore e resta fuori dall'editor |
| C | solo voci nuove sugli stili `rock` e `cine` | nessun codice, ma cambierebbe anche gli altri generi e non ha 6/8 né 7/4 |

## Generi (sei)
| Epoca | Strumentale | Cantato | BPM | Tonalità |
|---|---|---|---|---|
| 1967-70 | Floyd psichedelico | Floyd psichedelico cantato | 70-110 | Mi, La minore; Mi maggiore |
| 1971-79 | Floyd classico | Floyd classico cantato | 60-80 | Mi, Re, Sol, Si, Fa# minore; Re maggiore |
| 1987-2014 | Floyd Gilmour | Floyd Gilmour cantato | 64-92 | Do, Mi, Si minore; Re maggiore |

Raccolta nuova `Floyd` (playlist `Floyd`), famiglia `rock`, durata 300-355 s. Cantati: testo `auto`, lingua
inglese, voce maschile morbida (a due voci nella classica), temi da `04-testi.md`. Organico e descrittori inglesi per
epoca (Hammond, Farfisa, Rhodes, synth analogico, chitarra solista con eco e fuzz, lap steel, sax, cori), senza nomi
di artisti nello stile. LoRA: strumentale KTO negli strumentali, nessuna di genere.

## Materiale per ogni epoca
| Elemento | Quantità per epoca | Carattere |
|---|---|---|
| Accordi | 4 strofe, 3 pre, 3 ritornelli, 2 ponti per modo | vamp i–IV, add9/sus2, bVI–bVII, bII; armonia lenta (stesso accordo per 2-4 battute) |
| Motivi | 8 | note lunghe, molto spazio, ostinati (psichedelica) |
| Chiusure | 5 | nota tenuta, discesa lenta |
| Assoli | 12 frasi | pentatonica, attese, ribattute, salite; densità che cresce |
| Richiami | motivi **originali** di 2-4 battute, 4 per epoca, più il richiamo interno | il tema d'apertura torna in coda |
| Forme | 4 | alba–canzone–assolo–coda; suite in parti; viaggio con deserto sonoro; due assoli |

## Estensioni al compositore (solo stili Floyd)
1. **Metro per sezione**: 6/8 e 7/4 oltre al 4/4 (oggi motivi e accordi assumono 32 trentaduesimi per battuta).
2. **Armonia lenta**: periodi di 16 battute o accordo tenuto, anche con pedale.
3. **Arco dinamico**: introduzione e coda rade, assolo che sale di registro e densità, ultimo assolo più lungo.
4. **Richiamo interno**: il motivo dell'introduzione ritorna prima del finale.
5. La pagina Composizione accetta il metro nelle voci (coi pulsanti, senza scrivere).

I dettagli di realizzazione restano al piano.

## Verifiche
Test esistenti invariati; a parità di seed gli altri stili producono lo stesso score di prima. Test nuovi: score
Floyd validi, battute che sommano al metro, durata entro il limite. Prova d'ascolto di uno score per epoca dalla
pagina Composizione. Poi README, screenshot, diagramma, build, import, publish, riavvio del gateway.

## Ordine
1. Stile classico con estensioni e due generi, da ascoltare. 2. Psichedelica. 3. Gilmour.
