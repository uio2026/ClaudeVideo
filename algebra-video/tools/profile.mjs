// Time frame capture across the film (render + screenshot): node tools/profile.mjs [step seconds]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Packages live in the single node_modules shared by all videos (one folder up); /node_modules/ URLs are served from there.
const NODE_MODULES = path.resolve(ROOT, '..', 'node_modules');
const urlToPath = url => { const u = decodeURIComponent(url.split('?')[0]); return u.startsWith('/node_modules/') ? path.join(NODE_MODULES, u.slice('/node_modules/'.length)) : path.join(ROOT, u); };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = urlToPath(q.url); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=' + (process.env.ANGLE || 'gl'), '--ignore-gpu-blocklist', '--hide-scrollbars', '--force-color-profile=srgb'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1920, height: 1080 });
await pg.goto(`http://127.0.0.1:${srv.address().port}/web/index.html?render=1`);
await pg.waitForFunction('window.READY === true', { timeout: 120000 });
const step = parseFloat(process.argv[2] || '10');
const dur = await pg.evaluate(() => window.DURATION);
const cdp = await pg.createCDPSession();
const res = [];
for (let t = 1; t < dur; t += step) {
  await pg.evaluate(tt => window.renderFrame(tt), t);
  await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96 });
  const t0 = Date.now();
  const js = await pg.evaluate(tt => { const a = performance.now(); window.renderFrame(tt); return performance.now() - a; }, t + 0.033);
  const t1 = Date.now();
  await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96 });
  res.push([t, js, Date.now() - t1, t1 - t0]);
}
res.sort((a, c) => c[2] - a[2]);
console.log('  t     js  shot  eval');
console.log(res.map(([t, js, sh, ev]) => `${t.toFixed(0).padStart(4)}s ${js.toFixed(0).padStart(4)} ${String(sh).padStart(5)} ${String(ev).padStart(5)}`).join(String.fromCharCode(10)));
await b.close(); srv.close();
