(function () {
  'use strict';
  const core = InterviewCore;
  const storageKey = 'devprep-interviews-v1';
  const catalog = new Map();
  studySubjects.forEach(subject => {
    subject.groups.forEach(group => {
      const lesson = subject.lessons[group.id];
      catalog.set(`lesson:${group.id}`, {
        key: `lesson:${group.id}`, title: group.title, topic: subject.topic, scope: subject.scope,
        context: JSON.stringify({ overview: lesson.overview, problem: lesson.problem, solution: lesson.solution, concepts: lesson.concepts, workflow: lesson.workflow, tradeoffs: lesson.tradeoffs, example: lesson.example, comparison: lesson.comparison }),
        questions: subject.questions.filter(q => q.group === group.id).map(q => ({ id: q.id, title: q.title, kind: q.kind, answer: q.answer, minimum: q.minimum, middle: q.middle, deep: q.deep, deepAnswer: q.deepAnswer, sources: q.sources.map(id => subject.sources[id]) })),
      });
    });
  });
  studyProjects.forEach(project => project.cases.forEach(item => catalog.set(`project:${item.id}`, {
    key: `project:${item.id}`, title: item.title, topic: project.topic,
    scope: `${subjectsByTopic[project.topic].scope} Phân biệt đúng chi tiết đã cung cấp với thiết kế đề xuất.`,
    context: JSON.stringify({ status: item.status, basis: item.basis, perspective: item.perspective, problem: item.problem, why: item.why, flow: item.flow, implementation: item.implementation, spoken: item.spoken }),
    questions: item.questions.map((q, i) => ({ id: `${item.id}-interview-${i + 1}`, title: q.title, kind: 'scenario', answer: q.answer, minimum: q.answer, middle: item.frame, sources: item.sources.map(id => project.sources[id]) })),
  })));
  let sessions = [];
  let activeId = null;
  let storageAvailable = true;
  try {
    const raw = localStorage.getItem(storageKey);
    const stored = raw && raw.length <= 1500000 ? JSON.parse(raw) : null;
    if (stored?.version === 1 && Array.isArray(stored.sessions)) {
      sessions = stored.sessions.slice(0, 10).flatMap(record => {
        try {
          const saved = record.session, entry = catalog.get(saved.catalogKey);
          if (!entry || !Array.isArray(saved.questions)) return [];
          const session = core.makeSession(entry, saved.level, saved.questions.map(q => q.id), saved.id, saved.createdAt);
          const report = record.report ? core.validateReport(record.report, session) : null;
          return [{ session, report }];
        } catch { return []; }
      });
      if (sessions.some(record => record.session.id === stored.activeId)) activeId = stored.activeId;
    }
  } catch { storageAvailable = false; }
  const dialog = document.querySelector('#interview-dialog');
  const content = document.querySelector('#interview-content');
  const status = document.querySelector('#interview-status');
  const esc = escapeHtml;
  const current = () => sessions.find(record => record.session.id === activeId);
  const listHtml = items => `<ul>${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
  function setStatus(message, error = false) { status.textContent = message; status.classList.toggle('error', error); }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({ version: 1, activeId, sessions })); storageAvailable = true; }
    catch { storageAvailable = false; }
  }
  function show() {
    setStatus(storageAvailable ? '' : 'Chưa lưu được vào trình duyệt. Phiên hiện chỉ giữ khi trang còn mở.');
    if (!dialog.open) { if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', ''); }
  }
  function close() { if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open'); }
  function renderSetup(key) {
    const entry = catalog.get(key);
    if (!entry) { setStatus('Chủ đề chưa có câu hỏi để phỏng vấn.', true); return; }
    const counts = [...new Set([Math.min(3, entry.questions.length), Math.min(5, entry.questions.length), Math.min(10, entry.questions.length)])];
    content.innerHTML = `<p class="interview-kicker">${esc(entry.topic)}</p><h3>${esc(entry.title)}</h3><p>Web chuẩn bị đề và tiêu chí. Bạn trả lời trong ChatGPT bằng tài khoản của mình, rồi đưa báo cáo về đây để xem và lưu.</p>
      <form id="interview-setup" data-entry="${esc(key)}"><div class="interview-options"><label>Mức luyện<select name="level"><option>Middle</option><option>Middle+</option></select></label><label>Số câu chính<select name="count">${counts.map(count => `<option value="${count}">${count} câu</option>`).join('')}</select></label></div><button type="submit" class="interview-primary">Tạo phiên phỏng vấn</button></form>
      <details class="interview-rubric"><summary>Tiêu chí đánh giá</summary>${listHtml(core.rubric.map(item => `${item.title} (${item.weight}%): ${item.description}`))}<p>Mỗi tiêu chí chấm 0–4, có lý do. Điểm là gợi ý tự luyện; lỗi bản chất được chỉ rõ dù tổng điểm cao. Không đòi Middle trả lời chi tiết vận hành quá sâu.</p></details>
      <button type="button" class="interview-link" data-interview-action="history">Xem các phiên đã tạo</button>`;
    show();
  }
  function create(key, level, count) {
    const entry = catalog.get(key);
    if (!entry) throw new Error('Chủ đề không hợp lệ.');
    const id = `iv-${globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}`;
    const ids = core.selectQuestions(entry.questions, count);
    const session = core.makeSession(entry, level, ids, id, new Date().toISOString());
    sessions = [{ session, report: null }, ...sessions].slice(0, 10);
    activeId = id; save(); renderActive();
    return session;
  }
  function renderReport(record) {
    if (!record.report) return '';
    const summary = core.summarize(record.report, record.session);
    const byId = new Map(record.session.questions.map(q => [q.id, q]));
    return `<section class="interview-report" aria-labelledby="interview-report-title"><h3 id="interview-report-title">Kết quả phiên</h3><p class="interview-score"><strong>${summary.score}/100</strong> · Đã đánh giá ${summary.answered}/${summary.total} câu${summary.complete ? '' : ' · Phiên chưa đủ kết quả'}</p>
      ${summary.hasConceptError ? '<p class="interview-alert">Còn lỗi bản chất cần sửa. Đọc nhận xét từng câu trước khi dựa vào điểm tổng.</p>' : ''}
      <div class="comparison-scroll"><table class="pattern-comparison"><thead><tr><th>Tiêu chí</th><th>Trung bình / 4</th><th>Trọng số</th></tr></thead><tbody>${summary.criteria.map(item => `<tr><th scope="row">${esc(item.title)}</th><td>${item.value.toFixed(1)}</td><td>${item.weight}%</td></tr>`).join('')}</tbody></table></div>
      <h4>Câu nên cải thiện</h4>${summary.needsReview.length ? listHtml(summary.needsReview.map(item => `${byId.get(item.questionId).title} — ${item.score}/100`)) : '<p>Không có ý cần sửa được ghi trong báo cáo này. Bạn có thể thử phần hỏi thêm hoặc luyện nói gọn hơn.</p>'}
      ${record.session.questions.flatMap(question => {
        const item = summary.results.find(result => result.questionId === question.id);
        if (!item) return [];
        return [`<details class="interview-result" data-interview-result="${esc(question.id)}"><summary>${esc(question.title)} <span>${item.score}/100</span></summary><div><h4>Câu trả lời đã chấm</h4><blockquote>${esc(item.answer)}</blockquote>
          <h4>Chấm theo từng tiêu chí</h4><dl>${core.rubric.map(criterion => `<dt>${esc(criterion.title)} · ${item.scores[criterion.id].value}/4</dt><dd>${esc(item.scores[criterion.id].reason)}</dd>`).join('')}</dl>
          ${item.strengths.length ? `<h4>Đã làm tốt</h4>${listHtml(item.strengths)}` : ''}
          ${item.issues.length ? `<h4>Cần sửa cụ thể</h4>${item.issues.map(issue => `<div class="interview-issue"><p><strong>${issue.severity === 'concept' ? 'Lỗi bản chất' : issue.severity === 'missing' ? 'Ý còn thiếu' : 'Cách trình bày'}</strong></p>${issue.quote ? `<blockquote>${esc(issue.quote)}</blockquote>` : ''}<p>${esc(issue.problem)}</p><p><strong>Cách cải thiện:</strong> ${esc(issue.fix)}</p></div>`).join('')}` : ''}
          ${item.missing.length ? `<h4>Ý cần bổ sung</h4>${listHtml(item.missing)}` : ''}
          <h4>Câu trả lời gợi ý tốt hơn</h4><blockquote class="interview-better">${esc(item.improvedAnswer)}</blockquote><h4>Câu luyện tiếp</h4><p>${esc(item.followUp)}</p>
          ${item.uncertainties.length ? `<h4>Cần đối chiếu thêm</h4>${listHtml(item.uncertainties)}` : ''}
          ${validIds.has(question.id) ? `<button type="button" class="interview-link" data-interview-review="${esc(question.id)}">${state.saved.includes(question.id) ? 'Đã lưu để ôn lại' : 'Lưu câu này để ôn lại'}</button>` : ''}</div></details>`];
      }).join('')}<p class="interview-small">Nhận xét do ChatGPT tạo từ câu trả lời trong phiên. Web tính điểm theo trọng số và lưu báo cáo trên trình duyệt này.</p></section>`;
  }
  function renderActive() {
    const record = current();
    if (!record) { renderHistory(); return; }
    const session = record.session;
    content.innerHTML = `<p class="interview-kicker">${esc(session.topic)} · ${esc(session.level)} · ${session.questions.length} câu</p><h3>${esc(session.title)}</h3>
      <ol class="interview-steps"><li>Sao chép đề và mở ChatGPT.</li><li>Dán đề vào chat. Trả lời từng câu; ChatGPT nhận xét rồi hỏi tiếp.</li><li>Cuối phiên, nói “xuất báo cáo” và dán khối kết quả về đây.</li></ol>
      <div class="interview-buttons"><button type="button" class="interview-primary" data-interview-action="copy-open">Sao chép đề & mở ChatGPT</button><button type="button" data-interview-action="copy">Sao chép lại đề</button><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Mở ChatGPT</a></div>
      <p class="interview-small">ChatGPT sử dụng tài khoản bạn đang đăng nhập tại chatgpt.com. Đăng nhập Sites không tự gửi token hay gọi AI. Lịch sử dưới đây lưu tối đa 10 phiên trên trình duyệt, chưa đồng bộ giữa thiết bị.</p>
      <p class="interview-small" id="interview-agent-hint" ${agentReady ? '' : 'hidden'}>Trình duyệt hỗ trợ công cụ web: bạn có thể yêu cầu ChatGPT đọc phiên và gửi kết quả trực tiếp về trang này.</p>
      <details class="interview-prompt"><summary>Xem đề / sao chép thủ công</summary><label for="interview-prompt-text">Chọn toàn bộ nội dung dưới đây rồi sao chép</label><textarea id="interview-prompt-text" readonly rows="8"></textarea></details>
      <details class="interview-import" ${record.report ? '' : 'open'}><summary>Đưa đánh giá từ ChatGPT về web</summary><form id="interview-import"><label for="interview-report-input">Dán toàn bộ khối JSON sau khi ChatGPT xuất báo cáo</label><textarea id="interview-report-input" required rows="7" maxlength="150000" placeholder='{"schemaVersion":1,"sessionId":"…","level":"…","results":[…]}' spellcheck="false"></textarea><button type="submit" class="interview-primary">Hiển thị & lưu đánh giá</button></form></details>
      ${renderReport(record)}<div class="interview-footer"><span>Mã phiên: ${esc(session.id)}</span><button type="button" class="interview-link" data-interview-action="history">Lịch sử</button><button type="button" class="interview-link" data-interview-new="${esc(session.catalogKey)}">Luyện phiên mới</button></div>`;
    content.querySelector('#interview-prompt-text').value = core.buildPrompt(session);
    show();
  }
  function renderHistory() {
    content.innerHTML = `<h3>Lịch sử phỏng vấn</h3><p class="interview-small">Lưu riêng trên trình duyệt này, tối đa 10 phiên gần nhất.</p>${sessions.length ? `<ol class="interview-history">${sessions.map(record => `<li><button type="button" data-interview-session="${esc(record.session.id)}"><strong>${esc(record.session.title)}</strong><span>${esc(record.session.topic)} · ${esc(record.session.level)} · ${esc(new Date(record.session.createdAt).toLocaleString('vi-VN'))}</span><span>${record.report ? `${core.summarize(record.report, record.session).score}/100 · ${record.report.results.length}/${record.session.questions.length} câu đã chấm` : 'Đã tạo đề · Chưa có đánh giá'}</span></button></li>`).join('')}</ol>` : '<p>Chưa có phiên. Mở một chủ đề hoặc case dự án rồi chọn “Phỏng vấn mục này”.</p>'}`;
    show();
  }
  async function copyPrompt(openChatGPT) {
    const record = current();
    if (!record) throw new Error('Chưa có phiên để sao chép.');
    try { await navigator.clipboard.writeText(core.buildPrompt(record.session)); }
    catch {
      const prompt = content.querySelector('.interview-prompt');
      if (prompt) prompt.open = true;
      const input = content.querySelector('#interview-prompt-text'); input?.focus(); input?.select();
      setStatus('Trình duyệt chưa cho sao chép tự động. Nội dung đề đã được chọn; hãy sao chép rồi mở chatgpt.com.', true);
      return;
    }
    if (openChatGPT) {
      const link = document.createElement('a'); link.href = 'https://chatgpt.com/'; link.target = '_blank'; link.rel = 'noopener noreferrer'; document.body.append(link); link.click(); link.remove();
    }
    setStatus(openChatGPT ? 'Đã sao chép đề. Dán vào ChatGPT để bắt đầu. Nếu tab mới chưa mở, vào chatgpt.com.' : 'Đã sao chép đề.');
  }
  function applyReport(input) {
    const record = current();
    if (!record) throw new Error('Hãy mở đúng phiên phỏng vấn trước khi đưa kết quả về.');
    const incoming = typeof input === 'string' ? core.parseReport(input, record.session) : core.validateReport(input, record.session);
    const merged = new Map((record.report?.results || []).map(item => [item.questionId, item]));
    incoming.results.forEach(item => merged.set(item.questionId, item));
    record.report = { ...incoming, results: record.session.questions.flatMap(q => merged.has(q.id) ? [merged.get(q.id)] : []) };
    save(); renderActive();
    const summary = core.summarize(record.report, record.session);
    setStatus(storageAvailable ? 'Đã cập nhật và lưu đánh giá trên trình duyệt này.' : 'Đã hiển thị đánh giá; chưa lưu được vào trình duyệt.', !storageAvailable);
    return { saved: storageAvailable, sessionId: record.session.id, score: summary.score, answered: summary.answered, total: summary.total };
  }
  let agentReady = false;
  document.addEventListener('click', event => {
    const start = event.target.closest('[data-interview-entry]');
    if (start) renderSetup(start.dataset.interviewEntry);
    if (event.target.closest('#interview-history')) renderHistory();
  });
  dialog.querySelector('[data-interview-close]').addEventListener('click', close);
  dialog.addEventListener('submit', event => {
    event.preventDefault();
    try {
      if (event.target.id === 'interview-setup') create(event.target.dataset.entry, event.target.elements.level.value, Number(event.target.elements.count.value));
      if (event.target.id === 'interview-import') applyReport(content.querySelector('#interview-report-input').value);
    } catch (error) { setStatus(error.message, true); }
  });
  dialog.addEventListener('click', async event => {
    const button = event.target.closest('button'); if (!button) return;
    try {
      if (button.dataset.interviewAction === 'history') renderHistory();
      if (button.dataset.interviewAction === 'copy-open') await copyPrompt(true);
      if (button.dataset.interviewAction === 'copy') await copyPrompt(false);
      if (button.dataset.interviewNew) renderSetup(button.dataset.interviewNew);
      if (button.dataset.interviewSession && sessions.some(record => record.session.id === button.dataset.interviewSession)) { activeId = button.dataset.interviewSession; save(); renderActive(); }
      const id = button.dataset.interviewReview;
      if (id && validIds.has(id)) {
        state.saved = [...new Set([...state.saved, id])]; persist(); renderStats(); button.textContent = 'Đã lưu để ôn lại';
        if (document.querySelector('#only-saved').checked) renderQuestions();
      }
    } catch (error) { setStatus(error.message, true); }
  });
  const registry = document.modelContext;
  if (typeof registry?.registerTool === 'function') {
    const lifecycle = new AbortController();
    window.addEventListener('pagehide', () => lifecycle.abort(), { once: true });
    const noExtra = input => { if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length) throw new Error('Không nhận tham số.'); };
    const tools = [
      { name: 'get_interview_session', description: 'Read the interview session the learner opened on this page, its curated question references and grading rubric. Ask one question at a time in Vietnamese. Only the current browser session is available.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true }, execute(input) { noExtra(input); const record = current(); if (!record) throw new Error('Người học chưa tạo phiên trên web.'); return { session: record.session, rubric: core.rubric, reportSchema: core.reportSchema, existingReport: record.report }; } },
      { name: 'record_interview_feedback', description: 'Store the learner-requested assessment on this page after interviewing them in ChatGPT. Use actual learner answers, exact session/question IDs and evidence-based rubric scores. This updates local interview history and the visible report; it does not call an AI API.', inputSchema: { type: 'object', additionalProperties: false, required: ['report'], properties: { report: core.reportSchema } }, execute(input) { if (!input || typeof input !== 'object' || Object.keys(input).some(key => key !== 'report')) throw new Error('Chỉ nhận trường report.'); return applyReport(input.report); } },
    ];
    try {
      Promise.all(tools.map(tool => Promise.resolve(registry.registerTool(tool, { signal: lifecycle.signal })))).then(() => {
        agentReady = true; const hint = content.querySelector('#interview-agent-hint'); if (hint) hint.hidden = false;
      }).catch(() => { agentReady = false; });
    } catch { agentReady = false; }
  }
})();
