import { CLIENT_BUILD, CLIENT_SETTINGS, clientReporter } from '../shared/client';
import type { Settings } from '../shared/types';

export const DEFAULT_SETTINGS: Settings = {
  zaiKey: '',
  clickupToken: '',
  clickupUser: null,
  assigneeId: '',
  assigneeName: '',
  spaceId: '',
  spaceName: '',
  codingAgent: false,
  sites: [],
  footerCredit: '',
  consentAt: '',
  reviewBeforeSend: false,
  pageTask: false,
  commentMode: false,
  seoCheck: true,
  clientDomain: '',
  clientProject: null,
  hostProjects: {},
  domainProjects: {},
  recent: [],
};

export async function getSettings(): Promise<Settings> {
  const { settings } = await chrome.storage.local.get('settings');
  // the client build's fixed settings win over anything stored
  return { ...DEFAULT_SETTINGS, ...((settings as Partial<Settings> | undefined) ?? {}), ...(CLIENT_BUILD ? CLIENT_SETTINGS : {}) };
}

export async function patchSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await chrome.storage.local.set({ settings: next });
  return next;
}

/** The person's Z.ai key; '' means notes go out as written. */
export const effectiveZaiKey = (s: Settings): string => s.zaiKey.trim();

/** Firefox asks at install whether the person agrees to what Pointer sends; other browsers have Pointer ask. */
export const NEEDS_CONSENT = __POINTER_BROWSER__ !== 'firefox';

/** What's still missing before Pointer can send anything, in the words the page shows. */
export function missingKeys(s: Settings): string[] {
  // the client build gets everything, the OK included, from its setup code (shared/activation.ts)
  if (CLIENT_BUILD) return s.clickupToken.trim() && s.clientProject ? [] : ['setup code'];
  const missing: string[] = [];
  if (NEEDS_CONSENT && !s.consentAt) missing.push('your OK on what Pointer sends');
  if (!s.clickupToken.trim()) missing.push('ClickUp token');
  else if (!s.spaceId.trim()) missing.push('ClickUp space');
  return missing;
}

/** Who a task says reported it: the ClickUp user behind the token, or in the client build, the client. */
export const reporterOf = (s: Settings): string | undefined =>
  CLIENT_BUILD ? clientReporter(s.clientDomain) : s.clickupUser?.username || s.clickupUser?.email || undefined;
