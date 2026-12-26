/* ============================================================================================
   MÀN 5: GHÉP CẶP KÉO THẢ
   Mỗi vòng có 6 ô chữ kana và 6 ô cách đọc (romaji). Kéo chữ thả vào cách đọc đúng, hoặc chạm chữ rồi chạm
   cách đọc (cho điện thoại và bàn phím). Không có thua: sai thì ô chữ rung và hiện cách đọc thật,
   cuối ván xếp loại 満点 (không sai) / 合格. Cảnh canvas (nhân vật + rổ cà chua) ở drawMatchScene().
   Câu lấy từ bộ bài 'm1_r1' nên chữ hay sai được ưu tiên và tiến độ được ghi như Màn 1.
   mode: 'walk' = nghỉ giữa 2 vòng, 'quiz' = đang ghép, 'anim' = hiệu ứng xong vòng, 'win'.
   ============================================================================================ */
const MATCH = { round: 0, pairs: [], matched: 0, miss: 0, total: 0, wait: 0, burst: 0, hints: 0, sel: null, jump: 0, drag: null };

function matchRounds() { return Math.max(1, +CFG.matchRounds || 4); }
function matchPairsN() { return Math.max(3, Math.min(8, +CFG.matchPairs || 6)); }

function matchStartGame() {
  Object.assign(MATCH, { round: 0, pairs: [], matched: 0, miss: 0, total: 0, wait: 0.6, burst: 0, hints: 0, sel: null, jump: 0, drag: null });
}

// Khung giao diện: ẩn câu hỏi trắc nghiệm, hiện bảng ghép
function matchPrepareUI() {
  $('p').classList.remove('hidden');
  $('quizBody').classList.add('hidden');
  $('endBanner').classList.add('hidden');
  $('matchBody').classList.remove('hidden');
  $('opts').innerHTML = '';
  $('matchTiles').innerHTML = '';
  $('matchSlots').innerHTML = '';
  $('matchRound').textContent = `Vòng 1/${matchRounds()}`;
}

function matchBegin() {
  mode = 'quiz';
  MATCH.matched = 0; MATCH.hints = 0; MATCH.sel = null;
  const n = matchPairsN();
  const items = [], seen = new Set();
  for (let g = 0; items.length < n && g < 60; g++) {
    const it = drawFromDeck('m1_r1', () => poolArr());
    if (seen.has(it[1])) continue; // mỗi cách đọc chỉ xuất hiện một lần trong vòng
    seen.add(it[1]);
    const sc = pickScript(); // 'mix' chọn bảng chữ riêng cho từng ô
    items.push({ jp: inScript(it[0], sc), rom: it[1], unit: `${sc}:${it[1]}`, wrong: false, hinted: false, done: false });
  }
  MATCH.pairs = items;
  voicePreload(...items.map(it => it.jp)); // thả đúng là đọc ngay
  const tiles = $('matchTiles'), slots = $('matchSlots');
  tiles.innerHTML = ''; slots.innerHTML = '';
  sh(items).forEach(it => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'match-tile jp-text';
    b.textContent = it.jp;
    b.setAttribute('aria-label', `Chữ ${it.jp}`);
    b._it = it; it.tileEl = b;
    b.addEventListener('pointerdown', e => matchPointerDown(e, it));
    b.addEventListener('click', () => { if (MATCH.justDragged) { MATCH.justDragged = false; return; } matchSelect(it); });
    tiles.appendChild(b);
  });
  sh(items).forEach(it => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'match-slot';
    b.innerHTML = `<span class="match-rom">${it.rom}</span><span class="match-got jp-text"></span>`;
    b.setAttribute('aria-label', `Cách đọc ${it.rom}`);
    b._it = it; it.slotEl = b;
    b.addEventListener('click', () => { if (MATCH.sel) matchAttempt(MATCH.sel, it); });
    slots.appendChild(b);
  });
  $('matchRound').textContent = `Vòng ${MATCH.round + 1}/${matchRounds()}`;
  $('matchPeek').textContent = 'Gợi ý (2)';
  $('matchPeek').disabled = false;
}

function matchSelect(it) {
  if (mode !== 'quiz' || it.done) return;
  MATCH.sel = MATCH.sel === it ? null : it;
  document.querySelectorAll('#matchTiles .match-tile').forEach(b => b.classList.toggle('sel', b._it === MATCH.sel));
  if (MATCH.sel) playSfx('select');
}

function matchAttempt(tile, slotIt) {
  if (mode !== 'quiz' || tile.done) return;
  const info = CHAR_INFO[CFG.char] || CHAR_INFO.poko;
  if (tile.rom === slotIt.rom) {
    if (!tile.wrong && !tile.hinted) progRecord(tile.unit, true);
    tile.done = true;
    tile.tileEl.classList.remove('sel', 'drag-src');
    tile.tileEl.classList.add('gone');
    tile.tileEl.disabled = true;
    const s = slotIt.slotEl;
    s.classList.add('ok'); s.classList.remove('hint', 'over');
    s.querySelector('.match-got').textContent = tile.jp;
    s.disabled = true;
    MATCH.sel = null;
    MATCH.matched++; MATCH.total++;
    playSfx('coin');
    say(tile.jp);
    score += 100; earnCoins(1); coinPulse = 0.55; MATCH.jump = 0.5;
    addFloatingText('+100', 262, GY - 70, '#fde047');
    spawnSparkles(262, GY - 30, '#fde047', 12);
    if (MATCH.matched >= MATCH.pairs.length) {
      sayBubble(info.okQuotes[Math.floor(Math.random() * info.okQuotes.length)], 1.3);
      mode = 'anim'; MATCH.burst = 0.9;
    }
  } else {
    if (!tile.wrong) { tile.wrong = true; progRecord(tile.unit, false); missAdd({ jp: tile.jp, sub: tile.rom, say: tile.jp, picked: slotIt.rom }); }
    MATCH.miss++; hit = 0.4;
    playSfx('bad');
    const t = tile.tileEl;
    t.classList.remove('sel');
    t.classList.add('shake', 'peek');
    t.dataset.rom = tile.rom; // lộ cách đọc thật để học
    setTimeout(() => t.classList.remove('shake'), 400);
    slotIt.slotEl.classList.add('bad');
    setTimeout(() => slotIt.slotEl.classList.remove('bad'), 400);
    MATCH.sel = null;
    addFloatingText('ざんねん!', 262, GY - 70, '#f87171');
  }
}

// Gợi ý: sáng ô chữ và ô cách đọc đúng của một ô chưa ghép (tối đa 2 lần mỗi vòng; ô được gợi ý không tính là nhớ)
function matchHint() {
  if (mode !== 'quiz' || MATCH.hints >= 2) return;
  const it = (MATCH.sel && !MATCH.sel.done ? MATCH.sel : MATCH.pairs.find(p => !p.done));
  if (!it) return;
  it.hinted = true; MATCH.hints++;
  it.tileEl.classList.add('hint'); it.slotEl.classList.add('hint');
  setTimeout(() => { it.tileEl.classList.remove('hint'); it.slotEl.classList.remove('hint'); }, 1800);
  $('matchPeek').textContent = `Gợi ý (${2 - MATCH.hints})`;
  if (MATCH.hints >= 2) $('matchPeek').disabled = true;
}

/* ---- Kéo thả bằng pointer events (chuột, cảm ứng, bút); không kéo được thì vẫn chạm-chọn-chạm ---- */
function matchPointerDown(e, it) {
  if (mode !== 'quiz' || it.done || (e.button && e.button !== 0)) return;
  const el = it.tileEl, r = el.getBoundingClientRect();
  MATCH.drag = { it, sx: e.clientX, sy: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, h: r.height, ghost: null, id: e.pointerId };
  try { el.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
}
function matchSlotAt(x, y) {
  const els = document.elementsFromPoint(x, y);
  const s = els.find(el => el.classList && el.classList.contains('match-slot') && !el.disabled);
  return s || null;
}
window.addEventListener('pointermove', e => {
  const d = MATCH.drag;
  if (!d || e.pointerId !== d.id) return;
  if (!d.ghost) {
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return;
    const g = d.it.tileEl.cloneNode(true);
    g.className = 'match-tile jp-text match-ghost';
    g.style.width = d.w + 'px'; g.style.height = d.h + 'px';
    document.body.appendChild(g);
    d.ghost = g;
    d.it.tileEl.classList.add('drag-src');
  }
  d.ghost.style.left = (e.clientX - d.ox) + 'px';
  d.ghost.style.top = (e.clientY - d.oy) + 'px';
  const over = matchSlotAt(e.clientX, e.clientY);
  document.querySelectorAll('#matchSlots .match-slot').forEach(s => s.classList.toggle('over', s === over));
});
function matchPointerEnd(e) {
  const d = MATCH.drag;
  if (!d || e.pointerId !== d.id) return;
  MATCH.drag = null;
  document.querySelectorAll('#matchSlots .match-slot').forEach(s => s.classList.remove('over'));
  if (!d.ghost) return; // chỉ chạm: để sự kiện click xử lý chạm-chọn
  d.ghost.remove();
  d.it.tileEl.classList.remove('drag-src');
  MATCH.justDragged = true; // nuốt click phát sinh sau khi thả
  setTimeout(() => { MATCH.justDragged = false; }, 0);
  if (e.type === 'pointercancel') return;
  const s = matchSlotAt(e.clientX, e.clientY);
  if (s) matchAttempt(d.it, s._it);
}
window.addEventListener('pointerup', matchPointerEnd);
window.addEventListener('pointercancel', matchPointerEnd);
$('matchPeek').onclick = matchHint;

function updateMatch(dt) {
  if (MATCH.jump > 0) MATCH.jump = Math.max(0, MATCH.jump - dt);
  if (mode === 'walk') {
    MATCH.wait -= dt;
    if (MATCH.wait <= 0) matchBegin();
  } else if (mode === 'anim') {
    MATCH.burst -= dt;
    if (MATCH.burst <= 0) {
      MATCH.round++; i = MATCH.round;
      if (MATCH.round >= matchRounds()) { $('matchBody').classList.add('hidden'); end(true); }
      else { mode = 'walk'; MATCH.wait = 0.2; }
    }
  } else if (mode === 'win') {
    anim += dt;
  }
}

// Xếp loại cuối ván
function matchGrade() { return MATCH.miss === 0 ? '満点' : MATCH.miss <= Math.ceil(MATCH.total / 5) ? '合格' : 'がんばった'; }

function drawMatchScene(ctx) {
  if (window.USE_BAKED_STAGE2 !== false && stage2BakedReady()) drawStage2Backdrop(ctx);
  else drawStage2BackdropLive(ctx);

  // Rổ cà chua bên phải: mỗi cặp ghép đúng thêm một quả (vẽ lưng rổ, cà chua, rồi mặt trước rổ che phần dưới)
  const bx = 690, by = GY + 8;
  const basket = (top) => {
    ctx.beginPath();
    ctx.moveTo(bx - 78 + (top - (by - 34)) * -0.45, top); ctx.lineTo(bx + 78 - (top - (by - 34)) * -0.45, top);
    ctx.lineTo(bx + 62, by + 2); ctx.lineTo(bx - 62, by + 2); ctx.closePath();
  };
  ctx.save();
  ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = SOFT_EDGE; ctx.lineWidth = 3;
  basket(by - 34); ctx.fill(); ctx.stroke();
  ctx.restore();
  const cols = 6, n = Math.min(MATCH.total, 36);
  for (let k = 0; k < n; k++) {
    const row = Math.floor(k / cols), col = k % cols;
    drawTomatoFruit(ctx, bx - 52 + col * 21 + (row % 2) * 8, by - 26 - row * 15, 11);
  }
  ctx.save();
  ctx.fillStyle = '#b4783c'; ctx.strokeStyle = SOFT_EDGE; ctx.lineWidth = 3;
  basket(by - 16); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(88, 58, 42, 0.45)'; ctx.lineWidth = 1.6;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(bx + k * 21, by - 16); ctx.lineTo(bx + k * 17, by + 2); ctx.stroke(); }
  ctx.restore();

  let charY = GY + 6;
  if (MATCH.jump > 0) charY -= Math.sin((1 - MATCH.jump / 0.5) * Math.PI) * 24;
  if (hit > 0 && Math.floor(hit * 16) % 2 === 0) ctx.globalAlpha = 0.45;
  drawSelectedChar(ctx, CFG.char, 262, charY, false, MATCH.jump > 0, 1.08, mode !== 'win');
  ctx.globalAlpha = 1;
}
