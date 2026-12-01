/**
 * The background's half of the client build (shared/client.ts): Pointer works only on the site the
 * activation key is for, sends only to the list in the key, and has no Send to ClickUp (Gmail,
 * HubSpot) and no SEO check. In the regular build none of this is called.
 */
import { CLIENT_BUILD, onClientSite } from '../shared/client';
import type { Msg, ProjectsResponse, Settings } from '../shared/types';
import { getSettings } from './settings';

const NOT_IN_CLIENT = /^pointer:(email-|fetch-file$|seo-)/;

/** Why a message is turned away, or null to handle it. Pointer's own pages (the settings) may send anything they send. */
export async function clientRefusal(msg: Msg, sender: chrome.runtime.MessageSender): Promise<string | null> {
  if (!CLIENT_BUILD) return null;
  if (NOT_IN_CLIENT.test(msg.type)) return "This Pointer doesn't do that.";
  if (sender.url?.startsWith(chrome.runtime.getURL(''))) return null;
  const { clientDomain } = await getSettings();
  return onClientSite(clientDomain, sender.tab?.url ?? sender.url) ? null : 'This Pointer works only on the site its setup code is for.';
}

/** Whether the toolbar button and the shortcut may start Pointer on a tab. */
export async function mayStartOn(tabId: number): Promise<boolean> {
  if (!CLIENT_BUILD) return true;
  const [tab, s] = await Promise.all([chrome.tabs.get(tabId).catch(() => null), getSettings()]);
  return onClientSite(s.clientDomain, tab?.url);
}

/** The notes' one project: the list in the key, as ClickUp named it when the key went in. */
export const clientProjects = (s: Settings): ProjectsResponse =>
  s.clientProject ? { all: [s.clientProject], suggested: [], best: s.clientProject } : { all: [], suggested: [], best: null, error: 'Connect Pointer with your setup code first' };
