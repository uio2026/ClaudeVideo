// Screenshot web/lab.html (a scratch page for tuning shaders and objects): node tools/lab.mjs out.jpg [arg]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Packages live in the single node_modules shared by all videos (one folder up); /node_modules/ URLs are served from there.
const NODE_MODULES = path.resolve(ROOT, '..', 'node_modules');
const urlToPath = url => { const u = decodeURIComponent(url.split('?')[0]); return u.startsWith('/node_modules/') ? path.join(NODE_MODULES, u.slice('/node_modules/'.length)) : path.join(ROOT, u); };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = urlToPath(q.url); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=' + (process.env.ANGLE || 'gl'), '--ignore-gpu-blocklist', '--hide-scrollbars', '--force-color-profile=srgb', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
const pg = await b.newPage(); const errs = [];
pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('pageerror', e => errs.push(e.message));
await pg.setViewport({ width: 1920, height: 1080 });
await pg.goto(`http://127.0.0.1:${srv.address().port}/web/lab.html?arg=${process.argv[3] || ''}`);
await pg.evaluate(() => document.fonts.ready);
try { await pg.evaluate(() => window.LAB && window.LAB()); } catch (e) { console.log('ERR', e.message, errs.join(' | ')); }
fs.writeFileSync(process.argv[2], await pg.screenshot({ type: 'jpeg', quality: 90 })); console.log(await pg.title());
if (errs.length) console.log(errs.join('\n'));
await b.close(); srv.close();
