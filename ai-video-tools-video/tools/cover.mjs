import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [
  process.env.CHROME_PATH,
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
].filter(Boolean);
const CHROME = candidates.find(p => fs.existsSync(p)) || candidates[0];
let html = fs.readFileSync(path.join(ROOT, 'web', 'cover.html'), 'utf8');
const artPath = path.join(ROOT, 'assets', 'paper-robot-city.png');
const art = fs.existsSync(artPath)
  ? 'data:image/png;base64,' + fs.readFileSync(artPath).toString('base64')
  : '';
html = html.replace('__ART_DATA_URI__', art);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--use-angle=gl', '--ignore-gpu-blocklist', '--hide-scrollbars'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(ROOT, 'cover.png') });
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.screenshot({ path: path.join(ROOT, 'cover-vertical.png') });
await browser.close();
console.log('cover images -> cover.png, cover-vertical.png');
