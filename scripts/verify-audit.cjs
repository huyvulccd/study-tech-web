'use strict';
// Checks declared review coverage. It cannot prove a human/agent read every claim.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const read = file => JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const manifest = read('audit/manifest.json');
for (const reviewer of ['challenger','verifier']) {
  const coverage = read(`audit/${reviewer}/coverage.json`);
  assert.equal(coverage.subjects.length,manifest.subjects.length,`${reviewer}: missing subjects`);
  assert.equal(new Set(coverage.subjects.map(subject=>subject.topic)).size,manifest.subjects.length);
  for (const expected of manifest.subjects) {
    const actual = coverage.subjects.find(subject=>subject.topic===expected.topic);
    assert.ok(actual,`${reviewer}: missing ${expected.topic}`);
    for (const [field,values] of [['lessonIds',expected.lessons.map(item=>item.id)],['questionIds',expected.questions.map(item=>item.id)],['caseIds',expected.cases.map(item=>item.id)]]) {
      assert.equal(new Set(actual[field]).size,actual[field].length,`${reviewer}/${expected.topic}: duplicate ${field}`);
      assert.deepEqual([...actual[field]].sort(),[...values].sort(),`${reviewer}/${expected.topic}: incomplete ${field}`);
    }
    const report = path.resolve(root,actual.report);
    assert.ok(report.startsWith(path.join(root,'audit',reviewer)+path.sep),`${reviewer}: unexpected report path`);
    const body = fs.readFileSync(report,'utf8');
    for (const lesson of expected.lessons) {
      const row = new RegExp('^\\|\\s*`?'+lesson.id+'`?\\s*\\|','m');
      assert.ok(row.test(body),`${reviewer}/${expected.topic}: no per-lesson review row: ${lesson.id}`);
    }
  }
}
console.log(`PASS: both reviewers declare all ${manifest.totals.subjects} subjects / ${manifest.totals.lessons} lessons / ${manifest.totals.questions} questions / ${manifest.totals.cases} cases; every lesson appears in each review report.`);
