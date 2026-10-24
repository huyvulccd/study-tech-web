'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { build } = require('../debate.js');
const entry = { topic: 'Kafka', title: 'Topic, partition và offset', scope: 'Middle Backend', content: 'Nội dung riêng của mục học. Offset là vị trí trong từng partition.', sources: [{ title: 'Kafka', url: 'https://kafka.apache.org/' }] };
const prompt = build(entry, 'Middle+');
assert.ok(prompt.includes(entry.content)); assert.ok(prompt.includes(entry.title)); assert.ok(prompt.includes(entry.sources[0].url));
assert.match(prompt, /MỨC MỤC TIÊU: Middle\+/); assert.match(prompt, /Không giới hạn số câu/); assert.match(prompt, /đến khi tôi nói/); assert.match(prompt, /Không cần xuất JSON/);
assert.throws(() => build(entry, 'Senior')); assert.throws(() => build(null));
assert.throws(() => build(entry, 'Fresher'));
const fresherEntry = { ...entry, topic: 'Web & API', level: 'Fresher', title: 'HTTP cơ bản', scope: 'Fresher Web & API', content: 'HTTP request có method và target; response có status.' };
const fresherPrompt = build(fresherEntry);
assert.match(fresherPrompt, /MỨC MỤC TIÊU: Fresher/);
assert.match(fresherPrompt, /Giải thích thuật ngữ trước khi hỏi tiếp/);
assert.match(fresherPrompt, /Không giới hạn số câu/);
assert.ok(!fresherPrompt.includes('Middle cần'));
assert.throws(() => build(fresherEntry, 'Middle+'));
assert.throws(() => build({ ...fresherEntry, topic: 'Java' }, 'Fresher'));
assert.throws(() => build({ ...fresherEntry, level: 'Middle / Middle+' }, 'Fresher'));
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('debate.js')); assert.ok(!/interview-ai|interview-core|interview\.js|ai-answer|interview-history|gemini-bridge/.test(html));
for (const match of html.matchAll(/<script src="([^"]+)" defer><\/script>/g)) {
  const script = fs.readFileSync(path.join(root, match[1]), 'utf8');
  assert.ok(!/\bfetch\s*\(|\bLanguageModel\b|\bTranslator\b|modelContext|127\.0\.0\.1:14583/.test(script), `Unexpected AI/network integration in ${match[1]}`);
}
console.log('PASS: portable debate prompt, level/source preservation, open-ended interview instructions and no AI/network integration in published scripts.');
