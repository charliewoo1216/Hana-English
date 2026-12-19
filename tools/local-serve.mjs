// Local preview server: runs worker/index.js in Node with a file-backed ASSETS binding.
// Usage: node tools/local-serve.mjs [port]   (needs dist/ built first)
import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {Readable} from 'node:stream';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const client = path.join(root, 'dist', 'client');
const worker = (await import(pathToFileURL(path.join(root, 'dist', 'server', 'index.js')).href)).default;
const port = Number(process.argv[2]) || 8787;

const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg',
 '.webp':'image/webp','.svg':'image/svg+xml','.gif':'image/gif','.ico':'image/x-icon','.mp3':'audio/mpeg','.mp4':'video/mp4',
 '.webm':'video/webm','.vtt':'text/vtt; charset=utf-8','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2','.bin':'application/octet-stream'};

async function findFile(pathname) {
 let rel;
 try { rel = decodeURIComponent(pathname); } catch { return null; }
 const base = path.join(client, rel);
 if (base !== client && !base.startsWith(client + path.sep)) return null;
 for (const candidate of [base, base + '.html', path.join(base, 'index.html')]) {
  const info = await stat(candidate).catch(() => null);
  if (info?.isFile()) return {file: candidate, size: info.size};
 }
 return null;
}

const ASSETS = {async fetch(request) {
 const found = await findFile(new URL(request.url).pathname);
 if (!found) return new Response('Not found', {status: 404});
 const {file, size} = found;
 const headers = {'content-type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes'};
 const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
 let start = 0, end = size - 1, status = 200;
 if (range && (range[1] || range[2]) && size > 0) {
  start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  end = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
  if (start > end || start >= size) return new Response(null, {status: 416, headers: {'content-range': 'bytes */' + size}});
  status = 206; headers['content-range'] = `bytes ${start}-${end}/${size}`;
 }
 headers['content-length'] = String(size ? end - start + 1 : 0);
 if (request.method === 'HEAD' || !size) return new Response(null, {status, headers});
 return new Response(Readable.toWeb(createReadStream(file, {start, end})), {status, headers});
}};

http.createServer(async (req, res) => {
 try {
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (v !== undefined && k !== 'host' && k !== 'connection') headers.set(k, [].concat(v).join(', '));
  const hasBody = !['GET', 'HEAD'].includes(req.method);
  const request = new Request(`http://${req.headers.host || 'localhost:' + port}${req.url}`,
   {method: req.method, headers, ...(hasBody ? {body: Readable.toWeb(req), duplex: 'half'} : {})});
  const response = await worker.fetch(request, {ASSETS}, {waitUntil() {}, passThroughOnException() {}});
  const out = {};
  response.headers.forEach((v, k) => { out[k] = v; });
  res.writeHead(response.status, out);
  if (!response.body || req.method === 'HEAD') return res.end();
  Readable.fromWeb(response.body).on('error', () => res.destroy()).pipe(res);
 } catch (e) {
  console.error(req.method, req.url, e);
  if (!res.headersSent) res.writeHead(500, {'content-type': 'text/plain'});
  res.end('Local server error');
 }
}).listen(port, '127.0.0.1', () => console.log(`HANA WORDLAB local preview: http://127.0.0.1:${port}/`));
