// Trang ôn phỏng vấn: ôn nhanh bài nói, mục lục, tìm kiếm, flashcard, đánh dấu đã thuộc, quiz ngẫu nhiên.
(() => {
  'use strict';

  const NS = document.body.dataset.store || 'on-tap-08-12';
  const STORE_KEY = `${NS}:mastered`;
  const THEME_KEY = 'on-tap:theme';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const topics = $$('section.topic');

  // ---------- Trạng thái "đã thuộc" (lưu trong localStorage) ----------
  let mastered = new Set();
  try { mastered = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || '[]')); } catch (_) { /* dữ liệu hỏng: bỏ qua */ }
  const save = () => localStorage.setItem(STORE_KEY, JSON.stringify([...mastered]));

  // Id ổn định cho từng thẻ: <id chủ đề>-<thứ tự trong chủ đề>
  topics.forEach(topic => {
    $$('.qa', topic).forEach((card, i) => {
      card.dataset.id = card.dataset.id || `${topic.id}-${i + 1}`;
      card.dataset.topic = topic.id;
    });
  });

  // ---------- Mục "Ôn nhanh": gom bài nói + từ khóa của từng chủ đề ----------
  const quickList = $('#quickList');
  topics.forEach(topic => {
    const say = $('.say', topic);
    if (!say) return;
    const wrap = document.createElement('div');
    wrap.className = 'quick-item';
    const h = document.createElement('h3');
    const a = document.createElement('a');
    a.href = `#${topic.id}`;
    a.textContent = $('h2', topic).textContent;
    h.appendChild(a);
    wrap.appendChild(h);
    wrap.appendChild(say.cloneNode(true));
    const keys = $('.keys', topic);
    if (keys) wrap.appendChild(keys.cloneNode(true));
    quickList.appendChild(wrap);
  });

  // ---------- Flashcard ----------
  function setMastered(card, on) {
    on ? mastered.add(card.dataset.id) : mastered.delete(card.dataset.id);
    save();
    renderCard(card);
    updateProgress();
  }

  function renderCard(card) {
    const on = mastered.has(card.dataset.id);
    card.classList.toggle('mastered', on);
    const btn = $('.mark-btn', card);
    if (btn) btn.textContent = on ? '✓ Đã thuộc' : 'Đánh dấu thuộc';
  }

  // Gắn nút + sự kiện. Gọi lại được sau khi innerHTML của thẻ bị khôi phục.
  function bindCard(card) {
    const old = $('.mark-btn', card);
    if (old) old.remove();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mark-btn';
    card.appendChild(btn);
    $('.q', card).addEventListener('click', () => card.classList.toggle('open'));
    btn.addEventListener('click', e => {
      e.stopPropagation();
      setMastered(card, !mastered.has(card.dataset.id));
    });
    renderCard(card);
  }

  // ---------- Mục lục ----------
  const nav = $('#toc');
  const navLinks = new Map();
  topics.forEach(topic => {
    const a = document.createElement('a');
    a.href = `#${topic.id}`;
    a.textContent = $('h2', topic).textContent;
    const prog = document.createElement('span');
    prog.className = 'prog';
    prog.dataset.prog = topic.id;
    a.appendChild(prog);
    nav.appendChild(a);
    navLinks.set(topic.id, a);
    $$('h3', topic).forEach((h3, i) => {
      if (!h3.id) h3.id = `${topic.id}-h${i + 1}`;
      const sub = document.createElement('a');
      sub.href = `#${h3.id}`;
      sub.className = 'sub';
      sub.textContent = h3.textContent;
      nav.appendChild(sub);
    });
  });
  $('nav.sidebar').addEventListener('click', e => {
    if (e.target.closest('a')) $('nav.sidebar').classList.remove('open');
  });

  function updateProgress() {
    let total = 0, done = 0;
    topics.forEach(topic => {
      const list = $$('.qa', topic);
      const d = list.filter(c => mastered.has(c.dataset.id)).length;
      total += list.length;
      done += d;
      const el = $(`[data-prog="${topic.id}"]`);
      if (el) {
        el.textContent = `${d}/${list.length}`;
        el.classList.toggle('done', list.length > 0 && d === list.length);
      }
    });
    $('#overallText').textContent = `Đã thuộc ${done}/${total} câu`;
    $('#overallBar').style.width = total ? `${(done / total) * 100}%` : '0';
  }

  // Tô đậm mục đang đọc trong mục lục
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.remove('active'));
      const a = navLinks.get(en.target.id);
      if (a) a.classList.add('active');
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  topics.forEach(t => io.observe(t));

  // ---------- Tìm kiếm (không phân biệt dấu) ----------
  const searchBox = $('#search');
  const countEl = $('#count');
  const BLOCK_SEL = '.say, .keys, details.block, .qa, :scope > p, :scope > ul, :scope > table, :scope > pre, :scope > .tip, :scope > .warn, :scope > .cv, .asked';
  const blocks = topics.flatMap(t => $$(BLOCK_SEL, t).filter(b => !b.parentElement.closest('.qa, details.block, .say')));

  // HTML gốc của từng khối; với thẻ thì bỏ nút (nút được tạo lại khi gắn sự kiện)
  const originals = new Map();
  const snapshot = () => blocks.forEach(b => {
    const clone = b.cloneNode(true);
    const btn = clone.querySelector('.mark-btn');
    if (btn) btn.remove();
    originals.set(b, clone.innerHTML);
  });

  const normalize = s => s.normalize('NFC').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

  function highlight(el, term) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest('button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const nTerm = normalize(term);
    nodes.forEach(node => {
      const text = node.nodeValue.normalize('NFC');
      const nText = normalize(text);
      if (nText.length !== text.length) return; // không ánh xạ được vị trí → chỉ lọc, không tô
      let idx = nText.indexOf(nTerm);
      if (idx < 0) return;
      const frag = document.createDocumentFragment();
      let last = 0;
      while (idx >= 0) {
        frag.appendChild(document.createTextNode(text.slice(last, idx)));
        const m = document.createElement('mark');
        m.textContent = text.slice(idx, idx + nTerm.length);
        frag.appendChild(m);
        last = idx + nTerm.length;
        idx = nText.indexOf(nTerm, last);
      }
      frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  function restore() {
    blocks.forEach(b => {
      if (b.querySelector('mark')) {
        b.innerHTML = originals.get(b);
        if (b.classList.contains('qa')) bindCard(b);
      }
      b.classList.remove('hidden-by-search');
    });
    topics.forEach(t => t.classList.remove('hidden-by-search'));
    $('#quick').classList.remove('hidden-by-search');
  }

  function runSearch() {
    const term = searchBox.value.trim();
    restore();
    if (term.length < 2) { countEl.textContent = ''; return; }
    const nTerm = normalize(term);
    let hits = 0;
    blocks.forEach(b => {
      const match = normalize(b.textContent).includes(nTerm);
      b.classList.toggle('hidden-by-search', !match);
      if (!match) return;
      hits++;
      if (b.tagName === 'DETAILS') b.open = true;
      if (b.classList.contains('qa')) b.classList.add('open');
      highlight(b, term);
    });
    topics.forEach(t => {
      const visible = blocks.some(b => t.contains(b) && !b.classList.contains('hidden-by-search'));
      t.classList.toggle('hidden-by-search', !visible);
    });
    $('#quick').classList.add('hidden-by-search');
    countEl.textContent = `${hits} khối khớp`;
  }

  let timer;
  searchBox.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(runSearch, 180);
  });

  // ---------- Các nút trên thanh công cụ ----------
  $('#expandAll').addEventListener('click', () => {
    const all = $$('details.block');
    const anyClosed = all.some(d => !d.open);
    all.forEach(d => { d.open = anyClosed; });
    $('#expandAll').textContent = anyClosed ? 'Thu gọn hết' : 'Mở hết';
  });

  $('#hideAnswers').addEventListener('click', () => {
    const on = document.body.classList.toggle('hide-answers-mode');
    $('#hideAnswers').textContent = on ? 'Hiện đáp án' : 'Giấu đáp án';
    if (on) $$('.qa').forEach(c => c.classList.remove('open'));
  });

  const applyTheme = t => {
    document.documentElement.dataset.theme = t;
    localStorage.setItem(THEME_KEY, t);
  };
  applyTheme(localStorage.getItem(THEME_KEY) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#themeBtn').addEventListener('click', () =>
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

  $('#menuBtn').addEventListener('click', () => $('nav.sidebar').classList.toggle('open'));

  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('Xóa toàn bộ đánh dấu "đã thuộc"?')) return;
    mastered.clear();
    save();
    $$('.qa').forEach(renderCard);
    updateProgress();
  });

  window.addEventListener('beforeprint', () => $$('details.block').forEach(d => { d.open = true; }));

  // ---------- Quiz ngẫu nhiên ----------
  const modal = $('#quiz');
  const topicSel = $('#quizTopic');
  const onlyNew = $('#quizOnlyNew');
  topics.forEach(t => {
    const o = document.createElement('option');
    o.value = t.id;
    o.textContent = $('h2', t).textContent;
    topicSel.appendChild(o);
  });

  let current = null;
  let recent = [];

  const pool = () => $$('section.topic .qa').filter(c =>
    (topicSel.value === 'all' || c.dataset.topic === topicSel.value) &&
    (!onlyNew.checked || !mastered.has(c.dataset.id)));

  function nextQuestion() {
    const list = pool();
    const qBox = $('#quizQ');
    const aBox = $('#quizA');
    aBox.classList.remove('show');
    if (!list.length) {
      current = null;
      qBox.textContent = onlyNew.checked ? '🎉 Bạn đã thuộc hết các câu trong phạm vi này.' : 'Không có câu nào.';
      aBox.innerHTML = '';
      $('#quizMeta').textContent = '';
      return;
    }
    let candidates = list.filter(c => !recent.includes(c.dataset.id));
    if (!candidates.length) candidates = list;
    current = candidates[Math.floor(Math.random() * candidates.length)];
    recent = [current.dataset.id, ...recent].slice(0, 3);
    qBox.textContent = $('.q', current).textContent;
    aBox.innerHTML = originals.has(current)
      ? $('.a', Object.assign(document.createElement('div'), { innerHTML: originals.get(current) })).innerHTML
      : $('.a', current).innerHTML;
    $('#quizMeta').textContent = `${$('h2', $(`#${current.dataset.topic}`)).textContent} · còn ${list.length} câu`;
  }

  const reveal = () => $('#quizA').classList.add('show');
  const mark = known => {
    if (!current) return;
    setMastered(current, known);
    nextQuestion();
  };

  $('#quizBtn').addEventListener('click', () => { modal.classList.add('show'); nextQuestion(); });
  $('#quizClose').addEventListener('click', () => modal.classList.remove('show'));
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
  $('#quizReveal').addEventListener('click', reveal);
  $('#quizKnown').addEventListener('click', () => mark(true));
  $('#quizUnknown').addEventListener('click', () => mark(false));
  $('#quizSkip').addEventListener('click', nextQuestion);
  topicSel.addEventListener('change', nextQuestion);
  onlyNew.addEventListener('change', nextQuestion);

  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('show')) {
      if (e.key === '/' && document.activeElement !== searchBox) { e.preventDefault(); searchBox.focus(); }
      return;
    }
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    if (e.key === 'Escape') modal.classList.remove('show');
    else if (e.key === ' ') { e.preventDefault(); reveal(); }
    else if (e.key === '1') mark(true);
    else if (e.key === '2') mark(false);
    else if (e.key === 'ArrowRight') nextQuestion();
  });

  // ---------- Khởi động ----------
  snapshot();                              // chụp HTML gốc trước khi thêm nút
  $$('section.topic .qa').forEach(bindCard);
  updateProgress();
})();
