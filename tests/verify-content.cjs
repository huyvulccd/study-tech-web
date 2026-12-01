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
  // Hạ tầng & Microservice đang làm dần (P1–P3 xong, P4–P5 chưa viết) nên được phép ít hơn 10 nhóm.
  assert.ok(subject.groups.length >= 10 || subject.topic === 'Hạ tầng & Microservice');
  for (const group of subject.groups) {
    assert.match(group.id, /^[a-z0-9-]+$/, 'Group ID must be safe for DOM and saved progress');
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
    if (subject.topic === 'Redis') {
      const walkthrough = lesson.walkthrough;
      assert.ok(walkthrough, `Missing mechanism example: ${group.id}`);
      for (const field of ['title', 'scenario', 'conclusion']) present(walkthrough[field]);
      assert.ok(walkthrough.terms.length >= 2);
      for (const pair of walkthrough.terms) { assert.equal(pair.length, 2); pair.forEach(present); }
      assert.equal(walkthrough.check.length, 2); walkthrough.check.forEach(present);
      assert.ok(walkthrough.steps.length >= 4);
      for (const step of walkthrough.steps) {
        for (const field of ['title', 'app', 'redis', 'result']) present(step[field]);
        assert.equal(typeof step.command, 'string');
        assert.ok(step.state.length > 0);
        for (const row of step.state) { assert.equal(row.length, 3); row.forEach(present); }
      }
      refs(walkthrough.sources, subject.sources);
      assert.ok(walkthrough.sources.every(id => lesson.sources.includes(id)));
    }
    const groupQuestions = subject.questions.filter(q => q.group === group.id);
    assert.deepEqual(Array.from(group.questionIds), Array.from(groupQuestions, q => q.id));
    assert.ok(groupQuestions.some(q => q.kind === 'theory'));
    assert.ok(groupQuestions.some(q => q.kind === 'scenario') || subject.topic === 'Kafka');
  }
  for (const q of subject.questions) {
    assert.ok(!ids.has(q.id), `Duplicate question ${q.id}`); ids.add(q.id);
    assert.ok(subject.groups.some(group => group.id === q.group));
    assert.equal(q.topic, subject.topic);
    assert.ok(['Fresher','Middle','Middle+','Middle / Middle+'].includes(q.level));
    if (q.level === 'Fresher') assert.equal(subject.topic, 'Web & API');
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
const webApi = subjects.find(s => s.topic === 'Web & API');
assert.equal(webApi.groups.length, 36);
assert.equal(webApi.questions.length, 108);
const fresherGroups = webApi.groups.filter(group => group.level === 'Fresher');
const fresherQuestions = webApi.questions.filter(q => q.level === 'Fresher');
assert.equal(fresherGroups.length, 12);
assert.equal(fresherQuestions.length, 36);
assert.equal(fresherQuestions.filter(q => q.kind === 'theory').length, 24);
assert.equal(fresherQuestions.filter(q => q.kind === 'scenario').length, 12);
assert.ok(fresherGroups.every(group => group.id.startsWith('webapi-fresher-')));
assert.ok(fresherQuestions.every(q => fresherGroups.some(group => q.group === group.id)));
assert.equal(webApi.questions.filter(q => q.level === 'Middle / Middle+').length, 72);
assert.equal(webApi.groups.filter(group => group.level === 'Middle / Middle+').length, 24);
assert.ok(subjects.filter(subject => subject.topic !== 'Web & API').every(subject => subject.questions.every(q => q.level !== 'Fresher')));
assert.ok(webApi.groups.every(group => group.id.startsWith('webapi-')));
assert.equal(webApi.project.cases.length, 3);
assert.ok(webApi.project.cases.every(item => item.status === 'proposal'));
const infra = subjects.find(s => s.topic === 'Hạ tầng & Microservice');
assert.equal(infra.groups.length, 6);
assert.equal(infra.questions.length, 18);
assert.ok(infra.groups.every(group => group.id.startsWith('infra-')));
assert.ok(infra.project.cases.every(item => item.status === 'proposal'));
assert.equal(ids.size, 429);
assert.equal(groupIds.size, 145);
assert.equal(conceptCount, 348);
assert.equal(caseIds.size, 24);
assert.equal(projectQuestions, 81);
console.log('PASS: 9 subjects, 145 complete lessons, 348 concepts, 429 questions, 24 project cases / 81 project questions; 12 Fresher lessons / 36 questions only in Web & API, unchanged 24 Middle lessons, safe IDs and valid sources.');
