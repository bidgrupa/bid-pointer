/**
 * Setup codes for the client build (shared/client.ts), "activation keys" in the code: how it's set
 * up without the client typing or seeing anything. A code holds the client's site (its domain), the
 * one ClickUp list their notes go to, bid's ClickUp token and the Z.ai key, packed tight
 * (shared/keypack.ts), sealed with AES-GCM (a code that's cut off or mistyped is refused) and
 * written in URL-safe base64 after "PTRK1.": about 140 characters with all of them. No assignee:
 * a client's tasks are left for ClickUp's own default (shared/client.ts).
 *
 * A lock against reading, not a vault: the build holds what opens a code, and once connected the
 * browser holds the token and sends it to ClickUp, so someone with the extension and developer
 * tools can get it out. It keeps the token off the screen and out of the email or chat the code is
 * sent in. Pure functions; Node runs them too (scripts/client-key.mjs makes the codes).
 */
import { pack, unpack } from './keypack';
import { fromBase64Url, toBase64Url } from './setupcode';

const PREFIX = 'PTRK1.';
const IV_BYTES = 12;
/** 64 bits catch a mistyped or cut-off code as surely as 128 would, in 8 fewer bytes. */
const TAG_BITS = 64;

export type Activation = {
  /** The client's site, without "www.": Pointer works there and on its subdomains, and nowhere else. */
  domain: string;
  /** The ClickUp list every note goes to: the client's project, and the only one they can reach. */
  listId: string;
  clickupToken: string;
  /** '' leaves notes as written. */
  zaiKey: string;
};

const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/** A pasted site as a code's domain: "https://www.Example.com/menu" → "example.com"; '' when it isn't one. */
export function keyDomain(site: string): string {
  const host = site
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/[/?#:].*$/, '')
    .replace(/^www\./, '');
  return DOMAIN.test(host) ? host : '';
}

/** A ClickUp list as a code's list id: its id, or its address ("…/v/li/<list id>"); '' when it's neither. */
export function keyListId(list: string): string {
  const text = list.trim();
  if (/^[1-9]\d*$/.test(text)) return text;
  return text.match(/^https:\/\/app\.clickup\.com\/.*\/li\/(\d+)\/?(?:[?#].*)?$/)?.[1] ?? '';
}

async function sealKey(): Promise<CryptoKey> {
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bid Pointer Review setup code 1'));
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function encodeActivation(a: Activation): Promise<string> {
  const plain = pack({ domain: a.domain, listId: a.listId, token: a.clickupToken.trim(), zaiKey: a.zaiKey.trim() });
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, tagLength: TAG_BITS }, await sealKey(), plain as Uint8Array<ArrayBuffer>));
  const bytes = new Uint8Array(IV_BYTES + sealed.length);
  bytes.set(iv);
  bytes.set(sealed, IV_BYTES);
  return PREFIX + toBase64Url(bytes);
}

const WRONG = "This code doesn't work. Copy the whole code again, or ask bid for a new one.";

/** What a code holds. Throws with a sentence for the settings page when it isn't a working code. */
export async function decodeActivation(code: string): Promise<Activation> {
  const compact = code.replace(/\s+/g, '');
  if (!compact.startsWith(PREFIX)) throw new Error("That isn't a setup code from bid. Codes start with PTRK1.");
  let key: Activation;
  try {
    const bytes = fromBase64Url(compact.slice(PREFIX.length));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, IV_BYTES), tagLength: TAG_BITS }, await sealKey(), bytes.slice(IV_BYTES));
    const p = unpack(new Uint8Array(plain));
    key = { domain: keyDomain(p.domain), listId: keyListId(p.listId), clickupToken: p.token, zaiKey: p.zaiKey };
  } catch {
    throw new Error(WRONG);
  }
  const ok =
    key.domain !== '' &&
    key.listId !== '' &&
    /^pk_\w+$/.test(key.clickupToken) &&
    (!key.zaiKey || /^[\w.-]+$/.test(key.zaiKey));
  if (!ok) throw new Error(WRONG);
  return key;
}
