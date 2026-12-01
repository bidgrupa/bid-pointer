/**
 * "Rewrite with AI": the optional Z.ai key. With one, notes are rewritten into a short title and
 * a few bullets, and Send to ClickUp splits emails into tasks; without one, notes go as written.
 */
import { getSettings } from '../background/settings';
import { ZAI_MODEL } from '../background/zai';
import { $, bindField, setStatus } from './dom';
import { testRewrite } from './zaitest';

function renderState(key: string) {
  $('zaiState').textContent = key
    ? 'On: notes are rewritten before they go to ClickUp.'
    : 'Off: notes go to ClickUp as you wrote them, and Send to ClickUp makes one task per email.';
}

export async function wireRewrite() {
  await bindField('zaiKey', 'text');
  $('zaiModel').textContent = ZAI_MODEL;
  renderState((await getSettings()).zaiKey.trim());
  $('zaiKey').addEventListener('change', () => renderState($<HTMLInputElement>('zaiKey').value.trim()));

  $('testZai').addEventListener('click', () => {
    const key = $<HTMLInputElement>('zaiKey').value.trim();
    if (!key) return setStatus('zaiStatus', 'Paste a Z.ai key first.', 'bad');
    void testRewrite(key);
  });
}
