/* ============================================================================================
   HẰNG NGÀY: LỊCH ÔN, CHUỖI NGÀY HỌC, XU & CỬA HÀNG PHỤ KIỆN
   - Lịch ôn: suy ra từ PROG (hộp + lần gặp gần nhất), không lưu thêm gì.
   - Mục tiêu ngày: DAILY_GOAL câu đúng ở bất kỳ màn nào. Đạt thì ngày đó được tính vào chuỗi và thưởng xu.
   - Xu trong ván được cộng vào ví (DAILY.coins), kể cả khi thua hoặc thoát giữa chừng.
   ============================================================================================ */
const DAILY_KEY = 'hira-daily-v1';
const DAILY_GOAL = 20;
const DAILY_BONUS = 20;
const DAILY_MAX = 20;                       // số chữ tối đa trong một ván ôn hằng ngày
const REVIEW_DAYS = [1, 1, 3, 7, 14];       // hộp 0..4: ôn lại sau bấy nhiêu ngày
const cleanDaily = d => {
  const num = (n, max) => (Number.isFinite(n) ? Math.max(0, Math.min(max, Math.floor(n))) : 0);
  const src = d && typeof d === 'object' ? d : {}, days = {};
  if (src.days && typeof src.days === 'object') Object.entries(src.days).slice(-800).forEach(([k, n]) => { if (/^\d{1,6}$/.test(k)) days[k] = num(n, 1e5); });
  const own = Array.isArray(src.own) ? HATS.map(h => h.id).filter(id => src.own.includes(id)) : [];
  return { coins: num(src.coins, 1e6), own, hat: own.includes(src.hat) ? src.hat : '', days };
};
let DAILY = cleanDaily(null);
try { DAILY = cleanDaily(JSON.parse(localStorage.getItem(DAILY_KEY))); } catch (e) { /* dùng bộ nhớ tạm */ }
function dailySave() { try { localStorage.setItem(DAILY_KEY, JSON.stringify(DAILY)); } catch (e) { /* bỏ qua */ } }

// Số thứ tự ngày theo giờ địa phương (đổi ngày lúc nửa đêm trên máy người chơi)
const dayNum = (t = Date.now()) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / PROG_DAY); };
const dayDone = n => (DAILY.days[n] || 0) >= DAILY_GOAL;
function dailyStreak() {
  const today = dayNum();
  let d = dayDone(today) ? today : today - 1, n = 0; // hôm nay chưa xong thì chuỗi vẫn còn đến hết ngày
  while (dayDone(d)) { n++; d--; }
  return n;
}

// Gọi mỗi khi trả lời đúng (mọi màn). answer = false: xu thưởng, không tính là câu đúng
function earnCoins(n, answer = true) {
  coins += n;
  DAILY.coins += n;
  if (answer) {
    const d = dayNum();
    DAILY.days[d] = (DAILY.days[d] || 0) + 1;
    if (DAILY.days[d] === DAILY_GOAL) {
      DAILY.coins += DAILY_BONUS;
      addFloatingText(`🔥 Đạt mục tiêu ngày! +${DAILY_BONUS} 🪙`, (COMPACT.left + COMPACT.right) / 2, 130, '#fde047');
    }
  }
  dailySave();
}
const dailyEndText = () => {
  const n = DAILY.days[dayNum()] || 0, s = dailyStreak();
  return n >= DAILY_GOAL ? ` 🔥 Chuỗi ${s} ngày.` : ` Hôm nay: ${n}/${DAILY_GOAL} câu đúng.`;
};
// Gộp file sao lưu: không cộng dồn xu để nhập một file nhiều lần không sinh thêm xu
function dailyMerge(inc) {
  DAILY.coins = Math.max(DAILY.coins, inc.coins);
  DAILY.own = HATS.map(h => h.id).filter(id => DAILY.own.includes(id) || inc.own.includes(id));
  if (!DAILY.hat) DAILY.hat = inc.hat;
  for (const [k, n] of Object.entries(inc.days)) DAILY.days[k] = Math.max(DAILY.days[k] || 0, n);
  dailySave();
}

/* ---- Lịch ôn ---- */
// Từ một đơn vị học dựng lại câu hỏi của đúng chữ đó; null nếu dữ liệu không còn chữ này
function questionOfUnit(unit) {
  const c = unit.indexOf(':'), type = unit.slice(0, c), id = unit.slice(c + 1), coin = Math.random() < 0.5;
  if (type === 'hira' || type === 'kata') {
    const x = H.find(h => h[1] === id);
    if (x) return { kind: coin ? 'r1' : 'ls', item: x, script: type };
    const s = [...DAKU_POOL, ...YOON_POOL].find(h => h[1] === id);
    return s ? { kind: 'm2_read_syllable', item: { type: 'syl', data: s }, script: type } : null;
  }
  if (type === 'k') { const k = KANJI_ALL.find(x => x.k === id); return k ? { kind: 'k_mean', item: k } : null; }
  if (type === 'kw') { const w = KANJI_WORDS.find(x => x.jp === id); return w ? { kind: coin ? 'k_read' : 'k_listen', item: w } : null; }
  if (type === 'v') { const w = VOCAB_ALL.find(x => x.jp === id); return w ? { kind: ['v_mean', 'v_jp', 'v_listen'][Math.floor(Math.random() * 3)], item: w } : null; }
  if (type === 'w') {
    const w = [DAKU_YOON_WORDS, CHOON_WORDS, SOKUON_HATSUON_WORDS, K_DAKU_YOON_WORDS, K_CHOON_WORDS, K_SOKUON_HATSUON_WORDS].flat().find(x => x.jp === id);
    return w ? (coin ? { kind: 'm2_read_word', item: w } : { kind: 'm2_listen_word', item: { type: 'word', data: w } }) : null;
  }
  return null;
}
// Các chữ đến hạn hôm nay, quá hạn lâu nhất đứng trước
function dailyDue() {
  const today = dayNum();
  return Object.entries(PROG.u)
    .map(([u, e]) => ({ u, late: today - dayNum(e.t) - (REVIEW_DAYS[e.b] || 1) }))
    .filter(o => o.late >= 0 && questionOfUnit(o.u))
    .sort((a, b) => b.late - a.late).map(o => o.u);
}
function startDaily() {
  const due = dailyDue().slice(0, DAILY_MAX);
  if (!due.length) return false;
  const back = (REVIEW && REVIEW.back) || CFG.stageMode || 1;
  selectStageMode(3, true); // mượn khung Màn 3 (đủ chỗ cho đáp án Kanji)
  CFG.stageMode = back; savec(); CFG.stageMode = 3; // tắt game giữa ván thì lần sau vẫn ở màn đã chọn
  REVIEW = { type: 'daily', queue: sh(due), back };
  $('hdrBadge').textContent = '復習 GAME';
  $('hdrTitle').innerHTML = '<span class="hidden sm:inline">だいこん </span>ÔN HÔM NAY';
  $('hdrSub').textContent = `Ôn ${due.length} chữ đến hạn hôm nay. Trả lời đúng thì lần ôn sau sẽ xa hơn.`;
  start();
  return true;
}
const dailyReviewEndText = win => {
  const left = dailyDue().length;
  return (win ? `Đã ôn xong ${REVIEW.queue.length} chữ.` : 'Chữ chưa ôn vẫn được giữ trong lịch hôm nay.') + (left ? ` Còn ${left} chữ đến hạn.` : ' Hôm nay không còn chữ nào đến hạn!');
};

/* ---- Thẻ "Hôm nay" ở trang chủ ---- */
function renderDaily() {
  const today = dayNum(), n = DAILY.days[today] || 0, s = dailyStreak(), due = dailyDue().length;
  const wd = new Date().getDay(); // 0 = Chủ nhật
  const week = [6, 5, 4, 3, 2, 1, 0].map(k => {
    const on = dayDone(today - k), name = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][(wd - k + 7) % 7];
    return `<li class="${on ? 'on' : ''}${k ? '' : ' today'}"><span aria-hidden="true">${on ? '✓' : ''}</span>${name}<span class="sr-only">${on ? ' đã đạt' : ' chưa đạt'}</span></li>`;
  }).join('');
  const learned = Object.keys(PROG.u).length > 0;
  $('dailyCard').innerHTML = `
    <div class="daily-top"><b class="daily-streak">🔥 Chuỗi ${s} ngày</b><ul class="daily-week" aria-label="7 ngày gần nhất">${week}</ul></div>
    <div class="daily-goal"><span>${n >= DAILY_GOAL ? 'Đã đạt mục tiêu hôm nay!' : `Mục tiêu hôm nay (+${DAILY_BONUS} 🪙)`}</span><span class="prog-num">${Math.min(n, DAILY_GOAL)}/${DAILY_GOAL} câu đúng</span>
      <span class="prog-track" role="progressbar" aria-label="Mục tiêu hôm nay" aria-valuemin="0" aria-valuemax="${DAILY_GOAL}" aria-valuenow="${Math.min(n, DAILY_GOAL)}"><span class="prog-fill" style="width:${Math.min(100, (n / DAILY_GOAL) * 100)}%;background:#f97316"></span></span></div>
    <div class="daily-actions">
      <button type="button" id="dailyGo" class="mario-btn" ${due ? '' : 'disabled'}>${due ? `Ôn ${Math.min(due, DAILY_MAX)}${due > DAILY_MAX ? '/' + due : ''} chữ đến hạn` : learned ? 'Hôm nay không có chữ đến hạn' : 'Chơi một màn để có lịch ôn'}</button>
      <button type="button" id="shopBtn" class="mario-btn" aria-label="Cửa hàng, bạn có ${DAILY.coins} xu">🪙 ${DAILY.coins}<span>Cửa hàng</span></button>
    </div>`;
  $('dailyGo').onclick = () => { if (startDaily()) sayBubble('Ôn bài hôm nay nào!', 2); };
  $('shopBtn').onclick = openShop;
}
// Mở lại tab vào ngày hôm sau: cập nhật lịch và chuỗi ngày
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('ov').classList.contains('hidden')) renderDaily(); });

/* ---- Cửa hàng ---- */
// Giữ phím Tab trong hộp thoại (dùng chung với bảng chữ)
function trapTab(box, e) {
  if (e.key !== 'Tab') return;
  const f = [...box.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled && b.tabIndex >= 0);
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
function renderShop(msg) {
  $('shopCoins').textContent = `🪙 ${DAILY.coins}`;
  $('shopMsg').textContent = msg || 'Mỗi câu đúng được 1 xu, thắng một ván được thêm 10 xu.';
  $('shopGrid').innerHTML = HATS.map(h => {
    const own = DAILY.own.includes(h.id), on = DAILY.hat === h.id, short = h.price - DAILY.coins;
    const act = on ? 'Đang đội' : own ? 'Đội' : short > 0 ? `Thiếu ${short} 🪙` : `Mua ${h.price} 🪙`;
    return `<button type="button" class="shop-item${on ? ' on' : ''}" data-hat="${h.id}" ${own ? `aria-pressed="${on}"` : ''} ${!own && short > 0 ? 'disabled' : ''}><canvas width="176" height="116" aria-hidden="true"></canvas><b>${h.name}</b><span>${act}</span></button>`;
  }).join('');
  document.querySelectorAll('#shopGrid canvas').forEach((cv2, k) => {
    const x = cv2.getContext('2d');
    x.scale(2, 2); x.translate(44, 38); x.scale(1.15, 1.15);
    if (HATS[k].id === 'sakura') x.translate(-17, -7); // hoa cài lệch một bên đầu, ở đây đưa về giữa ô
    HATS[k].draw(x);
  });
  drawShopPreview();
}
function drawShopPreview() {
  const x = $('shopPreview').getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, 280, 260);
  x.scale(2.2, 2.2);
  const t = T; T = 0; // khung hình tĩnh: tránh trúng lúc nhân vật đang chớp mắt
  drawSelectedChar(x, CFG.char, 63.6, 108, false, false, 1.0, false);
  T = t;
}
function shopTap(id) {
  const h = HATS.find(x => x.id === id);
  let msg;
  if (!DAILY.own.includes(id)) {
    if (DAILY.coins < h.price) return;
    DAILY.coins -= h.price; DAILY.own.push(id); DAILY.hat = id;
    playMarioSfx('coin'); msg = `Đã mua ${h.name} và đội luôn!`;
  } else {
    DAILY.hat = DAILY.hat === id ? '' : id;
    playMarioSfx('select'); msg = DAILY.hat ? `Đang đội ${h.name}.` : `Đã cất ${h.name}.`;
  }
  dailySave();
  renderShop(msg);
  document.querySelector(`[data-hat="${id}"]`).focus();
}
function openShop() { renderShop(); $('shop').classList.remove('hidden'); $('shopClose').focus(); }
function closeShop() { $('shop').classList.add('hidden'); renderDaily(); renderCharacterPreviews(); $('shopBtn').focus(); }
$('shopClose').onclick = closeShop;
$('shop').addEventListener('click', e => {
  if (e.target === $('shop')) return closeShop();
  const b = e.target.closest('[data-hat]');
  if (b && !b.disabled) shopTap(b.dataset.hat);
});
$('shop').addEventListener('keydown', e => (e.key === 'Escape' ? closeShop() : trapTab($('shop'), e)));
