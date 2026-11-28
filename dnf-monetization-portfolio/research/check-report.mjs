import fs from 'node:fs';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
const before = fs.readFileSync(new URL('versions/before-report-20261128/index.html', root), 'utf8');
const after = fs.readFileSync(new URL('index.html', root), 'utf8');
const urls = html => [...html.matchAll(/href="(https:[^"]+)"/g)].map(match => match[1]).sort();
assert.deepEqual(urls(after), urls(before), 'Official source links changed');
const tables = html => [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map(match => match[0]);
assert.deepEqual(tables(after), tables(before), 'Numeric comparison tables changed');
const ids = [...after.matchAll(/id="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate IDs');
for (const match of after.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(match[1]), match[1]);
for (const value of ['160.8', '169', '198', '94.375', '100.5', '355,233', '1,276,106', '6.49', '720,847,000', '255,221,286']) {
  assert(after.includes(value), `Missing figure: ${value}`);
}
const figure = fs.readFileSync(new URL('research/completion-figure.html', root), 'utf8');
assert(figure.includes('aria-labelledby="completion-figure-title completion-figure-desc"'));
console.log(`PASS: ${urls(after).length} source links preserved; ${tables(after).length} tables unchanged; unique IDs, anchors and key figures verified.`);
