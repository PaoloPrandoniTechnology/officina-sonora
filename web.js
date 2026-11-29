// Scaricamento protetto di pagine pubbliche, per l'agente di ricerca. Solo http e https verso indirizzi
// pubblici, controllati anche al momento della connessione e a ogni reindirizzamento; limiti di tempo e peso.
const http = require('http');
const https = require('https');
const net = require('net');
const dns = require('dns');

const MAX_BYTE = 1024 * 1024;
const MAX_SALTI = 3;
const ATTESA_MS = 15000;
const AGENTE = 'OfficinaSonora-ricerca/1.0';
const TIPI = /^(text\/html|text\/plain|application\/json|application\/xhtml\+xml)\b/i;

const vietati = new net.BlockList();
for (const [rete, bit] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]]) vietati.addSubnet(rete, bit, 'ipv4');
// in IPv6 si ammette solo lo spazio pubblico globale, senza tunnel che nascondono un IPv4
const globale = new net.BlockList();
globale.addSubnet('2000::', 3, 'ipv6');
for (const [rete, bit] of [['2001::', 32], ['2001:db8::', 32], ['2002::', 16]]) vietati.addSubnet(rete, bit, 'ipv6');

function pubblico(ip) {
  const v = net.isIP(ip);
  if (!v) return false;
  if (v === 4) return !vietati.check(ip, 'ipv4');
  const mappato = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mappato) return pubblico(mappato[1]);
  return globale.check(ip, 'ipv6') && !vietati.check(ip, 'ipv6');
}

function unaRichiesta(url, ammesso, porte, segnale) {
  return new Promise((resolve, reject) => {
    const host = url.hostname.replace(/^\[|\]$/g, '');
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return reject(new Error('indirizzo non ammesso'));
    if (net.isIP(host) && !ammesso(host)) return reject(new Error('indirizzo non ammesso: rete privata o locale'));
    if (porte && url.port && !porte.includes(url.port)) return reject(new Error('porta non ammessa'));
    // il nome si controlla quando ci si collega: un nome che punta in casa non passa
    const lookup = (nome, opzioni, fatto) => dns.lookup(nome, { ...opzioni, all: true }, (e, trovati) => {
      if (e) return fatto(e);
      if (!trovati.length || !trovati.every((t) => ammesso(t.address))) return fatto(new Error('indirizzo non ammesso: rete privata o locale'));
      return opzioni.all ? fatto(null, trovati) : fatto(null, trovati[0].address, trovati[0].family);
    });
    const r = (url.protocol === 'https:' ? https : http).get(url, { lookup, signal: segnale, agent: false, headers: { 'User-Agent': AGENTE, Accept: 'text/html,application/json,text/plain', 'Accept-Encoding': 'identity' } }, (res) => {
      const { statusCode: codice, headers } = res;
      if ([301, 302, 303, 307, 308].includes(codice) && headers.location) { res.resume(); return resolve({ salto: headers.location }); }
      if (codice !== 200) { res.resume(); return reject(new Error('HTTP ' + codice)); }
      if (!TIPI.test(headers['content-type'] || '')) { res.destroy(); return reject(new Error('tipo di contenuto non ammesso')); }
      const pezzi = [];
      let n = 0;
      res.on('data', (c) => {
        n += c.length;
        if (n > MAX_BYTE) { reject(new Error('pagina troppo grande')); res.destroy(); } else pezzi.push(c);
      });
      res.on('end', () => resolve({ testo: Buffer.concat(pezzi).toString('utf8') }));
      res.on('error', reject);
    });
    r.on('error', (e) => reject(e.name === 'AbortError' ? new Error('nessuna risposta in tempo') : e));
  });
}

async function scarica(indirizzo, { ammesso = pubblico, porte = ['80', '443'] } = {}) {
  const segnale = AbortSignal.timeout(ATTESA_MS);
  let url = new URL(indirizzo);
  for (let salto = 0; salto <= MAX_SALTI; salto++) {
    const r = await unaRichiesta(url, ammesso, porte, segnale);
    if (r.testo !== undefined) return r.testo;
    url = new URL(r.salto, url);
  }
  throw new Error('troppi reindirizzamenti');
}

const ENTITA = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function testoDi(html) {
  return String(html)
    .replace(/<(script|style|noscript|nav|header|footer|svg|head)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (tutto, e) => {
      if (e[0] !== '#') return ENTITA[e.toLowerCase()] ?? tutto;
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
    })
    .replace(/\s+/g, ' ').trim();
}

module.exports = { scarica, pubblico, testoDi };
