// Kiểm tra một file nháp chương mới theo cùng ràng buộc với tests/verify-content.cjs.
// Cách chạy (tại root repo): node content-drafts/check-draft.cjs content-drafts/<ten-file>.js
// File nháp phải khai báo: const draft = { target, sources, chapters, cases? };
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const file = process.argv[2];
if (!file) { console.error('Usage: node content-drafts/check-draft.cjs <draft.js>'); process.exit(2); }
const context = vm.createContext({});
for (const f of [path.join(root, 'content/study-content.js'), path.resolve(file)]) {
  new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }).runInContext(context);
}
const draft = vm.runInContext('draft', context);
const present = (v, label) => assert.ok(typeof v === 'string' && v.trim().length > 0, `Empty/missing string: ${label}`);
const refs = (ids, sources, label) => {
  assert.ok(Array.isArray(ids) && ids.length > 0, `No sources: ${label}`);
  for (const id of ids) {
    assert.ok(sources[id], `Missing source key "${id}" in ${label}`);
    present(sources[id].title, `source ${id}.title`);
    assert.equal(new URL(sources[id].url).protocol, 'https:', `source ${id} must be https`);
  }
};
assert.ok(['infra', 'java', 'kafka'].includes(draft.target), 'draft.target must be infra | java | kafka');
assert.ok(draft.sources && typeof draft.sources === 'object', 'draft.sources missing');
const qids = new Set();
let concepts = 0, questions = 0;
for (const chapter of draft.chapters || []) {
  assert.match(chapter.id, /^[a-z0-9-]+$/, `Bad chapter id ${chapter.id}`);
  present(chapter.title, `${chapter.id}.title`);
  const l = chapter.lesson;
  for (const f of ['overview', 'problem', 'solution']) present(l[f], `${chapter.id}.lesson.${f}`);
  assert.ok(l.concepts.length >= 2, `${chapter.id}: need >= 2 concepts`);
  assert.ok(l.workflow.length >= 3, `${chapter.id}: need >= 3 workflow steps`);
  assert.ok(l.tradeoffs.length >= 2, `${chapter.id}: need >= 2 tradeoffs`);
  for (const c of l.concepts) {
    concepts++;
    for (const f of ['term', 'meaning', 'purpose', 'practicalExample', 'interviewAnswer']) present(c[f], `${chapter.id} concept ${c.term}.${f}`);
    assert.ok(c.rules.length >= 3, `${chapter.id} concept ${c.term}: need >= 3 rules`);
    assert.equal(new Set(c.rules).size, c.rules.length, `${chapter.id} concept ${c.term}: duplicate rules`);
  }
  if (l.example) { present(l.example.title, `${chapter.id}.example.title`); present(l.example.code, `${chapter.id}.example.code`); }
  refs(l.sources, draft.sources, `${chapter.id}.lesson`);
  assert.ok(chapter.questions.length >= 3, `${chapter.id}: need >= 3 questions`);
  assert.ok(chapter.questions.some(q => q.kind === 'theory'), `${chapter.id}: need a theory question`);
  if (draft.target !== 'kafka') assert.ok(chapter.questions.some(q => q.kind === 'scenario'), `${chapter.id}: need a scenario question`);
  for (const q of chapter.questions) {
    questions++;
    assert.match(q.id, /^[a-z0-9-]+$/, `Bad question id ${q.id}`);
    assert.ok(!qids.has(q.id), `Duplicate question id ${q.id}`); qids.add(q.id);
    assert.ok(['theory', 'scenario'].includes(q.kind), `${q.id}: kind must be theory|scenario`);
    for (const f of ['title', 'answer', 'minimum', 'deep', 'deepAnswer', 'frame']) present(q[f], `${q.id}.${f}`);
    assert.ok(q.middle.length >= 2, `${q.id}: need >= 2 middle points`);
    refs(q.sources, draft.sources, q.id);
  }
}
for (const item of draft.cases || []) {
  assert.ok(['actual', 'proposal'].includes(item.status), `${item.id}: status`);
  for (const f of ['basis', 'perspective', 'problem', 'why', 'spoken']) present(item[f], `${item.id}.${f}`);
  assert.ok(item.flow.length >= 4, `${item.id}: flow >= 4`);
  assert.ok(item.implementation.length >= 2, `${item.id}: implementation >= 2`);
  assert.ok(item.questions.length >= 3, `${item.id}: questions >= 3`);
  refs(item.sources, draft.sources, item.id);
}
const text = JSON.stringify(draft);
assert.ok(!text.includes('undefined'), 'Text contains "undefined"');
assert.ok(!text.includes('�'), 'Text contains replacement character');
assert.ok(!text.includes('bản tin'), 'Use "message", not "bản tin"');
console.log(`PASS ${path.basename(file)}: ${(draft.chapters || []).length} chapters, ${concepts} concepts, ${questions} questions, ${(draft.cases || []).length} cases`);
