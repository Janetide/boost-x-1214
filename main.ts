// Boost entry for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261213-2000, Node 22, standard library only).
// The posts themselves are the entry: four quote posts from @wangbigzai,
// each quoting a different @makefunai pool post and carrying @makefunai
// plus the play code makefun-flag-arcade-cheetah. This program only has
// to copy POSTS.json from the repository to /output and exit 0; nothing
// it writes is scored (the house reads POSTS.json from the repository
// and the posts' counts from X).
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, copyFileSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Never delete /output itself: clear only the entries inside it, and make
// each entry writable before touching it, since files copied in may keep
// read-only modes from the repository. A directory must be made writable
// BEFORE its contents are removed (unlinking needs write on the parent),
// so chmod it first, then recurse, then remove it.
function clearOutputDir(dir: string): void {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return; // missing /output is fine; mkdirSync below creates it.
  }
  for (const name of entries) {
    const p = join(dir, name);
    try {
      if (statSync(p).isDirectory()) {
        chmodSync(p, 0o700);
        clearOutputDir(p);
      } else {
        chmodSync(p, 0o600);
      }
    } catch {
      // Best effort: removal below will surface a real failure.
    }
    rmSync(p, { recursive: true, force: true });
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
clearOutputDir(OUTPUT_DIR);

try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
