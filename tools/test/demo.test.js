const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const creaDemo = require('../demo/server.js');

const BASE = path.join(__dirname, '..', '..');
const leggi = (f) => fs.readFileSync(path.join(BASE, f), 'utf8').replace(/^﻿/, '');

// Il server vero della dashboard sopra i moduli simulati, con un solo brano
function demo() {
  const file = {};
  for (const n of fs.readdirSync(path.join(BASE, 'gateway'))) if (n.endsWith('.js')) file[`/app/gateway/${n}`] = leggi(`gateway/${n}`);
  for (const n of ['lib-messaggi.js', 'lib-apprendimento.js', ...fs.readdirSync(path.join(BASE, 'src', 'compositore')).map((x) => `compositore/${x}`)]) file[`/app/src/${n}`] = leggi(`src/${n}`);
  for (const n of ['catalogo.json', 'servizi.json', 'vocabolario.json', 'composizione.json']) file[`/app/config/${n}`] = leggi(`config/${n}`);
  file['/demo/libreria/Yoga/a/b.json'] = JSON.stringify({ titolo: 'Prova', numero_traccia: 7, categoria: 'x', generato_il: '2026-01-01T00:00:00.000Z' });
  file['/app/secrets/groq.dpapi'] = 'demo';
  const d = creaDemo(file, { '/demo/libreria/Yoga/a/b.mp3': new Uint8Array([1, 2, 3, 4, 5]) });
  d.chiedi = async (url, corpo, headers = {}) => {
    const r = await d.richiesta({ url, method: corpo ? 'POST' : 'GET', headers: { 'x-controllo': '1', ...headers }, body: corpo && new TextEncoder().encode(JSON.stringify(corpo)) });
    return { ...r, testo: r.body ? r.body.toString() : '' };
  };
  return d;
}

test('demo: tutte le letture della dashboard rispondono', async () => {
  const d = demo();
  for (const n of ['stato', 'dati', 'controllo', 'voti', 'score', 'score/brani', 'composizione', 'playlist', 'generi', 'parole', 'ricerca', 'andamento']) {
    const r = await d.chiedi('/api/' + n);
    assert.strictEqual(r.status, 200, `${n}: ${r.testo.slice(0, 200)}`);
  }
});

test('demo: voto salvato in memoria, audio a intervalli, chiave digitata non conservata', async () => {
  const d = demo();
  assert.strictEqual((await d.chiedi('/api/controllo/voto', { numero: 7, voto: 4 })).status, 200);
  assert.strictEqual(JSON.parse((await d.chiedi('/api/brano?n=7')).testo).voto, 4);
  const pezzo = await d.chiedi('/audio/brano?n=7', null, { range: 'bytes=1-2' });
  assert.deepStrictEqual([pezzo.status, [...pezzo.body]], [206, [2, 3]]);
  const r = await d.chiedi('/api/testi/chiave', { chiave: 'groq', valore: 'segreto-del-visitatore' });
  assert.strictEqual(r.status, 200, r.testo);
  assert.ok(!d.fs.readFileSync('/app/secrets/groq.dpapi', 'utf8').includes('segreto'));
});

test('demo: identificativi e percorsi ripuliti, il controllo blocca i dati riservati', async () => {
  const { ripulisci, controlla } = await import('../demo.mjs');
  const p = ripulisci({ numero_traccia: 9, job_id: 'abc', ibroadcast: { track_id: '563182726' }, motivo: 'manca E:\\Musica di sottofondo\\x\\a.mp3' });
  assert.deepStrictEqual(p, { numero_traccia: 9, ibroadcast: { track_id: '9' }, motivo: 'manca a.mp3' });
  assert.deepStrictEqual(controlla({ a: 'tutto bene' }, ['segreto']), []);
  for (const t of ['tizio@example.com', 'C:\\\\Users\\\\tizio', 'gsk_' + 'a'.repeat(24), 'ha un segreto']) assert.strictEqual(controlla({ a: t }, ['segreto']).length, 1, t);
});
