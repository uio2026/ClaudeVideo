// Screenshot web/lab.html, a scratch page for checking how the puzzles look: node tools/lab.mjs out.png [arg]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NODE_MODULES = path.resolve(ROOT, '..', 'node_modules');
const urlToPath = url => { const u = decodeURIComponent(url.split('?')[0]); return u.startsWith('/node_modules/') ? path.join(NODE_MODULES, u.slice('/node_modules/'.length)) : path.join(ROOT, u); };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = urlToPath(q.url); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
const pg = await b.newPage(); await pg.setViewport({ width: 1920, height: 1080 });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/web/lab.html?arg=${process.argv[3] || ''}`);
await pg.waitForFunction('window.READY === true', { timeout: 20000 }).catch(() => errs.push('page never READY'));
await pg.screenshot({ path: process.argv[2] || 'lab.png' });
if (errs.length) console.log(errs.join('\n'));
await b.close(); srv.close();
