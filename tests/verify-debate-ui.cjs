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
    d.querySelector('[data-topic="all"]').click();
    const buttons = [...d.querySelectorAll('[data-debate-copy]')]; assert.equal(buttons.length, 60);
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
    console.log('PASS: all 48 lessons + 12 cases copy with references, selected scope/level, actual/proposal distinction, inline confirmation, manual clipboard fallback and zero network calls.');
  } finally { dom.window.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
