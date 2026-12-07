import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { refreshPublicFooter } from './public-footer-refresh.mjs';
import { renderFooterAddress, renderFooterSocials } from '../../public/site/js/public-footer.js';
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
for (const { file, oid } of entries) {
  const before = readFileSync(path.join(source, file));
  const blob = createHash('sha1').update(`blob ${before.length}\0`).update(before).digest('hex');
  assert.equal(blob, oid, `Source archive drift: ${file}`);
  let after = before;
  if (file.endsWith('.html') && before.includes('<footer class="footer">')) {
    assert.equal(classifyContentPath(file)?.classification, 'GENERATED');
    const original = before.toString('utf8'), next = refreshPublicFooter(original);
    const reversed = next.replace(renderFooterAddress(), 'EGGEBRECHTSTRAẞE 2').replace(renderFooterSocials(), '')
      .replaceAll('mobile-foundation.css?v=mobile-foundation-5', 'mobile-foundation.css?v=mobile-foundation-4');
    assert.equal(reversed, original, `Editorial byte drift: ${file}`);
    after = Buffer.from(next);
    assert.ok(readFileSync(path.join(target, file)).equals(before), `Target checkout drift: ${file}`);
    if (!after.equals(before)) plans.push({ file, after });
  }
  hashes.push({ path: file, before: sha256(before), after: sha256(after), unchanged: after.equals(before) });
}
// Every source blob and every target have been checked before any write.
for (const { file, after } of plans) {
  writeFileSync(path.join(source, file), after);
  writeFileSync(path.join(target, file), after);
}
const result = { base, files: entries.length, changed: plans.length, unchanged: entries.length - plans.length,
  allChangesReversible: true, hashes };
writeFileSync(values.report, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ ...result, hashes: undefined }));
