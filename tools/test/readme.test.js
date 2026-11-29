// Il README e le schermate restano allineati: nessuna immagine mancante, ogni schermata nei due temi
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const radice = path.join(__dirname, '..', '..');
const readme = fs.readFileSync(path.join(radice, 'README.md'), 'utf8');

test('ogni immagine citata nel README esiste', () => {
  const citate = [...readme.matchAll(/(?:\]\(|src=")(docs\/[^)"]+\.png)/g)].map((m) => m[1]);
  assert.ok(citate.length > 0);
  assert.deepStrictEqual(citate.filter((p) => !fs.existsSync(path.join(radice, p))), []);
});

test('ogni schermata compare nel README in tema chiaro e scuro', () => {
  const nomi = [...fs.readFileSync(path.join(radice, 'tools', 'screenshot.mjs'), 'utf8').matchAll(/nome: '([^']+)'/g)].map((m) => m[1]);
  const mancanti = nomi.flatMap((n) => [`docs/screenshots/${n}.png`, `docs/screenshots/scuro/${n}.png`]).filter((p) => !readme.includes(`src="${p}"`));
  assert.deepStrictEqual(mancanti, []);
});
