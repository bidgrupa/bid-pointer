// Keeps the Mac app's Xcode project (safari/bid Pointer Review/) in step with dist-client-safari/,
// which it packs: bid Pointer Review, the client build, is the Pointer on the Mac App Store.
// `pnpm safari` builds and then runs this; Xcode's Product › Archive comes after
// (docs/client-review.md, "Mac App Store").
//
//   node scripts/safari.mjs             check, and set the app's Version to manifest.json's
//   node scripts/safari.mjs --build=7   the same, and set the Build number (one more for every upload)
//   node scripts/safari.mjs --check     check only, change nothing (the client release workflow runs this)
//
// The project names each top-level file of dist-client-safari/ on its own (folders such as icons/ go in
// whole), so a new file in the build would be left out of the app without a word. This refuses that,
// a build older than the sources, and the bundle IDs Apple's packager makes when it is run again.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { CLIENT_DIRS } from './client.mjs';
import { buildId } from './source-hash.mjs';

const PROJECT = 'safari/bid Pointer Review/bid Pointer Review.xcodeproj/project.xcproj';
const DIST = CLIENT_DIRS.safari;
// Never change these: Safari keeps Pointer's settings (the client's setup code) under the
// extension's ID, and the App Store knows the app by its own.
const BUNDLE_IDS = ['agency.bid.pointer-review', 'agency.bid.pointer-review.Extension'];

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const buildArg = args.find((a) => a.startsWith('--build='));
for (const a of args) if (a !== '--check' && a !== buildArg) fail(`unknown option ${a} (use --check or --build=<n>)`);
const build = buildArg?.slice('--build='.length);
if (build !== undefined && !/^[1-9]\d*$/.test(build)) fail(`--build takes a whole number, not "${build}"`);
if (build && checkOnly) fail('--check changes nothing, so it takes no --build');

function fail(message) {
  console.error(`safari: ${message}`);
  process.exit(1);
}

if (!existsSync(`${DIST}/manifest.json`)) fail('no build yet; run `pnpm build:client`');
const id = `${buildId()}-client`; // build.mjs --client stamps this
if (!readFileSync(`${DIST}/background.js`, 'utf8').includes(JSON.stringify(id))) {
  fail(`${DIST}/ isn't from the sources as they are now (expected build ${id}); run \`pnpm build:client\``);
}
let project = readFileSync(PROJECT, 'utf8');
const problems = [];

// Every top-level file and folder of the build is in the project, and the project names nothing else.
const built = readdirSync(DIST).filter((name) => !name.startsWith('.')).sort();
const listed = [...project.matchAll(new RegExp(`"path": "\\.\\./\\.\\./\\.\\./${DIST}/([^"/]+)"`, 'g'))].map((m) => m[1]).sort();
const missing = built.filter((name) => !listed.includes(name));
const extra = listed.filter((name) => !built.includes(name));
if (missing.length) {
  problems.push(
    `the project doesn't pack ${missing.join(', ')}. Add each to the "Resources" group of "bid Pointer Review Extension" ` +
      `in ${PROJECT}, as the lines beside it are, or in Xcode: drag it from ${DIST}/ into Resources, untick ` +
      `"Copy items if needed", tick only the bid Pointer Review Extension target.`,
  );
}
if (extra.length) problems.push(`the project packs ${extra.join(', ')}, which the build no longer makes: remove them from ${PROJECT}`);

const ids = [...project.matchAll(/"PRODUCT_BUNDLE_IDENTIFIER": "([^"]+)"/g)].map((m) => m[1]).sort();
if (ids.join() !== [...BUNDLE_IDS].sort().join()) {
  problems.push(`the bundle IDs are ${ids.join(' and ')}, not ${BUNDLE_IDS.join(' and ')}. Put them back: they can never change once the app is on the App Store.`);
}

if (problems.length) fail(problems.join('\n  '));

// The app and its extension carry the manifest's version, and one build number between them.
const { version } = JSON.parse(readFileSync('manifest.json', 'utf8'));
const versions = [...new Set([...project.matchAll(/"MARKETING_VERSION": "([^"]+)"/g)].map((m) => m[1]))];
const builds = [...new Set([...project.matchAll(/"CURRENT_PROJECT_VERSION": "([^"]+)"/g)].map((m) => m[1]))];
if (checkOnly) {
  if (versions.length !== 1 || versions[0] !== version) {
    console.log(`safari: the Xcode project is at ${versions.join(', ')}, the manifest at ${version}; \`pnpm safari\` updates it`);
  }
} else {
  project = project
    .replace(/"MARKETING_VERSION": "[^"]+"/g, `"MARKETING_VERSION": "${version}"`)
    .replace(/"CURRENT_PROJECT_VERSION": "[^"]+"/g, `"CURRENT_PROJECT_VERSION": "${build ?? Math.max(...builds.map(Number))}"`);
  writeFileSync(PROJECT, project);
}

const now = readFileSync(PROJECT, 'utf8');
const shown = (key) => [...new Set([...now.matchAll(new RegExp(`"${key}": "([^"]+)"`, 'g'))].map((m) => m[1]))].join(', ');
console.log(`bid Pointer Review for Safari: Version ${shown('MARKETING_VERSION')}, Build ${shown('CURRENT_PROJECT_VERSION')}, packs ${built.length} files and folders from ${DIST}/`);
if (!checkOnly && !build) console.log('  Every upload to App Store Connect needs a higher Build: add --build=<n>, or set it in Xcode.');
