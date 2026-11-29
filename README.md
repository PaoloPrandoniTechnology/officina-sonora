# Officina Sonora

**Una piccola fabbrica di musica di sottofondo che lavora da sola sul tuo computer.**

> ## ▶️ [Prova subito la demo online](https://paoloprandonitechnology.github.io/officina-sonora/)
>
> **Tutta la dashboard nel tuo browser, senza installare nulla.** Ascolta, vota, cambia le impostazioni: è una
> modalità dimostrativa, niente viene elaborato davvero e ricaricando la pagina si riparte.

### L’intelligenza artificiale gira sul tuo PC: gratis, per sempre

**Basta un computer con una scheda video** (NVIDIA, anche solo 6 GB di memoria, con Windows 11).

- 🖥️ **Elaborazione in locale:** musica, canto e copertine nascono sulla tua scheda video. Anche i testi possono essere
  scritti tutti in casa, dal modello **gemma**.
- 💶 **Nessun servizio a pagamento:** niente abbonamenti, crediti o costi per brano. Paghi solo la corrente.
- ♾️ **Per sempre:** per creare musica non dipendi da nessun fornitore che possa cambiare prezzo o chiudere.
- 🌐 **In rete solo se vuoi o per pubblicare:** i servizi di testo in rete sono **facoltativi**, usati con i loro piani
  gratuiti; i brani finiti vanno sul tuo account **iBroadcast** (piano gratuito da 5 GB) e i messaggi passano da
  **Telegram**. I dettagli sono in [Cosa resta sul tuo computer e cosa va in rete](#cosa-resta-sul-tuo-computer-e-cosa-va-in-rete).

Inventa brani di qualsiasi genere (strumentali, con vocalizzi o **cantati con parole**), controlla che siano riusciti, li mette
in ordine e li carica sul tuo spazio musicale in rete (**iBroadcast**) con copertina e playlist. Tu ascolti, dai un
voto e, se vuoi, chiedi cambiamenti: il sistema ne tiene conto per i brani successivi.

![La Panoramica della dashboard: fasi del brano in lavorazione, numeri e ultimi brani con copertina](docs/screenshots/01-panoramica.png)

## Cos’è, spiegato semplice

Immagina una **piccola radio privata** che compone da sola la propria musica. Accendi il computer, avvii il programma
e, un brano dopo l’altro, ti ritrovi una libreria di musica nuova: ogni pezzo ha un titolo, una copertina e un genere.
Non serve saper suonare, leggere la musica o programmare: **ascolti, dai un voto da 1 a 5 e basta**. Chi vuole può
anche intervenire su tutto, dagli accordi alle parole delle canzoni, scegliendo con pulsanti.

### Cosa fa il programma e cosa fai tu

| Il programma, da solo | Tu, quando vuoi |
|---|---|
| sceglie il genere e inventa titolo e descrizione | accendi o spegni i [generi](#generi) che ti interessano |
| scrive lo spartito e crea l’audio | ascolti dalla [libreria](#libreria) o dalle [playlist](#playlist) |
| controlla che il brano sia riuscito e, se no, lo rifà | dai un [voto](#7-votare-i-brani) |
| crea la copertina, ordina e carica il brano in rete | chiedi un cambiamento [a parole](#note-per-genere) |
| impara dai tuoi voti | controlli ogni tanto la [Panoramica](#panoramica) |

Un brano richiede in genere **5-10 minuti** di lavoro del computer, e se ne produce uno alla volta.
Il percorso completo è raccontato in [Come funziona](#2-come-funziona).

### Cosa serve e quanto costa

- Un computer **Windows 11 con scheda grafica NVIDIA** (qui bastano 6 GB di memoria video).
- Alcuni programmi gratuiti installati una volta sola, e un account **iBroadcast** (lo spazio in rete dove finisce la
  musica, qui 5 GB) con un bot **Telegram** per ricevere i messaggi. L’elenco è in
  [Requisiti e installazione](#10-requisiti-e-installazione).
- Il progetto è cucito su **un computer preciso** (per esempio usa cartelle sotto `E:\`): installarlo altrove richiede
  di adattare percorsi e programmi, e non è una procedura guidata.
- I servizi di testo in rete sono facoltativi e usati con i **piani gratuiti**. Il costo che resta è la corrente.

### Cosa resta sul tuo computer e cosa va in rete

| Sul tuo computer | In rete |
|---|---|
| la creazione della musica e delle copertine | i brani finiti, caricati sul tuo spazio iBroadcast |
| la dashboard, raggiungibile solo da questo PC | titoli, descrizioni, voti e note, **se** inserisci le chiavi dei servizi di testo |
| la libreria, le password e le chiavi (cifrate) | i messaggi scambiati con il bot Telegram |
| il modello di testo di riserva (gemma) | le ricerche di idee: nome del genere e parole di teoria musicale |

I dettagli sono in [Sicurezza](#11-sicurezza).

### Da dove cominciare

1. Guarda com’è fatto: la [galleria di tutte le schermate](#15-galleria-di-tutte-le-schermate), in tema chiaro e scuro.
2. Segui la [Guida rapida](#1-guida-rapida): quattro passi per il primo brano.
3. Se qualcosa non va, vai a [Risoluzione dei problemi](#12-risoluzione-dei-problemi).

## Le parole da conoscere

| Parola | Significato |
|---|---|
| **Brano** | un pezzo musicale prodotto dal sistema |
| **Genere** | il tipo di musica (di serie 47; ne crei altri dalla dashboard) |
| **Dashboard** | la pagina web da cui controlli tutto |
| **Render** | il momento in cui il computer crea l'audio; dura alcuni minuti |
| **YuE2** | il programma che **crea la musica** |
| **Servizi di testo** | i modelli in rete (Gemini, Groq, OpenRouter) che **scrivono** titoli, descrizioni e analisi |
| **gemma** | il modello di testo sul tuo computer (dentro *LM Studio*), usato quando i servizi in rete non rispondono |
| **n8n** | il «direttore d'orchestra» che fa eseguire i passi nell'ordine giusto |
| **Gateway** | il piccolo servizio che fa funzionare la dashboard |
| **Watchdog / supervisore** | i guardiani che riavviano i programmi se si fermano |
| **Prompt** o **stile** | la descrizione in inglese del brano data a YuE2 |
| **Score** | lo spartito che guida la creazione di un brano |
| **BPM** | battiti al minuto: la velocità della musica |

## Indice

1. [Guida rapida](#1-guida-rapida)
2. [Come funziona](#2-come-funziona)
3. [I blocchi, uno per uno](#3-i-blocchi-uno-per-uno)
4. [Come nasce la musica](#4-come-nasce-la-musica)
5. [La dashboard](#5-la-dashboard)
6. [Telegram](#6-telegram)
7. [Votare i brani](#7-votare-i-brani)
8. [iBroadcast, copertine e metadati](#8-ibroadcast-copertine-e-metadati)
9. [Generi e libreria](#9-generi-e-libreria)
10. [Requisiti e installazione](#10-requisiti-e-installazione)
11. [Sicurezza](#11-sicurezza)
12. [Risoluzione dei problemi](#12-risoluzione-dei-problemi)
13. [Per chi sviluppa](#13-per-chi-sviluppa)
14. [Miglioramenti futuri](#14-miglioramenti-futuri)
15. [Galleria di tutte le schermate](#15-galleria-di-tutte-le-schermate) (tema chiaro e scuro)

---

## 1. Guida rapida

### Il primo giorno, in quattro passi

1. **Accendi**: doppio clic su `E:\n8n\avvia-automazione.vbs`.
2. **Apri la dashboard**: [http://127.0.0.1:5790/dashboard](http://127.0.0.1:5790/dashboard).
3. **Controlla in alto a destra**: *Servizi a posto* e *In produzione*.
4. **Aspetta il primo brano** (circa 5-10 minuti), premi sulla sua copertina per ascoltarlo e dagli un voto.

Da qui in poi il sistema lavora da solo. Ogni 5 minuti un controllo automatico verifica che sia vivo e, se serve, lo
riavvia; se l'hai fermato tu, non lo riavvia. **Vota con regolarità**: senza voti non può imparare i tuoi gusti.

### Cosa voglio fare?

| Voglio... | Dove andare |
|---|---|
| **Avviare** la produzione | doppio clic su `E:\n8n\avvia-automazione.vbs` |
| **Spegnere** tutto | doppio clic su `E:\n8n\ferma-automazione.vbs`; resta spento finché non riavvii tu (LM Studio resta acceso) |
| Usare i **modelli di testo in rete**, gratis | [Controllo → Chiavi](#chiavi): crea le chiavi dai link e incollale |
| Fare una **pausa** senza spegnere | *Metti in pausa* in alto a destra, in ogni pagina; su Telegram `/pausa` e `/riprendi` |
| Musica **in stile Pink Floyd** | [Generi in stile Pink Floyd](#generi-in-stile-pink-floyd): sei generi, da accendere |
| **Vedere se funziona** | [Panoramica](#panoramica): la riga delle fasi e gli eventuali avvisi |
| **Ritrovare e riascoltare** un brano | [Libreria](#libreria) (tasto `/` per cercare) |
| **Ascoltare** di seguito, in ordine o a caso | *Riproduci* o *Casuale* in [Libreria](#libreria) e [Playlist](#playlist); vedi [Il lettore](#il-lettore) |
| **Preparare la musica per una lezione** | una [playlist](#playlist), con [dissolvenza e timer di spegnimento](#timer-dissolvenza-e-scorciatoie) |
| **Dare un voto** | stelle nel [lettore](#il-lettore), pagina [Voti](#voti), `/menu` su Telegram o stelle in iBroadcast |
| **Non superare i 5 GB** di iBroadcast | è automatico: vedi [rotazione](#spazio-la-rotazione-dei-brani); dai voto 5 ai brani da conservare |
| **Vedere, ascoltare e modificare uno score** | pagina [Score](#score) |
| **Creare un genere** nuovo o cambiarne la scheda | [Creare o modificare un genere](#creare-o-modificare-un-genere) |
| Cercare **idee nuove** per un genere (accordi, forme, descrittori, temi) | pagina [Ricerca](#ricerca): approvi tu |
| Scrivere o approvare le **parole** di un brano cantato | [Testi](#testi) |
| **Vedere, cambiare o aggiungere** accordi, motivi, assoli, richiami e forme | [Composizione](#composizione) |
| **Decidere come nascono gli score** nuovi | [Score → Come nascono](#come-nascono) |
| Brani **più ricchi di variazioni** o, al contrario, più calmi | [Score → Come nascono](#come-nascono), voce *Estro* (vedi [Quiete o estro](#quiete-o-estro)) |
| **Scaricare** un brano o vedere come è stato fatto | clic sul titolo: [scheda del brano](#la-scheda-del-brano) |
| Avere **subito** un certo genere | [Generi](#generi): *Produci ora* |
| **Sospendere** un genere o farlo uscire di più | [Generi](#generi): interruttore sulla scheda, peso in *Attivazione e frequenza* |
| **Chiedere un cambiamento** a parole | [Note per genere](#note-per-genere), in italiano |
| **Scegliere i termini** dello stile | [Linee guida](#linee-guida) |
| Capire **se migliora** | [Andamento](#andamento) |
| Capire **quale modello di testo rende di più** | [Andamento → Modelli a confronto](#modelli-a-confronto) |
| Capire **perché un brano è stato scartato** | [Qualità e tempi](#qualità-e-tempi) e [Log e sistema](#log-e-sistema) |

---

## 2. Come funziona

**In parole semplici**, ogni brano passa da questi passi, uno alla volta:

1. il sistema **sceglie** genere, strumenti e forma, dando precedenza a ciò che hai votato bene;
2. un **servizio di testo** in rete (o, se non risponde, **gemma**) inventa titolo e descrizione;
3. si prepara lo **spartito** (calmo e ripetuto o [ricco di variazioni](#quiete-o-estro), secondo l’estro del genere; per i brani con voci lo scrive il motore) e **YuE2** crea l'audio (la parte più lunga);
4. il volume viene reso uniforme e il brano **controllato**: se non va bene viene rifatto;
5. se è buono, viene salvato, **caricato** su iBroadcast e compare nella dashboard;
6. i tuoi **voti** guidano le scelte successive.

Lo schema seguente è per chi vuole i dettagli.

```
 watchdog (ogni minuto): tiene vivi gateway, n8n, LM Studio, motore YuE2
                         e scarica gemma dalla GPU durante i render
 testi: gateway ──► Gemini ► Groq ► OpenRouter ► gemma in locale

 n8n (ogni minuto)
   1 Leggi stato ── render in corso? ──no──► 5a ricetta ► 5b titolo ► 5c stile ► 5d ripiego ► 6 invio a YuE2
                          │
                          sì
                          ▼
   2 Controlla render ── finito? ──no──► 7 Scrivi stato
                          │
                          sì
                          ▼
   3a audio e score ► 3b scheda ► 3c qualità ► 3d1-3d4 iBroadcast ► 4 apprendimento ► 7 stato

 in parallelo: 8a comandi Telegram · 8b avvisi · 9 rapporto · 10 voti iBroadcast · 11 riepilogo
```

![Flusso del workflow n8n](docs/flusso-n8n.png)

Il diagramma è generato dal workflow con `tools\diagramma.mjs`.

Si produce **un brano alla volta**. Un file di lock (`state\pipeline.lock`) impedisce esecuzioni sovrapposte
e scade dopo 15 minuti se qualcosa si blocca. Lo stato (coda, render in corso, contatori) è in `state\state.json`.

---

## 3. I blocchi, uno per uno

Ogni blocco è un file in `src\blocks\` e un nodo *Code* in n8n. `build-workflow.mjs` incolla in testa a ciascuno
le librerie condivise (`src\lib.js`, `lib-apprendimento.js`, `lib-messaggi.js`).

### Orchestrazione

| Blocco | Cosa fa |
|---|---|
| **1 Leggi stato** | Carica lo stato, prende il lock, esegue il comando "svuota coda" della dashboard e dice se c'è un render in corso. |
| **2 Controlla render** | Chiede al motore lo stato del job. Quando è pronto lo **score**, lo rende strumentale, ne ricava durata e lyrics e avvia il render dell'audio; se lo score non va bene prova a **recuperarlo** (troncato o troppo lungo) e altrimenti ne chiede un altro (3 in tutto, [regolabili](#come-nascono)). Un render fallito, sparito o fermo da oltre 4 ore torna in coda; dopo 3 tentativi lo abbandona. |
| **7 Scrivi stato** | Salva lo stato in modo atomico e rilascia il lock. Ci passano tutti i rami. Se lo stato risulta illeggibile ne viene tenuta una copia (`.corrotto`). |

### Composizione

| Blocco | Cosa fa |
|---|---|
| **5a Scegli ricetta** | Sceglie il genere tra quelli pronti (un genere cantato senza testo approvato aspetta; vedi [apprendimento](#come-impara) e [Testi](#testi)), poi struttura, tipo, fascia di bpm, variante, [strumenti](#strumenti-e-suono) (quelli fissi del genere più uno a scelta), un'influenza, tonalità e durata. Non lavora se la produzione è in pausa o c'è già un brano in coda. |
| **5b Titolo** | Per i generi cantati prende il testo approvato (in automatico lo fa scrivere). Chiede ai [servizi di testo](#servizi-di-testo) titolo, descrizione, bpm e durata, entro i limiti del genere; Gli indica le prime parole dei titoli recenti da non ripetere. Se nessun modello risponde, riprova al giro successivo. |
| **5c Componi concept** | Compone il testo di **stile** in inglese e il campo **lyrics** (la mappa delle sezioni, o le parole del brano) e mette il brano in coda. |
| **5d Componi score** | Compone lo score (30 candidati valutati dal revisore, [memoria](#la-memoria-di-composizione) del genere). Nei [generi creativi](#quiete-o-estro) è lo score del brano, con forma, assolo e richiami decisi dal compositore *estro*. Nei generi di quiete è il **ripiego**, usato solo se il modello non ne scrive uno valido. |
| **6 Invia render** | Toglie gemma dalla GPU, sceglie la [**LoRA**](#lora) (una sola) tra quelle presenti sul motore e chiede a YuE2 lo score (strumentali di quiete) oppure direttamente l'audio (generi creativi, voci e testi cantati, ripieghi e [score scelti da te](#da-produrre)). Se il motore rifiuta la stessa richiesta 5 volte, il brano viene abbandonato. |

### Audio e pubblicazione

| Blocco | Cosa fa |
|---|---|
| **3a Scarica audio** | Scarica il WAV, lo fa passare dal [mastering](#mastering) (MP3 a 320 kbps) e salva accanto lo **score** (`.abc`) seguito dal motore. |
| **3b Scrivi metadati** | Scrive la scheda `.json` (numero progressivo, genere, ricetta, sezioni, lyrics, LoRA, seed, tempo di render, [modello dei testi e modello musicale](#il-modello-di-ogni-brano)) e chiude il job. |
| **3c Controllo qualità** | Verifica integrità, bitrate, durata (tra 85% e 125% di quella richiesta), livello e silenzi. Gli scartati vanno in `_scartati`; se il brano è troppo corto viene rigenerato fino a 2 volte, con uno score nuovo. Il clipping dà solo un avviso. |
| **3d1 Prepara caricamento** | Mette in coda i brani da caricare, esclude i duplicati audio, compone la copertina e scrive i tag ID3. |
| **3d2 Carica** | Invia i file a iBroadcast tramite il gateway. Vale come caricato solo ciò che iBroadcast conferma; i falliti si ritentano 3 volte e poi di nuovo ogni ora. |
| **3d3 Tag e playlist** | Dopo almeno 3 minuti dal caricamento applica tag e playlist: iBroadcast li accetta solo a elaborazione finita. Ritenta fino a 30 volte. |
| **3d4 Registrazione** | Scrive nella scheda l'identificativo iBroadcast del brano. |

### Apprendimento, messaggi e voti

| Blocco | Cosa fa |
|---|---|
| **4 Feedback** | Ogni 5 brani, o quando cambiano i voti, un modello di testo rivede gli ultimi 30 brani votati e propone nuove linee guida. I termini di stile che propone sono parole di **atmosfera** prese dal vocabolario (massimo due) e valgono solo per i generi dei brani votati (`stile_generi` in `config\guidance.json`, visibili in *Controllo → Linee guida* e su Telegram); non modifica i blocchi scelti da te. Il codice accetta solo valori nei limiti e archivia la versione precedente. |
| **8a Comandi Telegram** | Risponde ai comandi, raccoglie voti e interpreta richieste in italiano, applicandole solo dopo il tuo **Conferma**. |
| **8b Avvisi** | Un errore ripetuto 3 volte in un'ora genera un avviso (al massimo uno ogni 30 minuti per tipo). |
| **9 Rapporto giornaliero** | Una volta al giorno: brani, voti, errori, salute del sistema, ricette migliori e peggiori, commento del modello di testo. |
| **10 Voti da iBroadcast** | Ogni 10 minuti legge stelle, tag, playlist e cestino e li trasforma in voti; applica anche `piu-veloce` / `piu-lento`. Vicino ai 5 GB elimina da iBroadcast i brani peggiori e più vecchi ([rotazione](#spazio-la-rotazione-dei-brani)). |
| **11 Riepilogo** | Alla frequenza scelta, nella fascia oraria, un messaggio con i brani caricati. |

### Servizi di supporto

| Componente | Ruolo |
|---|---|
| `gateway\server.js` (porta 5790) | Unico processo che conosce i token; parla con iBroadcast e Telegram, analizza l'audio, serve dashboard, voti e copertine. |
| `gateway\testi.js` | Catena dei modelli di testo: servizi in rete, poi gemma, che carica solo quando serve. |
| `gateway\ricerca.js`, `web.js` | L’agente di [ricerca](#ricerca): scarica pagine pubbliche e propone cambiamenti, da approvare. |
| `watchdog.ps1` | Ogni minuto tiene vivi gateway, n8n, LM Studio e motore; libera la GPU durante i render. |
| `supervisore.ps1` | Ogni 5 minuti riavvia il watchdog se è morto o se il suo battito è fermo da 15 minuti. |
| `stop.ps1` | Ferma watchdog, n8n, motore e gateway. |

---

## Servizi di testo

Titoli, descrizioni, revisione delle linee guida, comandi di Telegram, rapporto e traduzione delle note passano da
una catena di servizi gratuiti. Il gateway li prova nell'ordine di `config\servizi.json`; se nessuno risponde usa
**gemma** sul tuo computer. La **musica** nasce sempre e solo sul tuo computer, con YuE2.

| Ordine | Servizio | Modello | Dove si crea la chiave |
|---|---|---|---|
| 1 | `gemini-lite` | `gemini-3.5-flash-lite` | [Google AI Studio](https://aistudio.google.com/apikey) |
| 2 | `gemini` | `gemini-3.8-flash` (stessa chiave) | |
| 3 | `groq` | `openai/gpt-oss-120b` | [Groq](https://console.groq.com/keys) |
| 4 | `openrouter` | `google/gemma-4-31b-it:free` | [OpenRouter](https://openrouter.ai/keys) |
| 5 | `openrouter-riserva` | `openrouter/free` (stessa chiave) | |
| 6 | `cloudflare` | `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (serve anche l'*Account ID*) | [Cloudflare](https://dash.cloudflare.com/profile/api-tokens) |
| ultimo | gemma | `google/gemma-4-e4b` in LM Studio | nessuna |

**Per attivarli** crea gli account gratuiti (bastano anche uno o due) e inserisci le chiavi nella dashboard, in
[Controllo → Chiavi](#chiavi). In alternativa, da terminale:

```powershell
powershell -ExecutionPolicy Bypass -File E:\n8n\officina-sonora\tools\chiavi.ps1
```

Lo script le salva cifrate in `secrets\`, prova ogni servizio e dice quale funziona. Non serve riavviare nulla.
Non incollare le chiavi in file del progetto o in chat. Senza chiavi il sistema usa solo gemma.

**Quando un servizio non risponde** si passa al successivo. Se ha finito la quota si mette in pausa per il tempo che
indica (altrimenti 15 minuti); se rifiuta chiave o modello, per un'ora; se non risponde in
tempo, per 5 minuti. Il riquadro dei servizi nella
[Panoramica](#panoramica) e in [Log e sistema](#log-e-sistema) mostra per ognuno: *senza chiave*, *pronto* con le
richieste di oggi (conteggio per giorno UTC), oppure *in pausa fino alle*; passandoci sopra si vedono modello e
ultimo errore.

**Quote:** cambiano nel tempo e dipendono dal tuo account. Al 28/11/2026 Groq dichiara 1.000 richieste e 200.000
token al giorno, OpenRouter 50 richieste al giorno sui modelli gratuiti; i limiti di Gemini si leggono in AI Studio.
**Ordine e accensione** si scelgono in dashboard, in [Controllo → Chiavi](#chiavi); per cambiare **modello**
modifica `config\servizi.json`. Tutto vale dalla richiesta successiva.

---

### Il modello di ogni brano

La scheda `.json` di ogni brano ricorda **chi lo ha elaborato**:

| Campo | Contenuto |
|---|---|
| `modello_testo` | chi ha scritto titolo, descrizione, bpm e durata: `servizio`, `modello` (quello che ha risposto davvero, anche quando il servizio ne sceglie uno da sé) e `ms` (tempo di risposta) |
| `modello_musica` | il modello che ha creato l'audio (il nome del file caricato nel motore) |

Il modello dei testi compare nella Libreria (colonna e filtro), nella Panoramica, nella scheda e in Andamento.
**Non compare nella pagina Voti**: lì giudichi il brano senza sapere chi l'ha scritto e il confronto è più onesto.

I brani nati prima di questa funzione sono stati completati con `tools\modelli-brani.js`, che ricava il modello dal
log (nella scheda: *ricostruito dal log*); di questi non si conoscono tempo di risposta e modello musicale.

---

## 4. Come nasce la musica

### Quiete o estro
Ogni genere ha un livello di **estro** (campo `estro` del catalogo, modificabile in [Come nascono](#come-nascono)):

| Livello | Generi | Come suonano |
|---|---|---|
| **Quiete** (0) | di serie: meditazione, pranayama, yin, restorative, sound bath, Hatha, Vinyasa, Power yoga, Gamelan, voci meditative, canzoni | la ripetizione è voluta: lo score lo scrive il modello YuE2 |
| **Vivo** (1) | Funk, Afro-latin, Trip-hop, Reggae dub, Jazz lounge, Folk strumming, Bossa nova, Celtic, Piano minimalista, Soul vocalise | un tema che torna, variazioni leggere, un assolo; richiami rari |
| **Pieno** (2) | rock, metal, blues, elettronica, hip-hop, trap, swing, balcanico, flamenco, orchestrale | come sopra, un po' più ardito: a volte l'ultimo ritornello sale di tonalità; richiami circa un brano su tre |

Nei livelli 1 e 2 lo score è del compositore **estro**, perché gli score del modello ripetono in media 87
battute su 100 con due o tre accordi; i suoi ne ripetono circa 39 su 100. Lavora in tre strati, come un
arrangiatore ([analisi e fonti](docs/superpowers/specs/2026-11-28-composizione-design.md)). Tutto il materiale si vede e si
modifica nella pagina [Composizione](#composizione):

| Strato | Cosa fa | File in `src\compositore\` |
|---|---|---|
| **Armonia** | 237 periodi scritti a mano per genere (8 battute, 4 per il pre-ritornello) con cadenze, due accordi per battuta dove serve, rivolti, dominanti secondarie e accordi presi in prestito. La strofa resta aperta, il ritornello chiude, il ponte parte lontano; al ritorno il ritornello si arricchisce di una dominante | `armonia.js` |
| **Scheletro** | sceglie una nota dell'accordo per ogni mezza battuta lungo un percorso che sale verso un apice e ridiscende, con movimenti piccoli | `melodia.js` |
| **Superficie** | motivi di due battute con ritmo del genere: note di passaggio e di volta, arpeggi, appoggiature che risolvono, anticipi legati oltre la stanghetta | `melodia.js` |

| Ingrediente | Cosa fa |
|---|---|
| **Forme** | *canzone, arena, viaggio* e, per jazz e blues, *jam*: sezioni scelte in base alla durata; la forma del brano precedente del genere non si ripete |
| **Frasi** | domanda e risposta (A B A chiusura); il ritornello ripete il gancio e chiude sulla tonica; la strofa che ritorna cambia la risposta |
| **Assolo** | frasi di un vocabolario proprio, sul giro di strofa o ritornello, con una citazione del gancio e un respiro finale |
| **Tonalità** (pieno) | circa un brano su tre alza l'ultimo ritornello; il metro resta 4/4, salvo gli [stili Floyd](#generi-in-stile-pink-floyd) |
| **Richiami** | 2-4 battute di un tema di **pubblico dominio** (Bach, Beethoven, Mozart, Grieg, Rossini, Bizet, Offenbach, canti tradizionali) in apertura o in chiusura, mai uno degli ultimi quattro. La descrizione del brano dice quale: *Richiamo nascosto: …* |
| **Revisore** | tra 30 candidati sceglie quello che si muove soprattutto per grado, compensa i salti, risolve le note estranee e ha l'apice dopo la metà |

I richiami sono limitati al pubblico dominio: citare canzoni recenti esporrebbe a rivendicazioni di copyright.
Quanto fedelmente YuE2 renda ogni dettaglio dello score e dello stile va giudicato **ascoltando**.

### Strumenti e suono
Ogni genere ha un **organico** curato (campo `organico` del catalogo):

| Parte | Cosa è |
|---|---|
| **fissi** | gli strumenti che definiscono il genere, sempre presenti; il primo guida |
| **scelta** | uno solo, a turno, dà colore al brano |
| **suono** | il mix del genere (campo `en.space`), per esempio *big live rock mix with clear drums and guitars* |

Ogni strumento è descritto con timbro e tecnica (per esempio *crunchy tube amp rhythm guitar*) nel campo
`en.instruments`. Nei generi con organico le parole delle **varianti non entrano nello stile**, perché nominavano
altri strumenti; fa eccezione il campo `colore` di una variante (solo atmosfera e andamento, come nei
[generi Floyd](#generi-in-stile-pink-floyd)). Le parole aggiunte dalla revisione automatica sono solo di **atmosfera**, al massimo due per genere.
Per cambiare un organico modifica `strumenti`, `en.instruments` e `organico`, poi `node tools\genera-vocabolario.js`
e aggiungi le spiegazioni in `config\spiegazioni` (quelle dei suoni sono in `suoni.txt`).

### Stile (prompt)
È in **inglese**, fatto di soli descrittori e sempre nello stesso ordine (per i brani cantati: genere, lingua e voce,
i descrittori, `clear diction`): `Instrumental`, genere, strumenti con
timbro e tecnica, variante (solo nei generi senza organico), ritmo, atmosfera, influenza, note del produttore, linee guida, spazio e mix,
**BPM**, **tonalità**, `no vocals`. I descrittori di ogni genere sono nel campo `en` di `config\catalogo.json`
(`genre`, `instruments`, `rhythm`, `mood`, `space`, `influences`). Ogni termine è un **blocco**:
dalla dashboard puoi aggiungerne o escluderne, per tutti i generi o per uno solo (fissi: tipo, BPM, tonalità e
`no vocals`). YuE2 non ha un prompt negativo (la documentazione ufficiale non prevede `negative_prompt`), quindi
un blocco "da evitare" viene **tolto dallo stile**; il campo `vietati` del catalogo resta informativo.

### Lyrics: la mappa del brano
Nei brani cantati contiene le parole, sezione per sezione (vedi [Testi](#testi)). Anche negli strumentali il campo è sempre compilato, con i soli tag che la LoRA strumentale conosce:
`[intro] [verse] [pre-chorus] [chorus] [bridge] [outro]`.

| Struttura | Sezioni |
|---|---|
| `piatto` | intro, verse, bridge, verse, outro |
| `onda` | intro, verse, chorus, verse, bridge, chorus, outro |
| `arco` | intro, verse, pre-chorus, chorus, verse, bridge, chorus, outro |
| `crescendo` | intro, verse, verse, pre-chorus, chorus, bridge, pre-chorus, chorus, outro |
| `loop` | intro, verse, chorus, verse, bridge, verse, chorus, chorus, outro |

### Score ABC
Quanto segue vale per i generi di **quiete**; per gli altri vedi [Quiete o estro](#quiete-o-estro).
Per gli strumentali segue la procedura ufficiale di YuE, in due passi:

1. il **modello** scrive lo score (richiesta da un secondo di audio, senza LoRA);
2. il codice sposta la melodia dalla voce `Vocal` agli strumenti, lasciando in `Vocal` pause e accordi, e controlla
   la sintassi (`src\compositore\abc.js`);
3. il motore rende l'audio seguendo quello score, con le LoRA.

Uno score troncato, con righe rovinate o troppo lungo viene prima **recuperato**: si tiene l'inizio fino a un confine
di sezione vicino alla durata richiesta, e l'ultima sezione diventa il finale. Se non basta, o se lo score è troppo
breve (meno del 75% della durata richiesta o meno di 2 minuti), viene richiesto di nuovo. Nei ritenti lo score si chiede senza `Instrumental` e `no vocals` (con quelle parole il modello a volte
ripete un interlude senza fine). Dopo 3 tentativi si usa lo score del **compositore** del progetto
(ripiego), e dopo un render fallito quello che il motore scrive da sé. La scheda del brano dice chi l'ha scritto
(`score_fonte`: `modello`, `compositore`, `motore` o `manuale`; `score_riparato` se è stato recuperato).
Questi sono i comportamenti predefiniti: si cambiano, anche genere per genere, in [Score → Come nascono](#come-nascono). Le regole di scrittura sono in [`docs/score-abc.md`](docs/score-abc.md).

### Durata
La decide lo score. Il render chiede il 15% in più e impone un minimo (`min_tokens`, 90% dello score) sotto il
quale il motore non può chiudere il brano.
Un genere che scrive la propria durata (campo *durata* della scheda) può superare *Durata massima* dei parametri,
fino a 360 secondi.

### Mastering
Il gateway (`gateway\master.js`, con ffmpeg) porta ogni brano a **-16 LUFS** con picco massimo -1 dB, aggiunge una
dissolvenza di 3 secondi e salva in **MP3 a 320 kbps**. Dopo un render fallito si chiede al motore direttamente
l'MP3, senza mastering.

### La memoria di composizione
`state\memoria-composizione.json` tiene, per ogni genere:

| Cosa | A cosa serve |
|---|---|
| **identità**: 3 progressioni, 4 celle ritmiche per livello di energia, 3 modi di variare il tema, registro, metro del bridge | brani dello stesso genere **riconoscibili** |
| **ultimo strumento a scelta** | non si ripete due volte di seguito (vedi [Strumenti e suono](#strumenti-e-suono)) |
| **brani composti** (ultimi 200): seed, parametri e impronta di tema, ritmi e armonie | brani **mai uguali**: un tema già usato viene escluso e il revisore premia la novità |
| **voti** (letti dalle schede dei brani) | miglioramento continuo |

Come impara dai voti:
- progressioni, celle e variazioni dei brani votati 4-5 vengono scelte **più spesso**, quelle dei brani votati 1-2 meno;
- un elemento con almeno due voti e media 2 o meno **esce** dall'identità del genere e ne entra uno nuovo.

Questo vale per il compositore di quiete (ripiego); nei [generi creativi](#quiete-o-estro) la memoria evita temi,
forme e richiami appena usati e i voti pesano su forme e richiami. Gli score del modello e i generi con voci non vi partecipano.
La memoria non è su Git: va inclusa nei backup insieme alla libreria. Se il file si rovina viene messo da parte
(`.corrotta`) e si riparte da vuota. Per ridare un'identità nuova a un genere, a produzione ferma elimina la
sua voce dal file.

Un brano scartato perché troppo corto viene rigenerato con uno **score nuovo** del compositore.

### LoRA
Ogni brano usa **una sola LoRA**: due sovrapposte peggiorano il suono. Quale si sceglie in
[Score → Come nascono](#come-nascono), voce *LoRA del render*, per tutti i generi o per uno solo:

| Scelta | Cosa usa il render |
|---|---|
| **Solo la strumentale** (predefinita) | `yue2-instrumental-kto`, che tiene il brano senza voci |
| **Solo quella del genere** | la LoRA del genere **al posto** della strumentale; dove il genere non ne ha, la strumentale. Più carattere, ma possono comparire voci |
| **Nessuna** | il motore senza LoRA |

L'altra LoRA strumentale installata (`yue2-instrumental`) è esclusa: in produzione il motore chiudeva i brani dopo
30 secondi. I generi con voci non usano LoRA strumentali; quelli con testo cantato usano la LoRA scritta nella loro
scheda (con la sua parola d'innesco), salvo impostazione *Nessuna*. LoRA di genere disponibili (campo `lora` del catalogo):

| Generi | LoRA di genere |
|---|---|
| Metal, Hard rock | slider metal |
| Indie rock, Post-rock | slider indie rock |
| Techno minimale | slider house |
| Hip-hop, Trip-hop | slider lo-fi |
| Funk | slider disco funk |
| Afro-latin | slider afrobeats |
| Folk, Celtic | slider acoustic folk |
| Score cinematico | epic trailer |

Lo score si chiede senza LoRA: agiscono solo sul render.

Se un render fallisce, il secondo tentativo usa la strumentale con lo score scritto dal motore (nei generi
creativi resta ancora il nostro) e il terzo lo score di sola melodia. Anche il secondo ritento di un brano troppo
corto torna alla strumentale.

Una LoRA assente dal motore viene saltata e annotata nel log. Le scale scelte sono un punto di partenza,
da correggere con l'ascolto.

> **Licenza.** I pesi di YuE2 e molte LoRA sono **CC BY-NC** (non commerciale). Prima di usare i brani a scopo
> commerciale, verifica le condizioni con gli autori.

### Come impara
- **Ricette.** Ogni combinazione genere, struttura e fascia di bpm (ciò che arriva al motore) ha un punteggio.
  Il tipo (cartella e tag) segue l'energia del genere. Un tuo voto pesa
  come 100 dati automatici. Le ricette nuove entrano come esperimenti, in numero limitato.
- **Rotazione.** I generi con meno brani in libreria hanno la precedenza, corretta dal peso che gli assegni;
  gli ultimi generi prodotti non tornano subito. I generi sospesi non escono mai: li producono solo
  *Produci ora* e uno score scelto a mano per un brano nuovo.
- **Linee guida.** Il blocco 4 aggiorna parole di stile, durate, bpm e strutture preferite (`config\guidance.json`).

---

## 5. La dashboard

La **dashboard** è la pagina web da cui controlli tutto. Si apre con il browser su
[http://127.0.0.1:5790/dashboard](http://127.0.0.1:5790/dashboard) ed è raggiungibile **solo da questo computer**.
Non devi premere nulla per aggiornarla: lo stato si rinfresca ogni 5 secondi, i numeri della libreria ogni 30.

> **Le immagini** di questa guida mostrano le pagine **intere**: se una pagina è più lunga dello schermo, nel browser
> si scorre verso il basso. Fai clic su un’immagine per ingrandirla. Tutte le schermate, anche in **tema scuro**, sono
> raccolte nella [galleria](#15-galleria-di-tutte-le-schermate).

### Indice delle pagine

| Gruppo | Pagina | La domanda a cui risponde |
|---|---|---|
| Ascolto | [Panoramica](#panoramica) | Va tutto bene? Cosa sta facendo adesso? |
| Ascolto | [Libreria](#libreria) | Dov'è quel brano? |
| Ascolto | [Playlist](#playlist) | Cosa voglio ascoltare, e in che ordine? |
| Ascolto | [Voti](#voti) | Mi piace questo brano? |
| Produzione | [Generi](#generi) | Che tipi di musica produrre? |
| Produzione | [Testi](#testi) | Quali parole cantano i brani? |
| Produzione | [Score](#score) | Che musica scritta c'è dietro un brano, e come la voglio? |
| Produzione | [Composizione](#composizione) | Quali accordi, motivi e assoli usa il compositore? Come aggiungo i miei? |
| Produzione | [Ricerca](#ricerca) | Quali idee nuove ci sono, e quali accetto? |
| Produzione | [Controllo](#controllo) | Come cambio il comportamento? |
| Analisi | [Andamento](#andamento) | Il sistema sta migliorando? |
| Analisi | [Qualità e tempi](#qualità-e-tempi) | Cosa è andato storto? Quanto ci mette? |
| Analisi | [Log e sistema](#log-e-sistema) | Cosa sta facendo, passo per passo? |

### Sempre a portata di mano

| In alto | Cosa fa |
|---|---|
| **Servizi a posto** / *N problemi* | un clic mostra lo stato dei quattro programmi |
| **In produzione** + *Metti in pausa* | ferma o riavvia la produzione da qualsiasi pagina; il brano in corso finisce |
| ◑ | passa dal tema chiaro a quello scuro (all'inizio segue Windows) |

In fondo al menu a sinistra, **Riduci il menu** lascia solo le icone (il nome compare al passaggio del mouse) e dà
più spazio alla pagina; **Allarga il menu** lo riporta intero. La scelta resta memorizzata nel browser.

![Menu ridotto alle sole icone](docs/screenshots/24-menu-ridotto.png)

- **Copertina con ▶**: ascolta il brano. **Titolo**: apre la scheda.
- **Suggerimenti**: lasciando il mouse su molti elementi compare una spiegazione.
- **Conferme**: dopo ogni modifica appare un messaggio in basso. Le azioni che tolgono qualcosa chiedono prima conferma.
- **Avviso rosso in cima**: la pagina non riesce a collegarsi. I numeri a video sono vecchi; riprova da sola.
- Ogni pagina ha il suo indirizzo: puoi salvarla tra i **preferiti**.

![Tema scuro](docs/screenshots/scuro/01-panoramica.png)

### Il lettore

Premendo su una copertina si apre il **lettore** in basso, che continua a suonare mentre navighi. Gli altri brani
dell'elenco da cui sei partito vengono dopo, in quell'ordine (in Libreria: **tutti** quelli trovati con i filtri, non
solo i 50 a video).

![Lettore in fondo alla libreria](docs/screenshots/18-lettore.png)

| Nel lettore | Cosa fa |
|---|---|
| ♡ | **Mi piace**: mette il brano in *Brani che ti piacciono* |
| ⋯ | il [menu del brano](#il-menu-di-un-brano) |
| casuale | mescola i brani che restano; spento, torna l'ordine dell'elenco dal brano in corso |
| ⏮ ⏭ | precedente e successivo. A brano avviato da più di 3 secondi, ⏮ lo ricomincia |
| ripeti | un clic ripete **tutto l'elenco**, due ripetono **questo brano** (compare un 1), tre spengono |
| barra e tempi | trascina per spostarti; clic sul tempo a destra per vedere quanto **resta** |
| stelle | vota il brano in ascolto (è il voto da cui il sistema impara) |
| orologio | [timer, dissolvenza, equalizzatore e scorciatoie](#timer-dissolvenza-e-scorciatoie) |
| coda | apre la [coda di ascolto](#coda-e-cronologia) |
| volume | altoparlante per silenziare; la rotellina del mouse sul cursore lo regola |
| ⌃ e riquadro | **lettore grande** e **schermo intero** |
| ✕ | chiude il lettore e ferma l'ascolto |

**Cuore e stelle sono due cose diverse:** il cuore serve a *ritrovare* un brano, le stelle a *insegnare* al sistema
i tuoi gusti.

Ricaricando la pagina (o riaprendola) ritrovi brano, punto di ascolto, coda e impostazioni: il lettore riparte **in
pausa**. Funzionano anche i **tasti multimediali** della tastiera e i controlli di Windows, con titolo e copertina.
Se un file non si apre, il lettore passa al successivo.

#### Coda e cronologia

![La coda di ascolto](docs/screenshots/27-coda.png)

| Nel pannello | Significato |
|---|---|
| **In ascolto** | il brano di adesso |
| **In coda** | i brani che hai aggiunto tu: passano **davanti** a tutto. *Svuota* li toglie |
| **Poi da…** | il seguito dell'elenco da cui sei partito |
| clic sul titolo | salta subito a quel brano |
| maniglia a puntini | trascina per riordinare; da tastiera, mettila a fuoco e usa **↑ ↓** |
| ✕ | toglie il brano dalla coda |
| *Salva come playlist* | conserva il brano in corso e quelli in arrivo |
| scheda **Ascoltati** | gli ultimi 100 brani ascoltati, **uguali in ogni browser** di questo PC (`state\playlist.json`), con la possibilità di cancellarli |

#### Lettore grande

Il pulsante ⌃ allarga il lettore a tutta la pagina: copertina, comandi e coda, con il colore del genere sullo sfondo.
Il pulsante **Schermo intero** nasconde anche il browser: utile durante una lezione. **Esc** torna indietro.

![Il lettore grande](docs/screenshots/28-lettore-grande.png)

#### Timer, dissolvenza e scorciatoie

<p align="center"><img src="docs/screenshots/30-opzioni-ascolto.png" alt="Timer di spegnimento, dissolvenza e scorciatoie" width="900"></p>

- **Timer di spegnimento**: da 5 a 90 minuti, oppure *alla fine del brano*. Negli ultimi 20 secondi il volume sfuma,
  poi l'ascolto si ferma. Il tempo che resta è scritto accanto all'orologio.
- **Dissolvenza tra i brani**: 3, 6, 10 o 15 secondi in cui un brano esce mentre il successivo entra, senza silenzi.
  Vale al passaggio automatico, non quando salti a mano.
- **Equalizzatore** a cinque bande (da 60 Hz a 14 kHz, ±12 dB) con i predefiniti *Piatto*, *Più bassi*, *Voci e
  chitarre*, *Morbido, per la sera* e *Più brillante*. Agisce solo sull’ascolto in dashboard (non sui file) e la scelta
  resta in quel browser. Alzando una banda il volume generale scende un poco, per non distorcere.

| Tasto | Cosa fa |
|---|---|
| **Spazio** | ascolta o pausa |
| **← →** | indietro o avanti di 10 secondi |
| **Maiusc + ← →** | brano precedente o successivo |
| **Maiusc + ↑ ↓** | volume |
| **M** · **C** · **R** | silenzia, casuale, ripeti |
| **L** · **Q** · **F** | mi piace, coda, lettore grande |
| **Esc** | chiude lettore grande o coda |

Le scorciatoie valgono a lettore aperto; nella pagina *Voti* contano i suoi tasti.

#### Il menu di un brano

Si apre con **⋯** o con il **tasto destro** su un brano: *Riproduci ora*, *Riproduci dopo*, *Aggiungi in coda*, cuore,
aggiunta a una playlist (anche nuova), scheda, voto, *Produci un altro di questo genere* e scarico del file. Nelle
tabelle, un **doppio clic** sulla riga fa partire il brano.

<p align="center"><img src="docs/screenshots/29-menu-brano.png" alt="Il menu di un brano" width="900"></p>

### La scheda del brano

La **scheda** (clic sul titolo) raccoglie tutto sul brano: descrizione, durata, bpm, tonalità, strumenti, sezioni,
descrizione inviata al motore (*Copia*), esito del controllo, file. Da lì puoi ascoltare, mettere il cuore, aggiungerlo
a coda o playlist, votare, **scaricare il file**, chiedere **un altro così** o aprire lo stile del genere.

In *Produzione* trovi anche [chi ha scritto titolo e descrizione](#il-modello-di-ogni-brano), in quanto tempo, e il
modello musicale.

![La scheda di un brano](docs/screenshots/22-scheda.png)

---

### Panoramica

![Panoramica](docs/screenshots/01-panoramica.png)

| Parte | Cosa ti dice |
|---|---|
| **Fasi del brano** | a che punto è quello in lavorazione: idea, spartito, audio, controllo, pubblicazione. La barra dell'audio è una stima sul tempo medio |
| **Avvisi** (compaiono solo se servono) | programmi fermi, produzione in pausa, disco quasi pieno, caricamenti in attesa, brani abbandonati, voti che mancano da giorni. Ognuno ha il suo pulsante |
| Quattro numeri | brani, ore, votati, voto medio (clic per aprire la pagina collegata) |
| **Appena prodotti** | gli ultimi otto brani, da ascoltare con un clic |
| **In coda** | i prossimi brani e l'eventuale genere richiesto |
| **Brani al giorno** e **Famiglie** | quanta musica e di che tipo |

---

### Libreria

L'archivio di **tutta la musica prodotta** (i brani scartati non ci sono).

![Libreria](docs/screenshots/06-libreria.png)

| Per… | Fai così |
|---|---|
| trovare un brano | tasto **/** oppure la casella di ricerca (titolo, genere, tipo) |
| filtrare | per genere, raccolta, [modello dei testi](#il-modello-di-ogni-brano), voto o *Che ti piacciono* |
| ascoltare tutto ciò che hai filtrato | *Riproduci* o *Casuale* sopra la tabella; *Salva come playlist* lo conserva |
| cuore, coda, playlist | cuore e **⋯** in fondo a ogni riga |
| mettere in ordine | clic sul titolo di una colonna; un altro clic inverte |
| ascoltare | clic sulla copertina |
| aprire la scheda | clic sul titolo |
| votare | clic su *Vota* (o sulle stelle) nella colonna *Voto* |
| vedere altri brani | *Mostra altri 50* in fondo |

---

### Playlist

Le raccolte da ascoltare. Clic su una copertina per aprirla, sul ▶ per farla partire.

![La pagina Playlist](docs/screenshots/25-playlist.png)

| Raccolta | Come si riempie |
|---|---|
| **Le tue playlist** | le crei tu (*Nuova playlist*, o dal menu **⋯** di un brano) |
| **Brani che ti piacciono** | con il cuore |
| **Appena prodotti** · **I più votati** · **Ascoltati di recente** | da sole: gli ultimi 50, quelli con 4 o 5 stelle, la cronologia di ascolto |
| **Un mix per genere** | da sole: tutti i brani di un genere |

![Una playlist aperta](docs/screenshots/26-playlist-dettaglio.png)

| In una playlist | Cosa fa |
|---|---|
| *Riproduci* · *Casuale* · *Aggiungi in coda* | ascolto |
| *Aggiungi brani* | cerca nella libreria e aggiunge o toglie con un clic |
| maniglia a puntini | trascina per cambiare l'ordine; da tastiera **↑ ↓** |
| ✕ sulla riga | toglie il brano dalla playlist (resta in libreria) |
| *Rinomina* · *Elimina* | nome e descrizione; l'eliminazione chiede conferma |
| *Esporta* | file `.m3u8` con i percorsi dei brani, per VLC e altri lettori di questo PC |
| *Invia a iBroadcast* · *Aggiorna su iBroadcast* | crea nel tuo iBroadcast la playlist *Officina - nome* (anche per i preferiti) e poi aggiorna la stessa |
| *Salva come playlist* (raccolte automatiche) | ne fa una copia che puoi modificare |

L’invio a iBroadcast parte **solo quando premi il pulsante** e va in una direzione: le modifiche fatte nell’app
vengono sovrascritte al prossimo invio, ed eliminare la playlist qui non elimina la copia in rete. Entrano i brani già
online (non quelli in attesa o tolti dalla [rotazione](#spazio-la-rotazione-dei-brani)). La pagina segnala quando una
playlist è cambiata dopo l’ultimo invio. Le playlist *Officina - …* non vengono lette come voti.

Playlist, preferiti e cronologia stanno in `state\playlist.json`, su questo computer: non sono nel repository
(mettilo nelle tue copie di sicurezza). Un brano scartato o cancellato sparisce dalle raccolte.

---

### Voti

Il sistema **impara dai tuoi voti**: i generi e le scelte che ti piacciono tornano più spesso. Il numero accanto
a *Voti* nel menu dice quanti brani aspettano.

![Voti](docs/screenshots/04-voti.png)

1. Premi ▶ per **ascoltare** il brano proposto.
2. Se vuoi, scrivi una **nota** (per esempio *troppo lento*).
3. Premi da **una a cinque stelle**: si passa subito al brano successivo.

| Tasto della tastiera | Azione |
|---|---|
| **1 – 5** | dà il voto |
| **Spazio** | ascolta o mette in pausa |
| **S** | salta il brano |

In **Votati di recente** un clic corregge il voto. Sotto: quante volte hai dato ogni voto, il voto medio per
genere, i brani più apprezzati e quelli da rivedere.

---

### Generi

Un **genere** è un tipo di musica (per esempio *Drone meditativo* o *Canzone italiana*): di serie sono 47 e ne
[crei altri](#creare-o-modificare-un-genere) con *+ Nuovo genere*.

Con **Riquadri** / **Elenco** scegli come vederli; la scelta resta memorizzata nel browser.

![Generi a riquadri: una scheda per genere con interruttore e azioni](docs/screenshots/03-generi.png)

L'**elenco** mette un genere per riga, per confrontarli a colpo d'occhio: le intestazioni (*Genere*, *Raccolta*, *BPM*,
*Brani*, *Voto*) ordinano e un secondo clic inverte; un clic sul nome apre le specifiche sotto la riga.

![Generi in elenco, con le specifiche di una riga aperte](docs/screenshots/44-generi-elenco.png)

| Comando (riquadro o riga) | Cosa fa |
|---|---|
| **Interruttore** | acceso = il genere viene prodotto, spento = sospeso: non esce mai (con tutti spenti la produzione aspetta) |
| **Produci ora** | il prossimo brano sarà di quel genere, anche se sospeso (una volta sola) |
| **Modifica scheda** (*Scheda*) | apre l'[editor del genere](#creare-o-modificare-un-genere) |
| **Stile** | apre le [linee guida](#linee-guida) del genere |
| **Ascolta i brani** (*Brani*) | apre la libreria filtrata su quel genere |
| **Specifiche complete** | strumenti, forme, tonalità e statistiche |

#### Pesi dei generi

La vista **Attivazione e frequenza** serve per lavorare su molti generi insieme.

![Attivazione e peso di frequenza di tutti i generi](docs/screenshots/09-generi-pesi.png)

- **Peso**: 1 è normale, 0 non esce mai, 5 esce cinque volte più spesso.
- Ricerca, *tutti / attivi / sospesi*, **Attiva i mostrati**, **Sospendi i mostrati** (scrivi *rock* e sospendili
  insieme) e **Pesi a 1**.

---

### Controllo

Qui **cambi il comportamento** del sistema. Le modifiche valgono **dal brano successivo** e si ritrovano nello
[Storico](#storico).

| Sezione | In parole semplici |
|---|---|
| [Produzione](#produzione) | pausa, coda, copertine, genere da produrre |
| [Linee guida](#linee-guida) | come deve suonare la musica |
| [Note per genere](#note-per-genere) | richieste scritte in italiano |
| [Parametri](#parametri) | regole generali, con dei cursori |
| [Messaggi](#messaggi) | cosa ricevere su Telegram |
| [Chiavi](#chiavi) | i modelli di testo in rete |
| [Storico](#storico) | cosa è stato cambiato e quando |

#### Produzione

![Produzione: pausa, coda, copertine, genere da produrre e comandi in attesa](docs/screenshots/07-controllo-produzione.png)

- **Metti in pausa / Riprendi**: il brano in corso finisce, poi il sistema aspetta.
- **Coda**: elenco dei brani in attesa e *Svuota la coda*.
- **Copertine**: genera un lotto di immagini, una diversa per ogni brano che non ha ancora la sua; mette in
  pausa la produzione e poi la riprende. Dettagli in [iBroadcast, copertine e metadati](#8-ibroadcast-copertine-e-metadati).
- **Produci ora un genere**: scegli dall'elenco e conferma.

#### Parametri

![Parametri: durata, tentativi, apprendimento e soglie di qualità](docs/screenshots/08-controllo-parametri.png)

Ogni riga spiega a cosa serve. Sposta il cursore (o scrivi il numero): **Salva** si accende solo se il valore è
cambiato; **Predefinito** torna al valore iniziale. Se non sai cosa fa un valore, lascialo com'è.

#### Linee guida

Il motore che crea la musica riceve una **descrizione in inglese** fatta di tanti termini (*warm bass*, *slow swells*…).
Qui scegli quei termini senza doverli scrivere. Ci sono tre sottosezioni.

##### Stile di tutti i generi

![Linee guida generali: termini aggiunti o evitati per tutti i generi e vocabolario](docs/screenshots/10-controllo-guida.png)

Quello che metti qui vale per **ogni** brano.

##### Stile di un genere

![Linee guida di un genere: elenco dei generi, termini divisi per argomento, esempio di descrizione e vocabolario](docs/screenshots/15-controllo-guida-genere.png)

1. **Scegli il genere** nell'elenco a sinistra (il numero indica quante modifiche ha). In alto leggi sempre quale
   stai modificando.
2. **Stile del genere**: i termini sono divisi per argomento. Un clic ne **toglie** uno; un altro clic lo rimette.
3. **Esempio di prompt**: è il testo che riceve il motore.
4. **Vocabolario**: **+** aggiunge un termine (massimo 8), **−** lo mette tra quelli *da evitare*. Un secondo clic
   annulla. Se un termine manca, scrivilo nella ricerca e premi Invio.
5. **Torna al predefinito** cancella le tue scelte.

Lasciando il mouse su un termine leggi **cosa significa** e cosa succede se lo applichi:

![Suggerimento in italiano che spiega un termine](docs/screenshots/19-tooltip.png)

> Le spiegazioni descrivono il significato musicale dei termini: sono indicative, l'effetto sul motore non è stato
> misurato. «Da evitare» **toglie** il termine dalla descrizione: il motore non riceve un divieto.

##### Tempo e struttura

![Tempo e struttura: velocità, durata e forma di tutti i generi](docs/screenshots/16-controllo-guida-tempo.png)

Per ogni genere: **BPM** (velocità), **durata** in secondi e **strutture** (la forma del brano). In grigio il valore
predefinito, evidenziato quello cambiato. Per tornare al predefinito svuota il campo.

| Struttura | Come suona |
|---|---|
| piatto | energia costante |
| onda | sale e scende |
| arco | cresce fino al centro, poi si distende |
| crescendo | cresce fino al finale |
| loop | parti che ritornano |
| suite · viaggio · ballata | forme lunghe con tre strofe (generi Floyd) |

##### Note per il sistema

![Note per il sistema](docs/screenshots/20-controllo-guida-note.png)

Indicazioni generali, lette dalla **revisione automatica** (il controllo che il sistema fa ogni pochi brani sui tuoi
voti). La revisione può modificare linee guida, tempi e note.

Regole controllate dalla pagina: termini di 2-60 caratteri, senza virgole, negazioni, BPM o tonalità; niente voci nei
generi strumentali (nei generi con voci sono ammesse). Il vocabolario è in `config\vocabolario.json` (termini del catalogo e tag del primo
[YuE](https://github.com/multimodal-art-projection/YuE), Apache-2.0, in `config\yue-v1`); le spiegazioni in
`config\spiegazioni`.

#### Note per genere

![Note per genere: richiesta in italiano e traduzione](docs/screenshots/11-controllo-note.png)

Il modo più semplice per chiedere un cambiamento: scegli il genere e scrivi in italiano, per esempio *più assoli di
chitarra*. La richiesta viene tradotta in inglese e aggiunta allo stile.

#### Messaggi

![Messaggi: frequenza, orari e contenuto dei messaggi Telegram](docs/screenshots/17-controllo-messaggi.png)

Scegli ogni quanto ricevere il riepilogo su Telegram, in quali ore e con quali informazioni, poi premi **Salva**.

#### Chiavi

![Chiavi: spiegazione, link per crearle e un riquadro per ogni servizio](docs/screenshots/35-controllo-chiavi.png)

Qui gestisci i [servizi di testo](#servizi-di-testo) in rete. In alto, **Ordine e accensione**: le frecce decidono chi
viene provato per primo, l'interruttore spegne un servizio senza cancellarne la chiave. Sotto, un riquadro per ogni
chiave (Gemini, Groq, OpenRouter, Cloudflare):

1. premi **Crea la chiave su…** (si apre il sito del servizio) e segui i passi scritti nel riquadro;
2. incolla la chiave nel campo e premi **Salva e prova**: dopo la prova leggi quali modelli funzionano;
3. **Prova** ripete il controllo quando vuoi, **Elimina** toglie la chiave.

Per **Cloudflare** salva anche l'**Account ID** (32 caratteri, in *Workers AI → Use REST API*): senza, il servizio
viene saltato. Il token si crea con il modello *Workers AI*. Questo servizio non è stato provato con un account reale.

La chiave viene salvata cifrata sul tuo PC e **non si può rileggere** dalla pagina: per cambiarla incolla quella
nuova. Non serve riavviare nulla.

#### Storico

![Storico: elenco delle modifiche con valore precedente e nuovo](docs/screenshots/12-controllo-storico.png)

Il diario delle modifiche fatte dalla dashboard: quando, cosa, **prima** e **dopo** (le ultime 300). Si filtra per
sezione e si cerca. Per annullare, rimetti il valore precedente nella sezione corrispondente.

---

### Score

Lo **score** è lo spartito di un brano: note, accordi, sezioni, velocità e tonalità, scritto nel formato di testo ABC.
Qui li vedi, li ascolti, li modifichi e decidi come nascono. L'analisi che ha portato a questa pagina è in
[`docs/analisi-score-2026-11-28.md`](docs/analisi-score-2026-11-28.md).

#### Archivio

![L'archivio degli score](docs/screenshots/31-score-archivio.png)

In alto il confronto fra chi scrive (brani, voto medio, battute ripetute, score recuperati): con pochi voti prendilo
come un indizio. Sotto, tutti gli score salvati (*Apri* li porta nell'editor; si apre anche dalla scheda del brano),
le **bozze** e gli **score rifiutati** dal controllo, con il motivo. I brani più vecchi non hanno uno score salvato.

#### Editor

![L'editor con il piano roll](docs/screenshots/32-score-editor.png)

| Per… | Fai così |
|---|---|
| partire da zero | *Componi nuovo* (genere, velocità, tonalità, durata, forma) o *Importa file* |
| ascoltare | *Ascolta*: un sintetizzatore semplice, per controllare note e accordi, **non** il suono finale. Con una nota scelta parte dalla sua sezione |
| cambiare una nota | clic, poi i pulsanti o i tasti **↑ ↓** (con Maiusc un'ottava), **← →** per spostarti, **Canc** per toglierla |
| aggiungere una nota | doppio clic su uno spazio vuoto, oppure scegli una pausa e *Trasforma in nota* |
| cambiare un accordo | clic sulla riga degli accordi (vuoto per toglierlo) |
| riorganizzare il brano | tabella *Sezioni*: rinomina, sposta, duplica, elimina |
| cambiare tutto insieme | *Velocità*, *Trasponi*, *Voce agli strumenti* |
| lavorare sul testo | riquadro *Testo ABC*: si controlla mentre scrivi |
| tornare indietro | *Annulla* e *Ripeti* (Ctrl+Z, Ctrl+Y); Ctrl+S salva la bozza |
| conservare | *Salva bozza* oppure *Scarica .abc* |
| leggerlo come uno spartito | *Pentagramma* al posto di *Piano roll*: clic su una nota per sceglierla, poi gli stessi pulsanti e tasti; per aggiungere note si usa il piano roll |
| confrontare due versioni | *Confronta* con la versione di partenza, una bozza, lo score di un brano, uno rifiutato o un file |

![Il pentagramma con il confronto fra due versioni](docs/screenshots/45-score-pentagramma.png)

**Confronto.** A video compaiono le misure affiancate (durata, velocità, tonalità, battute, note, accordi), l'elenco
delle battute diverse (clic per andarci) e il secondo score sul pentagramma; le differenze sono evidenziate in entrambi.
Le battute si allineano anche se ne hai inserite o tolte. Il pentagramma usa la sola chiave di violino ed è pensato per
leggere e controllare: per una stampa curata scarica l'`.abc` e aprilo in un programma di notazione.

Il riquadro **Controllo** applica le stesse regole della produzione: quello che qui è valido viene accettato dal motore.
Segnala anche durata non ammessa, voci in un genere strumentale, velocità fuori dal genere e troppe ripetizioni. Se il
testo è rotto, *Recupera la parte valida* tiene l'inizio. Modificare lo score di un brano **non** cambia il suo audio.

#### Da produrre

![Brani in arrivo e score scelti](docs/screenshots/33-score-da-produrre.png)

*Usa in produzione* (nell'editor) affida lo score al **prossimo brano nuovo di un genere** oppure a un brano **già in
coda**. Velocità, tonalità, durata e sezioni vengono dallo score; titolo, strumenti e stile restano al sistema. Ha la
precedenza su ogni impostazione, vale **una volta** e deve durare da 30 secondi a 5 minuti e mezzo. Se il brano
risulta troppo corto viene rigenerato con lo stesso score. A sinistra vedi i brani in lavorazione e in coda, con lo
score previsto: aprilo, modificalo e rimettilo in produzione prima che parta.

#### Come nascono

![Impostazioni di scrittura degli score](docs/screenshots/34-score-come-nascono.png)

Valgono per **tutti i generi** o per **uno solo**; un campo vuoto eredita. I valori sono in `config\score.json`, le
modifiche nello [Storico](#storico) e si applicano ai brani successivi.

| Impostazione | Predefinito | Effetto |
|---|---|---|
| LoRA del render | solo la strumentale | una sola per brano: vedi [LoRA](#lora) |
| Chi scrive lo score | automatico | compositore per i generi creativi; modello (poi compositore) per quelli di quiete. Si può forzare modello, compositore o motore |
| Estro | automatico dal genere | quiete, vivo o pieno: vedi [Quiete o estro](#quiete-o-estro) |
| Tentativi del modello | 3 | ognuno costa circa 2 minuti |
| Recupera gli score troncati o troppo lunghi | sì | meno tentativi buttati |
| Durata minima accettata | 75% | |
| Ripetizione massima | nessun limite | rifiuta gli score con troppe battute uguali |
| Temperatura, top-p, top-k, penalità, finestra, lunghezza | quelli di sempre | campionamento del modello. **Cambiali uno alla volta**: l'effetto non è stato misurato |
| Varietà armonica | spenta | sperimentale |
| Score provati dal compositore, cambi di metro | 30, sì | |

I generi **con voci** usano sempre lo score del motore (resta possibile affidargli uno score scelto da te).

---

### Testi

Le parole dei brani **cantati**. Compare un genere per ogni scheda con voce *Testo cantato* (di serie: *Canzone
italiana* e *Pop inglese*, sospesi finché non li accendi in [Generi](#generi)).

![La pagina Testi: elenco delle canzoni, sezioni con sillabe e rime, assistente e controlli](docs/screenshots/42-testi.png)

| Zona | Cosa fa |
|---|---|
| **Elenco** (sinistra) | tutti i testi, con filtro per genere e stato: *Bozza*, *Approvato*, *Usato*. *+ Nuovo testo*: scegli il genere e scrivi, oppure incolla un testo già pronto (riconosce `[Strofa]`, `[Ritornello]`…) |
| **Sezioni** (centro) | un blocco per strofa, ritornello, ponte…: cambia tipo, sposta, duplica, elimina. Un verso per riga; a fianco il numero di **sillabe** e la lettera della **rima** (stime). Salva da sola |
| **Stato** | *Approva per la produzione*; ogni modifica riporta il testo in bozza. *Duplica*, *Annulla modifica*, *Elimina* |
| **Assistente** | scrive tutto il testo da un tema, riscrive la sezione del cursore, propone alternative o rime per il verso; nulla va in produzione senza i passi sopra |
| **Controlli** | in rosso ciò che impedisce l'approvazione (meno di quattro versi, indicazioni tra parentesi, testo troppo lungo), in giallo i consigli |
| **Cosa riceve il motore** | il testo esattamente come va a YuE2 |

Per ogni genere cantato scegli **chi scrive le parole** (pagina Generi, parte *Voce*):

| Scelta | Cosa succede |
|---|---|
| **Automatico** | se non c'è un testo approvato, la produzione lo scrive e lo usa da sola |
| **Automatico con approvazione** (di serie) | la produzione prepara una bozza per volta; il brano si produce solo dopo che l'hai approvata |
| **Solo parole mie** | si producono solo i testi che hai scritto e approvato; l'IA aiuta se la chiami |

Un testo vale per **un brano** (per rifarlo: *Duplica*). Un genere senza testi pronti viene saltato: la produzione
continua con gli altri (un *Produci ora* resta in attesa e parte appena approvi il testo). I testi stanno in `state\parole.json`, **fuori da Git**. Lo score dei brani cantati lo scrive
il motore; viene usata una sola LoRA, quella del genere (di serie *Canzone Italiana* per l'italiano). Le parole
finiscono anche nell'MP3 (campo testo ID3). YuE2 non dichiara quali lingue sa cantare: **ascolta i primi brani**,
soprattutto in italiano, prima di produrne molti.

### Composizione

Il materiale con cui il compositore scrive i brani dei [generi creativi](#quiete-o-estro): lo consulti, lo ascolti,
lo modifichi e ne crei di nuovo **senza scrivere codici**. Le modifiche valgono **dal brano successivo**.

![La pagina Composizione: ogni voce con la sua timeline](docs/screenshots/37-composizione-accordi.png)

| Scheda | Cosa contiene | Cosa scegli coi pulsanti |
|---|---|---|
| **Accordi** | 237 giri per stile, modo e parte del brano (8 battute, 4 il pre-ritornello) | grado, tipo, basso, due accordi in una battuta |
| **Motivi** | 54 ritmi di due battute per andamento | nota o pausa, durata, appoggiatura, anticipo |
| **Chiusure** | 20 ritmi con cui si chiude una frase: 5 generali e 5 per ogni stile Floyd | come i motivi, più *Andamento* |
| **Assoli** | 48 frasi di una battuta: 12 generali e 12 per ogni stile Floyd | *Andamento*, durata e movimento di ogni nota: arrivo, passo, volta, arpeggio, salto, cromatica, ripetuta |
| **Riff** | 13 riff di basso originali degli stili Floyd, due battute in Do (Do2-Do4) | *Andamento*, note, ottave e durate |
| **Richiami** | 15 temi di pubblico dominio e 12 motivi originali Floyd, in Do | note, ottave, durate e accordi; fino a 8 battute |
| **Forme** | 16 successioni di sezioni | tipo, lunghezza e *Metro* (4/4, 6/8, 7/4) di ogni sezione, ordine, se è sempre presente o *extra* |

Ogni voce dell'elenco ha una **mini timeline**: la riconosci a colpo d'occhio.

| Pulsante | Cosa fa |
|---|---|
| **Ascolta** | apre la [timeline di riproduzione](#la-timeline-di-riproduzione) e suona la voce: per motivi e assoli su un giro di prova, per le forme un brano intero. Serve a giudicare note e ritmo, **non** il suono finale |
| **Modifica** | apre il [banco di lavoro](#il-banco-di-lavoro) |
| **Duplica** | parte da una copia per crearne una tua |
| **Spegni / Accendi** | il compositore non la usa più, senza cancellarla. Se un gruppo resta tutto spento, usa le voci di serie |
| **Ripristina** | toglie la tua modifica a una voce di serie |
| **Elimina** | solo per le voci create da te |

#### La timeline di riproduzione

Pensata per chi non legge la musica: è l'ascolto **dall'elenco**. Prende il posto della voce, così si guarda una
cosa sola; *Chiudi* fa tornare tutto. Mentre modifichi si ascolta invece dal [banco di lavoro](#il-banco-di-lavoro).

![L'ascolto: nastro che scorre, riga ferma e tastiera accesa](docs/screenshots/41-composizione-ascolto.png)

| Parte | Cosa ti dice |
|---|---|
| **Nota** in grande e accordo per intero | per esempio *Mi* · *accordo di Do maggiore* (*pausa* se la melodia tace) |
| **Nastro** | scorre senza scatti da destra a sinistra sotto la **riga rossa ferma**: in alto gli accordi, sotto le note. Più in alto = più acuta, più larga = più lunga |
| **Tastiera** | in **rosso** la nota della melodia, in **blu** i tasti dell'accordo, con il nome sul tasto |
| Barra sottile | tutto l'ascolto: premi un punto (o usa le frecce) per saltare |
| *Pausa* · ↺ · *Chiudi* | ferma e riprende, ricomincia, chiude |
| **Sincronia** | la riga segue ciò che la scheda audio sta facendo uscire (vale anche per il banco di lavoro); se con le tue cuffie (tipico quelle senza fili) arriva prima o dopo il suono, correggila di 50 ms alla volta: il valore resta memorizzato nel browser |

Le spiegazioni stanno nei **suggerimenti**, che compaiono solo passando sopra: il **?** accanto alla nota, la
tastiera, la barra, *Sincronia* e, nell'editor, le etichette sottolineate a puntini (*Grado*, *Durata*,
*Movimento*…).

#### Il banco di lavoro

*Modifica*, *Duplica* e *Nuovo* aprono un banco a tutto schermo, come nei programmi di musica.

![Il banco di lavoro di un richiamo: riproduzione, righello, accordi, griglia delle note e tastiera](docs/screenshots/40-composizione-richiamo.png)

| Zona | Cosa fa |
|---|---|
| **▶ Play / Pausa**, **■ Stop** | ascolta **dal cursore**; Pausa si ferma dove sei, Stop torna al punto di partenza. ⏮ porta all'inizio, 🔁 ripete in continuo |
| **Righello** | clic o trascinamento per mettere il **cursore** dove vuoi, anche durante l'ascolto |
| **Timeline** | scorre liberamente (barre, rotella, dito); durante l'ascolto segue la riga, ma non se la stai scorrendo tu. − + o `Ctrl`+rotella per ingrandire |
| **Tastiera** | si accende con i tasti che suonano |
| **Proprietà** (sotto) | i pulsanti dell'elemento scelto: tutto si può cambiare anche da qui |
| *Dove si usa* | stile, parte, modo, andamento (si apre con un clic); il nome sta in alto |
| Controlli (in fondo) | ✓ a posto, ✗ blocca *Salva*, ○ consiglio |

| Voce | Come si modifica sulla timeline |
|---|---|
| **Note** (richiami, motivi, chiusure) | clic su un punto vuoto = nuova nota (trascinando la allunghi); trascina per spostarla nel tempo e, nei richiami, in altezza; tira il bordo destro per allungarla; doppio clic per toglierla. La **griglia** (1/16, 1/8, 1/4, 1/2) decide gli agganci |
| **Assoli** | come le note; ogni riga è un movimento (arrivo, passo, arpeggio…): trascina su un'altra riga per cambiarlo |
| **Accordi** | premi un accordo e scegli nota di base, tipo e basso; *Dividi* ne mette due in una battuta, *Copia nella successiva* lo ripete |
| **Forme** | trascina le sezioni per riordinarle, tira il bordo per la lunghezza, *+ Strofa*, *+ Ritornello*… per aggiungerne; il finale resta in coda |

![Gli accordi sul banco](docs/screenshots/39-composizione-modifica.png)

| Tasto | Effetto |
|---|---|
| **Spazio** · **Inizio** | Play o Pausa · cursore all'inizio |
| **← → ↑ ↓** | sposta la nota scelta (senza nota scelta, le frecce muovono il cursore) |
| **Maiusc + ← →** | accorcia o allunga la nota |
| **Canc** | elimina la nota |
| `Ctrl+Z` · `Ctrl+Y` | annulla · ripeti la modifica |

Le note di una battuta sono a **voce sola**: posandone una sopra un'altra, quella sotto si accorcia o sparisce; gli
spazi vuoti sono pause. `Esc` non chiude se ci sono modifiche non salvate.

![I richiami a temi celebri](docs/screenshots/38-composizione-richiami.png)

I filtri (stile, modo, parte, andamento, *solo le tue*) e la ricerca restringono l'elenco. Le tue modifiche stanno
in `config\composizione.json` (le voci di serie restano nel codice) e sono registrate nello [Storico](#storico). Il
compositore dei generi di quiete e gli strumenti dei generi non passano da questa pagina.

---

### Ricerca

L’**agente di ricerca** cerca in rete teoria e arrangiamento di un genere e ne ricava proposte. **Nulla cambia senza il
tuo «Approva»**.

![La pagina Ricerca: proposte con fonte ed effetto](docs/screenshots/46-ricerca.png)

| Comando | Cosa fa |
|---|---|
| *Cerca ogni giorno, dalle* | una volta al giorno, dall’ora scelta (di serie le 10), un genere **attivo**: quello cercato meno di recente. Spegnilo per cercare solo a mano |
| *Cerca ora* | cerca subito il genere scelto (qualche minuto) |
| *Approva* · *Rifiuta* | applica la proposta, o la scarta (non verrà riproposta) |
| *Annulla* | toglie ciò che una proposta approvata aveva aggiunto |

| Proposta | Per quali generi | Dove finisce |
|---|---|---|
| **Giro di accordi** | strumentali creativi | [Composizione → Accordi](#composizione), come voce tua |
| **Forma** | strumentali creativi | [Composizione → Forme](#composizione), come voce tua |
| **Descrittore di stile** (solo termini del vocabolario di atmosfera, ritmo, timbro e mix) | tutti | [Linee guida](#linee-guida) del genere |
| **Tema** per le parole | cantati | temi nella scheda del genere |

Come lavora: legge due voci di **Wikipedia** in inglese (il genere e un aspetto di teoria che cambia ogni volta) e, se
risponde, qualche pagina trovata con DuckDuckGo (che spesso rifiuta le richieste automatiche: in quel caso si fa
senza). I [servizi di testo](#servizi-di-testo) ricavano le proposte, il codice scarta quelle non valide o già
presenti. Il testo delle pagine è solo materiale da leggere: non può cambiare nulla da sé. Si scaricano soltanto pagine
pubbliche (mai indirizzi di casa o di questo PC), entro 1 MB e 15 secondi. In rete vanno il nome del genere e parole di
teoria musicale. Le proposte sono **spunti** di un modello di testo: ascolta prima di fidarti. Archivio in
`state\ricerca.json`; ogni decisione è nello [Storico](#storico).

---

### Andamento

Risponde alla domanda **«sta migliorando?»**.

![Andamento: filtri, giudizio, indici del periodo, grafici nel tempo e tabella per genere](docs/screenshots/14-andamento.png)

| Parte (dall'alto) | Cosa mostra |
|---|---|
| **Filtri** | scegli il periodo (da 24 ore a tutto) e, se vuoi, raccolta, famiglia, genere, tipo, struttura o modello dei testi; *Azzera filtri* torna agli ultimi 7 giorni |
| **Il sistema sta migliorando?** | giudizio sugli ultimi 7 giorni rispetto ai 7 precedenti |
| **Modelli a confronto** e **Affidabilità** | quale modello di testo rende di più (vedi sotto) |
| **Indici del periodo** | brani, ore di musica buona, scarti, voto medio e altri numeri, con la differenza sul periodo precedente |
| **Grafici** | come cambiano nel tempo; le righe verticali tratteggiate sono le modifiche fatte da te o dalle linee guida |
| **Distribuzione, motivi, errori** | voti, ragioni degli scarti ed errori più frequenti |
| **Dettaglio per genere** | tabella ordinabile; clic sul nome per vedere solo quel genere |
| In fondo | elenco delle modifiche e dati dei grafici in forma di tabella |

| Giudizio su | Brani necessari per periodo | Cambiamento minimo per dire «migliora» o «peggiora» |
|---|---|---|
| Voto medio | 10 votati | 0,2 stelle |
| Brani scartati | 30 | 5 punti percentuali |

Con meno dati compare *dati insufficienti*; con differenze più piccole, *stabile*.

---

#### Modelli a confronto

![Modelli a confronto: brani, voto, scarti, ascolti e tempo di scrittura per modello](docs/screenshots/36-andamento-modelli.png)

- **Modelli a confronto** segue il periodo e i filtri: brani, voto medio, numero di voti, scarti, rigenerati, ascolti
  per brano e tempo di scrittura. Il clic sul nome filtra tutta la pagina su quel modello.
- Il sistema indica il modello col voto più alto solo quando **almeno due modelli hanno 10 voti** ciascuno.
- **Affidabilità dei servizi di testo** conta tutte le richieste (non solo i titoli): riuscite, non riuscite,
  percentuale e tempo medio. Le prove delle chiavi non contano.

> Come leggerlo: il modello dei testi incide su titolo, descrizione, bpm e durata, mentre l'audio nasce sempre da
> YuE2. Differenze piccole di voto o di scarti possono dipendere dal caso o dai generi toccati a ciascun modello:
> tempi e affidabilità dicono qualcosa subito, i voti solo quando sono molti.

### Qualità e tempi

Ogni brano viene controllato: quelli difettosi (di solito **troppo corti**) vengono **scartati** e non pubblicati.

![Qualità e tempi: scarti, motivi, errori, tempi di creazione e velocità dei brani](docs/screenshots/05-qualita.png)

- **Brani scartati**: quanti su cento non superano il controllo, con i motivi (la lettera **N** sta al posto di un
  numero) e i generi più colpiti.
- **Errori nelle ultime 24 ore**: alcuni sono normali, il sistema riprova da solo.
- **Tempi**: quanto ci mette il computer a creare un brano, confrontato con la durata richiesta; velocità e tipi.

---

### Log e sistema

La pagina «tecnica»: utile quando qualcosa non va.

![Log e sistema: servizi, sorveglianza, ultime esecuzioni e diario della produzione](docs/screenshots/13-log.png)

- **Stato dei servizi** e **sorveglianza**: il *battito del watchdog* (il guardiano che riavvia i programmi) deve
  essere di pochi secondi. *Ultimo intervento del supervisore* indica l'ultima volta che è servito un riavvio:
  **un valore alto è un buon segno**.
- **Spazio iBroadcast** e **Ultima rotazione**: quanto occupa la libreria in rete (cestino compreso) e se l'ultima
  [eliminazione](#spazio-la-rotazione-dei-brani) ha davvero liberato spazio.
- **Log di produzione**: il diario, in ora locale. Filtra *errori*, *avvisi* o *riusciti*, cerca il titolo di un brano,
  **Copia** per incollarlo altrove. Se scorri verso l'alto resta fermo; torna in fondo per seguire le righe nuove.

---

### Dal telefono

Su uno schermo stretto il menu passa in alto e scorre di lato; le pagine si leggono in una sola colonna. La dashboard
resta comunque raggiungibile **solo dal computer che la ospita**: dal telefono vero si usa [Telegram](#6-telegram).

<p align="center"><img src="docs/screenshots/21-telefono.png" alt="La Panoramica su uno schermo da telefono" width="320"></p>

---

## 6. Telegram

Il bot manda il **riepilogo** dei brani (predefinito: ogni ora dalle 8 alle 22; quelli della notte arrivano
alle 8), il **rapporto giornaliero** e gli **avvisi** per errori ripetuti. Fuori fascia i messaggi automatici
aspettano; le risposte ai tuoi comandi arrivano sempre.

| Comando | Cosa fa |
|---|---|
| `/menu` | menu a pulsanti, compreso **Vota un brano** |
| `/stato` | produzione attiva o in pausa, brani, coda, generi attivi |
| `/pausa` · `/riprendi` | ferma la produzione dopo il brano in corso, o la riavvia (anche dai pulsanti del menu) |
| `/annulla` | scarta le modifiche in attesa |
| `/aiuto` | elenco dei comandi |

Puoi anche scrivere in italiano cosa cambiare (*"Vinyasa più ritmato, bpm tra 100 e 120"*): il bot riassume
la modifica e la applica solo dopo il tuo **Conferma**.

---

## 7. Votare i brani

Voti da 1 a 5, salvati nella scheda `.json` del brano, che è l'unica fonte.

- **Dashboard** (scheda *Voti*): un brano alla volta, stelle o tasti **1-5**, nota facoltativa (massimo
  300 caratteri, senza `<` o `>`), *Salta*, filtro per genere, *Votati di recente* per correggere. La coda esclude
  scartati e brani generati da meno di 15 minuti.
- **Telegram**: `/menu` → *Vota un brano* (gli 8 più recenti), voto e nota.
- **iBroadcast**: stelle; tag o playlist `preferito`, `scarta`, `voto-N`; cestino (vale 1). Le stelle prevalgono
  sui tag, e i tag sul cestino. I tag `piu-veloce` / `piu-lento` spostano il bpm del genere di 6 (entro 15 dalla base).
  I tag e le playlist creati dal sistema non contano.

**Vince l'ultimo.** Un segnale di iBroadcast sostituisce il voto solo quando **cambia** (lettura ogni 10 minuti);
se lo togli, il voto resta. I voti dati da dashboard e Telegram non vengono scritti su iBroadcast.

---

## 8. iBroadcast, copertine e metadati

Ogni brano su [ibroadcast.com](https://ibroadcast.com) ha titolo, copertina, numero di traccia unico, album
(il nome del genere; i brani più vecchi hanno il nome della categoria), tag (raccolta, famiglia, categoria,
energia, struttura, tipo) e playlist `<raccolta> - <categoria>` (per `Sottofondo` il prefisso resta `Musica`).

Gli MP3 hanno tag ID3 completi (anche bpm, tonalità, mood, strumenti, variante e seed come campi aggiuntivi).

La **copertina** è un'immagine generata con Stable Diffusion, con titolo, genere e artista. Ogni brano ha la
sua; finché manca si usa uno degli 8 sfondi del genere, che quindi si ripetono.

1. *Controllo → Produzione*: **Metti in pausa e genera un lotto**. La produzione si ferma (il brano in corso
   finisce), poi:
   - i modelli di testo ([Chiavi](#chiavi), con ripiego su gemma) descrivono per ogni brano una scena a partire
     da titolo, descrizione, genere, strumenti, energia e stile, in una tecnica pittorica o fotografica scelta a caso;
   - una scena troppo simile a una già usata viene rifiutata e richiesta di nuovo (confronto sulle parole);
   - Stable Diffusion crea l'immagine, con un seme mai usato prima;
   - nei brani già finiti la nuova copertina sostituisce quella nell'MP3 sul PC (dashboard e lettore); gli altri
     la ricevono prima del caricamento su iBroadcast.
2. Un lotto arriva a 40 immagini (circa mezz'ora): prima i brani in coda di produzione, poi i più recenti. Ogni
   pressione continua con i successivi; si può fermare e riprendere. Lotti più grandi:
   `node tools\genera-sfondi.js --max 200` (con `--genere NOME` per un solo genere).
3. Le immagini sono in `assets\copertine` e le scene in `assets\copertine\registro.json`. Per rifarne una togli
   `copertina_propria` dalla scheda del brano e cancella `assets\copertine\<numero>.jpg` e la sua voce nel registro.
4. Gli sfondi di genere (compresi quelli di un genere nuovo, creati nello stesso lotto) sono in
   `assets\sfondi\<categoria>` (`_foglio.jpg` li mostra tutti); il loro prompt è nel campo `copertina` del catalogo.
5. **Su iBroadcast la copertina di un brano già online non cambia da sola**: l'API non permette di sostituire
   l'immagine, quindi il brano va ricaricato. Dopo i lotti, prima
   `node tools\ripubblica.js --prova <a.json> <b.json> <c.json>` (almeno uno con le stelle), controlla
   nell'app, poi `node tools\ripubblica.js --tutti`. Vengono ricaricati i brani con copertina nuova (e quelli
   con copertina provvisoria o tag vecchi: conviene completare prima i lotti, per non ricaricarli due volte).
   La vecchia copia si cestina solo dopo che la nuova ha tag, playlist e voti; il conteggio degli ascolti
   riparte da zero.

### Spazio: la rotazione dei brani

Il piano gratuito di iBroadcast ha 5 GB. Il blocco 10, dopo aver letto i voti, somma lo spazio di tutti i brani
(cestino compreso): oltre **4,7 GB** elimina fino a scendere a **4,5 GB** (a gruppi, non uno per ogni brano nuovo).
I valori sono `CFG.spazioIb` in `src\lib-apprendimento.js`. Ordine di eliminazione:

1. tutto ciò che è nel cestino;
2. voto 1, poi voto 2, poi senza voto o 3, poi voto 4; a parità, i più vecchi.

I brani con **voto 5** e quelli che hai caricato a mano (se non nel cestino) non vengono toccati. L'eliminazione da
iBroadcast è **definitiva** (cestino e svuotamento); MP3, scheda e voto **restano sul PC** e il brano non viene
ricaricato (`ibroadcast.rimosso` nella scheda). Secondo iBroadcast i file svuotati dal cestino possono restare in
*Unavailable Files* nel Track Dashboard: se lo spazio non si libera, cancellali da lì.

**Verifica automatica.** L'API di svuotamento non è documentata, quindi il giro successivo rilegge la libreria e
controlla che i brani eliminati siano spariti e che lo spazio sia sceso sotto la soglia. L'esito è nel log, in
[Log e sistema](#log-e-sistema) (*Spazio iBroadcast* e *Ultima rotazione*) e, se negativo, in un avviso della Panoramica
(ripetendosi diventa anche un avviso Telegram). La verifica vede solo ciò che la libreria dichiara: lo spazio occupato
dagli *Unavailable Files* si controlla nel Track Dashboard. Al 28/11/2026 la rotazione non è ancora mai servita (circa
2,4 GB su 5).

---

## 9. Generi e libreria

Tutti i generi sono trattati allo stesso modo: ciò che li distingue sta nella loro **scheda** in
`config\catalogo.json`, non nel codice. Tre livelli: **raccolta** (di serie `Yoga`, `Sottofondo`, `Canzoni`, `Floyd`; ne
crei altre), **famiglia** (meditativo, rock, jazz…) e **categoria** (il genere preciso). Di serie ci sono **47 generi**.

```
E:\Musica di sottofondo\
  <raccolta>\<famiglia>\<categoria>\<tipo>\  brano.mp3 + brano.json + brano.abc
  _scartati\                                 brani non superati dal controllo qualità
```

La raccolta decide solo **cartella, playlist iBroadcast e tag**. I brani già prodotti restano dove sono.
I brani prodotti prima del salvataggio dello score non hanno il file `.abc`.

### Generi in stile Pink Floyd

Raccolta `Floyd`, sei generi che **nascono sospesi** (accendili in [Generi](#generi)). Nascono dalla
[ricerca](docs/pink-floyd/LEGGIMI.md); accordi, motivi, assoli, richiami e forme sono **originali**: nessun riff,
melodia o testo del gruppo.

| Epoca | Strumentale (score nostro) | Cantato in inglese (score del motore) | BPM |
|---|---|---|---|
| 1967-70 | Floyd psichedelico | Floyd psichedelico cantato | 70-110 |
| 1971-79 | Floyd classico | Floyd classico cantato | 60-80 |
| 1987-2014 | Floyd Gilmour | Floyd Gilmour cantato | 64-92 |

**La chitarra è la protagonista**, insieme a riff di basso potenti; synth e organo sono l'unico strumento a scelta e
stanno sullo sfondo; la batteria cambia con l'epoca. Nello stile i primi due strumenti sono sempre chitarra solista e
basso con il riff.

Solo per questi stili il compositore: sceglie un **riff di basso** per brano, lo suona da solo nell'apertura, lo
alterna alla chitarra in strofa e ponte e lo riprende nel finale, spostandolo sull'accordo del momento (pagina
[Composizione → Riff](#composizione)); scrive frasi e assoli articolati, da chitarra; usa sezioni in **6/8** e
**7/4**; tiene gli accordi fermi, senza salti di tonalità; fa **salire e infittire** gli assoli. Strumentali e
cantati durano 5-6 minuti. I cantati usano solo i descrittori di stile: riff, accordi e assoli della pagina
Composizione non vi arrivano.

**Varianti e forme.** Ogni epoca ha quattro **varianti** di atmosfera, che si alternano e pesano sui voti: il loro
*colore* (solo atmosfera e andamento, mai strumenti) entra nello stile.

| Epoca | Varianti | Forme |
|---|---|---|
| Psichedelico | cosmica, febbrile, sognante, rituale | *viaggio*, *suite* |
| Classico | dramma, graffiante, malinconica, inesorabile | *suite*, *ballata* |
| Gilmour | orizzonte, intima, trionfale, crepuscolare | *ballata*, *viaggio* |

Le tre forme hanno **tre strofe**: nei cantati si alternano di testo in testo. Negli strumentali la successione delle
sezioni resta quella delle forme del compositore ([Composizione → Forme](#composizione)).

Lo score ha una sola linea per il tema: il riff vi è scritto nel registro grave, ma quale strumento lo suoni lo
decide YuE2. Per riportare sui generi il suono scritto nel progetto (sovrascrive strumenti e descrittori delle sei
schede): `node tools\migra-floyd.js --suono`.

**Cantati lunghi** (vale per ogni genere la cui durata minima è di almeno 270 secondi): il testo proposto ha tre
strofe e quattro sezioni senza parole (introduzione, due strumentali, coda), il brano viene richiesto della durata
del genere e al motore si impone di non chiudere prima del 90% del minimo. Se riempie male il tempo in più (parti
ripetute o vaghe), abbassa la durata nella scheda del genere.

La somiglianza dipende da YuE2, che non ha una LoRA dedicata: va giudicata **ascoltando**. *Cambi di metro* spento in
[Come nascono](#come-nascono) riporta tutto in 4/4.

### Creare o modificare un genere

*Generi → + Nuovo genere* (o *Modifica scheda* su una carta). Si parte da zero, **copiando** un genere o
descrivendolo e premendo **Proponi** (la scheda proposta dall'IA va controllata prima di salvare).

![L'editor di un genere](docs/screenshots/43-genere-scheda.png)

| Parte | Cosa si sceglie |
|---|---|
| **Identità** | nome, raccolta (anche nuova), famiglia, a cosa serve (solo un'etichetta) |
| **Carattere** | energia, [estro](#quiete-o-estro), carattere del compositore (accordi e andamento) |
| **Strumenti** | nome, descrizione in inglese per il motore e quando suona: *Sempre*, *A rotazione*, *Mai da solo* |
| **Tempo e armonia** | velocità, tonalità, forme, durata facoltativa |
| **Voce** | *Strumentale*, *Vocalizzi senza parole* o *Testo cantato* (con lingua, anche nuova, chi canta, chi scrive le parole, temi) e LoRA del genere |
| **Suono e copertina** | descrittori inglesi, cose da evitare, nome, immagine e colori della copertina |

Valgono **dal brano successivo**. Un genere nuovo nasce **sospeso**: accendilo con l'interruttore. Si elimina solo
un genere senza brani; il nome interno non cambia (lega cartelle, playlist e voti). Prima di ogni modifica il
catalogo precedente è copiato in `state\catalogo-precedente.json`. Da Telegram si crea un genere essenziale, da
completare in dashboard.

---

## 10. Requisiti e installazione

Windows 11 con GPU NVIDIA (qui una RTX 3060 Laptop da 6 GB).

| Componente | Dove | Note |
|---|---|---|
| n8n 2.x | `E:\n8n` | installato con npm |
| Node.js 22.5 o superiore (qui 24) | nel PATH | gateway (`node:sqlite`) e test |
| YuE2 Studio | `E:\MusicAI\YuE2 Studio` | motore yue2.cpp sulla porta 18087 (CUDA), LoRA in `data\adapters` |
| ffmpeg | `E:\MusicAI\ffmpeg` | mastering |
| LM Studio | porta 1234 | modello `google/gemma-4-e4b`, ripiego dei testi |
| Chiavi Gemini, Groq, OpenRouter, Cloudflare (facoltative) | `secrets\` | piani gratuiti, vedi [Servizi di testo](#servizi-di-testo) |
| Account iBroadcast e bot Telegram | | token cifrati in `secrets\` |

Non sono nel repository: n8n, i file `avvia-automazione.vbs` e `ferma-automazione.vbs` (in `E:\n8n`), motore e
modelli, libreria audio, `secrets\`, `state\`, gli sfondi e `config\telegram.json`.

### Installatore

Scarica `Installa-OfficinaSonora.ps1` dalla [ultima release](https://github.com/PaoloPrandoniTechnology/officina-sonora/releases/latest)
e avvialo da PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File Installa-OfficinaSonora.ps1
```

Chiede solo la cartella di installazione (Invio = `E:\n8n\officina-sonora`). Poi copia il codice senza segreti, stato
né file personali, crea `state\` e `secrets\`, installa i pacchetti del gateway con `npm ci` e stampa cosa è pronto e
cosa manca (obbligatorio o facoltativo). Una reinstallazione aggiorna il codice e lascia intatti `config\`, `state\`
e `secrets\`. Senza Node.js 22.5 o superiore si ferma e dice dove scaricarlo.

**Limite noto:** il codice usa ancora percorsi fissi su `E:\` (stato, ffmpeg, YuE2, libreria dei brani). Con una
cartella diversa il gateway legge e scrive lo stato in `E:\n8n\officina-sonora`: l'installatore lo segnala. Renderli
configurabili è il primo punto di [Miglioramenti futuri](#14-miglioramenti-futuri).

---

## 11. Sicurezza

- Token Telegram, token iBroadcast e chiavi dei servizi di testo cifrati con **DPAPI**: leggibili solo dal tuo utente
  su questo PC.
- **Con le chiavi inserite, i testi escono dal computer**: titoli, descrizioni, generi, voti, note sui brani e
  messaggi scritti al bot vanno al servizio che risponde. I piani gratuiti possono usare questi dati per migliorare i
  propri modelli: non scrivere nelle note informazioni personali.
- L’[agente di ricerca](#ricerca) scarica solo pagine pubbliche (mai indirizzi di casa o di questo PC), ne tratta il
  testo come materiale da leggere e non applica nulla senza approvazione.
- Solo il **gateway** li conosce; i blocchi n8n lo chiamano su `127.0.0.1`.
- Se `config\parametri.json` o le linee guida risultano illeggibili, la dashboard rifiuta di salvare invece di
  sovrascriverli.
- Le chiavi inserite dalla dashboard passano solo tra il browser e il gateway su questo PC; il gateway le cifra e
  non le restituisce mai.
- Il gateway accetta solo richieste dal tuo PC (`127.0.0.1:5790` o `localhost:5790`) e rifiuta le scritture
  inviate da pagine di altri siti. La dashboard non mostra token; l'audio si chiede per numero, mai per percorso.
- Per rinnovare l'accesso a iBroadcast: `ibroadcast-login.ps1`. Per Telegram: aggiorna `secrets\telegram.dpapi`.
- `config\telegram.json` va creato a mano: `{ "chat_id": 000000000 }` con il tuo identificativo.

---

## 12. Risoluzione dei problemi

| Sintomo | Cosa fare |
|---|---|
| La dashboard non si apre | l'automazione è ferma: `avvia-automazione.vbs`. Se il gateway si è chiuso per un errore, vedi `state\gateway-errori.log` |
| Playlist o cuori non si salvano | il messaggio dice il motivo; se `state\playlist.json` è illeggibile il gateway non lo sovrascrive: correggilo o rinominalo |
| L'automazione non riparte da sola | l'hai fermata tu: il file `state\STOP` resta finché non lanci `avvia-automazione.vbs` |
| Nessun brano da molto | controlla i servizi in dashboard e che la produzione non sia in pausa |
| Il motore non risponde | il watchdog lo riavvia; vedi `state\watchdog.log` |
| "riaccodo ... failed" nel log | il motore non ha completato il render: il ripiego è automatico |
| Uno score scelto da me non parte | in *Score → Da produrre* si vede lo stato; il genere in attesa viene prodotto quando la coda si libera |
| "score del modello non riuscito" | il brano passa al ripiego da solo; se è frequente per un genere, controlla il suo campo `en` |
| "mastering fallito" | verifica ffmpeg e riavvia il gateway; dopo 5 tentativi il motore consegna l'MP3 |
| Molti brani "troppo corti" | limite noto (vedi miglioramenti); le soglie sono in *Controllo → Parametri* |
| Voci in un brano strumentale | vota 1 con una nota; la LoRA in uso è registrata nella scheda |
| "revisione non riuscita: LLM HTTP 400" | nessun servizio in rete ha risposto e gemma non era caricabile: le linee guida restano invariate |
| "servizi di testo non disponibili (...)" | i servizi indicati non hanno risposto e ha scritto gemma; controlla quota e chiave con `tools\chiavi.ps1` |
| "risposta del modello troncata (max_tokens)" | il ragionamento del modello ha esaurito il margine (`margine` in `config\servizi.json`; per gemma `MARGINE_LOCALE` in `gateway\testi.js`) |
| "token non valido" | rinnova il token (vedi Sicurezza) |
| Un brano manca su iBroadcast | si ritenta da solo ogni ora; se resta in attesa la Panoramica lo segnala: cerca il motivo in `state\tick.log` |

Log: `state\tick.log` (produzione), `state\watchdog.log` (servizi), `state\supervisore.log` (supervisore),
`state\errori.jsonl` (errori).

---

## 13. Per chi sviluppa

| Cartella / file | Contenuto |
|---|---|
| `src\blocks\` | i blocchi del workflow |
| `src\lib*.js`, `src\cover.js` | funzioni condivise |
| `src\compositore\` | compositore di quiete (`compositore.js`), compositore estro (`estro.js` forma, `armonia.js` accordi, `melodia.js` fraseggio, `materiale.js` richiami, forme, controlli e unione con le tue modifiche), scrittura e validazione dello score ABC (`abc.js`) |
| `config\` | catalogo, vocabolario di stile, linee guida e storico, parametri |
| `gateway\` | servizio locale e dashboard (`dashboard.html`, `.css`, `.js`; `score-pagina.js`, `score.css` e `score.js` pagina Score; `testi.js` catena dei modelli di testo, `composizione.js`, `composizione-pagina.js`, `composizione-editor.js` (modello delle voci e mini timeline), `composizione-banco.js` (banco di lavoro) e `composizione-lettore.js` (suono e riproduzione) pagina Composizione, `generi.js` e `generi-editor.js` schede dei generi, `parole.js`, `parole-pagina.js` e `parole-modello.js` pagina Testi, `score-vista.js` pentagramma e confronto, `playlist-ib.js` invio delle playlist a iBroadcast, `ricerca.js`, `web.js` e `ricerca-pagina.js` agente di ricerca, `libreria.js` indice delle schede, `id3.js` copertine, `disco.js` scrittura atomica; `lettore.js` e `.css` lettore e playlist, `coda.js` logica della coda, `playlist.js` salvataggio) |
| `tools\` | manutenzione (per esempio `modelli-brani.js`, che segna il modello sui brani vecchi), prove sul motore (`prove\`), test (`test\`) |
| `docs\superpowers\` | documenti di progetto e piani |
| `docs\ricerche\` · `docs\report\` | [ricerca sulla composizione](docs/ricerche/2026-11-28-composizione.md) · [report sui brani creativi](docs/report/2026-11-28-brani-creativi.md) |
| `docs\pink-floyd\` | [ricerca sui Pink Floyd](docs/pink-floyd/LEGGIMI.md) e [progetto dei generi](docs/superpowers/specs/2026-11-28-pink-floyd-design.md) (realizzati) |
| `docs\skills\` | [skill di composizione](docs/skills/LEGGIMI.md) di terzi, solo da consultare, con le loro licenze |
| `officina-sonora-workflow.json` | workflow generato |
| `Installa-OfficinaSonora.ps1` | installatore della [release](#installatore): copia i sorgenti in una cartella, installa le dipendenze del gateway e spiega cosa manca. Per la release: `git archive --format=zip -o officina-sonora.zip HEAD` e allega lo zip e lo script |

```powershell
node --test tools/test/*.test.js
```

Il test `rotazione` si basa sul caso (su una libreria finta) e di rado può andare ripetuto.

**Pubblicare una modifica** (da `E:\n8n\officina-sonora`, poi da `E:\n8n` con `N8N_USER_FOLDER=E:\n8n\data`):

```powershell
node build-workflow.mjs
```
```powershell
.\node_modules\.bin\n8n.cmd import:workflow --input=E:/n8n/officina-sonora/officina-sonora-workflow.json
```
```powershell
.\node_modules\.bin\n8n.cmd publish:workflow --id=yogaMusicFactory01
```

n8n in esecuzione applica la nuova versione da sé; il render in corso continua. L'identificativo del workflow
è rimasto quello originario. Se cambi file in `gateway\`, riavvia anche il gateway.

**Screenshot e diagramma:** `tools\screenshot.ps1` (gateway attivo; usa `tools\screenshot.mjs`, che fotografa le
pagine per intero nei due temi: il chiaro in `docs\screenshots`, lo scuro in `docs\screenshots\scuro`; una
schermata nuova va aggiunta anche alla [galleria](#15-galleria-di-tutte-le-schermate)) e `node tools\diagramma.mjs`. Per immagini con playlist di esempio senza toccare le tue, avvia un
secondo gateway con `OFS_PORTA` e `OFS_PLAYLIST` impostate e lancia gli screenshot con la stessa `OFS_PORTA`.
`tools\pubblica.ps1 -Messaggio "..."` li rigenera, committa e invia su GitHub.

**Prove sul motore:** `node tools/prove/prove-motore.js` confronta score, lyrics e LoRA e crea una pagina di
ascolto in `state\prove\`. Occupa la GPU: va eseguito solo a produzione ferma.

**Regola di progetto:** ogni modifica importante aggiorna questo README (vedi `CLAUDE.md`).

---

### Demo in rete

**Si prova qui: <https://paoloprandonitechnology.github.io/officina-sonora/>**

Una copia della dashboard che gira tutta nel browser, per GitHub Pages: il server del gateway è quello vero,
sopra file in memoria, e produzione, modelli di testo, iBroadcast e ricerca in rete sono simulati. Le modifiche
del visitatore durano fino al ricaricamento. I dati sono una copia ripulita (senza chiavi, account,
identificativi, percorsi e log veri) con 8 estratti audio di 30 secondi; gli altri brani suonano uno di questi.

```powershell
node tools/demo.mjs
```

genera il sito in `state\demo` (per provarlo: `python -m http.server 5801 --bind 127.0.0.1 --directory state/demo`,
poi [http://localhost:5801](http://localhost:5801)); con `--pubblica` lo mette sul ramo `gh-pages`. Se trova un
dato riservato si ferma. I dati pubblicati sono quelli del momento: per aggiornarli si rigenera.

## 14. Miglioramenti futuri

In ordine di priorità. Il disegno completo è in
[`docs/superpowers/specs`](docs/superpowers/specs/2026-11-27-processo-artistico-design.md).

| # | Miglioramento | Perché |
|---|---|---|
| 0 | **Percorsi configurabili**: sostituire i percorsi fissi su `E:\` (stato, ffmpeg, YuE2) con una cartella di installazione, così l'installatore funziona ovunque | oggi una copia in un'altra cartella legge e scrive lo stato in `E:\n8n\officina-sonora`; richiede anche di ripubblicare il workflow |
| 0 | **Ascoltare i generi Floyd**: votare i primi brani e correggere descrittori, forme e materiale | la somiglianza non è misurabile dai test |
| 0 | **Provare il cantato**: approvare un testo, accendere un genere cantato e ascoltare; correggere descrittori, LoRA e stima della durata | l’italiano non è tra le lingue dichiarate da YuE2 e l’effetto non è misurabile dai test |
| 0 | **Score cantato nostro**: far scrivere la melodia vocale al compositore, sillaba per sillaba | oggi nei brani con voci la melodia la decide il motore |
| 0 | **Ascoltare i brani creativi** e votarli: correggere forme, richiami e organici che non convincono; valutare LoRA anche per i generi che non ne hanno | l'effetto sull'audio non è misurabile dai test; i voti pesano già su forme e richiami |
| 0 bis | **Materiale da musica vera**: frasi e giri ricavati da raccolte con licenza (Weimar Jazz Database, McGill Billboard) | il salto successivo sul fraseggio; richiede di scaricarle e verificarne le licenze |
| 1 | **Selezione sull'audio**: 2-3 versioni per brano e pubblicazione della migliore, giudicata da un modello (per esempio Meta Audiobox Aesthetics o SongEval) | richiede di scaricare pacchetto e pesi, e di verificarli sugli strumentali |
| 2 | **Ascoltare e votare** i brani del nuovo percorso, poi correggere i descrittori `en` e le soglie dello score | la qualità musicale non è verificabile dai test |
| 3 | **Confrontare a orecchio** le tre scelte di LoRA (strumentale, genere, nessuna) e le scale degli slider | le scale non sono validate a orecchio |
| 4 | **Rotazione**: controllare nel Track Dashboard la prima eliminazione vera (la verifica automatica non vede gli *Unavailable Files*) | la rotazione non è ancora mai servita |
| 5 | **Provare Cloudflare Workers AI** con un account reale e, se serve, cambiare modello | provato solo con servizi finti |
| 6 | **Ricerca**: altre fonti oltre a Wikipedia e un modello che legga meglio la teoria | le proposte oggi sono soprattutto descrittori |
| 9 | **Prova di un motore musicale in rete** (ACE-Step su Hugging Face, pochi brani al giorno) | valutata e non attivata: vedi [analisi](docs/superpowers/specs/2026-11-28-motori-cloud-design.md) |
| 10 | **Copertine**: confrontare le scene per significato; avviare la ripubblicazione dalla dashboard | oggi il confronto è sulle parole e `ripubblica.js` si lancia a mano |

---

## 15. Galleria di tutte le schermate

Ogni schermata **per intero**, a sinistra nel tema chiaro e a destra nel tema scuro (si cambia con il pulsante ◑ in
alto a destra; all’inizio la dashboard segue Windows). Le immagini lunghe mostrano tutta la pagina, anche la parte che
sullo schermo si raggiunge scorrendo. **Fai clic su un’immagine per vederla a grandezza naturale.** Gli elenchi dentro
un riquadro con la propria barra di scorrimento (per esempio il diario in *Log e sistema*) compaiono come sullo schermo.
Le playlist mostrate sono di esempio.

| Gruppo | Schermate |
|---|---|
| Ascolto | [Panoramica](#schermata-panoramica) · [Libreria](#schermata-libreria) · [Scheda di un brano](#schermata-scheda-di-un-brano) · [Menu di un brano](#schermata-menu-di-un-brano) · [Lettore](#schermata-lettore) · [Coda di ascolto](#schermata-coda-di-ascolto) · [Lettore grande](#schermata-lettore-grande) · [Opzioni di ascolto](#schermata-opzioni-di-ascolto) · [Playlist](#schermata-playlist) · [Una playlist aperta](#schermata-una-playlist-aperta) · [Voti](#schermata-voti) |
| Produzione | [Generi a riquadri](#schermata-generi-a-riquadri) · [Generi in elenco](#schermata-generi-in-elenco) · [Modifica di un genere](#schermata-modifica-di-un-genere) · [Attivazione e frequenza](#schermata-attivazione-e-frequenza) · [Testi](#schermata-testi) · [Score: archivio](#schermata-score-archivio) · [Score: piano roll](#schermata-score-piano-roll) · [Score: pentagramma e confronto](#schermata-score-pentagramma-e-confronto) · [Score: da produrre](#schermata-score-da-produrre) · [Score: come nascono](#schermata-score-come-nascono) · [Composizione: accordi](#schermata-composizione-accordi) · [Composizione: motivi](#schermata-composizione-motivi) · [Composizione: chiusure](#schermata-composizione-chiusure) · [Composizione: assoli](#schermata-composizione-assoli) · [Composizione: riff di basso](#schermata-composizione-riff-di-basso) · [Composizione: richiami](#schermata-composizione-richiami) · [Composizione: forme](#schermata-composizione-forme) · [Modifica degli accordi](#schermata-modifica-degli-accordi) · [Modifica di un richiamo](#schermata-modifica-di-un-richiamo) · [Ascolto di una voce](#schermata-ascolto-di-una-voce) · [Ricerca](#schermata-ricerca) |
| Controllo | [Produzione](#schermata-produzione) · [Parametri](#schermata-parametri) · [Linee guida generali](#schermata-linee-guida-generali) · [Linee guida di un genere](#schermata-linee-guida-di-un-genere) · [Suggerimento su un termine](#schermata-suggerimento-su-un-termine) · [Tempo e struttura](#schermata-tempo-e-struttura) · [Note per il sistema](#schermata-note-per-il-sistema) · [Note per genere](#schermata-note-per-genere) · [Messaggi](#schermata-messaggi) · [Chiavi](#schermata-chiavi) · [Storico](#schermata-storico) |
| Analisi | [Andamento](#schermata-andamento) · [Modelli a confronto](#schermata-modelli-a-confronto) · [Qualità e tempi](#schermata-qualità-e-tempi) · [Log e sistema](#schermata-log-e-sistema) |
| Menu e telefono | [Menu ridotto](#schermata-menu-ridotto) · [Schermo stretto](#schermata-schermo-stretto) · [Schermo stretto, pagina intera](#schermata-schermo-stretto-pagina-intera) |

### Schermata: Panoramica

La pagina di partenza: cosa sta facendo il sistema, i numeri e gli ultimi brani.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/01-panoramica.png"><img src="docs/screenshots/01-panoramica.png" alt="Panoramica, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/01-panoramica.png"><img src="docs/screenshots/scuro/01-panoramica.png" alt="Panoramica, tema scuro"></a></td>
</tr>
</table>

### Schermata: Libreria

Tutti i brani, con ricerca e filtri.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/06-libreria.png"><img src="docs/screenshots/06-libreria.png" alt="Libreria, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/06-libreria.png"><img src="docs/screenshots/scuro/06-libreria.png" alt="Libreria, tema scuro"></a></td>
</tr>
</table>

### Schermata: Scheda di un brano

Si apre dal titolo: com’è fatto il brano e cosa puoi farci.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/22-scheda.png"><img src="docs/screenshots/22-scheda.png" alt="Scheda di un brano, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/22-scheda.png"><img src="docs/screenshots/scuro/22-scheda.png" alt="Scheda di un brano, tema scuro"></a></td>
</tr>
</table>

### Schermata: Menu di un brano

I comandi rapidi su un singolo brano.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/29-menu-brano.png"><img src="docs/screenshots/29-menu-brano.png" alt="Menu di un brano, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/29-menu-brano.png"><img src="docs/screenshots/scuro/29-menu-brano.png" alt="Menu di un brano, tema scuro"></a></td>
</tr>
</table>

### Schermata: Lettore

La barra di ascolto in basso.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/18-lettore.png"><img src="docs/screenshots/18-lettore.png" alt="Lettore, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/18-lettore.png"><img src="docs/screenshots/scuro/18-lettore.png" alt="Lettore, tema scuro"></a></td>
</tr>
</table>

### Schermata: Coda di ascolto

Cosa suonerà dopo.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/27-coda.png"><img src="docs/screenshots/27-coda.png" alt="Coda di ascolto, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/27-coda.png"><img src="docs/screenshots/scuro/27-coda.png" alt="Coda di ascolto, tema scuro"></a></td>
</tr>
</table>

### Schermata: Lettore grande

Copertina e comandi in primo piano.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/28-lettore-grande.png"><img src="docs/screenshots/28-lettore-grande.png" alt="Lettore grande, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/28-lettore-grande.png"><img src="docs/screenshots/scuro/28-lettore-grande.png" alt="Lettore grande, tema scuro"></a></td>
</tr>
</table>

### Schermata: Opzioni di ascolto

Timer di spegnimento, dissolvenza, equalizzatore e scorciatoie.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/30-opzioni-ascolto.png"><img src="docs/screenshots/30-opzioni-ascolto.png" alt="Opzioni di ascolto, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/30-opzioni-ascolto.png"><img src="docs/screenshots/scuro/30-opzioni-ascolto.png" alt="Opzioni di ascolto, tema scuro"></a></td>
</tr>
</table>

### Schermata: Playlist

Le tue raccolte di brani.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/25-playlist.png"><img src="docs/screenshots/25-playlist.png" alt="Playlist, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/25-playlist.png"><img src="docs/screenshots/scuro/25-playlist.png" alt="Playlist, tema scuro"></a></td>
</tr>
</table>

### Schermata: Una playlist aperta

Ordine dei brani e comandi della raccolta.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/26-playlist-dettaglio.png"><img src="docs/screenshots/26-playlist-dettaglio.png" alt="Una playlist aperta, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/26-playlist-dettaglio.png"><img src="docs/screenshots/scuro/26-playlist-dettaglio.png" alt="Una playlist aperta, tema scuro"></a></td>
</tr>
</table>

### Schermata: Voti

Un brano alla volta da giudicare.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/04-voti.png"><img src="docs/screenshots/04-voti.png" alt="Voti, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/04-voti.png"><img src="docs/screenshots/scuro/04-voti.png" alt="Voti, tema scuro"></a></td>
</tr>
</table>

### Schermata: Generi a riquadri

Un riquadro per ogni tipo di musica, con l’interruttore per accenderlo.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/03-generi.png"><img src="docs/screenshots/03-generi.png" alt="Generi a riquadri, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/03-generi.png"><img src="docs/screenshots/scuro/03-generi.png" alt="Generi a riquadri, tema scuro"></a></td>
</tr>
</table>

### Schermata: Generi in elenco

Gli stessi generi in tabella, con le specifiche di una riga.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/44-generi-elenco.png"><img src="docs/screenshots/44-generi-elenco.png" alt="Generi in elenco, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/44-generi-elenco.png"><img src="docs/screenshots/scuro/44-generi-elenco.png" alt="Generi in elenco, tema scuro"></a></td>
</tr>
</table>

### Schermata: Modifica di un genere

La scheda completa: strumenti, velocità, voce, copertina.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/43-genere-scheda.png"><img src="docs/screenshots/43-genere-scheda.png" alt="Modifica di un genere, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/43-genere-scheda.png"><img src="docs/screenshots/scuro/43-genere-scheda.png" alt="Modifica di un genere, tema scuro"></a></td>
</tr>
</table>

### Schermata: Attivazione e frequenza

Quali generi escono, e quanto spesso.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/09-generi-pesi.png"><img src="docs/screenshots/09-generi-pesi.png" alt="Attivazione e frequenza, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/09-generi-pesi.png"><img src="docs/screenshots/scuro/09-generi-pesi.png" alt="Attivazione e frequenza, tema scuro"></a></td>
</tr>
</table>

### Schermata: Testi

Le parole delle canzoni, da scrivere o approvare.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/42-testi.png"><img src="docs/screenshots/42-testi.png" alt="Testi, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/42-testi.png"><img src="docs/screenshots/scuro/42-testi.png" alt="Testi, tema scuro"></a></td>
</tr>
</table>

### Schermata: Score: archivio

Gli spartiti dei brani.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/31-score-archivio.png"><img src="docs/screenshots/31-score-archivio.png" alt="Score: archivio, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/31-score-archivio.png"><img src="docs/screenshots/scuro/31-score-archivio.png" alt="Score: archivio, tema scuro"></a></td>
</tr>
</table>

### Schermata: Score: piano roll

Le note di uno spartito, da ascoltare e modificare.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/32-score-editor.png"><img src="docs/screenshots/32-score-editor.png" alt="Score: piano roll, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/32-score-editor.png"><img src="docs/screenshots/scuro/32-score-editor.png" alt="Score: piano roll, tema scuro"></a></td>
</tr>
</table>

### Schermata: Score: pentagramma e confronto

La notazione classica, con le differenze fra due versioni.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/45-score-pentagramma.png"><img src="docs/screenshots/45-score-pentagramma.png" alt="Score: pentagramma e confronto, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/45-score-pentagramma.png"><img src="docs/screenshots/scuro/45-score-pentagramma.png" alt="Score: pentagramma e confronto, tema scuro"></a></td>
</tr>
</table>

### Schermata: Score: da produrre

I brani in arrivo e gli spartiti scelti da te.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/33-score-da-produrre.png"><img src="docs/screenshots/33-score-da-produrre.png" alt="Score: da produrre, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/33-score-da-produrre.png"><img src="docs/screenshots/scuro/33-score-da-produrre.png" alt="Score: da produrre, tema scuro"></a></td>
</tr>
</table>

### Schermata: Score: come nascono

Le regole con cui si scrivono i nuovi spartiti.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/34-score-come-nascono.png"><img src="docs/screenshots/34-score-come-nascono.png" alt="Score: come nascono, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/34-score-come-nascono.png"><img src="docs/screenshots/scuro/34-score-come-nascono.png" alt="Score: come nascono, tema scuro"></a></td>
</tr>
</table>

### Schermata: Composizione: accordi

I giri di accordi usati dal compositore.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/37-composizione-accordi.png"><img src="docs/screenshots/37-composizione-accordi.png" alt="Composizione: accordi, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/37-composizione-accordi.png"><img src="docs/screenshots/scuro/37-composizione-accordi.png" alt="Composizione: accordi, tema scuro"></a></td>
</tr>
</table>

### Schermata: Composizione: motivi

I ritmi dei temi.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/47-composizione-motivi.png"><img src="docs/screenshots/47-composizione-motivi.png" alt="Composizione: motivi, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/47-composizione-motivi.png"><img src="docs/screenshots/scuro/47-composizione-motivi.png" alt="Composizione: motivi, tema scuro"></a></td>
</tr>
</table>

### Schermata: Composizione: chiusure

Come finisce una frase.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/48-composizione-chiusure.png"><img src="docs/screenshots/48-composizione-chiusure.png" alt="Composizione: chiusure, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/48-composizione-chiusure.png"><img src="docs/screenshots/scuro/48-composizione-chiusure.png" alt="Composizione: chiusure, tema scuro"></a></td>
</tr>
</table>

### Schermata: Composizione: assoli

Le frasi per gli assoli.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/49-composizione-assoli.png"><img src="docs/screenshots/49-composizione-assoli.png" alt="Composizione: assoli, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/49-composizione-assoli.png"><img src="docs/screenshots/scuro/49-composizione-assoli.png" alt="Composizione: assoli, tema scuro"></a></td>
</tr>
</table>

### Schermata: Composizione: riff di basso

Le figure di basso.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/50-composizione-riff.png"><img src="docs/screenshots/50-composizione-riff.png" alt="Composizione: riff di basso, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/50-composizione-riff.png"><img src="docs/screenshots/scuro/50-composizione-riff.png" alt="Composizione: riff di basso, tema scuro"></a></td>
</tr>
</table>

### Schermata: Composizione: richiami

Citazioni da temi celebri di pubblico dominio.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/38-composizione-richiami.png"><img src="docs/screenshots/38-composizione-richiami.png" alt="Composizione: richiami, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/38-composizione-richiami.png"><img src="docs/screenshots/scuro/38-composizione-richiami.png" alt="Composizione: richiami, tema scuro"></a></td>
</tr>
</table>

### Schermata: Composizione: forme

La successione delle parti di un brano.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/51-composizione-forme.png"><img src="docs/screenshots/51-composizione-forme.png" alt="Composizione: forme, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/51-composizione-forme.png"><img src="docs/screenshots/scuro/51-composizione-forme.png" alt="Composizione: forme, tema scuro"></a></td>
</tr>
</table>

### Schermata: Modifica degli accordi

Il banco di lavoro per un giro di accordi.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/39-composizione-modifica.png"><img src="docs/screenshots/39-composizione-modifica.png" alt="Modifica degli accordi, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/39-composizione-modifica.png"><img src="docs/screenshots/scuro/39-composizione-modifica.png" alt="Modifica degli accordi, tema scuro"></a></td>
</tr>
</table>

### Schermata: Modifica di un richiamo

Il banco di lavoro con griglia delle note e tastiera.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/40-composizione-richiamo.png"><img src="docs/screenshots/40-composizione-richiamo.png" alt="Modifica di un richiamo, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/40-composizione-richiamo.png"><img src="docs/screenshots/scuro/40-composizione-richiamo.png" alt="Modifica di un richiamo, tema scuro"></a></td>
</tr>
</table>

### Schermata: Ascolto di una voce

Il nastro scorre mentre la tastiera si accende.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/41-composizione-ascolto.png"><img src="docs/screenshots/41-composizione-ascolto.png" alt="Ascolto di una voce, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/41-composizione-ascolto.png"><img src="docs/screenshots/scuro/41-composizione-ascolto.png" alt="Ascolto di una voce, tema scuro"></a></td>
</tr>
</table>

### Schermata: Ricerca

Idee trovate in rete, che applichi solo se approvi.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/46-ricerca.png"><img src="docs/screenshots/46-ricerca.png" alt="Ricerca, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/46-ricerca.png"><img src="docs/screenshots/scuro/46-ricerca.png" alt="Ricerca, tema scuro"></a></td>
</tr>
</table>

### Schermata: Produzione

Pausa, coda, copertine e richieste immediate.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/07-controllo-produzione.png"><img src="docs/screenshots/07-controllo-produzione.png" alt="Produzione, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/07-controllo-produzione.png"><img src="docs/screenshots/scuro/07-controllo-produzione.png" alt="Produzione, tema scuro"></a></td>
</tr>
</table>

### Schermata: Parametri

Durata, tentativi, apprendimento e soglie di qualità.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/08-controllo-parametri.png"><img src="docs/screenshots/08-controllo-parametri.png" alt="Parametri, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/08-controllo-parametri.png"><img src="docs/screenshots/scuro/08-controllo-parametri.png" alt="Parametri, tema scuro"></a></td>
</tr>
</table>

### Schermata: Linee guida generali

Le parole di stile valide per tutti i generi.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/10-controllo-guida.png"><img src="docs/screenshots/10-controllo-guida.png" alt="Linee guida generali, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/10-controllo-guida.png"><img src="docs/screenshots/scuro/10-controllo-guida.png" alt="Linee guida generali, tema scuro"></a></td>
</tr>
</table>

### Schermata: Linee guida di un genere

Le parole di stile di un solo genere.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/15-controllo-guida-genere.png"><img src="docs/screenshots/15-controllo-guida-genere.png" alt="Linee guida di un genere, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/15-controllo-guida-genere.png"><img src="docs/screenshots/scuro/15-controllo-guida-genere.png" alt="Linee guida di un genere, tema scuro"></a></td>
</tr>
</table>

### Schermata: Suggerimento su un termine

La spiegazione in italiano che compare passando il mouse.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/19-tooltip.png"><img src="docs/screenshots/19-tooltip.png" alt="Suggerimento su un termine, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/19-tooltip.png"><img src="docs/screenshots/scuro/19-tooltip.png" alt="Suggerimento su un termine, tema scuro"></a></td>
</tr>
</table>

### Schermata: Tempo e struttura

Velocità, durata e forma dei generi.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/16-controllo-guida-tempo.png"><img src="docs/screenshots/16-controllo-guida-tempo.png" alt="Tempo e struttura, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/16-controllo-guida-tempo.png"><img src="docs/screenshots/scuro/16-controllo-guida-tempo.png" alt="Tempo e struttura, tema scuro"></a></td>
</tr>
</table>

### Schermata: Note per il sistema

Indicazioni libere per chi scrive i testi.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/20-controllo-guida-note.png"><img src="docs/screenshots/20-controllo-guida-note.png" alt="Note per il sistema, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/20-controllo-guida-note.png"><img src="docs/screenshots/scuro/20-controllo-guida-note.png" alt="Note per il sistema, tema scuro"></a></td>
</tr>
</table>

### Schermata: Note per genere

Chiedi un cambiamento in italiano.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/11-controllo-note.png"><img src="docs/screenshots/11-controllo-note.png" alt="Note per genere, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/11-controllo-note.png"><img src="docs/screenshots/scuro/11-controllo-note.png" alt="Note per genere, tema scuro"></a></td>
</tr>
</table>

### Schermata: Messaggi

Quando e cosa ricevere su Telegram.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/17-controllo-messaggi.png"><img src="docs/screenshots/17-controllo-messaggi.png" alt="Messaggi, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/17-controllo-messaggi.png"><img src="docs/screenshots/scuro/17-controllo-messaggi.png" alt="Messaggi, tema scuro"></a></td>
</tr>
</table>

### Schermata: Chiavi

I servizi di testo: chiavi, ordine e accensione.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/35-controllo-chiavi.png"><img src="docs/screenshots/35-controllo-chiavi.png" alt="Chiavi, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/35-controllo-chiavi.png"><img src="docs/screenshots/scuro/35-controllo-chiavi.png" alt="Chiavi, tema scuro"></a></td>
</tr>
</table>

### Schermata: Storico

Ogni modifica, con il valore precedente.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/12-controllo-storico.png"><img src="docs/screenshots/12-controllo-storico.png" alt="Storico, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/12-controllo-storico.png"><img src="docs/screenshots/scuro/12-controllo-storico.png" alt="Storico, tema scuro"></a></td>
</tr>
</table>

### Schermata: Andamento

Il sistema sta migliorando?

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/14-andamento.png"><img src="docs/screenshots/14-andamento.png" alt="Andamento, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/14-andamento.png"><img src="docs/screenshots/scuro/14-andamento.png" alt="Andamento, tema scuro"></a></td>
</tr>
</table>

### Schermata: Modelli a confronto

Quale modello di testo rende di più.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/36-andamento-modelli.png"><img src="docs/screenshots/36-andamento-modelli.png" alt="Modelli a confronto, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/36-andamento-modelli.png"><img src="docs/screenshots/scuro/36-andamento-modelli.png" alt="Modelli a confronto, tema scuro"></a></td>
</tr>
</table>

### Schermata: Qualità e tempi

Scarti, errori e tempi di creazione.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/05-qualita.png"><img src="docs/screenshots/05-qualita.png" alt="Qualità e tempi, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/05-qualita.png"><img src="docs/screenshots/scuro/05-qualita.png" alt="Qualità e tempi, tema scuro"></a></td>
</tr>
</table>

### Schermata: Log e sistema

Servizi, ultime esecuzioni e diario.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/13-log.png"><img src="docs/screenshots/13-log.png" alt="Log e sistema, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/13-log.png"><img src="docs/screenshots/scuro/13-log.png" alt="Log e sistema, tema scuro"></a></td>
</tr>
</table>

### Schermata: Menu ridotto

Solo le icone, per avere più spazio.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/24-menu-ridotto.png"><img src="docs/screenshots/24-menu-ridotto.png" alt="Menu ridotto, tema chiaro"></a></td>
<td align="center"><a href="docs/screenshots/scuro/24-menu-ridotto.png"><img src="docs/screenshots/scuro/24-menu-ridotto.png" alt="Menu ridotto, tema scuro"></a></td>
</tr>
</table>

### Schermata: Schermo stretto

La prima schermata su una larghezza da telefono.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/21-telefono.png"><img src="docs/screenshots/21-telefono.png" alt="Schermo stretto, tema chiaro" width="320"></a></td>
<td align="center"><a href="docs/screenshots/scuro/21-telefono.png"><img src="docs/screenshots/scuro/21-telefono.png" alt="Schermo stretto, tema scuro" width="320"></a></td>
</tr>
</table>

### Schermata: Schermo stretto, pagina intera

La stessa pagina, scorsa fino in fondo.

<table>
<tr><th width="50%">Tema chiaro</th><th width="50%">Tema scuro</th></tr>
<tr valign="top">
<td align="center"><a href="docs/screenshots/52-telefono-intero.png"><img src="docs/screenshots/52-telefono-intero.png" alt="Schermo stretto, pagina intera, tema chiaro" width="320"></a></td>
<td align="center"><a href="docs/screenshots/scuro/52-telefono-intero.png"><img src="docs/screenshots/scuro/52-telefono-intero.png" alt="Schermo stretto, pagina intera, tema scuro" width="320"></a></td>
</tr>
</table>
