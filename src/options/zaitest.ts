/**
 * "Test rewrite": rewrites a sample note with a Z.ai key and shows the result, so anyone can see
 * that Z.ai answers. The regular settings page tests the key in its field; the client build's
 * (src/client) tests the key from its setup code, which it never shows. Both pages have the
 * button `testZai`, the status line `zaiStatus` and the result box `zaiSample`.
 */
import { rewrite } from '../background/zai';
import type { RewriteContext } from '../shared/types';
import { $, errMsg, esc, setStatus } from './dom';

/** A typical quick note, typo and all. */
const SAMPLE: RewriteContext = {
  note: 'book btn goes over the heading on phone, shud be under it',
  block: { name: 'Hero', id: '4821', source: 'debug-span' },
  element: { selector: 'section > div > button.btn-primary', text: 'Book now' },
  page: {
    url: 'https://staging.example.com/rooms/superior',
    host: 'staging.example.com',
    path: '/rooms/superior',
    title: 'Superior room',
    environment: 'staging',
    projectKey: 'example.com',
    repoLabel: 'example.com',
    slugCandidates: [],
  },
  projectLabel: 'Example Hotel',
};

export async function testRewrite(key: string) {
  const btn = $<HTMLButtonElement>('testZai');
  btn.disabled = true;
  setStatus('zaiStatus', 'Rewriting a sample note…');
  $('zaiSample').hidden = true;
  const t0 = performance.now();
  try {
    const p = await rewrite(key, SAMPLE);
    const ms = Math.round(performance.now() - t0);
    if (!p) return setStatus('zaiStatus', `The reply wasn't usable JSON (${ms} ms).`, 'bad');
    setStatus('zaiStatus', `Rewritten in ${ms} ms.`, 'ok');
    const box = $('zaiSample');
    box.innerHTML = `<p class="help">“${esc(SAMPLE.note)}” became:</p><b>${esc(p.title)}</b><ul>${p.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`;
    box.hidden = false;
  } catch (e) {
    setStatus('zaiStatus', errMsg(e), 'bad');
  } finally {
    btn.disabled = false;
  }
}
