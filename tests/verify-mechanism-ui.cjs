// node tests/verify-mechanism-ui.cjs <path-to-jsdom>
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
    const w = dom.window, d = w.document, context = dom.getInternalVMContext();
    let copied = '', network = 0;
    Object.defineProperty(w.navigator, 'clipboard', { value: { async writeText(value) { copied = value; } } });
    w.fetch = () => { network++; throw new Error('Unexpected network call'); };
    // jsdom has no native modal implementation; test the application's dialog lifecycle.
    w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    w.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new w.Event('close')); };
    for (const match of html.matchAll(/<script src="([^"]+)" defer><\/script>/g)) {
      new vm.Script(fs.readFileSync(path.join(root, match[1]), 'utf8'), { filename: match[1] }).runInContext(context);
    }
    const dialog = d.querySelector('#mechanism-dialog');
    const close = d.querySelector('[data-mechanism-close]');
    const content = d.querySelector('#mechanism-content');
    const open = id => { const button = d.querySelector(`[data-mechanism-open="${id}"]`); assert.ok(button); button.click(); return button; };
    const search = d.querySelector('#search-input');
    const find = text => { search.value = text; search.dispatchEvent(new w.Event('input')); };
    assert.equal(dialog.open, false);
    assert.equal(content.textContent, '');
    d.querySelector('[data-topic="Redis"]').click();
    assert.equal(d.querySelectorAll('[data-mechanism-open]').length, 13);
    assert.equal(d.querySelectorAll('#question-list .topic-theory .theory-concepts, #question-list .mechanism-step-panel').length, 0);
    const done = d.querySelector('[data-done]'); done.checked = true; done.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.querySelector('[data-save]').click();
    const progress = w.localStorage.getItem('devprep-template');
    const lessons = vm.runInContext('Object.entries(redisSubject.lessons)', context);
    for (const [id, lesson] of lessons) {
      const opener = open(id), walkthrough = lesson.walkthrough;
      assert.equal(dialog.open, true); assert.equal(d.activeElement, close);
      assert.ok(d.querySelector('#mechanism-title').textContent.startsWith('Redis · '));
      assert.equal(dialog.querySelector('.mechanism-reference').open, false);
      const steps = [...dialog.querySelectorAll('[data-mechanism-step]')];
      assert.equal(steps.length, walkthrough.steps.length);
      for (let i = 0; i < steps.length; i++) {
        steps[i].click();
        const panel = d.querySelector('#mechanism-step-panel'), step = walkthrough.steps[i];
        assert.equal(steps.filter(button => button.getAttribute('aria-pressed') === 'true').length, 1);
        assert.equal(steps[i].getAttribute('aria-pressed'), 'true');
        for (const field of ['title', 'app', 'redis', 'result']) assert.ok(panel.textContent.includes(step[field]), `${id}, step ${i}, ${field}`);
        if (step.command) assert.equal(panel.querySelector('code').textContent, step.command);
        const rows = [...panel.querySelectorAll('tbody tr')].map(row => [...row.children].map(cell => cell.textContent));
        assert.deepEqual(rows, Array.from(step.state, row => Array.from(row)));
      }
      dialog.querySelector('.mechanism-reference').open = true;
      assert.equal(dialog.querySelectorAll('.theory-concepts dt').length, lesson.concepts.length);
      const allIds = [...d.querySelectorAll('[id]')].map(node => node.id);
      assert.equal(new Set(allIds).size, allIds.length, `Duplicate DOM ID in ${id}`);
      close.click(); assert.equal(dialog.open, false); assert.equal(d.activeElement, opener);
      opener.click();
      assert.equal(dialog.querySelector('[aria-pressed="true"]').dataset.mechanismStep, String(steps.length - 1));
      dialog.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      assert.equal(dialog.open, false); assert.equal(d.activeElement, opener);
      d.querySelector(`[data-debate-copy="lesson:${id}"]`).click();
      await new Promise(resolve => setImmediate(resolve));
      for (const step of walkthrough.steps) {
        assert.ok(copied.includes(step.app));
        assert.ok(copied.includes(step.redis));
        assert.ok(copied.includes(step.result));
        for (const row of step.state) assert.ok(copied.includes(row.join(' | ')));
      }
      assert.ok(copied.includes(walkthrough.check[1]));
    }
    assert.equal(w.localStorage.getItem('devprep-template'), progress);
    // Search finds hidden mechanism content and opens at the matching step.
    find('XGROUP CREATE notifications mailers 0');
    assert.equal(d.querySelectorAll('[data-group]').length, 1);
    assert.equal(d.querySelector('[data-group]').dataset.group, 'redis-messaging');
    open('redis-messaging');
    assert.equal(dialog.querySelector('[aria-pressed="true"]').dataset.mechanismStep, '1');
    assert.match(d.querySelector('#mechanism-step-panel').textContent, /XGROUP CREATE notifications mailers 0/);
    const lastLink = [...dialog.querySelectorAll('a')].at(-1);
    close.focus(); close.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
    assert.equal(d.activeElement, lastLink);
    lastLink.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    assert.equal(d.activeElement, close);
    const cancel = new w.Event('cancel', { cancelable: true }); dialog.dispatchEvent(cancel);
    assert.equal(cancel.defaultPrevented, true); assert.equal(dialog.open, false);
    find('');
    // User-visible data is rendered as text, including commands with HTML-like tokens.
    vm.runInContext(`redisSubject.lessons['redis-role-types'].walkthrough.steps[0].command = '<img src=x onerror="bad()">';`, context);
    open('redis-role-types'); dialog.querySelector('[data-mechanism-step="0"]').click();
    assert.equal(dialog.querySelector('img'), null);
    assert.equal(dialog.querySelector('#mechanism-step-panel code').textContent, '<img src=x onerror="bad()">');
    close.click();
    // Every existing lesson's concepts remain reachable through the new button.
    d.querySelector('[data-topic="all"]').click();
    const groups = vm.runInContext('studyGroups', context);
    assert.equal(d.querySelectorAll('[data-mechanism-open]').length, groups.length);
    for (const group of groups) {
      open(group.id);
      assert.equal(dialog.querySelectorAll('.theory-concepts dt').length, vm.runInContext(`studyLessons[${JSON.stringify(group.id)}].concepts.length`, context));
      assert.equal(dialog.querySelector('.mechanism-reference').open, group.topic !== 'Redis');
      assert.equal(Boolean(dialog.querySelector('.mechanism-walkthrough')), group.topic === 'Redis');
      for (const link of dialog.querySelectorAll('.sources a')) assert.ok(new URL(link.href).protocol === 'https:' && link.textContent.trim());
      close.click();
    }
    // Attribute fallback still opens/closes and restores focus if native dialog APIs are absent.
    dialog.showModal = undefined; dialog.close = undefined;
    const opener = open(groups[0].id); assert.equal(dialog.open, true);
    close.click(); assert.equal(dialog.open, false); assert.equal(d.activeElement, opener);
    assert.equal(d.body.classList.contains('mechanism-opened'), false);
    assert.equal(w.localStorage.getItem('devprep-template'), progress);
    assert.equal(network, 0);
    console.log('PASS: compact lessons; all 139 mechanism popups; 13 Redis walkthroughs with every step/state; search opens matching step; full copy; safe text rendering; keyboard/close/focus/fallback; unchanged progress and zero network calls.');
  } finally { dom.window.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
