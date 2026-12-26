/* ============================================================================================
   TỪ VỰNG THEO CẤP N5/N4 VÀ CHỦ ĐỀ (#vocab): chọn cấp, chủ đề → danh sách từ → thẻ ghi nhớ → luyện trong vườn
   - Dữ liệu: data/vocab.js. Đơn vị học trong tiến độ: "v:<chữ viết>" (nhớ NGHĨA; "kw:" của Kanji là nhớ cách đọc).
   - Xem danh sách và lật thẻ KHÔNG ghi tiến độ; chỉ trả lời trong ván luyện mới tính (như bảng chữ).
   - Ván luyện: REVIEW.type = 'vocab', mượn khung Màn 3. Mỗi từ được hỏi 2 lần theo 2 kiểu khác nhau.
   ============================================================================================ */
const VOCAB_ROUND = 10; // số từ mỗi ván (×2 câu = đủ mục tiêu ngày)
const vUnit = w => 'v:' + w.jp;
const vRomaji = w => w.romaji || kanaToRomaji(w.kana);
const vRead = w => (w.kana === w.jp ? vRomaji(w) : `<span class="jp-text">${w.kana}</span> · ${vRomaji(w)}`);
const vocabLv = () => (CFG.vocabLv === 4 ? 4 : 5);
const vOfLv = lv => VOCAB_ALL.filter(w => w.lv === lv);
const vDone = words => words.filter(w => learnState(vUnit(w)) === 'done').length;
const VOCAB = { topic: null, view: 'topics', deck: [], total: 0, flipped: false, ret: null };

/* ---- Câu hỏi: v_mean (thấy từ → chọn nghĩa), v_jp (thấy nghĩa → chọn từ), v_listen (nghe → chọn nghĩa) ---- */
function mkVocab(kind) {
  const w = drawFromDeck('v1', () => VOCAB_ALL);
  // Đáp án nhiễu: ưu tiên cùng chủ đề, rồi cùng cấp; bỏ từ đồng âm vì khi nghe không phân biệt được
  const ok = x => x.jp !== w.jp && x.kana !== w.kana;
  const wrong = pickDistinct([VOCAB_ALL.filter(x => ok(x) && x.t === w.t), VOCAB_ALL.filter(x => ok(x) && x.lv === w.lv)], 3, x => x.jp, [w.jp]);
  const toJp = kind === 'v_jp';
  const read = { kind: 'word', jp: w.jp, kana: w.kana, mean: w.mean, romaji: w.romaji, reveal: kind !== 'v_mean', hideMean: true };
  return { pr: '', big: toJp ? w.mean : kind === 'v_listen' ? '🔊' : w.jp, ans: toJp ? w.jp : w.mean, opts: sh([w, ...wrong]).map(x => (toJp ? x.jp : x.mean)), say: w.jp, read, vocab: toJp ? 'jp' : 'mean' };
}
// Nhãn nút đáp án: từ Nhật kèm cách đọc, hoặc nghĩa tiếng Việt
function vocabOptLabel(q, op) {
  if (q.vocab === 'mean') return `<span class="opt-vi">${op}</span>`;
  const w = VOCAB_ALL.find(x => x.jp === op);
  return w.kana === w.jp ? op : `<span>${op}</span><small class="opt-kana">${w.kana}</small>`;
}
// Các câu của một ván: 10 từ (hay sai và chưa gặp đứng trước), lượt đầu nhìn từ chọn nghĩa, lượt sau nghe hoặc nhớ ngược
function vocabQuestions(topic) {
  const seen = w => (PROG.u[vUnit(w)] ? 0 : 1.5); // từ chưa gặp được ưu tiên để đi hết chủ đề
  const words = weightedShuffle(topic.words, w => progWeight(vUnit(w)) + seen(w)).slice(-VOCAB_ROUND);
  return [...sh(words).map(w => [w, 'v_mean']), ...sh(words).map((w, k) => [w, k % 2 ? 'v_jp' : 'v_listen'])].map(([w, ask]) => ({ unit: vUnit(w), ask }));
}
function startVocab(id) {
  const topic = VOCAB_TOPICS.find(t => t.id === id);
  if (!topic) return;
  const back = (REVIEW && REVIEW.back) || CFG.stageMode || 1;
  selectStageMode(3, true); // mượn khung Màn 3 (đủ chỗ cho đáp án dài)
  CFG.stageMode = back; savec(); CFG.stageMode = 3; // tắt game giữa ván thì lần sau vẫn ở màn đã chọn
  REVIEW = { type: 'vocab', topic, back };
  $('hdrBadge').textContent = '単語 GAME';
  $('hdrTitle').innerHTML = '<span class="hidden sm:inline">だいこん </span>TỪ VỰNG';
  $('hdrSub').textContent = `N${topic.lv} · ${topic.name}: nhìn chữ, nghe và nhớ nghĩa của ${Math.min(VOCAB_ROUND, topic.words.length)} từ mỗi ván.`;
  start();
}
function vocabEndText(win) {
  const t = REVIEW.topic;
  return `${win ? 'Bạn đã luyện xong một ván từ vựng.' : 'Từ chưa nhớ sẽ được hỏi lại sớm.'} Chủ đề ${t.name}: đã thuộc ${vDone(t.words)}/${t.words.length} từ.`;
}

/* ---- Màn hình từ vựng ---- */
const vocabBtn = (act, label, cls) => `<button type="button" class="mario-btn ${cls}" data-v="${act}">${label}</button>`;
function renderVocab(focus) {
  const t = VOCAB.topic, body = $('vocabBody'), foot = $('vocabFoot');
  $('vocabBack').classList.toggle('hidden', VOCAB.view === 'topics');
  $('vocabTitle').textContent = t ? `${t.icon} ${t.name}` : 'Từ vựng';
  const lv = vocabLv(), ofLv = vOfLv(lv);
  $('vocabSub').textContent = t ? `N${t.lv} · Đã thuộc ${vDone(t.words)}/${t.words.length} từ` : `N${lv} · Đã thuộc ${vDone(ofLv)}/${ofLv.length} từ`;
  body.classList.toggle('is-card', VOCAB.view === 'card');
  foot.classList.toggle('hidden', VOCAB.view === 'topics');
  if (VOCAB.view === 'topics') {
    const lvBtn = n => `<button type="button" data-vlv="${n}" aria-pressed="${n === lv}">N${n}</button>`;
    body.innerHTML = `<div class="vocab-lv"><div class="learn-lv" role="group" aria-label="Cấp độ từ vựng">${lvBtn(5)}${lvBtn(4)}</div><p>${lv === 5 ? 'Từ cơ bản, nên học trước' : 'Học tiếp khi đã quen N5'}</p></div>
      <div class="vocab-topics">${VOCAB_TOPICS.filter(x => x.lv === lv).map(x => {
      const n = vDone(x.words), total = x.words.length;
      return `<button type="button" class="vocab-topic${n === total ? ' is-done' : ''}" data-topic="${x.id}"><span class="vocab-emoji" aria-hidden="true">${x.icon}</span><b>${x.name}</b><small>${n ? `Đã thuộc ${n}/${total}` : `${total} từ`}</small><span class="prog-track" aria-hidden="true"><span class="prog-fill" style="width:${100 * n / total}%;background:#22c55e"></span></span></button>`;
    }).join('')}</div>
    <p class="vocab-credit">JLPT không công bố danh sách từ chính thức. Cấp độ ở đây tham khảo danh sách của Jonathan Waller (tanos.co.uk, CC BY).</p>`;
  } else if (VOCAB.view === 'list') {
    body.innerHTML = `<div class="vocab-list">${t.words.map(w => {
      const st = learnState(vUnit(w));
      return `<button type="button" class="vocab-row is-${st}" data-vsay="${w.jp}"><b class="jp-text">${w.jp}</b><span class="vocab-info"><i>${vRead(w)}</i><span>${w.mean}</span></span><span class="sr-only">, ${LEARN_STATES[st]}. Bấm để nghe</span>${icon('volume-on')}</button>`;
    }).join('')}</div>`;
    foot.innerHTML = vocabBtn('cards', 'Thẻ ghi nhớ', 'v-alt') + vocabBtn('play', `Luyện ${Math.min(VOCAB_ROUND, t.words.length)} từ`, 'v-main');
  } else if (!VOCAB.deck.length) {
    body.innerHTML = `<div class="vocab-end" role="status"><span aria-hidden="true">🎉</span><b>Bạn đã nhớ hết ${VOCAB.total} thẻ!</b><p>Vào vườn luyện thử để game tính là đã thuộc nhé.</p></div>`;
    foot.innerHTML = vocabBtn('cards', 'Xem lại thẻ', 'v-alt') + vocabBtn('play', 'Luyện trong vườn', 'v-main');
  } else {
    const w = VOCAB.deck[0], f = VOCAB.flipped;
    body.innerHTML = `<p class="vocab-count">Còn ${VOCAB.deck.length}/${VOCAB.total} thẻ</p>
      <button type="button" class="vocab-card${f ? ' is-open' : ''}" data-v="flip" style="--n:${[...w.jp].length}"><b class="jp-text">${w.jp}</b><i>${vRead(w)}</i>${f ? `<span class="vocab-mean">${w.mean}</span>` : '<span class="vocab-hint">Bạn nhớ nghĩa chưa? Chạm để lật</span>'}</button>
      <button type="button" class="vocab-hear" data-vsay="${w.jp}">${icon('volume-on')} Nghe lại</button>`;
    foot.innerHTML = f ? vocabBtn('again', 'Chưa nhớ', 'v-bad') + vocabBtn('know', 'Đã nhớ', 'v-main') : vocabBtn('flip', 'Lật thẻ', 'v-main');
  }
  if (VOCAB.view !== 'list' || focus) body.scrollTop = 0;
  const el = focus && $('vocab').querySelector(focus);
  if (el) el.focus();
}
function vocabCards() {
  // chưa thuộc đứng trước; trong mỗi nhóm thì xáo ngẫu nhiên
  VOCAB.deck = sh(VOCAB.topic.words).sort((a, b) => (learnState(vUnit(a)) === 'done') - (learnState(vUnit(b)) === 'done'));
  VOCAB.total = VOCAB.deck.length;
  VOCAB.view = 'card'; VOCAB.flipped = false;
  renderVocab('.vocab-card');
  say(VOCAB.deck[0].jp);
  if (VOCAB.deck[1]) voicePreload(VOCAB.deck[1].jp);
}
function vocabAct(act) {
  if (act === 'cards') return vocabCards();
  if (act === 'play') { const id = VOCAB.topic.id; closeVocab(); return startVocab(id); }
  if (act === 'flip') { VOCAB.flipped = !VOCAB.flipped; return renderVocab('.vocab-card'); }
  // again / know: qua thẻ kế; thẻ chưa nhớ quay về cuối chồng
  const w = VOCAB.deck.shift();
  if (act === 'again') VOCAB.deck.push(w);
  VOCAB.flipped = false;
  renderVocab(VOCAB.deck.length ? '.vocab-card' : '.v-main');
  if (VOCAB.deck.length) say(VOCAB.deck[0].jp);
  if (VOCAB.deck[1]) voicePreload(VOCAB.deck[1].jp);
}
function openVocab() {
  Object.assign(VOCAB, { topic: null, view: 'topics', ret: document.activeElement });
  $('vocab').classList.remove('hidden');
  renderVocab();
  $('vocabClose').focus();
}
function closeVocab() {
  $('vocab').classList.add('hidden');
  stopVoice();
  if (VOCAB.ret && VOCAB.ret.focus) VOCAB.ret.focus();
}
function vocabBack() {
  const id = VOCAB.topic.id;
  stopVoice();
  if (VOCAB.view === 'card') { VOCAB.view = 'list'; return renderVocab('[data-v="cards"]'); }
  VOCAB.view = 'topics'; VOCAB.topic = null;
  renderVocab(`[data-topic="${id}"]`);
}

$('vocabBtn').onclick = openVocab;
$('vocabClose').onclick = closeVocab;
$('vocabBack').onclick = vocabBack;
$('vocab').addEventListener('click', e => {
  if (e.target === $('vocab')) return closeVocab();
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.topic) { VOCAB.topic = VOCAB_TOPICS.find(t => t.id === b.dataset.topic); VOCAB.view = 'list'; renderVocab('#vocabBack'); }
  else if (b.dataset.vlv) { CFG.vocabLv = +b.dataset.vlv; savec(); renderVocab(`[data-vlv="${b.dataset.vlv}"]`); }
  else if (b.dataset.vsay) say(b.dataset.vsay);
  else if (b.dataset.v) vocabAct(b.dataset.v);
});
$('vocab').addEventListener('keydown', e => (e.key === 'Escape' ? closeVocab() : trapTab($('vocab'), e)));
