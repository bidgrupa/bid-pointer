/**
 * The bytes inside a setup code (shared/activation.ts), packed tight so codes stay short. No field
 * names: the fields come in a fixed order. Numbers (the list id, the token's user id) take as few
 * bytes as they need. A ClickUp token ("pk_<user id>_<32 capitals and digits>") and a
 * Z.ai key ("<32 hex digits>.<16 letters and digits>") have their characters packed into bits, and
 * anything shaped otherwise goes as plain text. Pure functions, unit-tested.
 */
export type Packed = { domain: string; listId: string; token: string; zaiKey: string };

const FORMAT = 1;
const DIGITS = '0123456789';
const UPPER36 = `${DIGITS}ABCDEFGHIJKLMNOPQRSTUVWXYZ`;
const ALNUM62 = `${UPPER36}abcdefghijklmnopqrstuvwxyz`;
const TOKEN = /^pk_(\d{1,15})_([0-9A-Z]{1,200})$/;
const ZAI = /^([0-9a-f]{32})\.([0-9A-Za-z]{1,200})$/;
/** How a text field is written: left out, packed by its known shape, or plain. */
const NONE = 0;
const SHAPED = 1;
const PLAIN = 2;

class Writer {
  bytes: number[] = [];
  byte(b: number) {
    this.bytes.push(b & 0xff);
  }
  /** A whole number of up to 15 digits, 7 bits a byte (LEB128). */
  num(digits: string) {
    let n = BigInt(digits || '0');
    do {
      const low = Number(n & 0x7fn);
      n >>= 7n;
      this.byte(n ? low | 0x80 : low);
    } while (n);
  }
  text(s: string) {
    const b = new TextEncoder().encode(s);
    if (b.length > 255) throw new Error('too long for a setup code');
    this.byte(b.length);
    b.forEach((x) => this.byte(x));
  }
  /** Characters from one alphabet as a single number in as few bytes as their count needs. */
  packed(s: string, alphabet: string) {
    let n = 0n;
    for (const c of s) n = n * BigInt(alphabet.length) + BigInt(alphabet.indexOf(c));
    this.byte(s.length);
    for (let i = packedSize(s.length, alphabet) - 1; i >= 0; i--) this.byte(Number((n >> BigInt(8 * i)) & 0xffn));
  }
}

class Reader {
  at = 0;
  constructor(private readonly bytes: Uint8Array) {}
  byte(): number {
    const b = this.bytes[this.at++];
    if (b === undefined) throw new Error('cut off');
    return b;
  }
  num(): string {
    let n = 0n;
    for (let shift = 0n; ; shift += 7n) {
      const b = this.byte();
      n |= BigInt(b & 0x7f) << shift;
      if (!(b & 0x80)) return n.toString();
      if (shift > 56n) throw new Error('number too long');
    }
  }
  text(): string {
    const length = this.byte();
    return new TextDecoder().decode(Uint8Array.from({ length }, () => this.byte()));
  }
  packed(alphabet: string): string {
    const length = this.byte();
    let n = 0n;
    for (let i = packedSize(length, alphabet); i > 0; i--) n = (n << 8n) | BigInt(this.byte());
    let s = '';
    for (let i = 0; i < length; i++) {
      s = (alphabet[Number(n % BigInt(alphabet.length))] ?? '') + s;
      n /= BigInt(alphabet.length);
    }
    return s;
  }
}

/** Bytes for `count` characters from `alphabet`: 32 capitals and digits take 21, not 32. */
const packedSize = (count: number, alphabet: string) => Math.ceil((count * Math.log2(alphabet.length)) / 8);

const hexBytes = (hex: string) => Array.from({ length: hex.length / 2 }, (_, i) => parseInt(hex.slice(2 * i, 2 * i + 2), 16));

export function pack(p: Packed): Uint8Array {
  const w = new Writer();
  w.byte(FORMAT);
  w.text(p.domain);
  w.num(p.listId);
  const token = p.token.match(TOKEN);
  if (token) {
    w.byte(SHAPED);
    w.num(token[1] ?? '');
    w.packed(token[2] ?? '', UPPER36);
  } else {
    w.byte(PLAIN);
    w.text(p.token);
  }
  const zai = p.zaiKey.match(ZAI);
  if (!p.zaiKey) w.byte(NONE);
  else if (zai) {
    w.byte(SHAPED);
    hexBytes(zai[1] ?? '').forEach((b) => w.byte(b));
    w.packed(zai[2] ?? '', ALNUM62);
  } else {
    w.byte(PLAIN);
    w.text(p.zaiKey);
  }
  return Uint8Array.from(w.bytes);
}

/** The fields back. Throws when the bytes aren't a packed setup code. */
export function unpack(bytes: Uint8Array): Packed {
  const r = new Reader(bytes);
  if (r.byte() !== FORMAT) throw new Error('unknown format');
  const domain = r.text();
  const listId = r.num();
  const tokenKind = r.byte();
  const token = tokenKind === SHAPED ? `pk_${r.num()}_${r.packed(UPPER36)}` : r.text();
  const zaiKind = r.byte();
  let zaiKey = '';
  if (zaiKind === SHAPED) {
    const hex = Array.from({ length: 16 }, () => r.byte().toString(16).padStart(2, '0')).join('');
    zaiKey = `${hex}.${r.packed(ALNUM62)}`;
  } else if (zaiKind === PLAIN) zaiKey = r.text();
  if (r.at !== bytes.length) throw new Error('extra bytes');
  return { domain, listId, token, zaiKey };
}
