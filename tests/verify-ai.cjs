'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../interview-core.js');
const { createBridge } = require('../scripts/gemini-bridge.cjs');
const source = fs.readFileSync(path.join(__dirname, '../interview-ai.js'), 'utf8');
const fixture = () => ({ reply: '<script>not executed</script>', scores: Object.fromEntries(core.rubric.map(item => [item.id, { value: 3, reason: 'Reason' }])), strengths: ['Strength'], issues: [{ severity: 'concept', segmentIndex: 0, problem: 'Problem', fix: 'Correction' }], missing: ['Missing'], improvedAnswer: 'Stronger answer', followUp: 'Why?', uncertainties: [] });
const question = { id: 'q1', title: 'A question?', answer: 'Reference', minimum: ['Minimum'], middle: ['Middle'] };
async function main() {
  let output = fixture(), translations = [], destroyed = 0, replacementURL;
  const context = vm.createContext({ AbortSignal, URLSearchParams, isSecureContext: true, location: { hash: '#gemini-bridge=' + 'a'.repeat(64), pathname: '/study-tech-web/', search: '' }, history: { replaceState(_a, _b, url) { replacementURL = url; } },
    LanguageModel: { async availability() { return 'available'; }, async create() { return { async clone() { return { async prompt() { return typeof output === 'string' ? output : JSON.stringify(output); }, destroy() { destroyed++; } }; }, destroy() { destroyed++; } }; } },
    Translator: { async availability() { return 'available'; }, async create(options) { return { async translate(text) { translations.push({ text, from: options.sourceLanguage }); return text; }, destroy() { destroyed++; } }; } },
  });
  vm.runInContext(source, context);
  const ai = context.InterviewAI;
  assert.equal(ai.hasBridgeToken(), true); assert.equal(replacementURL, '/study-tech-web/');
  assert.equal(await ai.availability(), 'available'); await ai.connectLocal();
  const answer = 'Câu trả lời thứ nhất. Câu trả lời thứ hai.';
  let result = await ai.run({ provider: 'chrome', question, level: 'Middle', answer, signal: AbortSignal.timeout(5000) });
  assert.ok(answer.includes(result.result.issues[0].quote)); assert.equal(result.result.answer, answer);
  const session = { id: 'iv-test', level: 'Middle', questions: [question] };
  const report = core.validateReport({ schemaVersion: 1, sessionId: session.id, level: session.level, results: [result.result] }, session);
  assert.equal(core.summarize(report, session).score, 75);
  assert.ok(translations.some(item => item.from === 'vi')); assert.ok(translations.some(item => item.from === 'en')); assert.equal(destroyed, 1);
  output.issues[0].segmentIndex = 200;
  await assert.rejects(ai.run({ provider: 'chrome', question, level: 'Middle', answer }), /căn cứ/);
  output = fixture(); output.scores.accuracy.value = 5;
  await assert.rejects(ai.run({ provider: 'chrome', question, level: 'Middle', answer }), /điểm không hợp lệ/);
  output = 'Discuss a counterexample'; result = await ai.run({ provider: 'chrome', question, level: 'Middle', answer, mode: 'debate' });
  assert.equal(result.result, undefined); assert.equal(result.reply, output);
  output = 'not json'; await assert.rejects(ai.run({ provider: 'chrome', question, level: 'Middle', answer }), /đánh giá hợp lệ/);
  await assert.rejects(ai.run({ provider: 'chrome', question, level: 'Middle', answer: '' }), /Nhập/);
  ai.destroy(); assert.equal(destroyed, 8);
  const unsupported = vm.createContext({}); vm.runInContext(source, unsupported); assert.equal(await unsupported.InterviewAI.availability(), 'unsupported');
  await assert.rejects(unsupported.InterviewAI.connectLocal(), /chưa có AI/);
  let attemptedCreate = false;
  const unavailable = vm.createContext({ isSecureContext: true, LanguageModel: { availability: async () => 'unavailable', create() { attemptedCreate = true; } }, Translator: { availability: async () => 'available' } });
  vm.runInContext(source, unavailable); await assert.rejects(unavailable.InterviewAI.connectLocal(), /chưa đáp ứng/); assert.equal(attemptedCreate, false);
  // Exercise the real HTTP boundary with a fake model: no Google calls or credentials.
  let calls = 0, fail = false;
  const bridge = createBridge({ token: 'b'.repeat(64), allowedOrigin: 'https://huyvulccd.github.io', runner: async () => { calls++; if (fail) throw new Error('fixture provider failure'); return 'Gemini fixture'; } });
  await new Promise(resolve => bridge.server.listen(0, '127.0.0.1', resolve));
  const address = `http://127.0.0.1:${bridge.server.address().port}`;
  const headers = { Origin: 'https://huyvulccd.github.io', Authorization: 'Bearer ' + 'b'.repeat(64), 'Content-Type': 'application/json' };
  try {
    let response = await fetch(address + '/ask', { method: 'POST', headers: { ...headers, Origin: 'https://evil.example' }, body: JSON.stringify({ prompt: 'test' }) }); assert.equal(response.status, 403);
    response = await fetch(address + '/ask', { method: 'POST', headers: { ...headers, Authorization: 'bad' }, body: JSON.stringify({ prompt: 'test' }) }); assert.equal(response.status, 401); assert.equal(calls, 0);
    response = await fetch(address + '/health', { headers }); assert.equal(response.status, 200); assert.equal((await response.json()).ready, true);
    response = await fetch(address + '/ask', { method: 'OPTIONS', headers }); assert.equal(response.status, 204); assert.equal(response.headers.get('access-control-allow-origin'), headers.Origin);
    response = await fetch(address + '/ask', { method: 'POST', headers, body: JSON.stringify({ prompt: 'test', command: 'not permitted' }) }); assert.equal(response.status, 400); assert.equal(calls, 0);
    response = await fetch(address + '/ask', { method: 'POST', headers, body: JSON.stringify({ prompt: 'test' }) }); assert.equal(response.status, 200); assert.equal((await response.json()).response, 'Gemini fixture'); assert.equal(calls, 1);
    fail = true; response = await fetch(address + '/ask', { method: 'POST', headers, body: JSON.stringify({ prompt: 'test' }) }); assert.equal(response.status, 502);
  } finally { await new Promise(resolve => bridge.server.close(resolve)); }
  console.log('PASS: on-device translation and evaluation, evidence mapping, invalid grades, debate, unsupported browser, fragment pairing and authenticated localhost boundary. Model responses are fixtures; no live model test.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
