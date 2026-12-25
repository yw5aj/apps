// Runs several test commands one after another inside ONE slot of the machine-wide lock: node tests/with_slot.mjs 'node tests/a.mjs' 'node tests/b.mjs > /tmp/b.txt'
import { spawnSync } from 'node:child_process'; import { lock } from './lib.mjs';
const un = await lock(); for (const c of process.argv.slice(2)) { const t = Date.now(), r = spawnSync('sh', ['-c', c], { stdio: 'inherit', env: { ...process.env, SHEKOU_SLOT: '1' }, timeout: 900000 }); console.log(`[${((Date.now() - t) / 1000).toFixed(0)} s, exit ${r.status}] ${c}`); } un(); process.exit(0);
