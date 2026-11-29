// Avvio della demo: carica i dati, accende il server simulato e il service worker, poi la dashboard.
(async () => {
  const avviso = document.createElement('div');
  avviso.id = 'avvisoDemo';
  avviso.setAttribute('role', 'status');
  avviso.style.cssText = 'padding:6px 16px;background:#ffd54a;color:#1a1400;font:600 13px system-ui;text-align:center';
  avviso.textContent = 'Modalità demo: preparazione in corso…';
  document.body.prepend(avviso);
  document.addEventListener('focusin', (e) => { if (e.target.matches('input[type=password]')) e.target.placeholder = 'Demo: non inserire chiavi vere'; });
  try {
    if (!('serviceWorker' in navigator)) throw new Error('questo browser non permette la demo (prova fuori dalla navigazione privata)');
    const { file, binari } = await (await fetch('dati.json')).json();
    // le date si spostano in avanti, così i grafici degli ultimi giorni restano pieni
    const salto = Date.now() - Date.parse(file.__creata);
    delete file.__creata;
    for (const k of Object.keys(file)) {
      if (/\.js$/.test(k)) continue;
      file[k] = file[k].replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z/g, (d) => new Date(Date.parse(d) + salto).toISOString())
        .replace(/\b1[6-9]\d{11}\b/g, (n) => String(Number(n) + salto));
    }
    const scaricati = new Map();
    const dati = {};
    await Promise.all(Object.entries(binari).map(async ([percorso, { url, spoglio }]) => {
      if (!scaricati.has(url)) scaricati.set(url, fetch(url).then(async (r) => new Uint8Array(await r.arrayBuffer())));
      let b = await scaricati.get(url);
      // i brani senza copertina propria usano l'estratto senza il tag con l'immagine
      if (spoglio && b[0] === 73 && b[1] === 68 && b[2] === 51) b = b.subarray(10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]));
      dati[percorso] = b;
    }));
    const demo = creaDemo(file, dati);
    navigator.serviceWorker.addEventListener('message', async (m) => m.ports[0].postMessage(await demo.richiesta(m.data)));
    navigator.serviceWorker.startMessages();
    await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((r) => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); setTimeout(r, 3000); });
      // dopo una ricarica forzata la pagina resta senza controllo: una ricarica normale lo ridà
      if (!navigator.serviceWorker.controller) return location.reload();
    }
    // i collegamenti «download» non passano dal service worker
    document.addEventListener('click', async (e) => {
      const a = e.target.closest('a[download][href^="/"]');
      if (!a) return;
      e.preventDefault();
      const r = await demo.richiesta({ url: a.getAttribute('href') });
      const nome = /filename\*=UTF-8''([^;]+)/.exec(r.headers['Content-Disposition'] || '');
      const copia = document.createElement('a');
      copia.href = URL.createObjectURL(new Blob([r.body], { type: r.headers['Content-Type'] }));
      copia.download = nome ? decodeURIComponent(nome[1]) : 'demo';
      copia.click();
      setTimeout(() => URL.revokeObjectURL(copia.href), 60000);
    }, true);
    for (const src of window.DEMO_SCRIPT) {
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('manca ' + src)); document.body.append(s); });
    }
    avviso.textContent = 'Modalità demo: niente viene elaborato o salvato davvero, ricaricando la pagina si riparte';
  } catch (e) {
    avviso.textContent = 'Demo non avviata: ' + e.message;
  }
})();
