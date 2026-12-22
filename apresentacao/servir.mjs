// Contingência HTTP local adaptada do Workshop de TI.
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const port = Number(process.argv[2] ?? 4178);
const fontDir = process.env.CDM_FONT_DIR;
const fontOverride = `
@font-face{font-family:Magistral;src:url(local-font/Magistral-Book.woff2) format("woff2");font-weight:400;font-display:block}
@font-face{font-family:Magistral;src:url(local-font/Magistral-Bold.woff2) format("woff2");font-weight:650 800;font-display:block}
:root{--display:Magistral,Montserrat,sans-serif;--text:Magistral,Manrope,sans-serif}
`;
const fonts = new Set(['Magistral-Book.woff2', 'Magistral-Bold.woff2']);
const files = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['show.css', 'text/css; charset=utf-8'],
  ['assets/show.js', 'text/javascript; charset=utf-8'],
  ['assets/Magistral-Book.woff2', 'font/woff2'],
  ['assets/Magistral-Bold.woff2', 'font/woff2'],
  ['assets/manrope-latin-wght-normal.woff2', 'font/woff2'],
  ['assets/montserrat-latin-wght-normal.woff2', 'font/woff2'],
  ['assets/logo-jup.svg', 'image/svg+xml'],
  ['assets/logo-sap.svg', 'image/svg+xml'],
  ['assets/cdm-horizontal-sigla.svg', 'image/svg+xml'],
  ['assets/cdm-symbol.svg', 'image/svg+xml'],
]);
createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
  const prefix = ['/cdm/apresentacao/', '/apresentacao/', '/'].find((p) => pathname.startsWith(p));
  const key = pathname.slice(prefix.length) || 'index.html';
  const fontKey = key.slice('local-font/'.length);
  const localFont = fontDir && key.startsWith('local-font/') && fonts.has(fontKey);
  const type = localFont ? 'font/woff2' : files.get(key);
  if (!type || !['GET', 'HEAD'].includes(req.method)) return res.writeHead(404).end();
  try {
    let body = await readFile(localFont ? resolve(fontDir, fontKey) : new URL(key, import.meta.url));
    if (fontDir && key === 'show.css') body = Buffer.concat([body, Buffer.from(fontOverride)]);
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length, 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + port + '/cdm/apresentacao/';
  console.log('Palco: ' + url);
  if (process.platform === 'win32' && process.argv.includes('--open')) {
    const opener = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { detached: true, stdio: 'ignore' });
    opener.on('error', () => console.log('Abra esse endereço no navegador.'));
    opener.unref();
  }
});
