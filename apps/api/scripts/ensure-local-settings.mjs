// Azure Functions Core Tools reads its local configuration from
// local.settings.json. That file is git-ignored because it can hold secrets,
// so on a fresh clone we create it from the committed example.
import { copyFileSync, existsSync } from 'node:fs';

const target = 'local.settings.json';
const example = 'local.settings.example.json';

if (!existsSync(target)) {
  copyFileSync(example, target);
  console.log(`Created ${target} from ${example}`);
}
