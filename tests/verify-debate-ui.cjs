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
    const levelFilters = d.querySelector('#web-api-level-filters');
    assert.equal(levelFilters.hidden, true);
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
    assert.equal(levelFilters.hidden, false);
    assert.equal(d.querySelectorAll('[data-group]').length, 36); assert.equal(d.querySelectorAll('.note').length, 108);
    for (const lesson of d.querySelectorAll('[data-group]')) {
      assert.equal(lesson.open, false);
      assert.ok(lesson.querySelector('.topic-theory').compareDocumentPosition(lesson.querySelector('.topic-practice')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
      for (const source of lesson.querySelectorAll('.sources a')) assert.ok(source.textContent.trim() && source.textContent !== 'undefined');
    }
    assert.equal(d.querySelectorAll('[data-project-topic="Web & API"]').length, 3);
    assert.equal(d.querySelectorAll('[data-project-topic="Web & API"] .project-status.actual').length, 0);
    d.querySelector('[data-kind="theory"]').click(); assert.equal(d.querySelectorAll('.note').length, 72); assert.equal(d.querySelector('#project-section').hidden, true);
    d.querySelector('[data-kind="scenario"]').click(); assert.equal(d.querySelectorAll('.note').length, 36);
    d.querySelector('[data-kind="all"]').click();
    d.querySelector('[data-webapi-level="middle"]').click();
    assert.equal(d.querySelectorAll('[data-group]').length, 24); assert.equal(d.querySelectorAll('.note').length, 72);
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
    d.querySelector('[data-webapi-level="fresher"]').click();
    assert.equal(d.querySelectorAll('[data-group]').length, 12); assert.equal(d.querySelectorAll('.note').length, 36);
    assert.equal(d.querySelector('#question-total').textContent, '12 chủ đề · 36 câu hỏi');
    assert.match(d.querySelector('#results-status').textContent, /36\/36/);
    assert.equal(d.querySelector('[data-webapi-level="fresher"]').getAttribute('aria-pressed'), 'true');
    assert.equal(d.querySelector('[data-webapi-level="middle"]').getAttribute('aria-pressed'), 'false');
    assert.equal(d.querySelector('#project-section').hidden, true);
    assert.match(d.querySelector('#study-guide').textContent, /Fresher cần định nghĩa đúng/);
    assert.ok(!d.querySelector('#study-guide').textContent.includes('Middle cần'));
    for (const lesson of d.querySelectorAll('[data-group]')) {
      assert.equal(lesson.dataset.level, 'Fresher');
      assert.equal(lesson.querySelector('.lesson-level').textContent, 'Fresher');
      assert.deepEqual([...lesson.querySelector('[data-debate-level]').options].map(option => option.value), ['Fresher']);
    }
    for (const note of d.querySelectorAll('.note')) {
      assert.match(note.querySelector('.note-meta').textContent, /Web & API \/ Fresher/);
      assert.match(note.querySelector('.answer-levels').textContent, /Fresher cần nêu/);
      assert.match(note.querySelector('.follow-up summary').textContent, /Tự kiểm tra/);
      assert.ok(!note.querySelector('.answer-levels').textContent.includes('Middle cần nêu'));
    }
    d.querySelector('[data-kind="theory"]').click(); assert.equal(d.querySelectorAll('.note').length, 24);
    d.querySelector('[data-kind="scenario"]').click(); assert.equal(d.querySelectorAll('.note').length, 12); assert.equal(d.querySelector('#project-section').hidden, true);
    search.value = 'includeOwner'; search.dispatchEvent(new w.Event('input'));
    assert.equal(d.querySelectorAll('.note').length, 1); assert.equal(d.querySelector('[data-group]').dataset.group, 'webapi-fresher-parameters');
    d.querySelector('[data-debate-copy="lesson:webapi-fresher-parameters"]').click(); await new Promise(resolve => setImmediate(resolve));
    assert.match(copied, /MỨC MỤC TIÊU: Fresher/); assert.match(copied, /Fresher: hiểu request\/response/); assert.match(copied, /includeOwner/);
    assert.ok(!copied.includes('Middle cần')); assert.ok(!copied.includes('webapi-idempotency'));
    search.value = 'HandlerMethodValidationException'; search.dispatchEvent(new w.Event('input')); assert.equal(d.querySelectorAll('.note').length, 0);
    search.value = ''; search.dispatchEvent(new w.Event('input')); d.querySelector('[data-kind="all"]').click();
    const freshDone = d.querySelector('[data-done]'); const freshId = freshDone.dataset.done;
    freshDone.checked = true; freshDone.dispatchEvent(new w.Event('change', { bubbles: true })); d.querySelector('[data-save]').click();
    onlySaved.checked = true; onlySaved.dispatchEvent(new w.Event('change')); assert.equal(d.querySelectorAll('.note').length, 1);
    d.querySelector('[data-webapi-level="middle"]').click(); assert.equal(d.querySelectorAll('.note').length, 1); assert.equal(d.querySelector('[data-done]').dataset.done, webId);
    d.querySelector('[data-webapi-level="all"]').click(); assert.equal(d.querySelectorAll('.note').length, 2);
    d.querySelector('[data-webapi-level="fresher"]').click(); assert.equal(d.querySelectorAll('.note').length, 1); assert.equal(d.querySelector('[data-done]').dataset.done, freshId);
    d.querySelector('[data-topic="Spring"]').click(); assert.equal(levelFilters.hidden, true); assert.equal(d.querySelectorAll('.note').length, 1);
    onlySaved.checked = false; onlySaved.dispatchEvent(new w.Event('change')); assert.equal(d.querySelectorAll('.note').length, 66);
    assert.ok(!d.querySelector('#study-guide').textContent.includes('Fresher'));
    d.querySelector('[data-webapi-level="middle"]').click(); assert.equal(d.querySelectorAll('.note').length, 66);
    d.querySelector('[data-topic="Kafka"]').click(); assert.equal(levelFilters.hidden, true); assert.equal(d.querySelectorAll('.note').length, 30);
    assert.ok(![...d.querySelectorAll('[data-debate-level] option')].some(option => option.value === 'Fresher'));
    d.querySelector('[data-topic="all"]').click(); assert.equal(levelFilters.hidden, true); assert.equal(d.querySelectorAll('.note').length, 411);
    d.querySelector('[data-topic="Web & API"]').click(); assert.equal(levelFilters.hidden, false); assert.equal(d.querySelectorAll('.note').length, 36);
    assert.equal(d.querySelector('[data-webapi-level="fresher"]').getAttribute('aria-pressed'), 'true');
    const savedProgress = JSON.parse(w.localStorage.getItem('devprep-template'));
    for (const id of [savedId, webId, freshId]) { assert.ok(savedProgress.done.includes(id)); assert.ok(savedProgress.saved.includes(id)); }
    fail = true; d.querySelector('[data-debate-copy^="lesson:webapi-fresher-"]').click(); await new Promise(resolve => setImmediate(resolve));
    assert.equal(dialog.open, true); assert.match(d.querySelector('#debate-prompt').value, /MỨC MỤC TIÊU: Fresher/);
    d.querySelector('[data-debate-close]').click(); fail = false;
    d.querySelector('[data-webapi-level="middle"]').click(); assert.equal(d.querySelectorAll('.note').length, 72); assert.equal(d.querySelector('#project-section').hidden, false);
    assert.match(d.querySelector('#study-guide').textContent, /Middle cần/);
    d.querySelector('[data-webapi-level="all"]').click(); assert.equal(d.querySelectorAll('.note').length, 108);
    d.querySelector('[data-topic="all"]').click();
    const buttons = [...d.querySelectorAll('[data-debate-copy]')]; assert.equal(buttons.length, 162);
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
    console.log('PASS: Web & API-only Fresher filter, 12 lessons/36 questions, combined kind/search/saved filters, counts/guide/labels/project visibility, level retention without leaking to other subjects, progress and Fresher copy/fallback; all 139 lessons + 23 cases copy, existing subjects and zero network calls.');
  } finally { dom.window.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
