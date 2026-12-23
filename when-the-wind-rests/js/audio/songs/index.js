// 曲目总表。编译按需进行并缓存
import title from './title.js';
import world from './world.js';
import maze from './maze.js';
import battle from './battle.js';
import story from './story.js';
import scenes from './scenes.js';
import { compile } from '../compose.js';

export const SONGS = Object.fromEntries([...title, ...world, ...maze, ...battle, ...story, ...scenes].map((s) => [s.id, s]));
const cache = new Map();
export function getSong(id) { if (!SONGS[id]) return null; let c = cache.get(id); if (!c) cache.set(id, (c = compile(SONGS[id]))); return c; }
