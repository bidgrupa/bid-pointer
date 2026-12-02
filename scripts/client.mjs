// The client build, "bid Pointer Review" (docs/client-review.md): one extension for every client,
// set up by an activation key. What it changes in the manifest and the bundle, and where it's built.
import { resolve } from 'node:path';

export const CLIENT_NAME = 'bid Pointer Review';

/** The three build folders, beside the regular dist/, dist-firefox/ and dist-safari/. */
export const CLIENT_DIRS = { chrome: 'dist-client', firefox: 'dist-client-firefox', safari: 'dist-client-safari' };

/** Its Firefox add-on id, apart from the regular Pointer's. */
export const CLIENT_GECKO_ID = 'pointer-review@bid.hr';

/** Its privacy policy, rendered into privacy.html: what it sends differs from the regular Pointer's. */
export const CLIENT_PRIVACY = 'PRIVACY-REVIEW.md';

/** Its icons (scripts/make-icons.mjs): the Pointer pin, so it doesn't look like the regular Pointer. */
const CLIENT_ICONS = { 16: 'icons/review/16.png', 48: 'icons/review/48.png', 128: 'icons/review/128.png' };

/**
 * The Chrome manifest for the client build, which the Firefox and Safari ones are then made from:
 * its own name and icons, no pinned `key` (so its extension id is its own and it installs beside
 * the regular Pointer), and no Gmail or HubSpot. The page script still runs everywhere, as the
 * client's site is only known from the key; it starts Pointer there alone. Host access stays
 * <all_urls>: screenshots (tabs.captureVisibleTab) need it, or a toolbar click, in Chrome and
 * Firefox alike. No unlimitedStorage: only page tasks keep screenshots in storage, and clients
 * have none.
 */
export function clientManifest(chrome) {
  const { key, ...rest } = chrome;
  return {
    ...rest,
    name: CLIENT_NAME,
    description: "Review your website with bid: click anything, say what's wrong, and bid gets it as a task with a screenshot.",
    icons: CLIENT_ICONS,
    action: { default_title: `${CLIENT_NAME} (Alt+Shift+P)` },
    content_scripts: chrome.content_scripts.filter((c) => c.js.includes('detector.js')),
    permissions: chrome.permissions.filter((p) => p !== 'unlimitedStorage'),
  };
}

/**
 * Modules the client build swaps for stand-ins (src/client/stubs), so it carries nothing of bid's
 * own: no project aliases, no pre-1.0 setup (bid's ClickUp ids), no Send to ClickUp routing.
 * Everything specific to a client comes from its setup code.
 */
const STUBS = new Map(
  [
    ['src/data/projects.json', 'src/client/stubs/projects.json'],
    ['src/background/migrate', 'src/client/stubs/migrate.ts'],
    ['src/background/email', 'src/client/stubs/email.ts'],
  ].map(([from, to]) => [resolve(from), resolve(to)]),
);

export const clientStubs = {
  name: 'client-stubs',
  setup(build) {
    build.onResolve({ filter: /^\.{1,2}\// }, (args) => {
      const to = STUBS.get(resolve(args.resolveDir, args.path).replace(/\.ts$/, ''));
      return to ? { path: to } : undefined;
    });
  },
};
