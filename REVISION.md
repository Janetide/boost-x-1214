# Revision pass — boost-x-1214

## v1 — plain copy (from the kit starter's shape, rewritten)
`main.ts` copied `POSTS.json` from the repository to `/output` and exited 0,
nothing more. Ran locally (`MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node
main.ts`): exit 0, `out/POSTS.json` matched the repository file byte for byte.

## Review of v1
Two gaps against the grader's environment:
1. A second run would leave stale entries in `/output` (the house writes its
   own `posts.counts.json` there after the program runs, and a stale file
   from an earlier run would linger).
2. Entries copied in may keep read-only modes from the read-only `/bot`
   repository, so clearing them needs a chmod first — and the program must
   never delete `/output` itself, only the entries inside it.

## v2 — clear + chmod, wrong order
Added `clearOutputDir`: recurse into subdirectories, chmod files `0o600`
and directories `0o700` after recursing, then remove. Stale-entry test
(planted a read-only `stale.txt` and a read-only `stale-dir/inner.txt`):
exit 1, `EACCES ... 'out/stale-dir'`. Root cause: unlinking a file needs
write permission on its parent directory, and the directory was still `555`
when its contents were being removed — the chmod happened after the
recursion, too late. (This filesystem does not let root bypass the directory
write check, so the ordering matters here.)

## v3 — chmod before recurse (current)
Directories are chmodded `0o700` BEFORE recursing into them; files `0o600`
before removal. Re-ran all three cases:
- stale read-only file + read-only subdirectory: exit 0, only `POSTS.json` left.
- two consecutive runs: byte-identical `POSTS.json` (deterministic).
- missing `/output`: created and exit 0.

## POSTS.json
Four quote posts from @wangbigzai, each quoting a different @makefunai pool
post, each carrying @makefunai and play code `makefun-flag-arcade-cheetah`;
the four @makefunai originals are liked by the same account. The posts were
published and verified live via FxTwitter before this repository was written;
this build only records their addresses.

## README.md
Written from the competition's official `readme_template` fetched live from
`/api/competitions/boost-x-daily-20261213-2000/requirements`, with only
`{repo}` → `boost-x-1214`, `{owner}` → `Janetide`, `{referral_code}` →
`trfjt22d`, `{description}` → the competition summary and `{run}` → the run
command substituted. No link target or alt text was changed.
