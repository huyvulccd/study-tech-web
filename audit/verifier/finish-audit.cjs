'use strict';
const fs = require('node:fs');
const manifest = JSON.parse(fs.readFileSync('audit/manifest.json','utf8'));
const order = ['Kafka','Redis','Database','Design pattern','Keycloak','Java','Spring','Web & API'];
const reportNames = ['kafka','redis','database','patterns','keycloak','java','spring','web-api'];
const subjects = order.map((topic,index) => {
  const subject = manifest.subjects.find(item=>item.topic===topic);
  return {
    topic,
    lessonIds: subject.lessons.map(item=>item.id),
    questionIds: subject.questions.map(item=>item.id),
    caseIds: subject.cases.map(item=>item.id),
    report: `audit/verifier/${reportNames[index]}.md`
  };
});
fs.writeFileSync('audit/verifier/coverage.json',JSON.stringify({subjects},null,2)+'\n');
for (const item of subjects) {
  const body = fs.readFileSync(item.report,'utf8');
  for (const id of item.lessonIds) {
    if (!body.includes(`| ${id} |`)) throw new Error(`Missing report row: ${id}`);
  }
}
console.log(JSON.stringify({subjects:subjects.length,lessons:subjects.reduce((n,s)=>n+s.lessonIds.length,0),questions:subjects.reduce((n,s)=>n+s.questionIds.length,0),cases:subjects.reduce((n,s)=>n+s.caseIds.length,0)}));
