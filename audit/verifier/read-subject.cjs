const fs = require('fs');
const vm = require('vm');
const ctx = vm.createContext({});
const html = fs.readFileSync('index.html', 'utf8');
for (const src of [...html.matchAll(/<script src="(content\/[^\"]+)"/g)].map(m=>m[1])) vm.runInContext(fs.readFileSync(src, 'utf8'), ctx, {filename: src});
const registry = fs.readFileSync('app.js','utf8').split('const subjectsByTopic')[0];
vm.runInContext(registry+';globalThis.subjects=studySubjects',ctx);
const subjects=ctx.subjects;
if (process.argv[2]==='inventory') {
  console.log(JSON.stringify(subjects.map(s=>({topic:s.topic,groups:s.groups.map(g=>({id:g.id,concepts:s.lessons[g.id].concepts?.map(c=>c.term),questionIds:g.questionIds})),caseIds:s.project.cases.map(c=>({id:c.id,questions:c.questions?.map(q=>q.id||q.title)}))})),null,2));
} else {
  const s=subjects.find(x=>x.topic===process.argv[2]);
  const groupArg=process.argv[3];
  const out=groupArg==='project'?s.project:groupArg==='questions'?s.questions:groupArg?s.groups.filter((g,i)=>groupArg.split(',').includes(String(i+1))).map(g=>({id:g.id,title:g.title,lesson:s.lessons[g.id],questions:s.questions.filter(q=>g.questionIds.includes(q.id))})):s;
  console.log(JSON.stringify(out,null,1));
}
