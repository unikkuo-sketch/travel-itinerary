/**
 * Re-run: node scripts/check-affiliate-links.mjs
 * Extracts every kqzyfj.com affiliate link and checks the CJ deep-link shape.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const PID = '101911030';
const AID = '17293139';

const SKIP = new Set(['node_modules', 'dist', 'build', '.git', '.vercel']);
const BANNED = ['agoda' + '.com', 'cid=' + '1975511'];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function isHistoryNote(path) {
  const norm = path.replaceAll('\\', '/');
  return norm === 'memory.md' || norm.startsWith('docs/');
}

function extract(text) {
  return text.match(/https:\/\/www\.kqzyfj\.com\/click-[^"'\s<>]+/g) || [];
}

const links = walk('.').flatMap((path) =>
  extract(readFileSync(path, 'utf8')).map((url) => ({ path, url }))
);

const dests = links.map(({ path, url }) => {
  const parsed = new URL(url);
  assert.equal(parsed.protocol, 'https:');
  assert.equal(parsed.hostname, 'www.kqzyfj.com');
  assert.equal(parsed.pathname, `/click-${PID}-${AID}`, `${path} PID/AID`);
  assert.deepEqual([...parsed.searchParams.keys()], ['url'], `${path} query keys`);
  const dest = parsed.searchParams.get('url');
  const hotel = new URL(dest);
  assert.equal(hotel.search, '', `${path} destination query`);
  assert.equal(hotel.hash, '', `${path} destination hash`);
  assert.equal(hotel.href, dest, `${path} destination must be the clean page`);
  const clickBase = ['https://www.kqzyfj.com', `click-${PID}-${AID}`].join('/');
  assert.equal(url, `${clickBase}?url=${encodeURIComponent(dest)}`);
  return dest;
});

for (const path of walk('.')) {
  if (isHistoryNote(path)) continue;
  const text = readFileSync(path);
  if (text.includes(0)) continue;
  const haystack = text.toString('utf8').toLowerCase();
  for (const needle of BANNED) {
    assert.equal(
      haystack.includes(needle),
      false,
      `${path} still contains ${needle}`
    );
  }
}

console.log('affiliate-links: ok');
console.log(`count ${links.length}; PID ${PID}; AID ${AID}`);
for (const dest of dests) console.log(dest);
