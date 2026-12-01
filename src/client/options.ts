/**
 * The client build's settings page (shared/client.ts): a setup code (shared/activation.ts) and
 * nothing to set by hand. Connect opens the code, checks with ClickUp that its token works and
 * reaches its list, and stores it all; then the page says which project Pointer is connected to.
 * Nothing the code holds is shown, the Z.ai key included: Test rewrite only shows that Z.ai
 * answers. Connecting counts as the OK on what Pointer sends, which the page lists.
 */
import { fetchList, whoAmI } from '../background/clickup';
import { getSettings, patchSettings } from '../background/settings';
import { decodeActivation } from '../shared/activation';
import type { Settings } from '../shared/types';
import { $, errMsg, setStatus } from '../options/dom';
import { testRewrite } from '../options/zaitest';

const connected = (s: Settings) => Boolean(s.clickupToken && s.clientProject);

/** A project's own name, without the list: "Client › Development" → "Client". */
const projectName = (label: string) => label.split('›')[0]?.trim() || label;

/** The form, or "Connected to …" with the rewrite section; `changing` while the form replaces a code that works. */
function render(s: Settings, changing = false) {
  const on = connected(s) && !changing;
  $('activateForm').hidden = on;
  $('activeDone').hidden = !on;
  $('activateCancel').hidden = !changing;
  if (s.clientDomain) {
    document.querySelectorAll('.js-site').forEach((el) => (el.textContent = s.clientDomain));
    const open = $<HTMLAnchorElement>('openSite');
    open.href = `https://${s.clientDomain}/`;
    open.textContent = `Open ${s.clientDomain}`;
  }
  $('projectName').textContent = s.clientProject ? projectName(s.clientProject.label) : '';

  const zai = Boolean(s.zaiKey.trim());
  $('zaiGroup').hidden = !connected(s);
  $('zaiState').textContent = zai ? 'On: your notes are rewritten before they go to bid.' : 'Off: your notes go to bid as you wrote them.';
  $('zaiTest').hidden = !zai;
  // before a code is in, the list says everything a code may turn on
  $('consentZai').hidden = connected(s) && !zai;
}

/** Why ClickUp turned the code away, in the client's words. */
function clickUpProblem(e: unknown): string {
  if (e instanceof TypeError) return "Couldn't reach ClickUp to check the code. Check your connection and try again.";
  if (/^ClickUp 401/.test(errMsg(e))) return 'This code has stopped working. Ask bid for a new one.';
  return `ClickUp couldn't check the code (${errMsg(e)}). Try again in a moment.`;
}

async function connect() {
  const input = $<HTMLTextAreaElement>('activationKey');
  const button = $<HTMLButtonElement>('activate');
  if (!input.value.trim()) return setStatus('activationStatus', 'Paste the setup code bid sent you first.', 'bad');
  button.disabled = true;
  setStatus('activationStatus', 'Checking the code…');
  try {
    const code = await decodeActivation(input.value);
    const user = await whoAmI(code.clickupToken).catch((err: unknown) => {
      throw new Error(clickUpProblem(err));
    });
    const list = await fetchList(code.clickupToken, code.listId).catch((err: unknown) => {
      throw new Error(/^ClickUp (401|403|404)/.test(errMsg(err)) ? "This code's ClickUp project can't be reached. Ask bid to check it." : clickUpProblem(err));
    });
    const { domain, clickupToken, zaiKey } = code;
    const s = await patchSettings({
      clickupToken,
      zaiKey,
      clickupUser: user,
      spaceId: list.spaceId,
      clientDomain: domain,
      clientProject: list.project,
      consentAt: new Date().toISOString(),
    });
    input.value = '';
    setStatus('activationStatus', '');
    setStatus('zaiStatus', '');
    $('zaiSample').hidden = true;
    render(s);
  } catch (err) {
    setStatus('activationStatus', errMsg(err), 'bad');
  } finally {
    button.disabled = false;
  }
}

async function shortcutHint() {
  const commands = await chrome.commands.getAll().catch(() => []);
  const keys = commands.find((c) => c.name === 'toggle-point-mode')?.shortcut ?? '';
  $('shortcutHint').textContent = keys ? `, or press ${keys}` : '';
}

async function main() {
  const s = await getSettings();
  render(s);
  void shortcutHint();

  const input = $<HTMLTextAreaElement>('activationKey');
  $('activate').addEventListener('click', () => void connect());
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
      ev.preventDefault();
      void connect();
    }
  });
  $('changeKey').addEventListener('click', async () => {
    render(await getSettings(), true);
    input.focus();
  });
  $('activateCancel').addEventListener('click', async () => {
    input.value = '';
    setStatus('activationStatus', '');
    render(await getSettings());
  });
  // the Z.ai key is read for the test only, and never put on the page
  $('testZai').addEventListener('click', async () => void testRewrite((await getSettings()).zaiKey.trim()));
  if (!connected(s)) input.focus();
}

void main();
