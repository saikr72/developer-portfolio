import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png' };

export function assetPath(path) {
  if (path === '/') return 'index.html';
  if (/^\/assets\/[A-Za-z0-9_\-.]+\.(css|js|png)$/.test(path)) return path.slice(1);
  return null;
}

export function handler(staticDir = 'dist') {
  const root = resolve(staticDir);
  return async (req, res) => {
    const path = (req.url ?? '/').split('?')[0];
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'");
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end();
    }
    if (path === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(req.method === 'HEAD' ? undefined : '{"status":"ok"}');
    }
    const file = assetPath(path);
    if (file) {
      try {
        const data = await readFile(resolve(root, file));
        res.writeHead(200, { 'Content-Type': types[extname(file)], 'Content-Length': data.length,
          'Cache-Control': file === 'index.html' ? 'no-cache' : 'public, max-age=31536000, immutable' });
        return res.end(req.method === 'HEAD' ? undefined : data);
      } catch (error) {
        if (error.code !== 'ENOENT') {
          console.error(JSON.stringify({ event: 'static_read_error', code: error.code }));
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end(req.method === 'HEAD' ? undefined : 'Service unavailable');
        }
      }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end(req.method === 'HEAD' ? undefined : 'Page not found');
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createServer(handler());
  const host = process.env.HOST ?? '127.0.0.1';
  const port = Number(process.env.PORT ?? 8085);
  server.listen(port, host, () => console.log(JSON.stringify({ event: 'listening', host, port })));
  for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close());
}
