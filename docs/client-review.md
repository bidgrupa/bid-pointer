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
- **Safari:** from the Mac App Store ([below](#mac-app-store)), once it's there: open the link bid sends,
  **Get**, open the bid Pointer Review app once, **Quit and Open Safari Settings…**, tick bid Pointer
  Review. Until then, `bid-pointer-review-safari-<version>.zip` installs for a day with Safari's "Add
  Temporary Extension…", as for the regular Pointer (INSTALL.md).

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

## Mac App Store

Safari only installs extensions that come inside a Mac app, so bid Pointer Review goes on the Mac App
Store as a small app, **bid Pointer Review**, whose window tells people to turn the extension on in
Safari's settings. Xcode builds that app around `dist-client-safari/` (from `pnpm safari`), Apple's
cloud signing signs it, and it goes to App Store Connect, through TestFlight and then App Review.
Everything to paste is in [APPSTORE.md](../APPSTORE.md). It's the route webpify takes (its
docs/public-release.md, "Mac App Store"). The regular Pointer isn't on the Mac App Store.

Unlike Chrome and Firefox, every version is built and uploaded by hand on a Mac; the client release
workflow only checks that the Xcode project still packs every file of the build. Not tried end to end
yet: the project builds and archives in Xcode 27.2, and a development build signed with BID's team runs
in Safari from the app, but nothing has been uploaded.

### 1. Prepare (once)

Pointer Review goes on webpify's Apple team, so there's nothing to enrol in or pay for. Check:

1. **Apple Developer Program.** BID's team, B. I. D. Grupa d.o.o. (`QQ429R7PTV`), is a membership as an organisation ($99 a year, renewed by its Account Holder). It covers any number of apps.
2. **Roles.** In [App Store Connect](https://appstoreconnect.apple.com/) → **Users and Access**, whoever builds releases is an **Admin**: Admins can sign with the team's cloud-managed distribution certificates, and with a lower role uploads fail. Registering bundle IDs and creating the app record (section 3) need Admin or App Manager.
3. **Trader status** (Digital Services Act). **Business → Agreements → Compliance → Digital Services Act** shows the account as a verified trader. It's one setting for the whole account, so it's done if webpify's app went in first; if not, webpify's docs/public-release.md ("Mac App Store", "Prepare", step 5) says how. Without it, the app isn't offered in EU countries. The free-apps agreement is part of the program; a free app needs no other agreement, tax or bank details.
4. **Xcode.** On the Mac that builds releases: Xcode 27.2 or later from the Mac App Store. The project is in the format 27.2 introduced (section 2), which older versions may not open. Accept its licence once with `sudo xcodebuild -license`. Then **Xcode → Settings → Accounts → +** and sign in with an Apple Account that's an Admin in BID's team.
5. **A setup code for the reviewers.** The review test account from [docs/public-release.md](public-release.md#before-the-first-store-submission) ("Review test account": workspace "Pointer Review", list "Hotel Pointer"), and a code for the demo site that sends to that list, made with that account's token (and a Z.ai key, so reviewers see rewriting work):
   ```
   pnpm client:key bidgrupa.github.io --list=<the Hotel Pointer list's address>
   ```
   The code and the account's login go in App Store Connect's App Review Information only, never in the repository. The Chrome Web Store item's test instructions can use the same code.
6. **Demo page.** <https://bidgrupa.github.io/bid-pointer/> opens (docs/public-release.md, "Demo page").

### 2. The Xcode project (once; done)

The project is in the repository, at `safari/bid Pointer Review/bid Pointer Review.xcodeproj`. It was generated with Xcode 27.2 from the client build's Safari folder:
```bash
pnpm build:client
xcrun safari-web-extension-packager dist-client-safari --project-location safari \
  --app-name "bid Pointer Review" --bundle-identifier agency.bid.pointer-review \
  --swift --macos-only --no-open --no-prompt
```
Xcode 27.2 writes the project as `project.xcproj`, a readable text file, where earlier versions wrote `project.pbxproj` (webpify's, made with 27.1, has that). It refers to the files in `dist-client-safari/` (relative paths, no copies), so every build packs whatever the last client build made, and fails if `dist-client-safari/` is missing. The packager warns that Safari doesn't support `open_in_tab`. Ignore it: it only changes how the settings page opens.

There are two targets, **bid Pointer Review** (the app) and **bid Pointer Review Extension**. Changed from what the packager made:
- **The app's bundle ID** = `agency.bid.pointer-review`, after the Firefox add-on id `pointer-review@bid.hr`. The packager makes `agency.bid.bid-Pointer-Review` out of the app's name, whatever `--bundle-identifier` says; the extension's, `agency.bid.pointer-review.Extension`, it gets right. Neither can change once the app is on the App Store, and `pnpm safari` refuses others.
- **Signing,** both targets: Team = B. I. D. Grupa d.o.o. (`QQ429R7PTV`), "Automatically manage signing" on, App Sandbox on (the Mac App Store requires it; the packager turns it on).
- **Version** = the manifest version (the packager puts 1.0), **Build** = 1, on both targets. App Store Connect flags an extension whose version differs from its app's. `pnpm safari` keeps both in step with `manifest.json` from now on.
- **Minimum Deployments** = macOS 12.0, for the project, so both targets share it. The packager set the app to the macOS the Xcode was made for (27.0), which keeps the app off every older Mac, and the extension to 12.0. macOS 12 is the oldest that runs Safari 17, the oldest Safari the build is made for (`strict_min_version` in `safariManifest()`, build.mjs). Safari before 26 hasn't been tried (the temporary install needs 26); if Safari 17 turns out not to work, raise both together.
- **App Category** = Productivity. Uploads to the Mac App Store are refused without one.
- `ITSAppUsesNonExemptEncryption` = NO in `bid Pointer Review/Info.plist`, so App Store Connect doesn't ask about encryption for every build, and `NSHumanReadableCopyright` = the copyright line from APPSTORE.md.
- **App icon:** `bid Pointer Review/AppIcon.icon`, an Icon Composer document (bid ink `#1d1c2c`, and the extension's pin in the gold gradient with its white dot as `Assets/mark.svg`, after `reviewIcon()` in scripts/make-icons.mjs), in place of the packager's asset-catalog icon, as webpify has. macOS 26 and later show an asset-catalog icon as a picture on a grey tile. Xcode renders flat copies of the Icon Composer one for older macOS and for the App Store. `bid Pointer Review/Resources/Icon.png`, the icon in the app's window, is rendered from it with Icon Composer's `ictool` (`xcrun ictool` is another tool of the same name, which refuses these options):
  ```bash
  R="safari/bid Pointer Review/bid Pointer Review"
  "/Applications/Xcode.app/Contents/Applications/Icon Composer.app/Contents/Executables/ictool" \
    "$R/AppIcon.icon" --export-image --output-file "$R/Resources/Icon.png" \
    --platform macOS --rendition Default --width 256 --height 256 --scale 2
  ```

**New files in the build.** The project names each top-level file of `dist-client-safari/` (folders such as `icons/` and `fonts/` go in whole), so a new file, such as a new entry point in build.mjs, would be left out of the app without a word. `pnpm safari`, and the client release workflow's "Check the Safari app project" step, stop when that happens and say how to add it.

**Trying it on a Mac:** sign in to Xcode with an Apple Account in BID's team (section 1), run `pnpm safari`, open the project, choose the **bid Pointer Review** scheme and **My Mac**, and **Product → Run**. The first run creates an Apple Development certificate in the login keychain if there isn't one yet; macOS asks for the keychain's password (normally the Mac's login password) when codesign first uses it, and **Always Allow** stops it asking again. The app opens and says the extension is off. Turn bid Pointer Review on in Safari's settings and go through the review notes in APPSTORE.md with the reviewers' setup code. Remove a copy loaded with "Add Temporary Extension" first.

A run like this signs with BID's team but doesn't register the bundle IDs with Apple: an app without special capabilities needs no provisioning profile to run on the Mac that built it (seen on 2026-12-15: the signed build has no profile). Section 3 registers them.

### 3. App record (once)

All three were done on 2026-12-15 (the app's Apple ID is `6847588201`); App Privacy's answers are published.

1. **Register the bundle IDs.** The New App form only offers registered ones. At [Certificates, Identifiers & Profiles → Identifiers](https://developer.apple.com/account/resources/identifiers/list) → **+** → **App IDs** → **App**: description `bid Pointer Review`, **Explicit** bundle ID `agency.bid.pointer-review`, no capabilities → **Continue → Register**. Then the same for `agency.bid.pointer-review.Extension` (description `bid Pointer Review Extension`).
2. App Store Connect → **Apps → + → New App**, with the platform, name, language, bundle ID and SKU from APPSTORE.md.
3. Fill in **App Information**, **Pricing and Availability** and **App Privacy** from APPSTORE.md. App Privacy's answers show on the App Store once they're published, so check them against PRIVACY-REVIEW.md first.

### 4. Build and upload (every version)

1. With the release's version in `manifest.json`, and the next build number:
   ```bash
   pnpm safari --build=2
   ```
   It builds the client build, checks that the project packs all of `dist-client-safari/`, and sets both targets' Version to the manifest's and their Build to the number given. Every upload needs a new Build: keep counting up (1, 2, 3, …) across versions and never start again at 1. The last one used is in APPSTORE.md's version history. Commit the project file before tagging `review-v<version>`, so the tag carries it.
2. Open `safari/bid Pointer Review/bid Pointer Review.xcodeproj` in Xcode. Destination **Any Mac**, then **Product → Archive**. The Organizer window opens with the archive.
3. **Distribute App → App Store Connect → Distribute.** Xcode signs the app with the team's cloud-managed Apple Distribution and Mac Installer Distribution certificates, checks it and uploads it. App Store Connect emails when the build has been processed, usually within half an hour.

   The same from the command line, as build 1 was uploaded (Xcode must be signed in to an Admin's Apple Account):
   ```bash
   P="safari/bid Pointer Review/bid Pointer Review.xcodeproj"
   A="$HOME/Library/Developer/Xcode/Archives/$(date +%F)/bid Pointer Review $(date '+%d.%m.%Y, %H.%M').xcarchive"
   xcodebuild -project "$P" -scheme "bid Pointer Review" -configuration Release \
     -destination 'generic/platform=macOS' -archivePath "$A" -allowProvisioningUpdates archive
   xcodebuild -exportArchive -archivePath "$A" -exportOptionsPlist ExportOptions.plist \
     -exportPath /tmp/bid-pointer-review-export -allowProvisioningUpdates
   ```
   with an `ExportOptions.plist` holding `method` = `app-store-connect`, `destination` = `upload`, `teamID` = `QQ429R7PTV`, `signingStyle` = `automatic` and `manageAppVersionAndBuildNumber` = NO, so the Build `pnpm safari` set is the one uploaded. The archive lands where Xcode's Organizer lists it.

### 5. TestFlight (every version)

1. App Store Connect → bid Pointer Review → **TestFlight**. The processed build is listed under macOS.
2. **Internal testing:** add BID colleagues who are App Store Connect users (up to 100) to the internal group **bid team** (made on 2026-12-15 with automatic distribution, so every uploaded build reaches it; that can't be changed later). They install the TestFlight app from the Mac App Store and get the build right away, without a review. A client can try a build early in an external group, which needs a Beta App Review first.
3. Install it, turn it on in Safari's settings, and go through APPSTORE.md's review notes with the reviewers' setup code. Then the things reviewers won't try: a real client's code on their staging site, a screen recording, and Change setup code. TestFlight builds expire after 90 days.

### 6. First submission (by hand)

For 1.0.0, steps 1 to 4 were done on 2026-12-15, except the setup code and ClickUp test login in the notes of step 3. Screenshots can't be uploaded from Claude's in-app browser, which has no file upload: drag them from `store/safari/` onto the version page.

1. App Store Connect → bid Pointer Review → the macOS version: screenshots, promotional text, description, keywords, URLs and copyright from APPSTORE.md.
2. **Build:** select the build tested in TestFlight.
3. **App Review Information:** the contact, and the notes from APPSTORE.md with the setup code and the ClickUp test account filled in. The notes say the app is meant for unlisted distribution.
4. **App Store Version Release:** manual, so nothing is public before the unlisted request is answered.
5. **Add for Review → Submit for Review.** Reviews usually take a day or two. Apple emails the Account Holder and the review contact. If it's turned down, APPSTORE.md's "Risks in review" covers the likely reasons; answer in App Store Connect and add it to "Rejection history" there.
6. **Unlisted request:** right after submitting, send <https://developer.apple.com/contact/request/unlisted-app/> with the text from APPSTORE.md. Once approved, Pricing and Availability shows "Unlisted App", which then applies to every later version.
7. **Release** the approved version once it's unlisted. App Store Connect then shows the link, `https://apps.apple.com/app/bid-pointer-review/id<number>`:
   - Put the link in this page's Safari line (under "The build") and in the release notes in `.github/workflows/client-release.yml`.
   - Fill in the version history in APPSTORE.md.
   - From then on, send Safari clients the link with their setup code.

### 7. Updates

1. Build, upload and test the new version (sections 4 and 5).
2. App Store Connect → bid Pointer Review → **+** next to macOS App → the new version number. Fill in **What's New** and select the build.
3. Submit for review, then release it. The App Store updates installed copies automatically.

Things to know:
- **Version numbers only go up.** Every App Store version needs a higher Version than the last, and every upload a new Build.
- **A release can skip the Mac App Store.** Uploads are by hand, so a small fix may wait for the next version; `pnpm safari` brings the project up to whatever the manifest says when one does go.
- **Setup codes survive updates.** They're kept under the extension's bundle ID, `agency.bid.pointer-review.Extension`, which must never change.

### Without a Mac: App Store Connect's packager

App Store Connect can build and sign the app itself: **Users and Access → Xcode Cloud → Safari Web Extension Packager → Upload**, with `bid-pointer-review-safari-<v>.zip` from a client release. The build then appears in TestFlight, and everything from section 5 on is the same. Packaging uses Xcode Cloud time; membership includes 25 hours a month.

Not tried. It most likely makes the same default app as the command-line packager in section 2, so check in TestFlight before relying on it: the version (the packager puts 1.0), the app category, the minimum macOS and the app icon. It also leaves no project to adjust. The Xcode route above avoids all of that, so use this one only when no Mac is available.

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
| `safari/bid Pointer Review/` | The Mac app for the Mac App Store, an Xcode project that packs `dist-client-safari/` ([Mac App Store](#mac-app-store)). |
| `scripts/safari.mjs` | `pnpm safari`: builds, checks that the Xcode project packs every file of `dist-client-safari/`, sets its version and build number. The client release workflow runs the check. |
