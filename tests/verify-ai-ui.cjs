// Pass the directory of an existing jsdom installation as the first argument.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require(process.argv[2] || 'jsdom');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
async function main() {
  const dom = new JSDOM(html, { url: 'https://huyvulccd.github.io/study-tech-web/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  const dialog = d.querySelector('#interview-dialog'); dialog.showModal = function () { this.open = true; }; dialog.close = function () { this.open = false; };
  let pending = null, fixtureCalls = [], fail = false;
  for (const match of html.matchAll(/<script src="([^"]+)" defer><\/script>/g)) {
    if (match[1] === 'interview-ai.js') continue;
    if (match[1] === 'interview.js') {
      w.InterviewAI = { hasBridgeToken: () => false, availability: async () => 'unsupported', connectLocal: async () => {}, connectBridge: async () => {}, destroy() {}, async run(options) {
        fixtureCalls.push(options);
        if (pending) return new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(new w.DOMException('Stopped', 'AbortError')), { once: true }));
        if (fail) throw new Error('Fixture AI unavailable');
        if (options.mode === 'debate') return { reply: '<img src=x onerror=alert(1)> A counterexample.' };
        return { reply: 'AI feedback. Why does this mechanism exist?', result: { questionId: options.question.id, answer: options.answer, scores: Object.fromEntries(['accuracy', 'coverage', 'reasoning', 'clarity'].map(id => [id, { value: 3, reason: 'Fixture reason' }])), strengths: ['Fixture strength'], issues: [], missing: [], improvedAnswer: 'A better fixture answer', followUp: 'Why?', uncertainties: [] } };
      } };
    }
    new vm.Script(fs.readFileSync(path.join(root, match[1]), 'utf8'), { filename: match[1] }).runInContext(dom.getInternalVMContext());
  }
  d.querySelector('[data-interview-entry]').click(); d.querySelector('#interview-setup').dispatchEvent(new w.SubmitEvent('submit', { bubbles: true, cancelable: true })); await tick();
  assert.ok(d.querySelector('#ai-current-question').textContent); assert.match(d.querySelector('#ai-browser-check').textContent, /chưa hỗ trợ/);
  assert.equal(d.querySelector('[value=grade]').disabled, true);
  d.querySelector('[data-ai-connect]').click(); await tick(); assert.equal(d.querySelector('[value=grade]').disabled, false);
  const submit = async mode => { const form = d.querySelector('#ai-answer-form'); form.dispatchEvent(new w.SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: form.querySelector(`[value=${mode}]`) })); await tick(); };
  d.querySelector('#ai-answer').value = 'Câu trả lời thật của tôi.'; await submit('grade');
  assert.match(d.querySelector('.interview-score').textContent, /75\/100/); assert.equal(d.querySelectorAll('.ai-message').length, 2);
  const stored = w.localStorage.getItem('devprep-interviews-v1');
  d.querySelector('#ai-answer').value = 'Tôi không đồng ý, nếu có retry thì sao?'; await submit('debate');
  assert.equal(w.localStorage.getItem('devprep-interviews-v1'), stored); assert.equal(d.querySelectorAll('.ai-message').length, 4); assert.equal(d.querySelector('.ai-message img'), null);
  assert.equal(fixtureCalls.at(-1).history.length, 2);
  fail = true; d.querySelector('#ai-answer').value = 'Giữ lại câu này nếu AI lỗi.'; await submit('grade');
  assert.equal(d.querySelector('#ai-answer').value, 'Giữ lại câu này nếu AI lỗi.'); assert.match(d.querySelector('#interview-status').textContent, /unavailable/); assert.equal(w.localStorage.getItem('devprep-interviews-v1'), stored);
  fail = false; pending = true; await submit('grade'); assert.equal(d.querySelector('[value=grade]').disabled, true); d.querySelector('[data-ai-stop]').click(); await tick();
  assert.equal(d.querySelector('#ai-answer').value, 'Giữ lại câu này nếu AI lỗi.'); assert.match(d.querySelector('#interview-status').textContent, /Đã dừng/);
  pending = false; const before = d.querySelector('#ai-current-question').textContent; d.querySelector('[data-ai-move="1"]').click(); assert.notEqual(d.querySelector('#ai-current-question').textContent, before);
  d.querySelector('#ai-provider').value = 'gemini'; d.querySelector('#ai-provider').dispatchEvent(new w.Event('change', { bubbles: true })); assert.equal(d.querySelector('#ai-gemini-info').hidden, false); assert.equal(d.querySelector('[value=grade]').disabled, true);
  assert.ok(d.querySelector('a[download]').href.endsWith('/study-tech-web/downloads/gemini-bridge.cjs'));
  dom.window.close(); console.log('PASS: real UI with fixture AI: connection gating, inline answers, weighted report, debate without grade overwrite, escaped messages, failure preservation, cancellation and question navigation.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
