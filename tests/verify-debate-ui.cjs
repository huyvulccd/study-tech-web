// Use an existing jsdom installation: node tests/verify-debate-ui.cjs <module-directory>
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require(process.argv[2] || 'jsdom');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
async function main() {
  const dom = new JSDOM(html, { url: 'https://huyvulccd.github.io/study-tech-web/', runScripts: 'outside-only' });
  try {
    const w = dom.window, d = w.document;
    let copied = '', fail = false, network = 0;
    Object.defineProperty(w.navigator, 'clipboard', { value: { async writeText(value) { if (fail) throw new Error('Clipboard denied'); copied = value; } } });
    w.fetch = () => { network++; throw new Error('No network expected'); };
    const dialog = d.querySelector('#debate-dialog'); dialog.showModal = function () { this.open = true; }; dialog.close = function () { this.open = false; };
    for (const match of html.matchAll(/<script src="([^"]+)" defer><\/script>/g)) new vm.Script(fs.readFileSync(path.join(root, match[1]), 'utf8'), { filename: match[1] }).runInContext(dom.getInternalVMContext());
    d.querySelector('[data-topic="Keycloak"]').click();
    assert.equal(d.querySelectorAll('[data-group]').length, 13);
    assert.equal(d.querySelectorAll('.note').length, 39);
    for (const lesson of d.querySelectorAll('[data-group]')) {
      assert.equal(lesson.open, false);
      assert.ok(lesson.querySelector('.topic-theory').compareDocumentPosition(lesson.querySelector('.topic-practice')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
      for (const source of lesson.querySelectorAll('.sources a')) assert.ok(source.textContent.trim() && source.textContent !== 'undefined');
    }
    d.querySelector('[data-kind="theory"]').click(); assert.equal(d.querySelectorAll('.note').length, 26); assert.equal(d.querySelector('#project-section').hidden, true);
    d.querySelector('[data-kind="scenario"]').click(); assert.equal(d.querySelectorAll('.note').length, 13); assert.equal(d.querySelector('#project-section').hidden, false);
    d.querySelector('[data-kind="all"]').click();
    const search = d.querySelector('#search-input'); search.value = 'code_verifier'; search.dispatchEvent(new w.Event('input'));
    assert.equal(d.querySelectorAll('[data-group]').length, 1); assert.equal(d.querySelector('[data-group]').dataset.group, 'keycloak-code-pkce');
    search.value = ''; search.dispatchEvent(new w.Event('input'));
    const done = d.querySelector('[data-done]'), savedId = done.dataset.done; done.checked = true; done.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.querySelector('[data-save]').click();
    const onlySaved = d.querySelector('#only-saved'); onlySaved.checked = true; onlySaved.dispatchEvent(new w.Event('change'));
    assert.equal(d.querySelectorAll('.note').length, 1);
    d.querySelector('[data-topic="Java"]').click(); assert.equal(d.querySelectorAll('.note').length, 0);
    d.querySelector('[data-topic="Keycloak"]').click(); assert.equal(d.querySelectorAll('.note').length, 1);
    const progress = JSON.parse(w.localStorage.getItem('devprep-template')); assert.ok(progress.done.includes(savedId)); assert.ok(progress.saved.includes(savedId));
    onlySaved.checked = false; onlySaved.dispatchEvent(new w.Event('change'));
    assert.equal(d.querySelectorAll('.note').length, 39);
    d.querySelector('[data-topic="Java"]').click();
    assert.equal(d.querySelectorAll('[data-group]').length, 20); assert.equal(d.querySelectorAll('.note').length, 60);
    assert.equal([...d.querySelectorAll('[data-group]')].at(-1).dataset.group, 'java-gc');
    for (const lesson of d.querySelectorAll('[data-group]')) {
      assert.equal(lesson.open, false);
      assert.ok(lesson.querySelector('.topic-theory').compareDocumentPosition(lesson.querySelector('.topic-practice')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
    }
    d.querySelector('[data-kind="theory"]').click(); assert.equal(d.querySelectorAll('.note').length, 40); assert.equal(d.querySelector('#project-section').hidden, true);
    d.querySelector('[data-kind="scenario"]').click(); assert.equal(d.querySelectorAll('.note').length, 20);
    d.querySelector('[data-kind="all"]').click();
    search.value = 'MIN_TREEIFY_CAPACITY'; search.dispatchEvent(new w.Event('input'));
    assert.equal(d.querySelectorAll('[data-group]').length, 1); assert.equal(d.querySelector('[data-group]').dataset.group, 'java-hashmap');
    d.querySelector('[data-debate-copy="lesson:java-hashmap"]').click(); await new Promise(resolve => setImmediate(resolve));
    assert.match(copied, /MIN_TREEIFY_CAPACITY=64/); assert.match(copied, /TREEIFY_THRESHOLD=8/); assert.ok(!copied.includes('Keycloak'));
    search.value = ''; search.dispatchEvent(new w.Event('input'));
    const javaSave = d.querySelector('[data-save]'); javaSave.click();
    onlySaved.checked = true; onlySaved.dispatchEvent(new w.Event('change')); assert.equal(d.querySelectorAll('.note').length, 1);
    d.querySelector('[data-topic="Keycloak"]').click(); assert.equal(d.querySelectorAll('.note').length, 1);
    onlySaved.checked = false; onlySaved.dispatchEvent(new w.Event('change'));
    d.querySelector('[data-topic="Spring"]').click();
    assert.equal(d.querySelectorAll('[data-group]').length, 22); assert.equal(d.querySelectorAll('.note').length, 66);
    for (const lesson of d.querySelectorAll('[data-group]')) {
      assert.equal(lesson.open, false);
      assert.ok(lesson.querySelector('.topic-theory').compareDocumentPosition(lesson.querySelector('.topic-practice')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
      for (const source of lesson.querySelectorAll('.sources a')) assert.ok(source.textContent.trim() && source.textContent !== 'undefined');
    }
    d.querySelector('[data-kind="theory"]').click(); assert.equal(d.querySelectorAll('.note').length, 44); assert.equal(d.querySelector('#project-section').hidden, true);
    d.querySelector('[data-kind="scenario"]').click(); assert.equal(d.querySelectorAll('.note').length, 22);
    d.querySelector('[data-kind="all"]').click();
    search.value = 'rollbackFor=IOException.class'; search.dispatchEvent(new w.Event('input'));
    assert.equal(d.querySelectorAll('[data-group]').length, 1); assert.equal(d.querySelector('[data-group]').dataset.group, 'spring-rollback');
    search.value = ''; search.dispatchEvent(new w.Event('input'));
    d.querySelector('[data-debate-copy="lesson:spring-propagation"]').click(); await new Promise(resolve => setImmediate(resolve));
    for (const propagation of ['REQUIRED','SUPPORTS','MANDATORY','REQUIRES_NEW','NOT_SUPPORTED','NEVER','NESTED']) assert.ok(copied.includes(propagation));
    assert.ok(!copied.includes('Keycloak')); assert.ok(!copied.includes('MIN_TREEIFY_CAPACITY'));
    const springDone = d.querySelector('[data-done]'); springDone.checked = true; springDone.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.querySelector('[data-save]').click();
    onlySaved.checked = true; onlySaved.dispatchEvent(new w.Event('change')); assert.equal(d.querySelectorAll('.note').length, 1);
    d.querySelector('[data-topic="Java"]').click(); assert.equal(d.querySelectorAll('.note').length, 1);
    d.querySelector('[data-topic="Spring"]').click(); assert.equal(d.querySelectorAll('.note').length, 1);
    onlySaved.checked = false; onlySaved.dispatchEvent(new w.Event('change'));
    d.querySelector('[data-topic="all"]').click();
    d.querySelector('[data-topic="Web & API"]').click();
    assert.equal(d.querySelectorAll('[data-group]').length, 24); assert.equal(d.querySelectorAll('.note').length, 72);
    for (const lesson of d.querySelectorAll('[data-group]')) {
      assert.equal(lesson.open, false);
      assert.ok(lesson.querySelector('.topic-theory').compareDocumentPosition(lesson.querySelector('.topic-practice')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
      for (const source of lesson.querySelectorAll('.sources a')) assert.ok(source.textContent.trim() && source.textContent !== 'undefined');
    }
    assert.equal(d.querySelectorAll('[data-project-topic="Web & API"]').length, 3);
    assert.equal(d.querySelectorAll('[data-project-topic="Web & API"] .project-status.actual').length, 0);
    d.querySelector('[data-kind="theory"]').click(); assert.equal(d.querySelectorAll('.note').length, 48); assert.equal(d.querySelector('#project-section').hidden, true);
    d.querySelector('[data-kind="scenario"]').click(); assert.equal(d.querySelectorAll('.note').length, 24);
    d.querySelector('[data-kind="all"]').click();
    search.value = 'UnexpectedTypeException'; search.dispatchEvent(new w.Event('input'));
    assert.equal(d.querySelectorAll('[data-group]').length, 1); assert.equal(d.querySelector('[data-group]').dataset.group, 'webapi-field-validation');
    search.value = ''; search.dispatchEvent(new w.Event('input'));
    d.querySelector('[data-debate-copy="lesson:webapi-nested-groups"]').click(); await new Promise(resolve => setImmediate(resolve));
    assert.match(copied, /List<@NotBlank String>/); assert.match(copied, /Default/);
    assert.ok(!copied.includes('MIN_TREEIFY_CAPACITY')); assert.ok(!copied.includes('Keycloak'));
    const webDone = d.querySelector('[data-done]'); const webId = webDone.dataset.done;
    webDone.checked = true; webDone.dispatchEvent(new w.Event('change', { bubbles: true })); d.querySelector('[data-save]').click();
    onlySaved.checked = true; onlySaved.dispatchEvent(new w.Event('change')); assert.equal(d.querySelectorAll('.note').length, 1);
    d.querySelector('[data-topic="Spring"]').click(); assert.equal(d.querySelectorAll('.note').length, 1);
    d.querySelector('[data-topic="Web & API"]').click(); assert.equal(d.querySelectorAll('.note').length, 1);
    assert.ok(d.querySelector('[data-done]').checked);
    const latestProgress = JSON.parse(w.localStorage.getItem('devprep-template'));
    assert.ok(latestProgress.done.includes(savedId)); assert.ok(latestProgress.done.includes(webId));
    onlySaved.checked = false; onlySaved.dispatchEvent(new w.Event('change'));
    d.querySelector('[data-topic="all"]').click();
    const buttons = [...d.querySelectorAll('[data-debate-copy]')]; assert.equal(buttons.length, 150);
    for (const button of buttons) {
      button.click(); await new Promise(resolve => setImmediate(resolve));
      assert.ok(copied.length > 1500); assert.ok(!copied.includes('undefined')); assert.match(copied, /Không giới hạn số câu/); assert.ok(!dialog.open);
    }
    const first = d.querySelector('[data-debate-copy^="lesson:"]');
    const level = first.closest('.debate-actions').querySelector('select'); level.value = 'Middle+';
    first.click(); await new Promise(resolve => setImmediate(resolve));
    const heading = first.closest('.learning-topic').querySelector('.learning-title').cloneNode(true); heading.querySelector('.subject-label')?.remove();
    const group = heading.textContent;
    assert.ok(copied.includes(group)); assert.match(copied, /MỨC MỤC TIÊU: Middle\+/);
    assert.match(first.closest('.debate-actions').querySelector('.debate-status').textContent, /Đã sao chép/);
    const caseButtons = [...d.querySelectorAll('[data-debate-copy^="project:"]')];
    caseButtons.find(button => button.closest('.project-case').querySelector('.project-status.actual')).click(); await new Promise(resolve => setImmediate(resolve)); assert.match(copied, /Đã triển khai theo mô tả dự án/);
    caseButtons.find(button => !button.closest('.project-case').querySelector('.project-status.actual')).click(); await new Promise(resolve => setImmediate(resolve)); assert.match(copied, /chưa xác nhận đã triển khai/);
    assert.equal(d.querySelector('#interview-dialog'), null); assert.equal(d.querySelector('#interview-history'), null);
    fail = true; first.click(); await new Promise(resolve => setImmediate(resolve));
    assert.equal(dialog.open, true); const input = d.querySelector('#debate-prompt'); assert.ok(input.readOnly); assert.ok(input.value.includes(group)); assert.equal(input.selectionStart, 0); assert.equal(input.selectionEnd, input.value.length);
    d.querySelector('[data-debate-close]').click(); assert.equal(dialog.open, false); assert.equal(network, 0);
    console.log('PASS: Web & API/Spring/Java/Keycloak theory-before-questions, filters/search/progress, GC last and scoped prompts; all 127 lessons + 23 cases copy with references, selected scope/level, actual/proposal distinction, inline confirmation, manual clipboard fallback and zero network calls.');
  } finally { dom.window.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
