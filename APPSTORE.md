# Mac App Store listing: bid Pointer

> Last updated: 2026-12-15
>
> Everything App Store Connect asks for, ready to paste, page by page. The steps around it are in
> [docs/public-release.md](docs/public-release.md#mac-app-store-safari). Not submitted yet.

Safari only installs extensions that come inside a Mac app, so Pointer goes on the Mac App Store as a
small app, **bid Pointer**, whose window tells people to turn the extension on in Safari's settings.
The Xcode project is [safari/bid Pointer/](safari/bid%20Pointer/).

## New app (Apps → + → New App)

- **Platforms:** macOS
- **Name:** bid Pointer. Shown on the App Store, at most 30 characters, and unique on the store: App Store Connect says so when the name is taken.
- **Primary language:** English (U.K.), as webpify's, matching the British spelling of BID's docs.
- **Bundle ID:** `agency.bid.pointer`. The extension inside it is `agency.bid.pointer.Extension`. Xcode registers both the first time it signs the project (docs/public-release.md, "The Xcode project"). Both are permanent: Safari keeps Pointer's settings under the extension's ID.
- **SKU:** `bid-pointer`. Never shown to users.
- **User access:** Full Access.

## App Information

- **Subtitle:** Website feedback into tasks (27 characters; the limit is 30). No ClickUp in the subtitle or keywords: Apple reads other companies' names there as keyword stuffing (guideline 2.3.7). The description may name them, because Pointer works with them.
- **Category:** Productivity, as `LSApplicationCategoryType` in the Xcode project. Secondary: Developer Tools.
- **Content rights:** No, it does not contain, show, or access third-party content. (Pointer reads the pages the user points at, but shows no third-party content of its own.)
- **Age rating:** answer every question with None or No. The rating comes out 4+.
- **Digital Services Act:** trader, set once for the whole account. It was done for webpify (its docs/public-release.md, "Prepare"); check it's complete under **Business → Agreements → Compliance**.

## Pricing and Availability

- **Price:** Free.
- **Availability:** all countries and regions.
- **Distribution:** Public until Apple approves the unlisted request below, then Unlisted App. Unlisted, like the Chrome Web Store listing: only people with the link find it, and the App Store installs updates.

## App Privacy

- **Privacy Policy URL:** `https://github.com/bidgrupa/bid-pointer/blob/main/PRIVACY.md`. Check that the link opens in a private window before submitting.
- **Data collection:** "Yes, we collect data from this app." For Apple, collecting means sending data off the device where it's kept longer than it takes to answer the request. BID never receives anything, but Pointer sends what the user chooses to their ClickUp workspace, which keeps it, and to Z.ai if they add a key. That matches what Pointer declares on the Chrome Web Store and addons.mozilla.org. Answering "No" would be the label App Review can find wrong.

Tick these data types. For **every one** of them the answers are the same: used for **App Functionality** only; **linked to the user's identity**: Yes (the task is created in their own ClickUp account, under their name); **used for tracking**: No.

| Apple's data type | What Pointer sends |
|---|---|
| Contact Info › Name | Names in the emails sent with Send to ClickUp; a HubSpot ticket's owner and contact |
| Contact Info › Email Address | The senders' addresses in those emails; the HubSpot contact's |
| User Content › Emails or Text Messages | The emails sent with Send to ClickUp: their text, images and files |
| User Content › Photos or Videos | The screenshot with the spot marked, or the screen recording |
| User Content › Other User Content | The note's text, the clicked element's text, the SEO findings and the page's tags and texts they're about, a HubSpot ticket's name and priority |
| Browsing History | The address and title of the page a note or SEO check is about |
| Other Data | The browser and window size in the task's footer |

Leave everything else unticked: no location, financial, health, contacts list, search history, identifiers, purchases, usage data, diagnostics or sensitive info. The ClickUp token and Z.ai key go only to their own services, to sign in, and Apple has no type for credentials.

## Version page (macOS App → the version number)

**Screenshots** (1 to 10, at 16:10: 1280×800, 1440×900, 2560×1600 or 2880×1800). Upload them in this order:

| Screenshot | Status | File |
|---|---|---|
| 1 | ✅ Usable | `store/chrome/screenshot-1-note.png` |
| 2 | ✅ Usable | `store/chrome/screenshot-2-page-task.png` |
| 3 | ✅ Usable | `store/chrome/screenshot-3-review.png` |
| 4 | ✅ Usable | `store/chrome/screenshot-4-seo.png` |
| 5 | ✅ Usable | `store/chrome/screenshot-5-settings.png` |

The Chrome Web Store screenshots are 1280×800 and show a generic browser window with macOS's window buttons, so they work here too, as they did for webpify. Their toolbar has a puzzle-piece extensions button, which Safari doesn't have; a render with Safari's toolbar would look more at home (optional, `store/chrome/src/frame.html`).

**Promotional text** (can be changed without a new version; 147 characters, the limit is 170)

```
Click what's wrong on a website and say why. Pointer turns it into a ClickUp task with a marked-up screenshot, the page's address and your browser.
```

**Description** (2,284 characters; the limit is 4,000)

```
Pointer turns website feedback into ClickUp tasks. It's a Safari extension: this app installs it, and you turn it on in Safari's settings.

Click Pointer on a page, click the thing that's wrong, and type what's wrong. Pointer creates a task in your ClickUp workspace with your note, a screenshot with the spot marked, the page's address, and your browser and window size, assigned to whoever you pick.

Made by bid, a web agency, for reviewing staging and live sites with clients and developers. It also does:

• Several notes, one task: collect notes on a page as numbered pins, then publish them together.
• Screen recordings, for the glitches a screenshot can't show.
• Comment Mode: a note about something that already has an open task goes on that task as a comment.
• SEO check: see the page the way Google reads it (whether it can be indexed, its title and description in a Google preview, languages, headings, image alt texts and share previews) and send what needs fixing as one task.
• Send to ClickUp in Gmail and HubSpot: turn a client's email into tasks, with its images and files attached.
• Optional AI rewriting: add your own Z.ai API key, and notes become a short title with clear bullets, and client emails are split into tasks.
• Setup codes: share your team's setup as one line of text. Everyone still connects ClickUp with their own token.

How to start:
1. Open the bid Pointer app once and click "Quit and Open Safari Settings…". In Safari's Extensions settings, tick bid Pointer.
2. Pointer's settings page opens. Agree to what Pointer sends, and connect ClickUp with your personal API token.
3. Let Pointer use the sites you review: in Safari's Extensions settings, select bid Pointer, click Edit Websites, and allow it. Pointer shows up by itself on the sites you list in its settings and on localhost; anywhere else, click its button in Safari's toolbar.

You need a ClickUp account: Pointer works with your personal API token. A Z.ai key is optional.

Privacy: Pointer has no server. It sends only what you choose to send, only to your own ClickUp workspace, and to Z.ai if you add a key, and only after you've agreed to it in Pointer's settings. No analytics, no tracking, nothing for bid.

Source code and support: https://github.com/bidgrupa/bid-pointer
```

**Keywords** (99 characters; the limit is 100)

```
feedback,bug,report,task,screenshot,annotate,markup,website,review,qa,staging,seo,agency,client,pin
```

- **Support URL:** `https://github.com/bidgrupa/bid-pointer/issues`
- **Marketing URL:** `https://github.com/bidgrupa/bid-pointer`
- **Copyright:** `2026 B.I.D. Grupa d.o.o.`, as webpify's. Also the app's `NSHumanReadableCopyright` in the Xcode project.
- **What's New in This Version** (from the second version on): the release commit's message body, as for addons.mozilla.org.

## App Review Information

- **Sign-in required:** Yes. **User name** and **Password**: the review test account's ClickUp login, the same one the other stores get ([docs/public-release.md](docs/public-release.md#before-the-first-store-submission)). Don't commit it.
- **Contact:** first and last name, phone and email of whoever answers Apple's questions, as for webpify. Only the reviewers see them.
- **Notes** (paste as plain text, with the token filled in):

```
bid Pointer is a Safari extension; this app installs it. It works with the user's own ClickUp account. The sign-in above is a ClickUp test account made for review, with nothing real in it. Its API token, to paste into Pointer: ⬜ pk_…

1. Open the bid Pointer app and click "Quit and Open Safari Settings…". In Safari's Extensions settings, tick bid Pointer. Pointer's settings page opens in Safari (if it doesn't, click Settings next to bid Pointer in Safari's Extensions settings).
2. Read what Pointer sends and where, and click "I agree".
3. Paste the token above into step 3. Pointer connects and picks the test workspace's only space, "Review", by itself.
4. Under "Setup code", paste this code and press "Use these settings". It adds the demo site to Pointer's sites (the code holds no token or key):
   PTR1.eJyrVipTsjLUUSpXsopWSspMSS8qLUjUS88syShN0svMV4rVUcpXsiopKk2tBQAmiA4Z
5. In Safari, open the demo site https://bidgrupa.github.io/bid-pointer/ (a made-up hotel). Click the bid Pointer button in Safari's toolbar and allow it on this website when Safari asks. Pointer appears in the bottom-right corner.
6. Click "Pointer", then click something on the page, e.g. the "Book a stay" button. The note names the page's section (SiteHeader). Choose the project "Hotel Pointer", type a note and press Return. A task with a marked-up screenshot appears in the test workspace (sign in at https://app.clickup.com with the account above to see it).
7. The "SEO" button next to Pointer checks the page; tick a finding and press Send.
8. Optional: in the settings, "Enable Page Specific Task" collects several notes on a page as numbered pins, published together as one task.

Website access: the extension asks for access to all websites because the sites people review (their own staging sites and their clients' sites) can be on any domain. Safari still asks the user before the extension can use each site, and the user can limit it in Safari's settings. On a site that isn't in Pointer's list, only a small script runs: it compares the address with the list and stops, and nothing leaves the Mac.

Data and AI: Pointer has no server and makes no requests to BID. It sends only what the user chooses to send, to the user's own ClickUp workspace, and only after the user agrees on Pointer's settings page, which lists what goes where. Rewriting notes with AI is optional and off by default: it needs the user's own Z.ai API key, the settings page says what is sent to Z.ai before the user adds one, and Pointer works fully without it.

Source code: https://github.com/bidgrupa/bid-pointer

bid Pointer is intended for unlisted distribution: it is used by BID grupa's employees and clients, and we will request unlisted distribution after submitting.
```

## Build

- **Export compliance:** the Xcode project sets `ITSAppUsesNonExemptEncryption` to NO, so App Store Connect doesn't ask. If it does ask for a build: "None of the algorithms mentioned above". Pointer's only encryption is HTTPS, done by Safari.

## Unlisted app request

File it right after submitting a version for review, at <https://developer.apple.com/contact/request/unlisted-app/>. For the description of the app and its audience:

```
bid Pointer is a Safari extension made by BID grupa, a web agency, for its employees and the clients whose websites BID builds. They use it to report problems on those websites while reviewing them: each report becomes a task in their own ClickUp workspace. It isn't meant for the general public, so we'd like it to be available by direct link only. It is distributed the same way, unlisted, on the Chrome Web Store, as is BID's other Safari extension, webpify.
```

## Version history

| Version | Build | Date | Changes | Status |
|---|---|---|---|---|
| 1.0.0 | 1 | | First Mac App Store version. | ⬜ Not submitted |

## Review notes

### Known limitations
- Tasks need a ClickUp account and a personal API token; there's no ClickUp sign-in (OAuth) yet.
- Pointer starts by itself only on localhost and the sites in its settings, and only where Safari lets it; anywhere else, from the toolbar.
- Safari has no page for changing an extension's shortcut, so Option+Shift+P stays as it is.
- Tested so far: the Xcode project builds and archives in Xcode 27.2 (signed to run locally, not with BID's team), with both bundle IDs, the version, the category and the icon as listed here. Not yet run from the app in Safari, signed with BID's team or uploaded.

### Risks in review
- **Guideline 4.4.2** asks Safari extensions not to claim access to more websites than they need. Pointer asks for all sites (the review notes say why, and Safari asks per site anyway). If Apple rejects it for this, the way out is webpify's: make the site access optional and ask for each site when the user adds it to Pointer's list. That's a change to the extension, not to this listing.
- **Guideline 5.1.2(i)** wants personal data sent to a third-party AI disclosed and agreed to first. Pointer's consent screen and settings say what goes to Z.ai before a key is added; the review notes point at it.

### Rejection history
None yet.
