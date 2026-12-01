/**
 * The client build, "bid Pointer Review" (docs/client-review.md): one extension for every client.
 * The client pastes an activation key (shared/activation.ts) that decides everything: the one site
 * Pointer works on, and the one ClickUp list (the client's project) notes go to. bid's
 * setup, its team and its other projects stay out of sight. `node build.mjs --client` sets
 * __POINTER_CLIENT__; the regular build has false there, so none of this does anything in it.
 */
import type { Settings } from './types';

// false too in bundles that don't define it, such as the unit tests' own
export const CLIENT_BUILD: boolean = typeof __POINTER_CLIENT__ !== 'undefined' && __POINTER_CLIENT__;

/** Tags a task gets besides Pointer's own: in the client build, so bid can tell clients' tasks apart. */
export const clientTags = (): string[] => (CLIENT_BUILD ? ['client-review'] : []);

/** True for the key's domain and its subdomains; nothing before a key is in. */
export function onClientHost(domain: string, hostname: string): boolean {
  if (!domain) return false;
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return host === domain || host.endsWith(`.${domain}`);
}

export function onClientSite(domain: string, url: string | undefined): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) && onClientHost(domain, u.hostname);
  } catch {
    return false;
  }
}

/**
 * The settings the client build fixes, whatever is stored: none of what's for bid's own people
 * (site list, footer credit, SEO check, coding-agent routing, page tasks, Comment Mode, the review).
 * No assignee either: a client's tasks go out unassigned, so whatever ClickUp does by default for
 * new tasks in that space (an automation that assigns them, say) decides who gets them.
 * The client's site isn't on the site list on purpose: the detector starts there anyway, and the
 * site keeps its normal environment (a live domain is Production).
 */
export const CLIENT_SETTINGS: Partial<Settings> = {
  assigneeId: '',
  assigneeName: '',
  sites: [],
  footerCredit: '',
  codingAgent: false,
  seoCheck: false,
  reviewBeforeSend: false,
  pageTask: false,
  commentMode: false,
};

/** Who a client's task says reported it, instead of the ClickUp account behind the key. */
export const clientReporter = (domain: string): string => `the client (${domain})`;
