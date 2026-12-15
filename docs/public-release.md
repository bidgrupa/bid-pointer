# Public release: Chrome Web Store, addons.mozilla.org and the Mac App Store

Releases are GitHub releases ([RELEASING.md](../RELEASING.md)). This page covers putting Pointer in the
browser stores the first time, so anyone can install it with one click and get updates
automatically. It follows what webpify did (`github.com/bidgrupa/webpify`, docs/public-release.md),
including a public repository, so the GitHub link to PRIVACY.md is the privacy policy.

## Plan

| Browser | Channel | Why |
|---|---|---|
| Chrome, Edge | Chrome Web Store, **Unlisted** | Anyone with the link can install it (BID's people and clients), it doesn't show up in search, and updates install automatically. Edge users install from the same link. As for webpify. |
| Firefox, Zen | addons.mozilla.org, **listed** | AMO has no link-only option: an add-on is either listed (public, searchable) or self-distributed, which needs an update feed of bid's own for updates. Listed, as for webpify, gives one-click installs and automatic updates from AMO. The add-on ID `pointer@bid.hr` already exists with unlisted versions, so the copies colleagues have update from the listing and keep their settings. |
| Safari (Mac) | Mac App Store, **Unlisted** | Safari only installs extensions that come inside a signed Mac app. Unlisted works like the Chrome Web Store's: only people with the link find it, and the App Store installs updates. Apple grants it on request, once a version has been submitted for review; until then the app would be public. As for webpify. See [Mac App Store](#mac-app-store-safari). |

## Before the first store submission

- **Public repository.** The privacy policy is [PRIVACY.md](../PRIVACY.md) at `https://github.com/bidgrupa/bid-pointer/blob/main/PRIVACY.md`, which opens for reviewers only once the repository is public: see [Making the repository public](#making-the-repository-public). Every build also renders it into `privacy.html`, which Pointer links from its settings. The release workflow refuses to submit while PRIVACY.md has a TODO.
- **Review test account.** Reviewers can only get past Pointer's setup with a ClickUp token, so they get one of their own:
  1. Sign up at clickup.com with a BID address that isn't a person's (an alias such as `pointer-review@bid.agency`), on the free plan. Its API is enough: 100 requests a minute.
  2. Name the workspace "Pointer Review". Give it one space, "Review", holding one folderless list, "Hotel Pointer" (the demo site's hotel). Delete anything ClickUp adds on its own, so the space has just that list.
  3. Settings › Apps › API Token › Generate. Keep the login and the token in BID's password manager.
  4. The login and token go in the Chrome dashboard's Test instructions, in the `AMO_TEST_ACCOUNT` secret and in App Store Connect's App Review Information, never in the repository.

  Not a guest in BID's own workspace: the token goes to Google's, Mozilla's and Apple's reviewers (and to Mozilla again with every version), Pointer's person picker would show them BID's members, and their test tasks would land among real ones. A separate workspace has nothing to leak.
- **Demo page.** Reviewers try Pointer on [demo/index.html](../demo/index.html), a made-up hotel's staging site with four CMS blocks, published at <https://bidgrupa.github.io/bid-pointer/> by the **Demo page** workflow. Turn it on once: **Settings → Pages → Build and deployment → Source: GitHub Actions**, then run **Demo page** from the Actions tab (later it redeploys whenever `demo/` changes) and check that the address opens. The reviewers' instructions give them a setup code that adds that site to Pointer's sites, so Pointer starts there by itself; the code holds no token or key.
- **Listing text.** [CHROMEWEBSTORE.md](../CHROMEWEBSTORE.md) has the description, single purpose, permission justifications and data-use answers, ready to paste; [FIREFOXADDONS.md](../FIREFOXADDONS.md) the same for AMO, and [APPSTORE.md](../APPSTORE.md) for the Mac App Store.
- **Graphics.** The store icon is built (`icons/store-128.png`). Five 1280×800 screenshots and the 440×280 promo tile are in `store/chrome/`; `pnpm screenshots` renders them again after a UI change. The Mac App Store takes the same screenshots (16:10). Its app icon is an Icon Composer document in the Xcode project.
- **Licence.** Pointer is All Rights Reserved (`"license": "UNLICENSED"` in package.json, and [LICENSE](../LICENSE)) unless bid decides otherwise: the code is public to read, not to reuse. Nothing in it requires an open licence.
- **Accounts.** Pointer goes on webpify's store accounts, which already exist: webpify 0.3.1 went to both stores on 2026-10-14, and its release workflow has submitted since (0.5.0 on 2026-11-02). Nothing new to register or pay for:
  - the Chrome Web Store publisher, with its Google Cloud project and service account for the API. The publisher's name, contact email, trader declaration and members are shared: Pointer's listing shows the same ones as webpify's, and changing them changes both.
  - BID's addons.mozilla.org account and its API keys. The earlier, unlisted versions of `pointer@bid.hr` were signed from another account, which first makes BID's account an owner: see [Move the add-on to BID's account](#0-move-the-add-on-to-bids-account-once).
  - BID's Apple Developer Program team, B. I. D. Grupa d.o.o. (`QQ429R7PTV`), which signs webpify's Mac app. Its trader status (Digital Services Act) is set once for the whole account.
- **Secrets from webpify.** GitHub never shows a secret again once it's saved, so webpify's can't be copied from its repository. Each store says below where to get the values. If a bidgrupa organisation owner can do it, the simplest is to save them once as organisation secrets (**bidgrupa → Settings → Secrets and variables → Actions**) available to both repositories; a repository secret with the same name wins over an organisation one, so delete webpify's own copies when moving them.

## Making the repository public

The privacy policy, homepage and support links all point at the repository, so it goes public before
the first submission. Two things first:

1. **No personal data in it.** The test data used to hold a real HubSpot ticket (a client contact's
   name, phone and email, her request, a Google Sheet link) and colleagues' names. They're now made up
   (Lea Novak at Seaside Marketing, Tea and Leo Babić, the hotel "Lumen", ticket `#100200300400`).
   Keep it that way: fixtures copied from real pages get their names, addresses and links replaced
   before they're committed.
2. **No history.** The commits before the clean-up still contain that ticket, so the public repository
   starts from one fresh commit, and the old history stays private:
   1. On GitHub, rename this repository, e.g. to `bid-pointer-private` (**Settings → General**). It keeps
      its history and stays private.
   2. Create a new, empty, **public** repository `bidgrupa/bid-pointer` (no README or licence).
   3. From an up-to-date checkout of `main`, with everything committed:
      ```bash
      git checkout --orphan public
      git commit -m "bid Pointer 1.0.0"
      git remote add public https://github.com/bidgrupa/bid-pointer.git
      git push public public:main
      ```
   4. Clone the new repository and work there from now on. Its Actions secrets and variables start
      empty; add each when its store step says to (the AMO keys only after 1.0.0 is in by hand), and
      check that `https://github.com/bidgrupa/bid-pointer/blob/main/PRIVACY.md` opens in a private window.

   Done on 2026-11-09: `bidgrupa/bid-pointer-private` holds the old history, and the public
   repository starts at "bid Pointer 1.0.0".

   Rewriting the history in place (force-pushing `main`) isn't enough: GitHub keeps old commits
   reachable by their IDs and in pull requests until its support purges them.

The internal details that stay in the code are fine to publish: bid's ClickUp space and list IDs,
Mate's account ID (src/background/migrate.ts) and bid's client names as examples. No keys or tokens
were ever committed.

## Chrome Web Store

The first version goes in by hand. After that, the release workflow's `chrome-web-store` job submits every tagged release ([scripts/chrome-web-store.mjs](../scripts/chrome-web-store.mjs)), and Chrome updates installed copies within hours of Google approving it. Everything to paste is in [CHROMEWEBSTORE.md](../CHROMEWEBSTORE.md).

### 1. Prepare (once)

1. **Publisher.** Sign in to the [Developer Dashboard](https://chrome.google.com/webstore/devconsole) with the BID Google account that publishes webpify (or as one of its members). An account can only ever have one publisher, so Pointer goes in next to webpify; don't register another.
2. **Check the publisher settings** against "Developer info" in CHROMEWEBSTORE.md: name, verified contact email, trader declaration and members. They were set up for webpify, so this is a check, not a setup. If something differs, the dashboard's value is the one both listings show; change it only if it should change for webpify too.
3. **Package.** Make a release (RELEASING.md) and download its `bid-pointer-chrome-<v>.zip`. It has no `key`: the store gives the item its own ID.

### 2. First submission (by hand)

1. Dashboard → **Add new item** → upload the zip. Write down the item's 32-letter **item ID**.
2. **Store listing** tab: the description, category and language from CHROMEWEBSTORE.md, the store icon, the screenshots, the small promo tile, and the homepage and support URLs.
3. **Privacy** tab: the single purpose, a justification for each permission and for the host permission, remote code "No", the data-use boxes and certifications from CHROMEWEBSTORE.md, and the privacy policy URL.
4. **Distribution** tab: free, visibility **Unlisted**, all regions.
5. **Test instructions** tab: the test account's login, and the instructions from CHROMEWEBSTORE.md with its token filled in.
6. **Submit for review.** Leave automatic publishing after review on, or turn it off to publish by hand. Reviews take a few days, longer for a new item with access to all sites. Google emails the contact address.
7. **Once it's published**, the listing is at `https://chromewebstore.google.com/detail/<item ID>`:
   - Put the link in INSTALL.md and in the release notes in `.github/workflows/release.yml`.
   - Optionally put the item's public key (Package › View public key) in `manifest.json` as `key`, so unpacked development builds share the store's ID.
   - Colleagues with an unpacked copy switch over (INSTALL.md, "Switching from an unpacked copy"). The store copy has another extension ID, so its settings start empty; a setup code fills them in.

### 3. Updates on every release (once)

webpify's Google Cloud project, Chrome Web Store API and service account already do this for webpify, and the service account publishes for the whole publisher, Pointer included (a publisher has one). So nothing new in Google Cloud or the dashboard; Pointer's repository only needs the same values:

1. **The service account's key.** Use the JSON key file saved when webpify was set up, if BID kept it (e.g. in the password manager). If not, make a second key for the same service account: [Google Cloud console](https://console.cloud.google.com/) → webpify's publishing project → **IAM & Admin → Service accounts** → the one listed in the dashboard's **Account** section → **Keys → Add key → Create new key → JSON**. webpify's key keeps working. The file downloads once.
2. **GitHub.** Repository **Settings → Secrets and variables → Actions** (or the organisation secrets above):
   - Secret `CWS_SERVICE_ACCOUNT`: the whole JSON key file. Delete the downloaded file afterwards.
   - Variable `CWS_PUBLISHER_ID`: the same as webpify's (variables, unlike secrets, can be read in webpify's repository settings; also Dashboard › Settings).
   - Variable `CWS_ITEM_ID`: Pointer's own, from step 2.1.
   - Optional variable `CWS_PUBLISH_TYPE` = `STAGED_PUBLISH`: approved versions then wait until someone publishes them in the dashboard.

From the next tag on, the job uploads the release's Chrome zip and submits it for review. It's skipped while `CWS_ITEM_ID` isn't set. Things to know:
- **Versions only go up.** The store refuses a package whose version isn't higher than the last one uploaded.
- **A newer release replaces one still in review.** The job cancels the older submission and submits the new version.
- **A staged version blocks the job.** Publish or cancel it in the dashboard, then re-run the job. Re-running for a version that's already submitted or published does nothing.
- **Visibility changes** made in the dashboard (Unlisted to Public, say) need one manual publish there before the job can publish again.
- **New permissions.** A permission that shows a warning disables Pointer for existing users until they accept it.

## addons.mozilla.org

Like the Chrome Web Store: the first listed version goes in by hand, then the release workflow submits every tagged release, and Firefox updates installed copies from AMO within a day of approval. Everything to paste is in [FIREFOXADDONS.md](../FIREFOXADDONS.md).

### 0. Move the add-on to BID's account (once)

`pointer@bid.hr` was created, and 0.2.0–0.10.0 signed, from the account of the colleague who built Pointer. Pointer moves to BID's AMO account, the one that owns webpify, so its listing, reviews and API keys sit with bid's other add-on. Only an owner can add authors, so the colleague starts:

1. **The current owner** signs in to the [Developer Hub](https://addons.mozilla.org/developers/addons), opens bid Pointer → **Edit Listing** → **Manage Authors & License**, enters the email address of BID's account under "Enter a new author's email address", leaves the role at **Owner** with **Listed** ticked, and clicks **Save Changes**.
2. **BID's account** gets an email invitation. Sign in as that account and accept it; until then it's a pending author and can't upload anything.
3. **Check** that bid Pointer, with its unlisted versions, is under **My Add-ons** for BID's account.
4. **The colleague** can stay on as an author or remove themselves (the ✕ next to their address, then **Save Changes**). The release workflow uses BID's keys either way.

### 1. First submission (by hand)

1. Sign in to <https://addons.mozilla.org/developers/> with BID's account (step 0; two-step authentication on). Open bid Pointer → **Upload New Version** → **On this site** → upload `bid-pointer-firefox-<v>-unsigned.xpi`. Compatibility: Firefox only.
2. **Source code:** Yes → upload `bid-pointer-source-<v>.zip` from the same release.
3. **Describe add-on:** name, summary, description, category, support email and website, licence, privacy policy, and the notes to reviewer with the test account, all from FIREFOXADDONS.md.
4. **Submit.** Listed versions usually pass the automatic review within hours; some get a human review first, which can take days. Mozilla's reviewers rebuild from the source zip; the build is reproducible (below).
5. **Edit Product Page:** the screenshots with their captions, and the homepage.
6. **Once it's public** (`https://addons.mozilla.org/firefox/addon/bid-pointer/`): point INSTALL.md's Firefox section at the listing, and the release notes in `.github/workflows/release.yml`.

### 2. Updates on every release (once)

The API keys and secrets in [RELEASING.md](../RELEASING.md#addonsmozillaorg).

## Mac App Store (Safari)

Safari only installs extensions that come inside a Mac app, so Pointer ships as a small app, **bid
Pointer**, whose window tells people to turn the extension on in Safari's settings. Xcode builds that
app around `dist-safari/` (from `pnpm safari`), Apple's cloud signing signs it, and it goes to App
Store Connect, through TestFlight and then App Review. Everything to paste is in
[APPSTORE.md](../APPSTORE.md). It's the route webpify takes (its docs/public-release.md, "Mac App Store").

Unlike the other two stores, every version is built and uploaded by hand on a Mac; the release
workflow only checks that the Xcode project still packs every file of the build. Not tried end to end
yet: the project builds and archives in Xcode 27.2 (signed to run locally), but it hasn't been signed
with BID's team, run in Safari from the app or uploaded.

### 1. Prepare (once)

Pointer goes on webpify's Apple team, so there's nothing to enrol in or pay for. Check:

1. **Apple Developer Program.** BID's team, B. I. D. Grupa d.o.o. (`QQ429R7PTV`), is a membership as an organisation ($99 a year, renewed by its Account Holder). It covers any number of apps.
2. **Roles.** In [App Store Connect](https://appstoreconnect.apple.com/) → **Users and Access**, whoever builds releases is an **Admin**: Admins can sign with the team's cloud-managed distribution certificates, and with a lower role uploads fail. Creating the app record (section 3) needs Admin or App Manager.
3. **Trader status** (Digital Services Act). **Business → Agreements → Compliance → Digital Services Act** shows the account as a verified trader. It's one setting for the whole account, so it's done if webpify's app went in first; if not, webpify's docs/public-release.md ("Mac App Store", "Prepare", step 5) says how. Without it, the app isn't offered in EU countries. The free-apps agreement is part of the program; a free app needs no other agreement, tax or bank details.
4. **Xcode.** On the Mac that builds releases: Xcode 27.2 or later from the Mac App Store. The project is in the format 27.2 introduced (section 2), which older versions may not open. Accept its licence once with `sudo xcodebuild -license`. Then **Xcode → Settings → Accounts → +** and sign in with an Apple Account that's an Admin in BID's team.
5. **Review test account and demo page,** as for the other stores ([Before the first store submission](#before-the-first-store-submission)). App Review gets the same ClickUp login and token.

### 2. The Xcode project (once; done)

The project is in the repository, at `safari/bid Pointer/bid Pointer.xcodeproj`. It was generated with Xcode 27.2 from the Safari build:
```bash
pnpm build
xcrun safari-web-extension-packager dist-safari --project-location safari --app-name "bid Pointer" \
  --bundle-identifier agency.bid.pointer --swift --macos-only --no-open --no-prompt
```
Xcode 27.2 writes the project as `project.xcproj`, a readable text file, where earlier versions wrote `project.pbxproj` (webpify's, made with 27.1, has that). It refers to the files in `dist-safari/` (relative paths, no copies), so every build packs whatever `pnpm build` made last, and fails if `dist-safari/` is missing. The packager warns that Safari doesn't support `open_in_tab`. Ignore it: it only changes how the settings page opens.

There are two targets, **bid Pointer** (the app) and **bid Pointer Extension**. Changed from what the packager made:
- **The app's bundle ID** = `agency.bid.pointer`, as webpify's is `agency.bid.webpify`. The packager makes `agency.bid.bid-Pointer` out of the app's name, whatever `--bundle-identifier` says; the extension's, `agency.bid.pointer.Extension`, it gets right. Neither can change once the app is on the App Store, and `pnpm safari` refuses others.
- **Signing,** both targets: Team = B. I. D. Grupa d.o.o. (`QQ429R7PTV`), "Automatically manage signing" on, App Sandbox on (the Mac App Store requires it; the packager turns it on).
- **Version** = the manifest version (the packager puts 1.0), **Build** = 1, on both targets. App Store Connect flags an extension whose version differs from its app's. `pnpm safari` keeps both in step with `manifest.json` from now on.
- **Minimum Deployments** = macOS 12.0, for the project, so both targets share it. The packager set the app to the macOS the Xcode was made for (27.0), which keeps the app off every older Mac, and the extension to 12.0. macOS 12 is the oldest that runs Safari 17, the oldest Safari the build is made for (`strict_min_version` in `safariManifest()`, build.mjs). Safari before 26 hasn't been tried (the temporary install in INSTALL.md needs 26); if Safari 17 turns out not to work, raise both together.
- **App Category** = Productivity. Uploads to the Mac App Store are refused without one.
- `ITSAppUsesNonExemptEncryption` = NO in `bid Pointer/Info.plist`, so App Store Connect doesn't ask about encryption for every build, and `NSHumanReadableCopyright` = the copyright line from APPSTORE.md.
- **App icon:** `bid Pointer/AppIcon.icon`, an Icon Composer document (Pointer's ink `#111827` background, its orange and white dot as `Assets/mark.svg`) in place of the packager's asset-catalog icon, as webpify has. macOS 26 and later show an asset-catalog icon as a picture on a grey tile. Xcode renders flat copies of the Icon Composer one for older macOS and for the App Store. `bid Pointer/Resources/Icon.png`, the icon in the app's window, is rendered from it with Icon Composer's `ictool` (`xcrun ictool` is another tool of the same name, which refuses these options):
  ```bash
  "/Applications/Xcode.app/Contents/Applications/Icon Composer.app/Contents/Executables/ictool" \
    "safari/bid Pointer/bid Pointer/AppIcon.icon" --export-image \
    --output-file "safari/bid Pointer/bid Pointer/Resources/Icon.png" \
    --platform macOS --rendition Default --width 256 --height 256 --scale 2
  ```

**New files in the build.** The project names each top-level file of `dist-safari/` (folders such as `icons/` and `fonts/` go in whole), so a new file, such as a new entry point in build.mjs, would be left out of the app without a word. `pnpm safari`, and the release workflow's "Check the Safari app project" step, stop when that happens and say how to add it.

**Trying it on a Mac:** sign in to Xcode with an Apple Account in BID's team (section 1), run `pnpm safari`, open the project, choose the **bid Pointer** scheme and **My Mac**, and **Product → Run**. The first run creates an Apple Development certificate in the login keychain if there isn't one yet; macOS asks for the keychain's password (normally the Mac's login password) when codesign first uses it, and **Always Allow** stops it asking again. The app opens and says the extension is off. Turn bid Pointer on in Safari's settings and go through the review notes in APPSTORE.md. Remove a copy loaded with "Add Temporary Extension" first.

A run like this signs with BID's team but doesn't register the bundle IDs with Apple: an app without special capabilities needs no provisioning profile to run on the Mac that built it (on 2026-12-15 the signed build came out with no profile, and none was downloaded). Section 3 registers them.

### 3. App record (once)

1. **Register the bundle IDs.** The New App form only offers registered ones. At [Certificates, Identifiers & Profiles → Identifiers](https://developer.apple.com/account/resources/identifiers/list) → **+** → **App IDs** → **App**: description `bid Pointer`, **Explicit** bundle ID `agency.bid.pointer`, no capabilities → **Continue → Register**. Then the same for `agency.bid.pointer.Extension` (description `bid Pointer Extension`). Needs Admin or App Manager.
2. App Store Connect → **Apps → + → New App**, with the platform, name, language, bundle ID and SKU from APPSTORE.md.
3. Fill in **App Information**, **Pricing and Availability** and **App Privacy** from APPSTORE.md. App Privacy's answers show on the App Store once they're published, so check them against PRIVACY.md first.

### 4. Build and upload (every version)

1. With the release's version in `manifest.json` (RELEASING.md), and the next build number:
   ```bash
   pnpm safari --build=2
   ```
   It builds `dist-safari/`, checks that the project packs all of it, and sets both targets' Version to the manifest's and their Build to the number given. Every upload needs a new Build: keep counting up (1, 2, 3, …) across versions and never start again at 1. The last one used is in APPSTORE.md's version history. Commit the project file with the release (RELEASING.md, step 1), or right after it.
2. Open `safari/bid Pointer/bid Pointer.xcodeproj` in Xcode. Destination **Any Mac**, then **Product → Archive**. The Organizer window opens with the archive.
3. **Distribute App → App Store Connect → Distribute.** Xcode signs the app with the team's cloud-managed Apple Distribution and Mac Installer Distribution certificates, checks it and uploads it. App Store Connect emails when the build has been processed, usually within half an hour.

### 5. TestFlight (every version)

1. App Store Connect → bid Pointer → **TestFlight**. The processed build is listed under macOS.
2. **Internal testing:** add BID colleagues who are App Store Connect users (up to 100) to an internal group. They install the TestFlight app from the Mac App Store and get the build right away, without a review. Clients can go in an external group, which needs a Beta App Review first.
3. Install it, turn it on in Safari's settings, and go through APPSTORE.md's review notes with the test account. Then the things reviewers won't try: a task on a real staging site, a screen recording, Send to ClickUp in Gmail, and the SEO check's link check. TestFlight builds expire after 90 days.

### 6. First submission (by hand)

1. App Store Connect → bid Pointer → the macOS version: screenshots, promotional text, description, keywords, URLs and copyright from APPSTORE.md.
2. **Build:** select the build tested in TestFlight.
3. **App Review Information:** the test account's login, the contact, and the notes from APPSTORE.md with the token filled in. The notes say the app is meant for unlisted distribution.
4. **App Store Version Release:** manual, so nothing is public before the unlisted request is answered.
5. **Add for Review → Submit for Review.** Reviews usually take a day or two. Apple emails the Account Holder and the review contact. If it's turned down, APPSTORE.md's "Risks in review" covers the likely reasons; answer in App Store Connect and add it to "Rejection history" there.
6. **Unlisted request:** right after submitting, send <https://developer.apple.com/contact/request/unlisted-app/> with the text from APPSTORE.md. Once approved, Pricing and Availability shows "Unlisted App", which then applies to every later version.
7. **Release** the approved version once it's unlisted. App Store Connect then shows the link, `https://apps.apple.com/app/bid-pointer/id<number>`:
   - Put the link in INSTALL.md's Safari line under "From the stores", and in the release notes in `.github/workflows/release.yml`, as for the other stores.
   - Fill in the version history in APPSTORE.md.
   - Colleagues with a temporary copy remove it and install from the link. If their settings don't come along, a setup code fills them in.

### 7. Updates on every release

1. Build, upload and test the new version (sections 4 and 5).
2. App Store Connect → bid Pointer → **+** next to macOS App → the new version number. Fill in **What's New** (the release commit's message body) and select the build.
3. Submit for review, then release it. The App Store updates installed copies automatically.

Things to know:
- **Version numbers only go up.** Every App Store version needs a higher Version than the last, and every upload a new Build.
- **A release can skip the Mac App Store.** Uploads are by hand, so a small fix may wait for the next version; `pnpm safari` brings the project up to whatever the manifest says when one does go.
- **Settings survive updates.** They're tied to the extension's bundle ID, `agency.bid.pointer.Extension`, which must never change.

### Without a Mac: App Store Connect's packager

App Store Connect can build and sign the app itself: **Users and Access → Xcode Cloud → Safari Web Extension Packager → Upload**, with `bid-pointer-safari-<v>.zip` from a release. The build then appears in TestFlight, and everything from section 5 on is the same. Packaging uses Xcode Cloud time; membership includes 25 hours a month.

Not tried. It most likely makes the same default app as the command-line packager in section 2, so check in TestFlight before relying on it: the version (the packager puts 1.0), the app category, the minimum macOS and the app icon. It also leaves no project to adjust. The Xcode route above avoids all of that, so use this one only when no Mac is available.

### bid Pointer Review

The client build ([docs/client-review.md](client-review.md)) isn't set up for the Mac App Store. It would be a second app made the same way from `dist-client-safari/`, with its own name, bundle IDs (e.g. `agency.bid.pointer.review`), listing and review. Until then, clients on Safari use the temporary install from INSTALL.md.

## Reproducible build

Mozilla's reviewers must get byte-identical output from the source zip. This is set up:
- `pnpm-lock.yaml` is committed, `package.json` pins pnpm (`packageManager`), and installs use `--frozen-lockfile`.
- `.gitattributes` keeps every text file LF in checkouts, whatever `core.autocrlf` says, so a Windows build and the workflow's Linux build agree.
- The build id baked into the scripts is the version plus a hash of the sources (`scripts/source-hash.mjs`), not a time.
- Nothing in the output depends on the folder it's built in (`build.mjs` writes project-relative paths).
- The source zip is `git archive` of the tagged commit.

Checked for 1.0.0: rebuilding from the source zip in a fresh folder, with a fresh `pnpm install --frozen-lockfile`, gave a `dist-firefox/` identical to the package.
