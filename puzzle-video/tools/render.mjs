// Headless renderer for web/index.html.
//   node tools/render.mjs snap 12.5 40 80            -> build/snaps/t_XXXX.XX.jpg (+ console errors, missed word cues)
//   node tools/render.mjs video [--workers 6] [--fps 30] [--from s] [--to s] [--out name.mp4]  -> build/video.mp4
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Packages live in the single node_modules shared by all videos (one folder up); /node_modules/ URLs are served from there.
const NODE_MODULES = path.resolve(ROOT, '..', 'node_modules');
const urlToPath = url => { const u = decodeURIComponent(url.split('?')[0]); return u.startsWith('/node_modules/') ? path.join(NODE_MODULES, u.slice('/node_modules/'.length)) : path.join(ROOT, u); };
const BUILD = path.join(ROOT, 'build');
// Chrome (or Chromium): CHROME_PATH wins, otherwise the usual install location on Windows, macOS or Linux.
const CHROME = process.env.CHROME_PATH || (() => {
  const local = process.env.LOCALAPPDATA ? [path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe')] : [];
  const candidates = {
    win32: ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', ...local],
    darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'],
  }[process.platform] || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'];
  return candidates.find(p => fs.existsSync(p)) || candidates[0];
})();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.json': 'application/json', '.m4a': 'audio/mp4', '.wav': 'audio/wav' };

// Writes a lossless screenshot as a JPG at full colour resolution (4:4:4), as the repository's cover rule asks.
function saveJpg(png, file) {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'png_pipe', '-i', '-', '-frames:v', '1', '-update', '1', '-pix_fmt', 'yuvj444p', '-q:v', '2', file],
    { input: png, stdio: ['pipe', 'inherit', 'inherit'] });
  if (r.status !== 0) throw new Error(`ffmpeg could not write ${file}`);
}

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = urlToPath(req.url);
      if (!(p.startsWith(ROOT) || p.startsWith(NODE_MODULES)) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

// ANGLE backends, fastest first. On the Windows/AMD machine this was built on, OpenGL captures a frame in
// ~170 ms; D3D11 needs ~1.6 s (or ~0.45 s without GPU compositing). Set ANGLE to force one.
// macOS has no D3D11 and Chrome draws through Metal there; Linux falls back from OpenGL to Vulkan.
const BACKENDS = process.env.ANGLE ? [[process.env.ANGLE, []]]
  : process.platform === 'win32' ? [['gl', []], ['d3d11', ['--disable-gpu-compositing']]]
  : process.platform === 'darwin' ? [['metal', []], ['gl', []]]
  : [['gl', []], ['vulkan', ['--enable-features=Vulkan']]];

async function openPage(port) {
  for (const [angle, extra] of BACKENDS) {
    const browser = await puppeteer.launch({
      executablePath: CHROME, headless: 'new',
      args: ['--use-angle=' + angle, '--ignore-gpu-blocklist', '--hide-scrollbars', '--force-color-profile=srgb', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--font-render-hinting=none', ...extra],
      protocolTimeout: 900000,
    });
    const page = await browser.newPage();
    const errors = [];
    page.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) errors.push(m.text()); });
    page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/web/index.html?render=1`, { waitUntil: 'load' });
    try { await page.waitForFunction('window.READY === true', { timeout: 120000 }); }
    catch (e) { console.log('page not ready:', errors.join(' | ')); await browser.close(); continue; }
    const cdp = await page.createCDPSession();
    return { browser, page, cdp, errors };
  }
  throw new Error('the page did not load with any graphics backend');
}

async function shot(ctx, t, quality = 95) {
  await ctx.page.evaluate(tt => window.renderFrame(tt), t);
  const r = await ctx.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality, optimizeForSpeed: false });
  return Buffer.from(r.data, 'base64');
}

const args = process.argv.slice(2);
const mode = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const srv = await serve();
const port = srv.address().port;

if (mode === 'snap') {
  const dir = path.join(BUILD, 'snaps'); fs.mkdirSync(dir, { recursive: true });
  const ctx = await openPage(port);
  for (const a of args.slice(1)) {
    const t = parseFloat(a);
    const t0 = Date.now();
    const buf = await shot(ctx, t, 90);
    const fn = path.join(dir, `t_${t.toFixed(2).padStart(7, '0')}.jpg`);
    fs.writeFileSync(fn, buf);
    console.log(fn, `${Date.now() - t0} ms`);
  }
  const misses = await ctx.page.evaluate(() => window.MISSES ? [...window.MISSES] : []);
  if (misses.length) console.log('MISSED WORD CUES:', misses.join(', '));
  if (ctx.errors.length) console.log('CONSOLE:', ctx.errors.slice(0, 20).join('\n'));
  await ctx.browser.close();
} else if (mode === 'cover') {
  // The two covers: one frame of the film, with subtitles and HUD hidden, under the title layers in web/cover.html.
  //   node tools/render.mjs cover [t]  -> cover.jpg (1920x1080) and cover-vertical.jpg (1080x1920) in this video's folder
  // web/cover.html picks the frame with data-time="<seconds>"; a t on the command line overrides it.
  // <body data-cover="h|v"> chooses its horizontal (#cover) or vertical (#cover-v) layer and stage framing.
  const coverFile = path.join(ROOT, 'web', 'cover.html');
  const html = fs.existsSync(coverFile) ? fs.readFileSync(coverFile, 'utf8') : '';
  const t = args[1] !== undefined ? parseFloat(args[1]) : parseFloat((html.match(/data-time="([\d.]+)"/) || [])[1] || '0');
  const ctx = await openPage(port);
  await ctx.page.evaluate(tt => window.renderFrame(tt), t);
  await ctx.page.evaluate(h => {
    for (const id of ['subs', 'hud', 'controls']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
    const layer = document.createElement('div'); layer.innerHTML = h; document.body.appendChild(layer);
  }, html);
  if (html.includes('var(--frame)')) {
    // A layer that reuses the bare frame (as background crops) gets it as --frame: the stage alone, with no title layer.
    await ctx.page.evaluate(async () => { document.body.dataset.cover = 'raw'; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    const raw = await ctx.cdp.send('Page.captureScreenshot', { format: 'png' });
    // A blob URL, since a 1920x1080 PNG as a data URL is longer than Chrome accepts for a URL.
    await ctx.page.evaluate(d => {
      const bytes = Uint8Array.from(atob(d), c => c.charCodeAt(0));
      document.documentElement.style.setProperty('--frame', `url("${URL.createObjectURL(new Blob([bytes], { type: 'image/png' }))}")`);
    }, raw.data);
  }
  const jpg = path.join(ROOT, 'cover.jpg'), vjpg = path.join(ROOT, 'cover-vertical.jpg');
  for (const [orient, w, h, file] of [['h', 1920, 1080, jpg], ['v', 1080, 1920, vjpg]]) {
    await ctx.page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await ctx.page.evaluate(async o => {
      document.body.dataset.cover = o;
      await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      await document.fonts.ready;
    }, orient);
    const r = await ctx.cdp.send('Page.captureScreenshot', { format: 'png' });
    saveJpg(Buffer.from(r.data, 'base64'), file);
  }
  if (ctx.errors.length) console.log('CONSOLE:', ctx.errors.slice(0, 20).join('\n'));
  await ctx.browser.close();
  console.log(`covers (t=${t}s) -> ${jpg}, ${vjpg}`);
} else if (mode === 'video') {
  const fps = parseInt(opt('fps', '30'));
  const workers = parseInt(opt('workers', '6'));
  const probe = await openPage(port);
  const dur = await probe.page.evaluate(() => window.DURATION);
  await probe.browser.close();
  const from = parseFloat(opt('from', '0')), to = parseFloat(opt('to', String(dur)));
  const f0 = Math.round(from * fps), f1 = Math.round(to * fps);
  const total = f1 - f0;
  const chunk = Math.ceil(total / workers);
  const dir = path.join(BUILD, 'chunks'); fs.mkdirSync(dir, { recursive: true });
  let done = 0; const tStart = Date.now();
  const progress = setInterval(() => {
    const el = (Date.now() - tStart) / 1000;
    console.log(`frames ${done}/${total}  ${(done / el).toFixed(1)} fps  eta ${((total - done) / Math.max(0.1, done / el) / 60).toFixed(1)} min`);
  }, 30000);
  const files = [];
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const a = f0 + w * chunk, b = Math.min(f1, a + chunk);
    if (a >= b) return;
    const out = path.join(dir, `chunk_${String(w).padStart(2, '0')}.mp4`);
    files[w] = out;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      // Chrome's JPEGs are full-range; convert to broadcast (limited) range and tag BT.709 in the bitstream
      '-vf', 'scale=in_range=full:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p',
      '-x264-params', 'aq-mode=3:deblock=-1,-1:colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv',
      '-color_range', 'tv', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const ctx = await openPage(port);
    for (let f = a; f < b; f++) {
      const buf = await shot(ctx, f / fps, 96);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      done++;
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    if (ctx.errors.length) console.log(`worker ${w} console:`, ctx.errors.slice(0, 5).join('\n'));
    await ctx.browser.close();
  }));
  clearInterval(progress);
  const list = path.join(dir, 'list.txt');
  fs.writeFileSync(list, files.filter(Boolean).map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
  const outV = path.join(BUILD, opt('out', 'video.mp4'));
  await new Promise(r => spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', outV], { stdio: 'inherit' }).on('close', r));
  console.log('video ->', outV, `in ${((Date.now() - tStart) / 60000).toFixed(1)} min`);
}
srv.close();
process.exit(0);
