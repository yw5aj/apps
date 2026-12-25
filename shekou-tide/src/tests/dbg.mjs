import { launch } from './lib.mjs';
const g = await launch({ query: process.argv[3] || 'q=low&auto=1&notitle=1&seed=7&norender=1' });
try { console.log(JSON.stringify(await g.page.evaluate(process.argv[2]), null, 1)); console.log((await g.info()).errors.join('\n')); console.log([...new Set(g.logs)].slice(0, 8).join('\n')); } finally { await g.close(); }
