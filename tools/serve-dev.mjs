import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.argv[2] ?? 8124);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Informe uma porta entre 1 e 65535.');
  process.exit(1);
}

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.wasm': 'application/wasm',
};

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let url, pathname;
  try {
    url = new URL(request.url, 'http://localhost');
    pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (pathname === '/__docao-chunk') {
    const fs = await import('node:fs');
    const dir = '/tmp/dm11-edits/chunks';
    fs.mkdirSync(dir, { recursive: true });
    const i = url.searchParams.get('i') || 'x';
    const n = url.searchParams.get('n') || 'x';
    const d = url.searchParams.get('d') || '';
    const safe = String(i).replace(/[^0-9]/g, '') || 'x';
    fs.writeFileSync(dir + '/' + safe.padStart(4, '0') + '.txt', d);
    fs.appendFileSync('/tmp/dm11-edits/access.log', new Date().toISOString() + ' chunk ' + i + '/' + n + ' len ' + d.length + '\n');
    response.writeHead(204).end();
    return;
  }
  let file = resolve(root, '.' + pathname);
  if ((file !== root && !file.startsWith(root + sep))
    || pathname.split(/[\\/]/).some(part => part.startsWith('.') || part === 'node_modules')) {
    response.writeHead(404).end();
    return;
  }

  try {
    let info = await stat(file);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(302, { Location: url.pathname + '/' + url.search }).end();
        return;
      }
      file = resolve(file, 'index.html');
      info = await stat(file);
    }
    if (!info.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, {
      'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': 'no-store',
    });
    if (request.method === 'HEAD') { response.end(); return; }
    const stream = createReadStream(file);
    stream.once('error', () => response.destroy());
    response.once('close', () => stream.destroy());
    stream.pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Porta ${port} ocupada. Escolha outra porta.` : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Docão Shooter DEV em http://127.0.0.1:${port}/`));
