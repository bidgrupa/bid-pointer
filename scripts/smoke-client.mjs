// Browser smoke test for "bid Pointer Review", the client build (docs/client-review.md): loads
// dist-client/ into Chrome, activates it with keys made here for two made-up clients, and checks
// that the key decides everything: Pointer starts on that client's site and nowhere else, notes go
// to the list in the key, and the token, the pickers and bid's team never show.
// ClickUp and Z.ai are mocked; the clients' sites are the test fixture, served under their domains.
// Usage: node scripts/smoke-client.mjs [--headed]
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CLIENT_DIRS, CLIENT_NAME } from './client.mjs';
import { load } from '../tests/bundle.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const dist = resolve(CLIENT_DIRS.chrome);
if (!existsSync(resolve(dist, 'manifest.json'))) throw new Error('Run `pnpm build:client` first');
const outDir = resolve('tests/out/client');
mkdirSync(outDir, { recursive: true });

// ClickUp's lists as the mocks have them: one in a client's folder, one on its own (ClickUp puts those in a hidden folder)
const SPACE = '2000';
const LISTS = {
  100000001: { id: '100000001', name: 'Development', folder: { id: 'f1', name: 'Client A', hidden: false }, space: { id: SPACE } },
  100000002: { id: '100000002', name: 'Client B', folder: { id: 'f0', name: 'hidden', hidden: true }, space: { id: SPACE } },
};
const CLIENT_A = { domain: 'client-a.example', listId: '100000001', label: 'Client A › Development' };
const CLIENT_B = { domain: 'client-b.example', listId: '100000002', label: 'Client B' };

const { encodeActivation, encodeSetup } = await load('src/shared/activation.ts', 'src/shared/setupcode.ts');
// no token or key written down, real or made up: random ones in the right shape, each run
const pick = (alphabet, n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => alphabet[b % alphabet.length]).join('');
const TOKEN = ['pk', String(1 + Math.floor(Math.random() * 1e8)), pick('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', 32)].join('_');
const ZAI = `${pick('0123456789abcdef', 32)}.${pick('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 16)}`;
const keyFor = (client, more = {}) =>
  encodeActivation({ domain: client.domain, listId: client.listId, clickupToken: TOKEN, zaiKey: ZAI, ...more });
const CLIENT_A_KEY = await keyFor(CLIENT_A);
const CLIENT_B_KEY = await keyFor(CLIENT_B, { zaiKey: '' });
const NO_LIST_KEY = await keyFor({ domain: 'nobody.example', listId: '100000099' });
const SETUP_CODE = await encodeSetup({ assigneeId: '100000042', assigneeName: 'A colleague' });

const fixture = readFileSync(resolve('tests/fixture/index.html'));
const SERVED = [CLIENT_A.domain, CLIENT_B.domain, 'elsewhere.example'];
const site = (domain) => `http://www.${domain}/rooms/superior`;

const checks = [];
const check = (name, ok, detail = '') => {
  checks.push({ name, ok: Boolean(ok) });
  console.log(`${ok ? 'ok ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/** ClickUp as both the settings page and the background see it: the token's user and the lists it can see. */
function clickUpAnswer(path, auth, token, lists) {
  if (auth !== token) return { status: 401, body: { err: 'Token invalid' } };
  if (path === '/user') return { status: 200, body: { user: { id: 42, username: 'Bot Account', email: 'bot@example.com' } } };
  const list = path.match(/^\/list\/(\d+)$/)?.[1];
  if (list) return lists[list] ? { status: 200, body: lists[list] } : { status: 404, body: { err: 'List not found' } };
  return null;
}

const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: !('headed' in args),
  enableExtensions: true,
  args: ['--no-first-run', '--window-size=1280,900'],
  defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 },
});

try {
  const extensionId = await b.installExtension(dist);
  const optionsUrl = `chrome-extension://${extensionId}/options.html`;
  const worker = await b
    .waitForTarget((t) => t.type() === 'service_worker' && t.url().includes(extensionId), { timeout: 15000 })
    .then((t) => t.worker());

  const page = await b.newPage();
  await page.setRequestInterception(true);
  page.on('request', (r) => {
    const host = new URL(r.url()).hostname;
    if (SERVED.some((d) => host.endsWith(d))) void r.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: fixture });
    else void r.continue();
  });
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  const sh = (sel, prop = 'textContent') =>
    page.evaluate((s, p) => document.querySelector('#bid-pointer')?.shadowRoot?.querySelector(s)?.[p] ?? null, sel, prop);
  const waitFor = (fn, ...a) => page.waitForFunction(fn, { timeout: 15000 }, ...a);
  const pointerOn = async (url) => {
    await page.bringToFront();
    await page.goto(url, { waitUntil: 'load' });
    await delay(1500);
    return Boolean(await page.$('#bid-pointer'));
  };

  // ---------- before a key ----------
  check('before a key, Pointer starts nowhere', !(await pointerOn(site(CLIENT_A.domain))));

  // ---------- the settings page: only the activation key ----------
  const options = await b.newPage();
  await options.evaluateOnNewDocument(
    (token, zai, lists, answer) => {
      const reply = new Function(`return ${answer}`)();
      const realFetch = window.fetch.bind(window);
      window.fetch = async (input, init = {}) => {
        const url = typeof input === 'string' ? input : input.url;
        // Test rewrite on the settings page
        if (url.startsWith('https://api.z.ai/')) {
          const ok = init.headers?.Authorization === `Bearer ${zai}`;
          const body = ok ? { choices: [{ message: { content: JSON.stringify({ title: 'Hero: Book now button overlaps the heading on mobile', bullets: ['It should sit below the heading.'] }) } }] } : { error: { message: 'token expired or incorrect' } };
          return new Response(JSON.stringify(body), { status: ok ? 200 : 401, headers: { 'Content-Type': 'application/json' } });
        }
        if (!url.startsWith('https://api.clickup.com/')) return realFetch(input, init);
        const path = new URL(url).pathname.replace('/api/v2', '');
        const r = reply(path, init.headers?.Authorization, token, lists) ?? { status: 404, body: { err: 'unmocked' } };
        return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'Content-Type': 'application/json' } });
      };
    },
    TOKEN,
    ZAI,
    LISTS,
    clickUpAnswer.toString(),
  );
  await options.goto(optionsUrl, { waitUntil: 'load' });
  check('the page is bid Pointer Review', (await options.title()) === CLIENT_NAME, await options.title());
  const fields = await options.$$eval('input, select, textarea', (els) => els.map((el) => el.id));
  const sections = () => options.$$eval('main > section', (els) => els.filter((s) => !s.hidden).map((s) => s.id).join());
  check('the only field is the setup code', fields.join() === 'activationKey', fields.join());
  check('there are just the setup code and what Pointer sends', (await sections()) === 'activationGroup,consentGroup', await sections());
  await options.evaluate(() => document.fonts.ready);
  await options.screenshot({ path: `${outDir}/0-activate.png`, fullPage: true });

  const status = () => options.$eval('#activationStatus', (el) => el.textContent);
  const tryKey = async (key) => {
    if (await options.$eval('#activateForm', (el) => el.hidden)) await options.click('#changeKey');
    await options.$eval('#activationKey', (el) => (el.value = ''));
    await options.type('#activationKey', key, { delay: 0 });
    await options.click('#activate');
    await options.waitForFunction(() => !/Checking/.test(document.querySelector('#activationStatus').textContent), { timeout: 5000 });
  };
  const stored = () => worker.evaluate(async () => (await chrome.storage.local.get('settings')).settings ?? {});
  await tryKey(SETUP_CODE);
  check("a team setup code from the regular Pointer isn't taken", /isn't a setup code from bid/.test(await status()), await status());
  await tryKey(NO_LIST_KEY);
  check("a key whose list the token can't reach doesn't activate", /project can't be reached/.test(await status()) && !(await stored()).clickupToken, await status());
  await tryKey(CLIENT_A_KEY);
  const active = await options.waitForFunction(() => !document.querySelector('#activeDone').hidden, { timeout: 5000 }).then(
    () => true,
    () => false,
  );
  const s1 = await stored();
  const title = () => options.$eval('.connected-title', (el) => el.textContent.trim());
  check('the code connects, and the page names the project', active && (await title()) === 'Connected to Client A', await title());
  check('and the site', (await options.$eval('#activeDone', (el) => el.textContent)).includes(`Pointer works on ${CLIENT_A.domain}`));
  check("it takes the key's site and list, named as in ClickUp", s1.clientDomain === CLIENT_A.domain && s1.clientProject?.listId === CLIENT_A.listId && s1.clientProject.label === CLIENT_A.label && s1.spaceId === SPACE, JSON.stringify(s1.clientProject));
  check('it stores the token, the Z.ai key and the OK', s1.clickupToken === TOKEN && s1.zaiKey === ZAI && Boolean(Date.parse(s1.consentAt)));
  const shown = await options.evaluate(() => document.documentElement.outerHTML + document.body.innerText);
  check('the page never shows the token, the Z.ai key or the account', ![TOKEN, ZAI, 'Bot Account', 'bot@example.com'].some((x) => shown.includes(x)));
  check('connected, it adds Rewrite with AI, and still nothing to set', (await sections()) === 'activationGroup,zaiGroup,consentGroup' && (await options.$$eval('input, select, textarea', (els) => els.length)) === 1, await sections());
  await options.click('#testZai');
  await options.waitForFunction(() => !/Rewriting/.test(document.querySelector('#zaiStatus').textContent), { timeout: 10000 });
  const zaiStatus = await options.$eval('#zaiStatus', (el) => el.textContent);
  check('Test rewrite shows Z.ai answering, with the key from the code', /Rewritten in/.test(zaiStatus) && /overlaps the heading/.test(await options.$eval('#zaiSample', (el) => el.textContent)), zaiStatus);
  check('it links to the site', (await options.$eval('#openSite', (el) => el.href)) === `https://${CLIENT_A.domain}/`);
  await options.screenshot({ path: `${outDir}/1-active.png`, fullPage: true });

  // ---------- ClickUp and Z.ai, mocked in the background ----------
  await worker.evaluate(
    (token, lists, answer) => {
      const reply = new Function(`return ${answer}`)();
      const realFetch = globalThis.fetch.bind(globalThis);
      const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
      const log = (globalThis.__mock = { calls: [], created: [], attachments: [] });
      globalThis.fetch = async (input, init = {}) => {
        const url = typeof input === 'string' ? input : input.url;
        const method = (init.method ?? 'GET').toUpperCase();
        if (url.startsWith('https://api.z.ai/')) {
          return json({ choices: [{ message: { content: JSON.stringify({ title: 'Book now button covers the room title', bullets: ['It should sit below the title.'] }) } }] });
        }
        if (!url.startsWith('https://api.clickup.com/')) return realFetch(input, init);
        const path = new URL(url).pathname.replace('/api/v2', '');
        log.calls.push({ method, path, auth: init.headers?.Authorization });
        if (/^\/list\/\d+\/task$/.test(path) && method === 'POST') {
          log.created.push({ path, body: JSON.parse(init.body) });
          return json({ id: `t${log.created.length}`, url: `https://app.clickup.com/t/t${log.created.length}`, name: 'x' });
        }
        if (/^\/task\/\w+\/attachment$/.test(path)) {
          log.attachments.push(init.body.get('attachment').type);
          return json({ id: 'att1' });
        }
        if (/^\/team\/\w+\/task$/.test(path)) return json({ tasks: [], last_page: true });
        const r = reply(path, init.headers?.Authorization, token, lists);
        return r ? json(r.body, r.status) : json({ err: `unmocked ${method} ${path}` }, 404);
      };
    },
    TOKEN,
    LISTS,
    clickUpAnswer.toString(),
  );

  /** Clicks the fixture's button, writes a note and sends it; the task ClickUp got. */
  const sendNote = async (text, shot) => {
    await waitFor(() => document.querySelector('#bid-pointer')?.shadowRoot?.querySelector('.launcher')?.title.startsWith('Point at'));
    await page.evaluate(() => document.querySelector('#bid-pointer').shadowRoot.querySelector('.launcher').click());
    const box = await (await page.$('.btn-primary')).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await waitFor(() => document.querySelector('#bid-pointer').shadowRoot.querySelector('.note').classList.contains('is-open'));
    await page.keyboard.type(text);
    if (shot) await page.screenshot({ path: `${outDir}/${shot}` });
    const before = (await worker.evaluate(() => globalThis.__mock.created.length)) ?? 0;
    // counts how often the page moves while the note is sent (its screenshot included)
    await page.evaluate(() => {
      window.__scrolls = 0;
      addEventListener('scroll', () => window.__scrolls++, { passive: true });
    });
    await page.keyboard.press('Enter');
    await waitFor(() => document.querySelector('#bid-pointer').shadowRoot.querySelector('.toast').classList.contains('is-visible'));
    for (let i = 0; i < 100 && (await worker.evaluate(() => globalThis.__mock.created.length)) === before; i++) await delay(50);
    return worker.evaluate(() => globalThis.__mock.created.at(-1));
  };

  // ---------- a note on the client's site ----------
  // an assignee left from an earlier code, which used to carry one, mustn't come back
  await worker.evaluate(async () => {
    const { settings } = await chrome.storage.local.get('settings');
    await chrome.storage.local.set({ settings: { ...settings, assigneeId: '100000042', assigneeName: 'A colleague' } });
  });
  check(`Pointer starts by itself on ${CLIENT_A.domain}`, await pointerOn(site(CLIENT_A.domain)));
  check("the launcher doesn't name the ClickUp account", !/created as/.test((await sh('.launcher', 'title')) ?? ''), await sh('.launcher', 'title'));
  check('no SEO button', (await sh('.seo-btn', 'hidden')) === true);
  // as on some clients' sites: the site asks for smooth scrolling, and the button is in sight when it's clicked
  await page.addStyleTag({ content: 'html { scroll-behavior: smooth; }' });
  const task = await sendNote('the book now button covers the room title on mobile', '2-note.png');
  // moving the page right before the screenshot caught a site's fade-in mid-way: a blank element
  check('the screenshot is taken where the button was clicked: the page never moves', (await page.evaluate(() => window.__scrolls)) === 0, `${await page.evaluate(() => window.__scrolls)} scroll events`);
  check('the note has no project or person picker', (await sh('.note-pickers', 'hidden')) === true);
  await delay(300);
  await page.screenshot({ path: `${outDir}/3-toast.png` });
  check("the toast says it's done, without a link into ClickUp", /Task created/.test((await sh('.toast')) ?? '') && (await sh('.toast-link')) === null);
  check(`it goes to ${CLIENT_A.label}`, task?.path === `/list/${CLIENT_A.listId}/task`, task?.path);
  check(
    "rewritten, and unassigned, for ClickUp's own default to pick up",
    task?.body.name === 'Book now button covers the room title' && Array.isArray(task.body.assignees) && task.body.assignees.length === 0,
    JSON.stringify(task?.body.assignees),
  );
  check('tagged as a client review on the live site', ['pointer', 'production', 'client-review'].every((t) => task?.body.tags.includes(t)), task?.body.tags.join());
  const footer = task?.body.markdown_description.split('\n').at(-1) ?? '';
  check('reported by the client, not the account behind the token', footer.endsWith(`reported by the client (${CLIENT_A.domain})`), footer);
  const mock = await worker.evaluate(() => globalThis.__mock);
  check('with the screenshot', mock.attachments[0] === 'image/png');
  check('every ClickUp call uses the key token', mock.calls.length > 0 && mock.calls.every((c) => c.auth === TOKEN));
  check("ClickUp's team, spaces and other lists are never asked for", mock.calls.every((c) => c.path.startsWith(`/list/${CLIENT_A.listId}/`) || c.path.startsWith('/task/')), mock.calls.map((c) => c.path).join());

  const pointing = () => page.evaluate(() => document.querySelector('#bid-pointer').shadowRoot.querySelector('.launcher').classList.contains('is-active'));
  const before = await pointing();
  await worker.evaluate(() => globalThis.__pointer.toggleActiveTab());
  await delay(500);
  check('the toolbar button and shortcut work on the site', (await pointing()) !== before);

  // ---------- anywhere else ----------
  check('it stays off on other sites', !(await pointerOn(site('elsewhere.example'))));
  await worker.evaluate(() => globalThis.__pointer.toggleActiveTab());
  await delay(1500);
  check("the toolbar button and shortcut don't start it there", !(await page.$('#bid-pointer')));
  check("nor on another client's site", !(await pointerOn(site(CLIENT_B.domain))));

  // ---------- another client's key: the same extension, now theirs ----------
  await options.bringToFront();
  await tryKey(CLIENT_B_KEY);
  const s2 = await stored();
  check('a new key moves Pointer to its own site and project', s2.clientDomain === CLIENT_B.domain && s2.clientProject?.listId === CLIENT_B.listId && s2.zaiKey === '');
  check(
    'without a Z.ai key, rewriting says off, with nothing to test, and the list leaves Z.ai out',
    /^Off/.test(await options.$eval('#zaiState', (el) => el.textContent)) && (await options.$eval('#zaiTest', (el) => el.hidden)) && (await options.$eval('#consentZai', (el) => el.hidden)),
  );
  check('and it says which project now', (await title()) === `Connected to ${CLIENT_B.label}`, await title());
  check(`now it starts on ${CLIENT_B.domain}`, await pointerOn(site(CLIENT_B.domain)));
  const task2 = await sendNote('menu link is broken');
  check(`and the note goes to its list, ${CLIENT_B.label}`, task2?.path === `/list/${CLIENT_B.listId}/task`, task2?.path);
  check(`and no longer on ${CLIENT_A.domain}`, !(await pointerOn(site(CLIENT_A.domain))));
} finally {
  await b.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed (${CLIENT_NAME}); screenshots in ${outDir}`);
process.exit(failed.length ? 1 : 0);
