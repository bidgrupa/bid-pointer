// Renders bid Pointer Review's Mac App Store screenshots (2560×1600, 16:10) into store/safari/.
// Run after `pnpm build:client` (or `pnpm safari`, which builds it too):
//   node store/safari/src/render.mjs
//
// Each screenshot is frame.html: a caption over a Safari window. What's in the window is real: the
// client build (dist-client/), loaded into Chrome, connected as a client of the screenshots' made-up
// agency would be, at work on a made-up hotel's website (demo/index.html, the reviewers' demo page).
// The site is the hotel's own domain: the client build has no site list, so it calls every site
// Production (shared/site.ts), which a staging address would contradict. Chrome only takes the pictures: the client build is the same code in Safari, and frame.html
// draws Safari's toolbar around them. ClickUp and Z.ai are answered inside the browser, so nothing
// reaches them, and the answers are what the shots show.
//
// Needs Google Chrome or Chrome for Testing; set CHROME to its path if it isn't in the usual place.
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../..', import.meta.url));
process.chdir(root);
const OUT = 'store/safari';
const DOMAIN = 'hotel-pointer.example';
const HOST = DOMAIN;
const PAGE_URL = `https://${HOST}/rooms/sea-view`;
const WINDOW = { width: 1136, height: 576 }; // the window in frame.html, under Safari's toolbar
/**
 * The page as the window shows it, `scale` its natural size (below 1 fits more), photographed at
 * twice the window's pixels, as on a Retina Mac.
 */
const view = (scale = 1) => ({ width: Math.round(WINDOW.width / scale), height: Math.round(WINDOW.height / scale), deviceScaleFactor: 2 * scale });
const VIEW = view();
const CHROME =
  process.env.CHROME ??
  ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
if (!CHROME) throw new Error('No Chrome found: set CHROME to the path of Google Chrome or Chrome for Testing');
if (!existsSync('dist-client/manifest.json')) throw new Error('Run `pnpm build:client` first');

// ---------- The made-up agency's ClickUp, the client's connection, and the hotel's site ----------

const PROJECT = { listId: '901400000001', label: 'Hotel Pointer › Development' };
const ME = { id: 101, username: 'Hotel Pointer', email: 'web@hotel-pointer.example' };
/** What Z.ai answers: for the note in shot 2, and for the settings page's sample note in shot 4. */
const REWRITES = [
  { when: 'Book a stay', title: 'Book a stay opens the homepage instead of booking', bullets: ['The Book a stay button in the header goes to the homepage.', 'It should open the booking page.'] },
  { when: '', title: 'Hero: Book now button covers the heading on phones', bullets: ['On phones, the Book now button sits over the heading.', 'It should sit under the heading.'] },
];
/** What Connect would have stored (src/client/options.ts), as if the client pasted bid's code. */
const SETTINGS = {
  consentAt: new Date().toISOString(),
  clickupToken: 'pk_80412557_Q7ZK3F7AMOCKTOKENFORTHESHOTS',
  clickupUser: ME,
  spaceId: '90000000001',
  clientDomain: DOMAIN,
  clientProject: PROJECT,
  zaiKey: 'mock.screenshots',
  recent: [],
};
/** A setup code's look, for the form in shot 3: random characters, the same each time, that open nothing. */
const CODE = (() => {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let seed = 20261215;
  // mulberry32: 32-bit integer steps, so nothing is lost to floating point
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
  return 'PTRK1.' + Array.from({ length: 134 }, () => abc[next() >>> 26]).join('');
})();
const site = readFileSync('demo/index.html', 'utf8');

// ---------- A local server for the frames (tokens, fonts, icons) and the captures ----------

const captures = mkdtempSync(join(tmpdir(), 'pointer-review-shots-'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.otf': 'font/otf' };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '');
  const capture = /capture-\d\.png$/.exec(path);
  const file = capture ? join(captures, capture[0]) : join(root, path);
  if (!file.startsWith(capture ? captures : root) || !existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(0);
const local = `http://localhost:${server.address().port}`;

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const args = ['--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb'];

/** ClickUp and Z.ai as Pointer's background or settings page sees them; runs in either. */
function answer(rewrites, listId) {
  const realFetch = globalThis.fetch.bind(globalThis);
  const json = (body) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url);
    if (url.hostname === 'api.z.ai') {
      const asked = String(init.body ?? '');
      const { title, bullets } = rewrites.find((r) => asked.includes(r.when));
      await new Promise((r) => setTimeout(r, 1200)); // as long as Z.ai takes, for the "Rewritten in" line
      return json({ choices: [{ message: { content: JSON.stringify({ title, bullets, flagged: false }) } }] });
    }
    if (url.hostname !== 'api.clickup.com') return realFetch(input, init);
    const path = url.pathname.replace('/api/v2', '');
    if ((init.method ?? 'GET').toUpperCase() === 'POST' && path === `/list/${listId}/task`) return json({ id: 'shot1', url: 'https://app.clickup.com/t/shot1' });
    return json(/\/task$/.test(path) ? { tasks: [], last_page: true } : {});
  };
}

let framer = null;
const b = await puppeteer.launch({ executablePath: CHROME, headless: true, enableExtensions: true, args, defaultViewport: VIEW });

try {
  const id = await b.installExtension(join(root, 'dist-client'));
  const worker = await b.waitForTarget((t) => t.type() === 'service_worker' && t.url().includes(id)).then((t) => t.worker());
  await delay(800); // Pointer opens its settings on install; it isn't wanted here
  for (const p of await b.pages()) if (p.url().startsWith(`chrome-extension://${id}/`)) await p.close();
  await worker.evaluate(answer, REWRITES, PROJECT.listId);

  /** A clean start for each shot: nothing left from the last one, and these settings ({} for none). */
  const settle = (settings) =>
    worker.evaluate(async (s) => {
      await chrome.storage.local.clear();
      if (s) await chrome.storage.local.set({ settings: s });
    }, settings);

  /** A tab on the hotel's site with Pointer ready, the site served from here. */
  async function sitePage() {
    const page = await b.newPage();
    await page.setViewport(VIEW);
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (url.hostname !== HOST) return void req.continue();
      void req.respond(url.pathname === '/rooms/sea-view' ? { status: 200, contentType: 'text/html; charset=utf-8', body: site } : { status: 404, body: '' });
    });
    await page.goto(PAGE_URL, { waitUntil: 'load' });
    await page.bringToFront();
    await page.waitForFunction(() => document.querySelector('#bid-pointer')?.shadowRoot?.querySelector('.launcher')?.title.startsWith('Point at'), { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    return page;
  }
  const inPointer = (page, fn, ...a) => page.waitForFunction(fn, { timeout: 15000 }, ...a);
  const shadowClick = (page, sel) => page.evaluate((s) => document.querySelector('#bid-pointer').shadowRoot.querySelector(s).click(), sel);

  /** Points at `sel` and writes `text` in the note that opens. */
  async function note(page, sel, text) {
    const box = await (await page.$(sel)).boundingBox();
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.mouse.move(at.x - 30, at.y - 20);
    await page.mouse.move(at.x, at.y, { steps: 6 });
    await page.mouse.click(at.x, at.y);
    await inPointer(page, () => document.querySelector('#bid-pointer').shadowRoot.querySelector('.note').classList.contains('is-open'));
    await page.keyboard.type(text, { delay: 5 });
  }

  /** The settings page, its own ClickUp and Z.ai answered the same way. */
  async function settingsPage(scale = 1) {
    const page = await b.newPage();
    await page.setViewport(view(scale));
    await page.evaluateOnNewDocument(answer, REWRITES, PROJECT.listId);
    await page.goto(`chrome-extension://${id}/options.html`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    return page;
  }

  const capture = async (page, n) => {
    await delay(400); // transitions
    writeFileSync(join(captures, `capture-${n}.png`), await page.screenshot({ type: 'png' }));
    await page.close();
  };

  // 1. A note on the page
  await settle(SETTINGS);
  let page = await sitePage();
  await shadowClick(page, '.launcher');
  await note(page, '.book-outline', 'Book a stay opens the homepage. It should open the booking page.');
  await capture(page, 1);

  // 2. Sent: the task is in the client's project at bid
  await settle(SETTINGS);
  page = await sitePage();
  await shadowClick(page, '.launcher');
  await note(page, '.book-outline', 'Book a stay opens the homepage. It should open the booking page.');
  await page.keyboard.press('Enter');
  await inPointer(page, () => /Task created/.test(document.querySelector('#bid-pointer').shadowRoot.querySelector('.toast.is-visible')?.textContent ?? ''));
  await page.keyboard.press('Escape'); // out of pointing, so nothing on the page is outlined
  await inPointer(page, () => !document.querySelector('#bid-pointer').shadowRoot.querySelector('.outline.is-visible'));
  await capture(page, 2);

  // 3. The settings page before connecting, a code pasted in
  await settle(null);
  page = await settingsPage();
  await page.waitForFunction(() => !document.querySelector('#activateForm').hidden);
  await page.evaluate((code) => {
    const input = document.querySelector('#activationKey');
    input.value = code;
    input.blur();
  }, CODE);
  await capture(page, 3);

  // 4. Connected, with a rewrite tested; smaller, so both fit
  await settle(SETTINGS);
  page = await settingsPage(0.8);
  await page.waitForFunction(() => !document.querySelector('#activeDone').hidden);
  await page.click('#testZai');
  await page.waitForFunction(() => !document.querySelector('#zaiSample').hidden, { timeout: 15000 });
  await page.evaluate(() => {
    document.activeElement?.blur();
    window.scrollTo(0, document.querySelector('.masthead').getBoundingClientRect().bottom + window.scrollY); // just under the header
  });
  await capture(page, 4);

  // ---------- Frame them ----------

  mkdirSync(OUT, { recursive: true });
  const NAMES = { 1: 'note', 2: 'sent', 3: 'setup-code', 4: 'rewrite' };
  // a browser without Pointer to take them
  framer = await puppeteer.launch({ executablePath: CHROME, headless: true, args });
  const frame = await framer.newPage();
  await frame.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });
  for (const [n, name] of Object.entries(NAMES)) {
    await frame.goto(`${local}/store/safari/src/frame.html?shot=${n}`, { waitUntil: 'load' });
    if (!(await frame.evaluate(async () => Boolean(window.ready && (await window.ready))))) throw new Error(`frame.html?shot=${n} didn't load`);
    await frame.screenshot({ path: `${OUT}/screenshot-${n}-${name}.png` });
    console.log(`${OUT}/screenshot-${n}-${name}.png`);
  }
} finally {
  await b.close();
  await framer?.close();
  server.close();
  rmSync(captures, { recursive: true, force: true });
}
