// Không cần cài dependency: chạy node tests/verify-content.cjs tại root.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const context = vm.createContext({});
for (const match of html.matchAll(/<script src="([^"]+)" defer><\/script>/g)) {
  if (['notes.js','debate.js'].includes(match[1])) continue;
  const filename = path.join(root, match[1]);
  new vm.Script(fs.readFileSync(filename, 'utf8'), { filename }).runInContext(context);
}
const subjects = vm.runInContext('studySubjects', context);
const ids = new Set(), groupIds = new Set(), caseIds = new Set();
let conceptCount = 0, projectQuestions = 0;
const present = value => assert.ok(typeof value === 'string' && value.trim().length > 0);
const refs = (ids, sources) => {
  assert.ok(ids.length > 0);
  for (const id of ids) { assert.ok(sources[id], `Missing source ${id}`); present(sources[id].title); assert.equal(new URL(sources[id].url).protocol, 'https:'); }
};
for (const subject of subjects) {
  present(subject.scope);
  assert.ok(subject.groups.length >= 10);
  for (const group of subject.groups) {
    assert.ok(!groupIds.has(group.id)); groupIds.add(group.id);
    const lesson = subject.lessons[group.id];
    for (const field of ['overview','problem','solution']) present(lesson[field]);
    assert.ok(lesson.concepts.length >= 2);
    assert.ok(lesson.workflow.length >= 3);
    assert.ok(lesson.tradeoffs.length >= 2);
    for (const concept of lesson.concepts) {
      conceptCount++;
      for (const field of ['term','meaning','purpose','practicalExample','interviewAnswer']) present(concept[field]);
      assert.ok(concept.rules.length >= 3);
      assert.equal(new Set(concept.rules).size, concept.rules.length);
    }
    refs(lesson.sources, subject.sources);
    const groupQuestions = subject.questions.filter(q => q.group === group.id);
    assert.deepEqual(Array.from(group.questionIds), Array.from(groupQuestions, q => q.id));
    assert.ok(groupQuestions.some(q => q.kind === 'theory'));
    assert.ok(groupQuestions.some(q => q.kind === 'scenario') || subject.topic === 'Kafka');
  }
  for (const q of subject.questions) {
    assert.ok(!ids.has(q.id), `Duplicate question ${q.id}`); ids.add(q.id);
    assert.ok(subject.groups.some(group => group.id === q.group));
    assert.equal(q.topic, subject.topic);
    assert.ok(['theory','scenario'].includes(q.kind));
    for (const field of ['title','answer','minimum','deep','deepAnswer','frame']) present(q[field]);
    assert.ok(q.middle.length >= 2);
    refs(q.sources, subject.sources);
  }
  const project = subject.project;
  const projectSources = { ...subject.sources, ...project.sources };
  for (const item of project.cases) {
    assert.ok(!caseIds.has(item.id)); caseIds.add(item.id);
    assert.ok(['actual','proposal'].includes(item.status));
    for (const field of ['basis','perspective','problem','why','spoken']) present(item[field]);
    assert.ok(item.flow.length >= 4);
    assert.ok(item.implementation.length >= 2);
    assert.ok(item.questions.length >= 3);
    projectQuestions += item.questions.length;
    refs(item.sources, projectSources);
  }
}
const newSubjects = subjects.filter(subject => subject.topic !== 'Kafka');
for (const subject of newSubjects) {
  const text = JSON.stringify(subject);
  assert.ok(!text.includes('bản tin'));
  assert.ok(!text.includes('undefined'));
  assert.ok(!text.includes('\ufffd'));
}
assert.equal(subjects.find(s => s.topic === 'Kafka').questions.length, 30);
assert.equal(subjects.find(s => s.topic === 'Redis').questions.length, 39);
assert.equal(subjects.find(s => s.topic === 'Database').questions.length, 39);
assert.equal(subjects.find(s => s.topic === 'Design pattern').questions.length, 30);
assert.equal(subjects.find(s => s.topic === 'Keycloak').questions.length, 39);
assert.equal(subjects.find(s => s.topic === 'Keycloak').groups.length, 13);
assert.equal(subjects.find(s => s.topic === 'Java').questions.length, 60);
assert.equal(subjects.find(s => s.topic === 'Java').groups.length, 20);
assert.equal(subjects.find(s => s.topic === 'Java').groups.at(-1).id, 'java-gc');
const spring = subjects.find(s => s.topic === 'Spring');
assert.equal(spring.questions.length, 66);
assert.equal(spring.groups.length, 22);
assert.deepEqual(Array.from(spring.lessons['spring-propagation'].comparison, row => row.option), ['REQUIRED','SUPPORTS','MANDATORY','REQUIRES_NEW','NOT_SUPPORTED','NEVER','NESTED']);
assert.deepEqual(Array.from(spring.lessons['spring-isolation-readonly'].comparison, row => row.option), ['DEFAULT','READ_UNCOMMITTED','READ_COMMITTED','REPEATABLE_READ','SERIALIZABLE']);
assert.equal(ids.size, 303);
assert.equal(groupIds.size, 103);
assert.equal(conceptCount, 248);
assert.equal(caseIds.size, 20);
assert.equal(projectQuestions, 69);
console.log('PASS: 7 subjects, 103 complete lessons, 248 concepts, 303 questions, 20 project cases / 69 project questions, unique IDs, full propagation/isolation tables, valid sources and content structure.');
