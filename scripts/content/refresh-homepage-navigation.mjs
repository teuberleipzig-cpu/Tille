import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { migrateHomepageNavigation, refreshHomepageHtml, editorialHtml, addDatesSitemap, DATES_SITEMAP_ENTRY } from './homepage-navigation-refresh.mjs';
import { classifyContentPath } from './content-scope.mjs';

const { values } = parseArgs({ options: Object.fromEntries(
  ['content-sha', 'source', 'target', 'report'].map(key => [key, { type: 'string' }])) });
const base = values['content-sha'], source = path.resolve(values.source), target = path.resolve(values.target);
const git = args => execFileSync('git', args, { cwd: target, encoding: 'utf8' }).trim();
assert.match(base, /^[a-f0-9]{40}$/);
assert.equal(git(['rev-parse', 'HEAD']), base, 'Target must be bound to the content base');
assert.match(git(['branch', '--show-current']), /^codex\//, 'Feature worktree required');
assert.equal(git(['status', '--porcelain']), '', 'Target worktree must be clean');
assert.ok(!source.startsWith(target + path.sep) && source !== target, 'Independent temporary source required');
const entries = git(['ls-tree', '-r', base]).split('\n').map(line => {
  const [record, file] = line.split('\t');
  const [mode, type, oid] = record.split(' ');
  assert.equal(type, 'blob'); assert.equal(mode, '100644');
  return { file, oid };
});
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const plans = [], hashes = [];
let htmlFiles = 0, eventPages = 0;
for (const { file, oid } of entries) {
  const before = readFileSync(path.join(source, file));
  const blob = createHash('sha1').update(`blob ${before.length}\0`).update(before).digest('hex');
  assert.equal(blob, oid, `Source archive drift: ${file}`);
  assert.ok(readFileSync(path.join(target, file)).equals(before), `Target checkout drift: ${file}`);
  let after = before, editorialHash;
  if (file.endsWith('.html')) {
    assert.equal(classifyContentPath(file)?.classification, 'GENERATED');
    const original = before.toString('utf8'), next = refreshHomepageHtml(original);
    assert.equal(editorialHtml(next), editorialHtml(original), `Editorial byte drift: ${file}`);
    editorialHash = sha256(Buffer.from(editorialHtml(original)));
    after = Buffer.from(next); htmlFiles++; if (file.startsWith('events/')) eventPages++;
  } else if (file === 'public/site/data/site-navigation.json') {
    after = Buffer.from(JSON.stringify(migrateHomepageNavigation(JSON.parse(before)), null, 2) + '\n');
  } else if (file === 'sitemap.xml') {
    const original = before.toString('utf8'), next = addDatesSitemap(original);
    assert.ok(next === original || next.replace(DATES_SITEMAP_ENTRY, '') === original, 'Sitemap entry drift');
    after = Buffer.from(next);
  }
  if (!after.equals(before)) plans.push({ file, after });
  hashes.push({ path: file, before: sha256(before), after: sha256(after), unchanged: after.equals(before), editorialHash });
}
// Every source blob and every checkout byte were verified before the first write.
for (const { file, after } of plans) {
  writeFileSync(path.join(source, file), after);
  writeFileSync(path.join(target, file), after);
}
const result = { base, files: entries.length, htmlFiles, eventPages, changed: plans.length,
  unchanged: entries.length - plans.length, editorialBytesPreserved: true, hashes };
writeFileSync(values.report, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ ...result, hashes: undefined }));
