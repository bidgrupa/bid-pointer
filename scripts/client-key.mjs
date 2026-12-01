// Makes a client's setup code (activation key) for "bid Pointer Review" (docs/client-review.md):
//   pnpm client:key <domain> --list=<ClickUp list id or address> [--no-check]
// The code limits Pointer to <domain> and its subdomains, and notes to that one list. It names no
// assignee: tasks go out unassigned, for ClickUp's own default in that space to pick up.
// The ClickUp token and the Z.ai key come from POINTER_CLICKUP_TOKEN and POINTER_ZAI_KEY, or are
// asked for without echoing, so they never sit in the repo or a command line. Before printing the
// code it checks with ClickUp that the token works and reaches the list.
import { createInterface } from 'node:readline';
import { load } from '../tests/bundle.mjs';

const USAGE = 'usage: pnpm client:key <domain, e.g. example.com> --list=<ClickUp list id or address> [--no-check]';
const args = process.argv.slice(2);
const opt = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
const m = await load('src/shared/activation.ts', 'src/background/clickup.ts');
const domain = m.keyDomain(args.find((a) => !a.startsWith('--')) ?? '');
const listId = m.keyListId(opt('list') ?? '');
if (!domain || !listId) {
  console.error(USAGE);
  process.exit(1);
}

/** Asks on the terminal without showing what's typed. */
function askSecret(question) {
  if (!process.stdin.isTTY) return Promise.resolve('');
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  const write = rl._writeToOutput.bind(rl);
  rl._writeToOutput = (s) => write(s.startsWith(question) ? s : '');
  return new Promise((resolve) =>
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer.trim());
    }),
  );
}

const token = process.env.POINTER_CLICKUP_TOKEN?.trim() || (await askSecret('ClickUp token (pk_…): '));
const zaiKey = process.env.POINTER_ZAI_KEY?.trim() ?? (await askSecret('Z.ai key (Enter for none): '));
if (!/^pk_\w+$/.test(token)) throw new Error('A ClickUp personal token starts with pk_');

const summary = [`Works on: ${domain} and its subdomains`];
if (!args.includes('--no-check')) {
  const user = await m.whoAmI(token);
  summary.push(`Tasks are created by: ${user.username} (ClickUp user ${user.id})`);
  const { project } = await m.fetchList(token, listId);
  summary.push(`Notes go to: ${project.label} (list ${project.listId})`);
}
summary.push("Assigned to: no one by Pointer; ClickUp's default for new tasks in the space applies");
summary.push(`Z.ai rewrite: ${zaiKey ? 'on' : 'off, notes go as written'}`);

const code = await m.encodeActivation({ domain, listId, clickupToken: token, zaiKey });
const back = await m.decodeActivation(code);
if (back.clickupToken !== token || back.zaiKey !== zaiKey || back.domain !== domain || back.listId !== listId) throw new Error("the code didn't open again; nothing printed");

console.log(`\nSetup code for ${domain}:\n\n${code}\n`);
for (const line of summary) console.log(`  ${line}`);
console.log('\nAnyone with this code and the extension can use the token in it: send it to the client only.');
