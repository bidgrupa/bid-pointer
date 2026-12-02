// The client build: setup codes (activation keys), which site a code allows, and its manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './bundle.mjs';
import { clientManifest } from '../scripts/client.mjs';

const m = await load('src/shared/activation.ts', 'src/shared/client.ts', 'src/shared/setupcode.ts', 'src/shared/keypack.ts');

// No token or key is written down here, real or made up: each run makes random ones in the right
// shape. A ClickUp personal token is pk_<user id>_<32 capitals and digits>; a Z.ai key is
// <32 hex digits>.<16 letters and digits>.
const DIGITS = '0123456789';
const UPPER = `${DIGITS}ABCDEFGHIJKLMNOPQRSTUVWXYZ`;
const ALNUM = `${UPPER}abcdefghijklmnopqrstuvwxyz`;
const pick = (alphabet, n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => alphabet[b % alphabet.length]).join('');
const fakeToken = (userId = String(1 + Math.floor(Math.random() * 1e8)), secret = pick(UPPER, 32)) => ['pk', userId, secret].join('_');
const fakeZaiKey = (head = pick('0123456789abcdef', 32), tail = pick(ALNUM, 16)) => `${head}.${tail}`;

const TOKEN = fakeToken();
const ZAI = fakeZaiKey();
const KEY = { domain: 'example.com', listId: '100000001', clickupToken: TOKEN, zaiKey: ZAI };

test('a code carries the site, the list, the token and the Z.ai key there and back', async () => {
  const code = await m.encodeActivation(KEY);
  assert.match(code, /^PTRK1\.[\w-]+$/);
  assert.deepEqual(await m.decodeActivation(code), KEY);
  // pasted with line breaks and spaces, from an email
  assert.deepEqual(await m.decodeActivation(` ${code.slice(0, 40)}\n${code.slice(40)} `), KEY);
});

test('a code with everything in it stays under 150 characters', async () => {
  const code = await m.encodeActivation({ ...KEY, domain: 'example.org' });
  assert.ok(code.length <= 150, `${code.length} characters`);
});

test("a code doesn't show what it holds", async () => {
  const code = await m.encodeActivation(KEY);
  const bytes = Buffer.from(code.slice('PTRK1.'.length), 'base64url').toString('latin1');
  for (const secret of [TOKEN.slice(0, 8), TOKEN.slice(-12), ZAI.slice(0, 10), ZAI.slice(-8), 'example']) assert.ok(!bytes.includes(secret) && !code.includes(secret), secret);
  // two codes for the same thing differ, so codes can't be compared
  assert.notEqual(code, await m.encodeActivation(KEY));
});

test("a damaged code, a team setup code or anything else doesn't open", async () => {
  const code = await m.encodeActivation(KEY);
  const flipped = code.slice(0, -5) + (code.at(-5) === 'A' ? 'B' : 'A') + code.slice(-4);
  await assert.rejects(m.decodeActivation(flipped), /doesn't work/);
  await assert.rejects(m.decodeActivation(code.slice(0, -10)), /doesn't work/);
  await assert.rejects(m.decodeActivation('PTRK1.!!!'), /doesn't work/);
  await assert.rejects(m.decodeActivation(await m.encodeSetup({ assigneeId: '1', assigneeName: 'x' })), /isn't a setup code/);
  await assert.rejects(m.decodeActivation(TOKEN), /isn't a setup code/);
  // a code without a proper site or list isn't one
  await assert.rejects(m.decodeActivation(await m.encodeActivation({ ...KEY, domain: 'localhost' })), /doesn't work/);
  await assert.rejects(m.decodeActivation(await m.encodeActivation({ ...KEY, listId: '' })), /doesn't work/);
});

test('a code may leave out the Z.ai key', async () => {
  const bare = { ...KEY, zaiKey: '' };
  assert.deepEqual(await m.decodeActivation(await m.encodeActivation(bare)), bare);
});

test('tokens and keys shaped otherwise still go, as they are', async () => {
  for (const odd of [
    { clickupToken: fakeToken('7', 'lowercase_and_more'), zaiKey: 'not.the-usual_shape' },
    { clickupToken: fakeToken('1', '00A0'), zaiKey: fakeZaiKey('0'.repeat(32), '0') }, // leading zeros survive
    { clickupToken: fakeToken('99999999999999', 'Z'), zaiKey: fakeZaiKey('f'.repeat(32), 'z'.repeat(16)) },
  ]) {
    const key = { ...KEY, ...odd };
    assert.deepEqual(await m.decodeActivation(await m.encodeActivation(key)), key);
  }
});

test('packing puts a known token in 21 bytes instead of 32, and refuses leftovers', () => {
  const token = fakeToken('12345678');
  const packed = m.pack({ domain: 'a.co', listId: '1', token, zaiKey: '' });
  // format, domain (1+4), list (1), kind, user id (4), length, secret (21), no Z.ai
  assert.equal(packed.length, 1 + 5 + 1 + 1 + 4 + 1 + 21 + 1);
  assert.deepEqual(m.unpack(packed), { domain: 'a.co', listId: '1', token, zaiKey: '' });
  assert.throws(() => m.unpack(Uint8Array.from([...packed, 0])), /extra/);
  assert.throws(() => m.unpack(packed.slice(0, -3)), /cut off/);
  assert.throws(() => m.unpack(Uint8Array.from([9, ...packed.slice(1)])), /format/);
});

test('a pasted site becomes the bare domain', () => {
  assert.equal(m.keyDomain('example.com'), 'example.com');
  assert.equal(m.keyDomain('https://www.Example.com/menu?x=1'), 'example.com');
  assert.equal(m.keyDomain('example.org:443'), 'example.org');
  for (const bad of ['', 'localhost', 'not a site', 'https://']) assert.equal(m.keyDomain(bad), '', bad);
});

test("a list is taken by its id or its ClickUp address", () => {
  assert.equal(m.keyListId('100000001'), '100000001');
  assert.equal(m.keyListId(' https://app.clickup.com/1000/v/li/100000001 '), '100000001');
  assert.equal(m.keyListId('https://app.clickup.com/1000/v/l/li/100000001?pr=1'), '100000001');
  for (const bad of ['', '0', 'Development', 'https://app.clickup.com/1000/v/f/100000009', 'https://evil.com/li/100000001', '1234 5678']) {
    assert.equal(m.keyListId(bad), '', bad);
  }
});

test("Pointer works on the key's domain and its subdomains, and nowhere else", () => {
  const d = 'example.com';
  for (const url of ['https://example.com/', 'https://www.example.com/menu?x=1', 'http://staging.example.com/']) assert.ok(m.onClientSite(d, url), url);
  for (const url of [
    'https://notexample.com/',
    'https://example.com.evil.com/',
    'https://evil.com/?https://example.com/',
    'chrome-extension://abc/options.html',
    'file:///example.com/index.html',
    undefined,
    'not a url',
  ])
    assert.ok(!m.onClientSite(d, url), url);
  assert.ok(m.onClientHost(d, 'Example.Com'));
  assert.ok(!m.onClientHost('', 'example.com'), 'nowhere before a key is in');
});

test('the regular build is no client build', () => {
  assert.equal(m.CLIENT_BUILD, false);
  assert.deepEqual(m.clientTags(), []);
  assert.equal(m.clientReporter('example.com'), 'the client (example.com)');
});

test("the client build's manifest has its own name, id and icons, no Gmail or HubSpot, and no unlimitedStorage", () => {
  const chrome = {
    name: 'bid Pointer',
    key: 'MIIB…',
    description: 'x',
    icons: { 16: 'icons/16.png', 48: 'icons/48.png', 128: 'icons/128.png' },
    permissions: ['storage', 'unlimitedStorage', 'activeTab', 'scripting'],
    content_scripts: [
      { matches: ['<all_urls>'], js: ['detector.js'] },
      { matches: ['https://mail.google.com/*'], js: ['gmail.js'] },
      { matches: ['https://app.hubspot.com/*'], js: ['hubspot.js'] },
    ],
  };
  const c = clientManifest(chrome);
  assert.equal(c.name, 'bid Pointer Review');
  assert.equal(c.key, undefined, 'its own extension id, beside the regular Pointer');
  assert.ok(c.description.length <= 132);
  assert.deepEqual(
    c.content_scripts.map((s) => s.js[0]),
    ['detector.js'],
  );
  assert.deepEqual(c.permissions, ['storage', 'activeTab', 'scripting'], 'only page tasks need unlimitedStorage');
  assert.ok(Object.values(c.icons).every((p) => p.startsWith('icons/review/')), 'its own icons');
});
