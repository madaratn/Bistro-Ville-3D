// Le même serveur, sur son ordinateur et sans Cloudflare : node server/classement/essai.mjs [port]   (Node 22 ou plus ; la base est en mémoire)
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import worker from './worker.js';
const base = new DatabaseSync(':memory:');
const prepare = q => { const f = v => ({ bind: (...x) => f(x), all: async () => ({ results: base.prepare(q).all(...v) }), first: async () => base.prepare(q).get(...v) || null, run: async () => base.prepare(q).run(...v) }); return f([]); };
const env = { DB: { prepare, batch: async L => { const r = []; for (const x of L) r.push(await x.run()); return r; } } };
http.createServer(async (q, r) => {
  const c = []; for await (const x of q) c.push(x);
  const w = await worker.fetch(new Request('http://127.0.0.1' + q.url, { method: q.method, body: q.method === 'POST' ? Buffer.concat(c) : undefined }), env);
  r.writeHead(w.status, Object.fromEntries(w.headers)); r.end(Buffer.from(await w.arrayBuffer()));
}).listen(+process.argv[2] || 8788, '127.0.0.1', function () { console.log('prêt ' + this.address().port); });
