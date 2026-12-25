/* ============================================================================================
   THEO DÕI TIẾN ĐỘ & ÔN CHỮ HAY SAI
   - Mỗi "đơn vị học" (chữ cái, từ, Kanji) có bộ đếm đúng/sai và "hộp" kiểu Leitner (0..4).
   - Câu hỏi ưu tiên đơn vị hay sai / lâu chưa gặp (xáo bài có trọng số) và câu sai sẽ quay lại sớm.
   - Chỉ lưu trong trình duyệt (localStorage), không gửi đi đâu.
   Khóa đơn vị:  hira:shi · kata:tsu (chữ cái) · k:友 (Kanji) · kw:友だち (từ Kanji) · w:コーヒー (từ Màn 2)
                · v:家族 (nghĩa của từ vựng theo chủ đề, vocab.js)
   ============================================================================================ */
const PROG_KEY = 'hira-progress-v1';
const PROG_MASTER_BOX = 3;           // đạt hộp này thì coi là "đã thuộc"
const PROG_DAY = 86400000;
let PROG = { u: {} };
try {
  const raw = localStorage.getItem(PROG_KEY);
  if (raw) { const p = JSON.parse(raw); if (p && p.u) PROG = p; }
} catch (e) { /* bỏ qua: dùng bộ nhớ tạm */ }
// Xin trình duyệt đừng tự dọn dữ liệu khi thiếu bộ nhớ (không phải trình duyệt nào cũng cho; bỏ qua nếu bị từ chối)
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* bỏ qua */ }
function progSave() { try { localStorage.setItem(PROG_KEY, JSON.stringify(PROG)); } catch (e) { /* bỏ qua */ } }

// ---- Sao lưu: xuất / nhập tiến độ ra file JSON ----
function progExport() {
  const data = JSON.stringify({ app: 'jp-hkk', v: 1, saved: new Date().toISOString(), u: PROG.u, d: DAILY });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download = 'kana-tien-do-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
// Kiểm tra và làm sạch dữ liệu nhập; trả về { u } hoặc null nếu không hợp lệ
function progParse(text) {
  let d; try { d = JSON.parse(text); } catch (e) { return null; }
  if (!d || d.app !== 'jp-hkk' || !d.u || typeof d.u !== 'object' || Array.isArray(d.u)) return null;
  const out = {}, num = (n, max) => Number.isFinite(n) ? Math.max(0, Math.min(max, Math.floor(n))) : 0;
  for (const [k, e] of Object.entries(d.u)) {
    if (typeof k !== 'string' || k.length > 40 || !e || typeof e !== 'object') continue;
    out[k] = { c: num(e.c, 1e6), w: num(e.w, 1e6), b: num(e.b, 4), t: num(e.t, 1e14) };
  }
  return d.d ? { u: out, d: cleanDaily(d.d) } : { u: out };
}
// Gộp: với mỗi đơn vị giữ bản ghi gần đây hơn; trả về số đơn vị được thêm/cập nhật
function progMerge(inc) {
  let n = 0;
  for (const [k, e] of Object.entries(inc.u)) {
    const cur = PROG.u[k];
    if (!cur || e.t > cur.t) { PROG.u[k] = e; n++; }
  }
  progSave();
  if (inc.d) dailyMerge(inc.d);
  return n;
}

// Ghi nhận 1 lần trả lời (lần đầu của câu): đúng → lên hộp, sai → về hộp 0
function progRecord(unit, ok) {
  if (!unit) return;
  const e = PROG.u[unit] || (PROG.u[unit] = { c: 0, w: 0, b: 0, t: 0 });
  if (ok) { e.c++; e.b = Math.min(4, e.b + 1); } else { e.w++; e.b = 0; }
  e.t = Date.now();
  progSave();
}

// Trọng số xuất hiện: chưa gặp = 1; sai gần đây cao nhất; càng thuộc càng thấp; lâu chưa gặp thì tăng nhẹ
const PROG_WEIGHTS = [6, 3, 1.5, 0.7, 0.4];
function progWeight(unit) {
  const e = PROG.u[unit];
  if (!e) return 1;
  let w = PROG_WEIGHTS[e.b] || 1;
  if (e.b < 4 && Date.now() - e.t > 2 * PROG_DAY) w *= 1.5;
  return w;
}

// Xáo bài có trọng số (Efraimidis–Spirakis): phần tử trọng số cao có xu hướng nằm cuối mảng (bị pop trước)
function weightedShuffle(items, weightFn) {
  return items
    .map(x => ({ x, k: Math.pow(Math.random(), 1 / Math.max(0.05, weightFn(x))) }))
    .sort((a, b) => a.k - b.k)
    .map(o => o.x);
}

const scriptOf = str => (/[゠-ヿ]/.test(str) ? 'kata' : 'hira');

// Đơn vị học của một mục trong bộ bài (dùng để tính trọng số lúc xáo)
function progUnitsOfDeckItem(deckKey, item) {
  const s = (typeof curScript === 'function') ? curScript() : 'hira';
  const scripts = s === 'mix' ? ['hira', 'kata'] : [s];
  switch (deckKey) {
    case 'm1_r1': case 'm1_ls': return scripts.map(sc => `${sc}:${item[1]}`);
    case 'w1': return item.type === 'word' ? ['w:' + item.data.jp] : scripts.map(sc => `${sc}:${item.data[1]}`);
    case 'w2': return ['w:' + item.jp];
    case 'w3': return ['w:' + item.data.jp];
    case 'k1': return ['k:' + item.k];
    case 'k2': case 'k3': return ['kw:' + item.jp];
  }
  return [];
}
function progDeckWeight(deckKey, item) {
  const us = progUnitsOfDeckItem(deckKey, item);
  if (!us.length) return 1;
  return us.reduce((a, u) => a + progWeight(u), 0) / us.length;
}

// Đơn vị học của câu hỏi đã tạo (gắn vào câu để ghi nhận đúng/sai)
function progUnitOfQuestion(deckKey, item, q) {
  switch (deckKey) {
    case 'm1_r1': return `${scriptOf(q.big)}:${item[1]}`;
    case 'm1_ls': return `${scriptOf(q.ans)}:${item[1]}`;
    case 'w1': return item.type === 'word' ? 'w:' + item.data.jp : `${scriptOf(q.big)}:${item.data[1]}`;
    case 'w2': return 'w:' + item.jp;
    case 'w3': return 'w:' + item.data.jp;
    case 'k1': return 'k:' + item.k;
    case 'k2': case 'k3': return 'kw:' + item.jp;
    case 'v1': return 'v:' + item.jp;
  }
  return null;
}

/* ---- Thống kê cho giao diện ---- */
const boxOf = u => (PROG.u[u] ? PROG.u[u].b : -1);
function progSummary() {
  const kana = (sc) => H.filter(x => boxOf(`${sc}:${x[1]}`) >= PROG_MASTER_BOX).length;
  const ofLv = lv => KANJI_ALL.filter(k => (k.lv || 5) === lv);
  const vocab = lv => VOCAB_ALL.filter(w => w.lv === lv), learnt = w => boxOf('v:' + w.jp) >= PROG_MASTER_BOX;
  const done = lv => ofLv(lv).filter(k => boxOf('k:' + k.k) >= PROG_MASTER_BOX).length;
  return { hira: kana('hira'), kata: kana('kata'), kanji: done(5), kanji4: done(4), totalKana: H.length, totalKanji: ofLv(5).length, totalKanji4: ofLv(4).length,
    vocab: vocab(5).filter(learnt).length, totalVocab: vocab(5).length, vocab4: vocab(4).filter(learnt).length, totalVocab4: vocab(4).length };
}
// Danh sách chữ đang yếu: đã từng sai và hiện ở hộp 0–1, sai nhiều xếp trước
function progWeak() {
  const weakUnit = u => { const e = PROG.u[u]; return e && e.w > 0 && e.b <= 1 ? e : null; };
  const kana = [];
  for (const sc of ['hira', 'kata']) for (const x of H) {
    const e = weakUnit(`${sc}:${x[1]}`);
    if (e) kana.push({ sc, h: x, w: e.w, t: e.t, score: e.w * 2 - e.c });
  }
  const kanjiMap = new Map();
  KANJI_ALL.forEach(k => {
    const e = weakUnit('k:' + k.k);
    if (e) kanjiMap.set(k.k, { kj: k, w: e.w, score: e.w * 2 - e.c });
  });
  KANJI_WORDS.forEach(w => {
    const e = weakUnit('kw:' + w.jp);
    if (e && !kanjiMap.has(w.k)) {
      const kj = KANJI_ALL.find(k => k.k === w.k);
      if (kj) kanjiMap.set(w.k, { kj, w: e.w, score: e.w * 2 - e.c });
    }
  });
  const byScore = (a, b) => b.score - a.score || b.t - a.t;
  return { kana: kana.sort(byScore), kanji: [...kanjiMap.values()].sort((a, b) => b.score - a.score) };
}

/* ---- Chế độ ôn tập: dùng lại Màn 1 (chữ cái) hoặc Màn 3 (Kanji) với bộ chữ giới hạn ---- */
let REVIEW = null; // { type: 'kana'|'kanji'|'daily' (xem daily.js), kana: [entries H], script, kanji: Set }
function startReview(type, boss) {
  const weak = progWeak();
  if (type === 'kana') {
    if (!weak.kana.length) return false;
    const shown = [...new Map(weak.kana.map(o => [o.h[1], o.h])).values()];
    let pool = shown.slice(0, 12);
    // đệm thêm chữ chưa thuộc để đủ đáp án nhiễu và câu nhiều chữ
    if (pool.length < 8) {
      const have = new Set(pool.map(x => x[1]));
      const need = sh(H.filter(x => !have.has(x[1]))).sort((a, b) => Math.min(boxOf('hira:' + a[1]), boxOf('kata:' + a[1])) - Math.min(boxOf('hira:' + b[1]), boxOf('kata:' + b[1])));
      pool = pool.concat(need.slice(0, 8 - pool.length));
    }
    const scripts = new Set(weak.kana.map(o => o.sc));
    selectStageMode(boss ? 2 : 1, true); // boss dùng khung Màn 2 (nhân vật bên trái, kẻ địch bên phải)
    REVIEW = { type: 'kana', kana: pool, script: scripts.size === 1 ? [...scripts][0] : 'mix' };
  } else {
    if (!weak.kanji.length) return false;
    selectStageMode(3, true);
    REVIEW = { type: 'kanji', kanji: new Set(weak.kanji.slice(0, 20).map(o => o.kj.k)) };
  }
  if (boss) {
    REVIEW.boss = true;
    REVIEW.weakBefore = type === 'kana' ? new Set(weak.kana.map(o => o.h[1])).size : weak.kanji.length;
    $('hdrBadge').textContent = 'ボス GAME';
    $('hdrTitle').innerHTML = '<span class="hidden sm:inline">だいこん </span>BOSS ÔN CHỮ<span class="hidden sm:inline"> HAY SAI</span>';
    $('hdrSub').textContent = 'Đánh bại モジバケ: trả lời đúng các chữ bạn hay sai để làm nó yếu dần!';
  }
  return true;
}

/* ---- Giao diện bảng tiến độ ở màn hình chính ---- */
function renderProgress() {
  renderDaily();
  const box = document.getElementById('progPanel');
  if (!box) return;
  const s = progSummary(), w = progWeak();
  const bar = (label, n, total, color) => {
    const pct = Math.round((n / total) * 100);
    return `<div class="prog-row"><span class="prog-label">${label}</span>
      <span class="prog-track" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}" aria-label="${label}"><span class="prog-fill" style="width:${pct}%;background:${color}"></span></span>
      <span class="prog-num">${n}/${total}</span></div>`;
  };
  const chip = (txt, sub, n) => `<span class="weak-chip"><b class="jp-text">${txt}</b><small>${sub}</small><i>✗${n}</i></span>`;
  const chips = [
    ...w.kana.slice(0, 6).map(o => chip(o.sc === 'kata' ? toKata(o.h[0]) : o.h[0], o.h[1], o.w)),
    ...w.kanji.slice(0, 4).map(o => chip(o.kj.k, o.kj.hv, o.w))
  ];
  const nKana = new Set(w.kana.map(o => o.h[1])).size, nKanji = w.kanji.length;
  box.innerHTML = `
    <div class="prog-bars">
      ${bar('Hiragana', s.hira, s.totalKana, '#fb7185')}
      ${bar('Katakana', s.kata, s.totalKana, '#38bdf8')}
      ${bar('Kanji N5', s.kanji, s.totalKanji, '#a78bfa')}
      ${bar('Kanji N4', s.kanji4, s.totalKanji4, '#c4b5fd')}
      ${bar('Từ vựng N5', s.vocab, s.totalVocab, '#22c55e')}
      ${bar('Từ vựng N4', s.vocab4, s.totalVocab4, '#86efac')}
      <p class="prog-note">“Đã thuộc” = trả lời đúng ngay lần đầu 3 lần liên tiếp.</p>
    </div>
    <div class="prog-weak">
      ${chips.length ? `<div class="weak-chips" aria-label="Chữ hay sai">${chips.join('')}</div>` : `<p class="prog-empty">Chưa có chữ nào hay sai. Chơi vài màn để game ghi nhận nhé!</p>`}
      <div class="prog-actions">
        <button type="button" id="bossKana" class="mario-btn bg-[#fed7aa] text-[#9a3412] font-black text-xs sm:text-sm px-3 py-2 rounded-xl min-h-[44px]" ${nKana ? '' : 'disabled'} aria-label="Đánh Boss bằng chữ cái hay sai">👹 Boss chữ cái${nKana ? ` (${nKana})` : ''}</button>
        <button type="button" id="bossKanji" class="mario-btn bg-[#fed7aa] text-[#9a3412] font-black text-xs sm:text-sm px-3 py-2 rounded-xl min-h-[44px]" ${nKanji ? '' : 'disabled'} aria-label="Đánh Boss bằng Kanji hay sai">👹 Boss Kanji${nKanji ? ` (${nKanji})` : ''}</button>
        <button type="button" id="reviewKana" class="mario-btn bg-[#fecdd3] text-[#9f1239] font-black text-xs sm:text-sm px-3 py-2 rounded-xl min-h-[44px]" ${nKana ? '' : 'disabled'}>Ôn chữ cái${nKana ? ` (${nKana})` : ''}</button>
        <button type="button" id="reviewKanji" class="mario-btn bg-[#ddd6fe] text-[#5b21b6] font-black text-xs sm:text-sm px-3 py-2 rounded-xl min-h-[44px]" ${nKanji ? '' : 'disabled'}>Ôn Kanji${nKanji ? ` (${nKanji})` : ''}</button>
      </div>
      <div class="prog-backup">
        <span>Sao lưu:</span>
        <button type="button" id="progExport" class="prog-reset">Xuất file</button>
        <button type="button" id="progImport" class="prog-reset">Nhập file</button>
        <button type="button" id="progReset" class="prog-reset prog-danger">Xóa tiến độ</button>
        <input type="file" id="progFile" accept=".json,application/json" hidden>
      </div>
      <p class="prog-note" id="progMsg" role="status" aria-live="polite">Tiến độ chỉ lưu trên thiết bị này. Dùng <b>Xuất</b> để sao lưu hoặc chuyển sang máy khác.</p>
    </div>`;
  const go = (type) => () => { if (startReview(type)) { start(); sayBubble('Ôn lại chữ hay sai nào!', 2); } };
  const rk = document.getElementById('reviewKana'), rj = document.getElementById('reviewKanji');
  if (rk) rk.onclick = go('kana');
  if (rj) rj.onclick = go('kanji');
  const goBoss = (type) => () => { if (startReview(type, true)) { start(); sayBubble('モジバケが現れた!', 2); } };
  const bk = document.getElementById('bossKana'), bj = document.getElementById('bossKanji');
  if (bk) bk.onclick = goBoss('kana');
  if (bj) bj.onclick = goBoss('kanji');
  const msg = (t) => { const m = document.getElementById('progMsg'); if (m) m.textContent = t; };
  document.getElementById('progExport').onclick = () => {
    if (!Object.keys(PROG.u).length) return msg('Chưa có tiến độ nào để xuất. Chơi vài màn trước nhé!');
    progExport(); msg('Đã tải file sao lưu. Giữ file này để nhập lại khi cần.');
  };
  const file = document.getElementById('progFile');
  document.getElementById('progImport').onclick = () => file.click();
  file.onchange = () => {
    const f = file.files && file.files[0]; file.value = '';
    if (!f) return;
    if (f.size > 2e6) return msg('File quá lớn, không phải file sao lưu của game.');
    const r = new FileReader();
    r.onload = () => {
      const inc = progParse(String(r.result));
      if (!inc) return msg('File không hợp lệ. Hãy chọn file sao lưu do game xuất ra (.json).');
      const total = Object.keys(inc.u).length;
      if (!confirm(`Nhập ${total} mục từ file sao lưu? Mục nào mới hơn sẽ được giữ, tiến độ hiện có không bị xóa.`)) return;
      const n = progMerge(inc); renderProgress();
      const m2 = document.getElementById('progMsg'); if (m2) m2.textContent = `Đã nhập xong: ${n} mục được cập nhật.`;
    };
    r.onerror = () => msg('Không đọc được file.');
    r.readAsText(f);
  };
  document.getElementById('progReset').onclick = () => {
    if (confirm('Xóa toàn bộ tiến độ học đã lưu trên trình duyệt này? Xu, phụ kiện và chuỗi ngày học vẫn được giữ.')) { PROG = { u: {} }; progSave(); renderProgress(); }
  };
}
