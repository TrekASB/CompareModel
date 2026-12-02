import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const types = {html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8', json:'application/json', png:'image/png', webp:'image/webp'};
createServer(async (req, res) => {
  const route = (req.url || '').split('?')[0];
  const path = route === '/' ? '/index.html' : route;
  const match = /^\/(?:assets\/)?[a-zA-Z0-9_-]+\.(html|js|css|json|png|webp)$/.exec(path);
  if (req.method !== 'GET' || !match) { res.writeHead(404).end(); return; }
  try {
    const content = await readFile(new URL(`.${path}`, import.meta.url));
    res.writeHead(200, {'Content-Type': types[match[1]], 'X-Content-Type-Options':'nosniff'}).end(content);
  } catch { res.writeHead(404).end(); }
}).listen(Number(process.env.PORT || 0), '127.0.0.1', function () {
  console.log(`CompareModel: http://127.0.0.1:${this.address().port}`);
});
