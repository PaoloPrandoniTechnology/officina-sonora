// Test dell'installatore: copia in una cartella temporanea, mai in E:\n8n. Solo Windows (usa PowerShell).
//   node --test tools/test/installa.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RADICE = path.join(__dirname, '..', '..');
const SCRIPT = path.join(RADICE, 'Installa-OfficinaSonora.ps1');
const opzioni = { skip: process.platform !== 'win32' && 'solo Windows' };

function installa(dest, ...extra) {
  return spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT,
    '-Destinazione', dest, '-Sorgente', RADICE, '-SenzaNpm', '-NonChiedere', ...extra],
  { encoding: 'utf8', timeout: 120000 });
}

test('l\'installatore copia il codice ma non segreti, stato, modelli né file personali', opzioni, () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'ymf-inst-'));
  test.after(() => fs.rmSync(dest, { recursive: true, force: true }));
  const r = installa(path.join(dest, 'suite'));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const cartella = path.join(dest, 'suite');
  for (const p of ['gateway\\server.js', 'src\\lib.js', 'tools\\chiavi.ps1', 'config\\servizi.json', 'state', 'secrets']) {
    assert.ok(fs.existsSync(path.join(cartella, p)), `manca ${p}`);
  }
  for (const p of ['gateway\\node_modules', 'gateway\\token.json', 'config\\telegram.json', '.git', 'docs', 'assets']) {
    assert.ok(!fs.existsSync(path.join(cartella, p)), `copiato per errore ${p}`);
  }
  assert.deepEqual(fs.readdirSync(path.join(cartella, 'secrets')), []);
});

test('una reinstallazione non sovrascrive config, stato e segreti', opzioni, () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'ymf-inst-'));
  test.after(() => fs.rmSync(dest, { recursive: true, force: true }));
  const cartella = path.join(dest, 'suite');
  assert.equal(installa(cartella).status, 0);
  fs.writeFileSync(path.join(cartella, 'config', 'parametri.json'), '{"mio":true}');
  fs.writeFileSync(path.join(cartella, 'secrets', 'gemini.dpapi'), 'cifrato');
  assert.equal(installa(cartella).status, 0);
  assert.equal(fs.readFileSync(path.join(cartella, 'config', 'parametri.json'), 'utf8'), '{"mio":true}');
  assert.equal(fs.readFileSync(path.join(cartella, 'secrets', 'gemini.dpapi'), 'utf8'), 'cifrato');
});

test('non installa dentro i sorgenti', opzioni, () => {
  const r = installa(path.join(RADICE, 'tools'));
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /dentro i sorgenti/);
});
