import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

// Writes a lossless screenshot as a JPG at full colour resolution (4:4:4), as the repository's cover rule asks.
function saveJpg(png, file) {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'png_pipe', '-i', '-', '-frames:v', '1', '-update', '1', '-pix_fmt', 'yuvj444p', '-q:v', '2', file],
    { input: png, stdio: ['pipe', 'inherit', 'inherit'] });
  if (r.status !== 0) throw new Error(`ffmpeg could not write ${file}`);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [
  process.env.CHROME_PATH,
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);
const CHROME = candidates.find(p => fs.existsSync(p)) || candidates[0];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=' + (process.platform === 'darwin' ? 'metal' : 'gl'), '--ignore-gpu-blocklist', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(ROOT, 'web', 'cover.html')).href, { waitUntil: 'load' });
saveJpg(Buffer.from(await page.screenshot({ type: 'png' })), path.join(ROOT, 'cover.jpg'));
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
saveJpg(Buffer.from(await page.screenshot({ type: 'png' })), path.join(ROOT, 'cover-vertical.jpg'));
await browser.close();
console.log('cover images -> cover.jpg, cover-vertical.jpg');
