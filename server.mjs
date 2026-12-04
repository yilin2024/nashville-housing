import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const args = process.argv.slice(2);
const option = (key, fallback) => (args.includes(key) ? args[args.indexOf(key) + 1] || fallback : fallback);
const port = Number(option('--port', process.env.PORT || 5173));
const host = option('--host', '127.0.0.1');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const files = new Set(['/index.html', '/music-row.html', '/style.css', '/app.js', '/data.js', '/routes.js', '/README.md']);
http
  .createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
      }
      let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (path === '/') path = '/index.html';
      const target = resolve(root, '.' + path);
      const asset = path.startsWith('/assets/') && target.startsWith(resolve(root, 'assets') + sep);
      if (!(files.has(path) || asset)) {
        res.writeHead(404).end();
        return;
      }
      const info = await stat(target);
      if (!info.isFile()) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, {
        'Content-Type': mime[extname(target)] || 'application/octet-stream',
        'Content-Length': info.size,
        'X-Content-Type-Options': 'nosniff',
      });
      if (req.method === 'HEAD') res.end();
      else
        createReadStream(target)
          .on('error', () => res.destroy())
          .pipe(res);
    } catch {
      res.writeHead(404).end();
    }
  })
  .listen(port, host, () => console.log(`NashNest: http://${host}:${port}`));
