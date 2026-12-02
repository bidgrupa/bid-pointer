# bid Pointer Review: Pointer for clients

**bid Pointer Review** is the one extension every client gets. The client installs it and pastes
a **setup code** from bid (an activation key: `PTRK1.…`). The code decides everything:

- **The site.** Pointer starts by itself on the key's domain and its subdomains, and nowhere else.
  The toolbar button and the shortcut do nothing on other sites.
- **The project.** Notes go to the one ClickUp list in the key: the client's project. The client
  can't pick another one, and never sees bid's team or other projects.
- **Everything else.** The ClickUp token that creates the tasks and the Z.ai key that tidies the
  notes. Neither is ever shown.

Pointer assigns a client's tasks to no one: whatever ClickUp does by default for new tasks in that
space decides who gets them. ClickUp has no default-assignee setting of its own; that's a space (or
list) automation, "When a task is created → assign to …". Without one, the tasks stay unassigned.

The settings page has only the setup code; once it's in, it says **Connected to <project>**, and has a
**Test rewrite** button that shows Z.ai answering, without ever showing the key. Then the list of what
Pointer sends; connecting counts as the client's OK on it. Nothing else can be set: no ClickUp
connection of their own, no project, assignee or site, no SEO check, page tasks, Comment Mode, remembered
projects or recent tasks. There's no Send to ClickUp (Gmail, HubSpot), no SEO check, and no
"Open in ClickUp" link (clients aren't in bid's ClickUp). A client's tasks say they were reported by
"the client (example.com)", not by the account behind the token, and are tagged `client-review`.
A live domain counts as Production.

It has its own name and extension id, so it installs beside the regular Pointer.

## A new client

No build needed: one build serves every client.

1. Find the client's list in ClickUp, the one their notes should go to (the project's Development
   list, say). Its address ends in the list's id: `https://app.clickup.com/<workspace>/v/li/<list id>`.
2. Make their key:

   ```
   pnpm client:key example.com --list=<the list's address or id>
   ```

   `--list` takes the list's address or just its id. The ClickUp token and the Z.ai key are read from
   `POINTER_CLICKUP_TOKEN` and `POINTER_ZAI_KEY`, or asked for without being shown, so they don't end
   up in the repo or a command line.

   It checks with ClickUp that the token works and can reach the list (it prints the list's name).
   Then it prints the code.
3. Send them the extension and, separately, the key.

On Connect, the extension checks with ClickUp again that the key's token reaches its list, and
refuses the key when it doesn't.

## The build

```
pnpm build:client    # dist-client/ (Chrome, Edge), dist-client-firefox/, dist-client-safari/,
                     # zipped in release/bid-pointer-review-*
pnpm smoke:client    # installs it in Chrome and walks through two made-up clients' keys and sites
                     # (ClickUp and Z.ai mocked)
```

**Releases on GitHub:** push a tag `review-v<version>` (the version in manifest.json, e.g.
`review-v1.0.0`). The [Client release workflow](../.github/workflows/client-release.yml) typechecks,
tests, builds and publishes the three files as a GitHub release, and submits nothing to any store (the
regular Pointer's `v*` tags do that). "Run workflow" on the Actions tab builds them without publishing.

- **Chrome, Edge:** unzip `bid-pointer-review-chrome-<version>.zip`, open `chrome://extensions` (or
  `edge://extensions`), turn on Developer mode, Load unpacked, choose the folder. For a smoother install
  and automatic updates, publish it as an unlisted Chrome Web Store item instead (same steps as the
  regular Pointer, CHROMEWEBSTORE.md).
- **Firefox:** Firefox only installs signed add-ons. Sign it as unlisted (its add-on id is
  `pointer-review@bid.hr`) and send the signed `.xpi`:
  `pnpm dlx web-ext@10 sign --source-dir dist-client-firefox --channel unlisted --artifacts-dir web-ext-artifacts`
- **Safari:** as for the regular Pointer (INSTALL.md).

The settings page opens by itself after installing. The client pastes the code and presses Connect.
**Change setup code** takes another one, for instance with a new token, another list or another site.

## Chrome Web Store

bid Pointer Review is its own store item, apart from the regular Pointer: upload
`release/bid-pointer-review-chrome-<version>.zip`. Most of [CHROMEWEBSTORE.md](../CHROMEWEBSTORE.md)
applies; where it differs:

- **Visibility:** Unlisted. Without a setup code it does nothing, so it shouldn't turn up in search.
  Clients get the link from bid.
- **Category:** Productivity › Workflow & Planning. **Homepage:** `https://bid.agency`.
  **Support:** `https://bid.agency/kontaktirajte-nas`.
- **Privacy policy:** `https://github.com/bidgrupa/bid-pointer/blob/main/PRIVACY-REVIEW.md`. It's
  the client build's own ([PRIVACY-REVIEW.md](../PRIVACY-REVIEW.md), also its `privacy.html`): its
  notes go to bid, not to the user's own ClickUp.
- **Permissions:** `storage`, `activeTab`, `scripting` and `<all_urls>`, justified as for the regular
  Pointer. For `<all_urls>`: each client's site is only known from their setup code; anywhere else the
  page script compares the address with it and stops. No `unlimitedStorage` (no page tasks).
- **Data use:** website content (screenshots, recordings, the clicked element's text), web history (the
  page's address and title), user activity (which element was clicked, and where) and authentication
  information (the ClickUp token and Z.ai key in the code). No personal information: tasks name "the
  client (domain)".
- **Graphics:** in bid's Figma (bid - Lattice, page "graphic", section "Chrome Web Store: bid Pointer
  Review"): the icon, the small promo tile and five screenshots of the real extension on the made-up
  hotel site. The icon is the one `scripts/make-icons.mjs` draws (`icons/review/store-128.png`).
- **Test instructions:** a setup code for a site the reviewers can open, sending to a test list (never a
  client's project). The code goes in the dashboard only, never in the repository.

## What the key does and doesn't protect

The key is encrypted. Without the extension it's unreadable, so the token isn't exposed in the email
or chat the key travels through. Pointer never shows the token or the Z.ai key.

**It isn't a vault.** The extension has to open the key, and the browser then keeps the token and
sends it to ClickUp with every request. Anyone with the extension, a key and the browser's developer
tools can get the token out. Treat a key as the token itself, and limit what the token can reach:

- The list in the key decides where Pointer sends notes, but the token itself can reach whatever its
  ClickUp account can. Make keys with the token of an account that sees only the clients' projects (a
  guest), not a member's who sees all of bid's work. One guest per client limits each key to its project.
- To cut a client off, regenerate that account's token in ClickUp. Their key stops working at once.
  Make new codes (`pnpm client:key`) for anyone who should keep going; they paste theirs under Change
  setup code.

The same goes for the Z.ai key: give the clients their own, if Z.ai lets you, so it can be revoked alone.

## How it's built

`node build.mjs --client` sets `__POINTER_CLIENT__` (false in the regular build). Where the client
build differs:

| File | |
|---|---|
| `scripts/client.mjs` | The manifest changes: name and icons (`icons/review/`, drawn by `scripts/make-icons.mjs`), no `key`, no Gmail or HubSpot, no `unlimitedStorage`, its own Firefox id. The page script still runs everywhere, since the site is only known from the key, and starts Pointer on that site alone. Host access stays `<all_urls>`, because screenshots need it. |
| `PRIVACY-REVIEW.md` | Its privacy policy, rendered into its `privacy.html` instead of PRIVACY.md. Firefox's data declaration (`build.mjs`) leaves out emails and personal information. |
| `src/client/stubs/` | What the client build uses instead of bid's own data (`clientStubs` in `scripts/client.mjs`): no project aliases, no pre-1.0 setup with bid's ClickUp ids, no Send to ClickUp routing. Nothing specific ships in the client build; it all comes from the setup code. |
| `src/shared/activation.ts` | Activation keys: `PTRK1.` + AES-GCM. |
| `src/shared/client.ts` | The client build at run time: the fixed settings, where it may run, its tag and reporter. |
| `src/client/options.*` | The settings page with just the setup code; on Connect it checks the code's list with ClickUp (`fetchList` in `src/background/clickup.ts`), then names the project. Test rewrite is `src/options/zaitest.ts`, shared with the regular page. |
| `src/background/client.ts` | Turns away messages from other sites and features the client build doesn't have; keeps the toolbar button and shortcut to the site; the one project. |
| `src/background/settings.ts`, `index.ts` | Fixed settings, the reporter, no team list, the tag. |
| `src/content/view.ts`, `detector.ts` | Hidden pickers, no ClickUp link in the toast; starting on the key's site. |
