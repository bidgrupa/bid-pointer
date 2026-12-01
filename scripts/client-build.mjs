// Builds "bid Pointer Review", the client build (docs/client-review.md), for every browser and
// packages it. One build serves every client; each gets their own activation key (pnpm client:key).
//   pnpm build:client
//     dist-client/ ...                                  the builds (build.mjs --client)
//     release/bid-pointer-review-chrome-<v>.zip          unzip and "Load unpacked", or a store listing
//     release/bid-pointer-review-firefox-<v>-unsigned.xpi Firefox installs it only once Mozilla signs it
//     release/bid-pointer-review-safari-<v>.zip          as for the regular Pointer (INSTALL.md)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { CLIENT_DIRS, CLIENT_NAME } from './client.mjs';
import { filesOf, writeZip } from './zip.mjs';

const node = (...args) => execFileSync(process.execPath, args, { stdio: 'inherit' });
node('scripts/make-icons.mjs');
node('build.mjs', '--client');

const { version } = JSON.parse(readFileSync('manifest.json', 'utf8'));
mkdirSync('release', { recursive: true });
const outputs = [
  [`release/bid-pointer-review-chrome-${version}.zip`, CLIENT_DIRS.chrome],
  [`release/bid-pointer-review-firefox-${version}-unsigned.xpi`, CLIENT_DIRS.firefox],
  [`release/bid-pointer-review-safari-${version}.zip`, CLIENT_DIRS.safari],
];
for (const [zip, dir] of outputs) writeZip(zip, filesOf(dir));
console.log(`\n${CLIENT_NAME} ${version}`);
for (const [zip] of outputs) console.log(`  ${zip}`);
console.log('A key for each client: pnpm client:key <their domain> --list=<their ClickUp list> (docs/client-review.md)');
