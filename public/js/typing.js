/* ============================================================================================
   MÀN 6: GÕ ROMAJI TỐC ĐỘ
   Hiện từng chữ kana lớn, gõ cách đọc bằng bàn phím (hoặc bàn phím ảo trên điện thoại). Không có tim và không thua:
   tính thời gian, chữ/phút (CPM) và độ chính xác phím, cuối ván xếp hạng S/A/B/C và lưu kỷ lục theo bảng chữ.
   Gõ sai một phím thì phím đó bị từ chối (tính 1 lỗi), gõ tiếp phím đúng. Chấp nhận cả cách gõ Kunrei (si, ti, tu, hu, zi).
   Chữ lấy từ bộ bài 'm1_r1': chữ hay sai được ưu tiên và tiến độ ghi như Màn 1 (cả chữ chỉ tính đúng nếu không gõ sai phím nào).
   Đồng hồ là thời gian game (tính từ phím đầu tiên), nên khớp với window.__SPEED khi test.
   ============================================================================================ */
const TYPE_KEY = 'hira-typing-v1';
const TYPE_ALT = { shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi'] };
const TYPE = { cur: null, buf: '', miss: 0, ok: 0, glyphs: 0, firstTry: 0, clock: 0, started: false, wait: 0, shake: 0, pop: 0, result: null };

function typeN() { return Math.max(5, +CFG.typeN || 30); }
const typeAccepted = rom => [rom, ...(TYPE_ALT[rom] || [])];
function typeBest() { try { return JSON.parse(localStorage.getItem(TYPE_KEY)) || {}; } catch (e) { return {}; } }
function typeSaveBest(key, rec) { try { const b = typeBest(); b[key] = rec; localStorage.setItem(TYPE_KEY, JSON.stringify(b)); } catch (e) { /* bỏ qua */ } }

function typeStartGame() {
  Object.assign(TYPE, { cur: null, buf: '', miss: 0, ok: 0, glyphs: 0, firstTry: 0, clock: 0, started: false, wait: 0.5, shake: 0, pop: 0, result: null });
}

function typePrepareUI() {
  $('p').classList.remove('hidden');
  $('quizBody').classList.add('hidden');
  $('matchBody').classList.add('hidden');
  $('endBanner').classList.add('hidden');
  $('typeBody').classList.remove('hidden');
  $('opts').innerHTML = '';
  $('typeInput').value = '';
  typeStat();
}

function typeCpm() { return TYPE.started && TYPE.clock > 1 ? Math.round((TYPE.glyphs / TYPE.clock) * 60) : 0; }
function typeAcc() { const t = TYPE.ok + TYPE.miss; return t ? Math.round((TYPE.ok / t) * 100) : 100; }
function typeStat() { $('typeStat').textContent = `${typeCpm()} chữ/phút · chính xác ${typeAcc()}%`; }
const typeClock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function typeBegin() {
  mode = 'quiz';
  const it = drawFromDeck('m1_r1', () => poolArr());
  const sc = pickScript();
  TYPE.cur = { jp: inScript(it[0], sc), rom: it[1], unit: `${sc}:${it[1]}`, acc: typeAccepted(it[1]), wrong: false };
  TYPE.buf = '';
  const inp = $('typeInput');
  inp.value = '';
  inp.focus({ preventScroll: true });
  $('typeAcc').textContent = '';
}

function updateType(dt) {
  if (TYPE.shake > 0) TYPE.shake = Math.max(0, TYPE.shake - dt);
  if (TYPE.pop > 0) TYPE.pop = Math.max(0, TYPE.pop - dt);
  if (mode === 'walk') {
    TYPE.wait -= dt;
    if (TYPE.wait <= 0) typeBegin();
  } else if (mode === 'quiz') {
    if (TYPE.started) { TYPE.clock += dt; if (Math.floor(TYPE.clock * 4) !== Math.floor((TYPE.clock - dt) * 4)) typeStat(); }
  } else if (mode === 'win') {
    anim += dt;
  }
}

function typeHandleInput() {
  const inp = $('typeInput');
  if (mode !== 'quiz' || !TYPE.cur) { inp.value = ''; return; }
  const v = inp.value.toLowerCase().replace(/[^a-z]/g, '');
  if (v === TYPE.buf) { inp.value = v; return; }
  if (!TYPE.started) TYPE.started = true; // đồng hồ chạy từ phím đầu tiên
  const grew = v.length > TYPE.buf.length;
  if (!TYPE.cur.acc.some(a => a.startsWith(v))) { // phím sai: từ chối, giữ nguyên phần đã gõ
    if (grew) {
      TYPE.miss++; TYPE.cur.wrong = true; TYPE.shake = 0.3;
      playMarioSfx('bad'); hit = 0.25;
      $('typeAcc').textContent = `${TYPE.cur.jp} đọc là: ${TYPE.cur.rom}`;
    }
    inp.value = TYPE.buf; typeStat();
    return;
  }
  TYPE.buf = v; inp.value = v;
  if (grew) TYPE.ok++;
  if (TYPE.cur.acc.includes(v)) typeCorrect();
  typeStat();
}

function typeCorrect() {
  const c = TYPE.cur;
  if (!c.wrong) { progRecord(c.unit, true); TYPE.firstTry++; } else { progRecord(c.unit, false); missAdd({ jp: c.jp, sub: c.rom, say: c.jp }); }
  TYPE.glyphs++; TYPE.pop = 0.18;
  playMarioSfx('coin');
  score += c.wrong ? 50 : 100; earnCoins(1); coinPulse = 0.4;
  spawnSparkles(440, 120, '#fde047', 8);
  i = TYPE.glyphs;
  if (TYPE.glyphs >= typeN()) { typeFinish(); return; }
  typeBegin();
}

// Hạng theo tốc độ và độ chính xác phím
function typeRank(cpm, acc) { return cpm >= 45 && acc >= 95 ? 'S' : cpm >= 30 && acc >= 90 ? 'A' : cpm >= 18 && acc >= 80 ? 'B' : 'C'; }

function typeFinish() {
  const time = Math.max(0.5, TYPE.clock), cpm = Math.round((TYPE.glyphs / time) * 60), acc = typeAcc();
  const key = typeScriptKey();
  const best = typeBest()[key];
  const record = !best || cpm > best.cpm;
  if (record) typeSaveBest(key, { cpm, acc, time: Math.round(time * 10) / 10 });
  TYPE.result = { time, cpm, acc, rank: typeRank(cpm, acc), record, prev: best || null, perfect: TYPE.firstTry === TYPE.glyphs };
  $('typeBody').classList.add('hidden');
  TYPE.cur = null;
  end(true);
}
const typeScriptKey = () => (REVIEW && REVIEW.script) || (SCRIPT_INFO[CFG.script] ? CFG.script : 'hira');

function typeEndText() {
  const r = TYPE.result;
  const best = r.record ? (r.prev ? ` 🏆 Kỷ lục mới (trước đó ${r.prev.cpm} chữ/phút)!` : ' 🏆 Kỷ lục đầu tiên của bạn!') : ` Kỷ lục: ${r.prev.cpm} chữ/phút.`;
  return `${TYPE.glyphs} chữ trong ${typeClock(r.time)}: ${r.cpm} chữ/phút, chính xác ${r.acc}% (${TYPE.miss} lần gõ sai). Hạng ${r.rank}.${best}${r.perfect ? ' Không sai chữ nào!' : ''}`;
}

function drawTypeScene(ctx) {
  if (window.USE_BAKED_STAGE2 !== false && stage2BakedReady()) drawStage2Backdrop(ctx);
  else drawStage2BackdropLive(ctx);
  const N = typeN(), prog = Math.min(1, TYPE.glyphs / N);

  // Đường chạy: nhân vật chạy tới lá cờ ở cuối khi gõ xong từng chữ
  const x0 = 110, x1 = 770, cx = x0 + (x1 - x0) * prog;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, GY + 14); ctx.lineTo(x1, GY + 14); ctx.stroke();
  ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(x0, GY + 14); ctx.lineTo(cx, GY + 14); ctx.stroke();
  ctx.fillStyle = '#78350f'; ctx.fillRect(x1 + 12, GY - 48, 5, 62);
  ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(x1 + 17, GY - 48); ctx.lineTo(x1 + 50, GY - 38); ctx.lineTo(x1 + 17, GY - 28); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (hit > 0 && Math.floor(hit * 16) % 2 === 0) ctx.globalAlpha = 0.5;
  drawSelectedChar(ctx, CFG.char, cx, GY + 6, mode === 'quiz' && TYPE.started, false, 1.0, mode !== 'win');
  ctx.globalAlpha = 1;

  // Thẻ chữ lớn ở giữa: rung khi gõ sai, nảy khi đúng
  if (mode === 'quiz' && TYPE.cur) {
    const sx = TYPE.shake > 0 && !REDUCE_MOTION ? Math.sin(TYPE.shake * 90) * 7 : 0;
    const sc = 1 + (TYPE.pop > 0 && !REDUCE_MOTION ? TYPE.pop * 0.5 : 0);
    ctx.save();
    ctx.translate(440 + sx, 112); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(30, 41, 59, 0.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.fillStyle = TYPE.shake > 0 ? '#ffe4e6' : '#ffffff'; ctx.strokeStyle = SOFT_EDGE; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-78, -78, 156, 156, 28); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
    ctx.fillStyle = '#1e293b'; ctx.font = '900 104px ' + FF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(TYPE.cur.jp, 0, 8);
    ctx.restore();
    ctx.textBaseline = 'alphabetic';
    // các ô chữ cái cần gõ: đã gõ thì sáng xanh
    const need = TYPE.cur.acc.find(a => a.startsWith(TYPE.buf)) || TYPE.cur.rom;
    const bw = 34, gap = 8, tot = need.length * bw + (need.length - 1) * gap;
    for (let k = 0; k < need.length; k++) {
      const x = 440 - tot / 2 + k * (bw + gap), done = k < TYPE.buf.length;
      ctx.fillStyle = done ? '#86efac' : 'rgba(255,255,255,0.7)'; ctx.strokeStyle = done ? '#16a34a' : 'rgba(30,41,59,0.35)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(x, 206, bw, 8, 4); ctx.fill(); ctx.stroke();
    }
  }
}

$('typeInput').addEventListener('input', e => { if (!e.isComposing) typeHandleInput(); });
$('typeInput').addEventListener('compositionend', typeHandleInput);
// Bấm phím chữ khi ô nhập chưa được focus (ví dụ vừa bấm ra ngoài): chuyển focus về ô nhập
window.addEventListener('keydown', e => {
  if (CFG.stageMode !== 6 || mode !== 'quiz' || e.ctrlKey || e.metaKey || e.altKey) return;
  const inp = $('typeInput');
  if (document.activeElement !== inp && /^[a-zA-Z]$/.test(e.key) && $('st').classList.contains('hidden')) inp.focus({ preventScroll: true });
});
