'use strict';
// Private audit inventory; never loaded or published by the website.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const context = vm.createContext({});
const scripts = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(match => match[1]);
for (const file of scripts.filter(file => !['notes.js','debate.js'].includes(file))) {
  new vm.Script(fs.readFileSync(path.join(root,file),'utf8'),{filename:file}).runInContext(context);
}
const subjects = JSON.parse(vm.runInContext('JSON.stringify(studySubjects)',context));
const manifest = {
  baseline: execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
  scripts,
  subjects: subjects.map(subject => ({
    topic: subject.topic,
    lessons: subject.groups.map(group => ({ id:group.id,title:group.title,level:group.level || 'Middle / Middle+',concepts:subject.lessons[group.id].concepts.map(item=>item.term),questions:group.questionIds })),
    questions: subject.questions.map(question=>({id:question.id,group:question.group,title:question.title,level:question.level})),
    cases: subject.project.cases.map(item=>({id:item.id,status:item.status,title:item.title,questions:item.questions.map(question=>question.title)})),
    sources: Object.fromEntries(Object.entries({...subject.sources,...subject.project.sources}).map(([key,value])=>[key,value.url])),
  })),
};
manifest.totals = {
  subjects:manifest.subjects.length,
  lessons:manifest.subjects.reduce((count,subject)=>count+subject.lessons.length,0),
  concepts:manifest.subjects.reduce((count,subject)=>count+subject.lessons.reduce((n,lesson)=>n+lesson.concepts.length,0),0),
  questions:manifest.subjects.reduce((count,subject)=>count+subject.questions.length,0),
  cases:manifest.subjects.reduce((count,subject)=>count+subject.cases.length,0),
  caseQuestions:manifest.subjects.reduce((count,subject)=>count+subject.cases.reduce((n,item)=>n+item.questions.length,0),0),
};
const target = path.join(root,'audit','manifest.json');
fs.mkdirSync(path.dirname(target),{recursive:true});
fs.writeFileSync(target,JSON.stringify(manifest,null,2)+'\n','utf8');
console.log(JSON.stringify({baseline:manifest.baseline,totals:manifest.totals,manifest:target}));
