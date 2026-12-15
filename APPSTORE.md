# Mac App Store listing: bid Pointer Review

> Last updated: 2026-12-15
>
> Everything App Store Connect asks for, ready to paste, page by page. The steps around it are in
> [docs/client-review.md](docs/client-review.md#mac-app-store). The bundle IDs are registered, and the app is
> created with its App Information, Pricing and Availability and App Privacy filled in as below (2026-12-15).
> App Privacy is published, the version is 1.0.0, and build 1 is uploaded, tested in TestFlight's internal group
> "bid team" and selected on the version page. The version page has its screenshots, texts, URLs, copyright,
> manual release and App Review Information, with the notes' setup code and ClickUp test login still to fill in
> (`[SETUP CODE]`, `[CLICKUP LOGIN] / [CLICKUP PASSWORD]`). Not submitted yet.

bid Pointer Review, the build for clients ([docs/client-review.md](docs/client-review.md)), is the
Pointer on the Mac App Store; the regular Pointer isn't. Safari only installs extensions that come
inside a Mac app, so it goes there as a small app, **bid Pointer Review**, whose window tells people to
turn the extension on in Safari's settings. The Xcode project is
[safari/bid Pointer Review/](safari/bid%20Pointer%20Review/).

## New app (Apps → + → New App)

Done on 2026-12-15 with the values below. The app's Apple ID is `6847588201`, so its App Store address will
be `https://apps.apple.com/app/id6847588201`.


- **Platforms:** macOS
- **Name:** bid Pointer Review. Shown on the App Store, at most 30 characters, and unique on the store: App Store Connect says so when the name is taken.
- **Primary language:** English (U.K.), as webpify's, matching the British spelling of BID's docs.
- **Bundle ID:** `agency.bid.pointer-review`. The extension inside it is `agency.bid.pointer-review.Extension`. Register both first: the list only offers registered IDs (docs/client-review.md, "App record"). Both are permanent: Safari keeps the client's setup code under the extension's ID.
- **SKU:** `bid-pointer-review`. Never shown to users.
- **User access:** Full Access.

## App Information

- **Subtitle:** Send website feedback to bid (28 characters; the limit is 30).
- **Category:** Productivity, as `LSApplicationCategoryType` in the Xcode project. Secondary: Business.
- **Content rights:** No, it does not contain, show, or access third-party content. (Pointer reads the client's own website when they point at it, but shows no third-party content of its own.)
- **Age rating:** answer every question with None or No. The rating comes out 4+.
- **Digital Services Act:** trader, set once for the whole account. It was done for webpify (its docs/public-release.md, "Prepare"); check it's complete under **Business → Agreements → Compliance**.

## Pricing and Availability

- **Price:** Free.
- **Availability:** all countries and regions except China mainland. There, App Store Connect requires an AI-generated content (AIGC) services declaration and a security assessment, which the Z.ai rewriting would need; bid's clients aren't there.
- **Distribution:** Public until Apple approves the unlisted request below, then Unlisted App. Clients get the link from bid with their setup code; without a code the extension does nothing, so it shouldn't turn up in search. Like its Chrome Web Store item.

## App Privacy

- **Privacy Policy URL:** `https://github.com/bidgrupa/bid-pointer/blob/main/PRIVACY-REVIEW.md`, the client build's own policy (also its `privacy.html`). Check that the link opens in a private window before submitting.
- **Data collection:** "Yes, we collect data from this app." The client's notes go to bid's ClickUp, where bid keeps them with the project's tasks, and to Z.ai when the setup code turns rewriting on.

Tick these data types. For **every one** of them the answers are the same: used for **App Functionality** only; **linked to the user's identity**: No (a task names the client's website, "the client (example.com)", never the person, and the setup code belongs to the client, not to someone); **used for tracking**: No.

| Apple's data type | What Pointer sends |
|---|---|
| User Content › Photos or Videos | The screenshot with the spot marked, or the screen recording |
| User Content › Other User Content | The note's text; the text of the element clicked and where it sits on the page |
| Browsing History | The address and title of the page the note is about (only on the client's own website) |
| Other Data | The browser and window size in the task's footer |

Leave everything else unticked: no contact info, location, financial, health, contacts list, emails, search history, identifiers, purchases, usage data, diagnostics or sensitive info. The ClickUp token and Z.ai key in the setup code are bid's, not the user's.

## Version page (macOS App → the version number)

**Version number:** App Store Connect starts the app at version 1.0. Change it to `1.0.0` before the first build is uploaded, so it matches the build's version (from `manifest.json`).

**Screenshots** (1 to 10, at 16:10: 1280×800, 1440×900, 2560×1600 or 2880×1800), in this order:

| Screenshot | Status | File |
|---|---|---|
| 1. Click what's wrong. Say why. | ✅ Uploaded 2026-12-15 | `store/safari/screenshot-1-note.png` |
| 2. Straight to bid's task list | ✅ Uploaded 2026-12-15 | `store/safari/screenshot-2-sent.png` |
| 3. Set up with one code | ✅ Uploaded 2026-12-15 | `store/safari/screenshot-3-setup-code.png` |
| 4. Clear notes, without trying | ✅ Uploaded 2026-12-15 | `store/safari/screenshot-4-rewrite.png` |

2560×1600, rendered by `pnpm screenshots:safari` (`store/safari/src/`) after `pnpm build:client`: the real client build, connected as a client's would be, on the made-up hotel's site, in a drawn Safari window. Chrome (or Chrome for Testing, with `CHROME` set to it) only takes the pictures. They show Safari's toolbar, not Chrome's: Apple reads another browser's interface in a Mac app's screenshots as the wrong product. Render them again after a change to what they show.

**Promotional text** (can be changed without a new version; 125 characters, the limit is 170)

```
Point at anything on your website and say what's wrong. bid's team gets it as a task with a marked-up screenshot of the page.
```

**Description** (1,427 characters; the limit is 4,000)

```
bid Pointer Review is how bid's clients send feedback on their website while bid works on it. It's a Safari extension: this app installs it, and you turn it on in Safari's settings.

On your website, click Pointer, click the thing that's wrong, and type what's wrong. bid's team gets it as a task with your note, a screenshot with the spot marked, the page's address, and your browser and window size. For a glitch a screenshot can't show, record the screen instead.

It works with a setup code from bid, made for your website. The code decides where Pointer runs (your website and its subdomains, nowhere else) and which of bid's projects your notes go to. Without a code, Pointer does nothing.

How to start:
1. Open the bid Pointer Review app once and click "Quit and Open Safari Settings…". In Safari's Extensions settings, tick bid Pointer Review.
2. Its settings page opens. Paste the setup code bid sent you and press Connect.
3. Open your website and allow bid Pointer Review there when Safari asks. Pointer appears in the bottom-right corner of the page.

Privacy: Pointer runs only on your website, and sends a note only when you send it: to bid's task list for your project, and, if your setup code turns rewriting on, the note's text to Z.ai, to tidy it into a short title and a few points. Tasks don't name you. No analytics, no tracking.

Made by bid, a web agency. Questions: https://bid.agency/kontaktirajte-nas
```

**Keywords** (91 characters; the limit is 100). No other companies' names: Apple reads them there as keyword stuffing (guideline 2.3.7).

```
feedback,website,review,bug,report,screenshot,annotate,markup,agency,client,staging,qa,note
```

- **Support URL:** `https://bid.agency/kontaktirajte-nas`, as on the Chrome Web Store.
- **Marketing URL:** `https://bid.agency`
- **Copyright:** `2026 B.I.D. Grupa d.o.o.`, as webpify's. Also the app's `NSHumanReadableCopyright` in the Xcode project.
- **What's New in This Version** (from the second version on): what changed for clients, in a sentence or two.

## App Review Information

- **Sign-in required:** No. The extension needs a setup code, not an account; the notes give one.
- **Contact:** first and last name, phone and email of whoever answers Apple's questions: the same as webpify's (copied from its version page on 2026-12-15). Only the reviewers see them, so they stay out of this repository.
- **Setup code for the reviewers:** for bid.agency, sending to ClickUp list `901423422167` ("List", in the DEVELOPMENT space), with rewriting on. bid.agency rather than the demo site, by choice on 2026-12-15; a code for the demo site would be `pnpm client:key bidgrupa.github.io --list=<list>`. Whoever has it can post to that list, so it goes in App Store Connect only.
- **Notes** (paste as plain text, with the setup code and the test account filled in; for 1.0.0 they're pasted with the placeholders `[SETUP CODE]` and `[CLICKUP LOGIN] / [CLICKUP PASSWORD]` for those, to be replaced in App Store Connect, never here):

```
bid Pointer Review is a Safari extension; this app installs it. bid, a web agency, gives it to its clients to send feedback on the websites bid builds for them. It works only with a setup code from bid, which limits it to the client's website and sends the client's notes to their project in bid's ClickUp. The code below is for our own website, bid.agency, and sends to a test list in our ClickUp with nothing real in it.

Setup code: ⬜ PTRK1.…

1. Open the bid Pointer Review app and click "Quit and Open Safari Settings…". In Safari's Extensions settings, tick bid Pointer Review. Its settings page opens in Safari (if it doesn't, click Settings next to bid Pointer Review in Safari's Extensions settings).
2. Paste the setup code and press Connect. The page lists what Pointer sends and where; connecting is the user's agreement to it. It then says "Connected to List", the test list's name.
3. In Safari, open our website https://bid.agency/. Click the bid Pointer Review button in Safari's toolbar and allow it on this website when Safari asks. Pointer appears in the bottom-right corner.
4. Click "Pointer", then click something on the page, e.g. a heading or a button. Type a note and press Return. Pointer confirms that the task was sent.
5. Optional: "Record screen" under the note records the Safari window instead of taking a screenshot.
6. Optional: in the settings, "Test rewrite" shows Z.ai turning a made-up sample note into a short title and a few points.

To see the tasks your notes created, sign in at https://app.clickup.com with this test account (the extension itself doesn't need it): ⬜ login / ⬜ password. They're in the list "List", in the space "DEVELOPMENT".

Website access: the extension asks for access to all websites because each client's website can be on any domain, and it's only known from the client's setup code. Safari still asks the user before the extension can use each site, and the user can limit it in Safari's settings. On any other site, only a small script runs: it compares the address with the one in the setup code and stops, and nothing leaves the Mac.

Data and AI: the extension has no server of its own. It sends a note only when the user sends it, to bid's ClickUp, and only after the user has connected on the settings page, which lists what goes where. If the setup code turns rewriting on, the note's text (never screenshots or recordings) also goes to Z.ai to tidy it; the settings page says so before the user connects, and shows whether it's on.

bid Pointer Review is intended for unlisted distribution: only bid's clients can use it, with a setup code from bid, and we will request unlisted distribution after submitting.
```

## Build

- **Export compliance:** the Xcode project sets `ITSAppUsesNonExemptEncryption` to NO, so App Store Connect doesn't ask. If it does ask for a build: "None of the algorithms mentioned above". Its only encryption is HTTPS, done by Safari, and the setup code's AES-GCM, done with Safari's Web Crypto: both are the operating system's, which is exempt.

## Unlisted app request

File it right after submitting a version for review, at <https://developer.apple.com/contact/request/unlisted-app/>. For the description of the app and its audience:

```
bid Pointer Review is a Safari extension made by BID grupa, a web agency, for its clients. While BID builds or updates a client's website, the client's team uses it to report problems on that website: each report becomes a task in the client's project at BID. It works only with a setup code that BID gives each client, limited to that client's website, so it's of no use to the general public. We'd like it to be available by direct link only, which BID sends to each client with their setup code. It is distributed the same way, unlisted, on the Chrome Web Store.
```

## Version history

| Version | Build | Date | Changes | Status |
|---|---|---|---|---|
| 1.0.0 | 1 | 2026-12-15 | First Mac App Store version. | Tested in TestFlight; not submitted |

## Review notes

### Known limitations
- It does nothing without a setup code from bid, and works only on the website in the code.
- Safari has no page for changing an extension's shortcut, so Option+Shift+P stays as it is.
- Tested so far: the Xcode project builds and archives in Xcode 27.2, signed with BID's team, with both bundle IDs, the version, the category and the icon as listed here. Build 1 installed from TestFlight works in Safari (2026-12-15).

### Risks in review
- **Guideline 4.4.2** asks Safari extensions not to claim access to more websites than they need. Pointer asks for all sites, because each client's site is only known from their code (the review notes say so, and Safari asks per site anyway). If Apple rejects it for this, the way out is to make site access optional and ask for the one site when the client connects. That's a change to the extension, not to this listing.
- **Guideline 5.1.2(i)** wants personal data sent to a third-party AI disclosed and agreed to first. The settings page lists what goes to Z.ai before the client connects, and connecting is the agreement; the review notes point at it.
- **An app for one company's clients.** Apple may ask why this isn't a Custom App through Apple Business Manager. The answer: bid's clients are many small companies, most without Apple Business Manager, and unlisted distribution is meant for apps like this, for specific organisations.

### Rejection history
None yet.
