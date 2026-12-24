/* ============================================================================================
   MÀN 4: MƯA KANA
   Mỗi lần một chữ kana (giọt mưa) rơi từ trời xuống ruộng; chọn đúng cách đọc trước khi nó chạm đất.
   Đúng: chữ tan thành tia sáng, combo tăng và chữ sau rơi nhanh hơn. Sai: mất tim, chữ vẫn rơi tiếp.
   Chạm đất: mất tim, hiện đáp án đúng. Dùng lại bộ câu hỏi kind 'r1' (đọc 1 chữ) và hệ tiến độ.
   Trạng thái dùng chung biến toàn cục của game: mode 'walk' = nghỉ giữa 2 câu, 'quiz' = chữ đang rơi,
   'anim' = hiệu ứng ngắn sau khi trả lời, 'win'/'over' = kết thúc.
   ============================================================================================ */
const RAIN_TOP = 70, RAIN_LAND = GY - 34; // bắt đầu rơi ngay dưới dải HUD để không bị che
const RAIN = { x: 440, y: RAIN_TOP, vy: 40, combo: 0, best: 0, caught: 0, wait: 0, burst: 0, charX: 262, over: false, result: 'ok' };
let rainCharX = 262;

function rainStartGame() {
  Object.assign(RAIN, { x: 440, y: RAIN_TOP, combo: 0, best: 0, caught: 0, wait: 0.9, burst: 0, charX: 262, over: false, result: 'ok' });
  rainCharX = 262;
}

function rainBegin() {
  mode = 'quiz';
  ask();
  let x;
  do { x = 130 + Math.random() * 620; } while (Math.abs(x - RAIN.x) < 130);
  RAIN.x = x;
  if (COMPACT.on) RAIN.x = Math.max(COMPACT.left + 60, Math.min(COMPACT.right - 60, RAIN.x)); // điện thoại cắt bớt hai mép cảnh
  RAIN.y = RAIN_TOP;
  const fall = Math.max(3.4, 8.5 - RAIN.combo * 0.35); // giây để rơi hết; combo càng cao càng nhanh
  RAIN.vy = (RAIN_LAND - RAIN_TOP) / fall;
}

function updateRain(dt) {
  if (mode === 'quiz') {
    const d = RAIN.x - RAIN.charX; // nhân vật chạy tới dưới chữ đang rơi
    RAIN.charX += Math.max(-520 * dt, Math.min(520 * dt, d));
  }
  rainCharX = RAIN.charX;
  if (mode === 'walk') {
    RAIN.wait -= dt;
    if (RAIN.wait <= 0) {
      if (i >= ev.length) end(true);
      else rainBegin();
    }
  } else if (mode === 'quiz') {
    RAIN.y += RAIN.vy * dt;
    if (RAIN.y >= RAIN_LAND) rainMiss();
  } else if (mode === 'anim') {
    RAIN.burst -= dt;
    if (RAIN.burst <= 0) {
      if (RAIN.over) { end(false); return; }
      i++;
      mode = 'walk';
      RAIN.wait = 0.25;
      showWalkPlaceholderQuiz();
    }
  } else if (mode === 'win') {
    anim += dt;
  }
}

function rainMiss() {
  const btns = [...document.querySelectorAll('#opts button')];
  if (cur.unit && !cur._wrong) { cur._wrong = true; missFromQuestion(cur); progRecord(cur.unit, false); }
  btns.forEach(b => (b.disabled = true));
  const good = btns.find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans);
  if (good) good.classList.add('ok');
  playMarioSfx('bad');
  lives--; hit = 0.7; heartPulse = 0.7; RAIN.combo = 0;
  spawnSparkles(RAIN.x, RAIN_LAND, '#93c5fd', 14);
  addFloatingText(`ざんねん! ${cur.big} = ${cur.ans}`, RAIN.x - 60, GY - 70, '#f87171');
  mode = 'anim'; RAIN.result = 'miss'; RAIN.burst = 1.0; RAIN.over = lives <= 0;
}

function rainChoose(op, btn) {
  const info = CHAR_INFO[CFG.char] || CHAR_INFO.chiikawa;
  if (op === cur.ans) {
    if (cur.unit && !cur._wrong) progRecord(cur.unit, true);
    btn.classList.add('ok');
    document.querySelectorAll('#opts button').forEach(b => (b.disabled = true));
    playMarioSfx('coin'); playMarioSfx('kick');
    if (cur.say) say(cur.say);
    const pts = 100 + Math.min(RAIN.combo, 10) * 10;
    RAIN.combo++; RAIN.best = Math.max(RAIN.best, RAIN.combo); RAIN.caught++;
    score += pts; earnCoins(1); coinPulse = 0.55;
    spawnSparkles(RAIN.x, RAIN.y, '#7dd3fc', 20);
    addFloatingText(`+${pts}${RAIN.combo >= 3 ? ` 🔥x${RAIN.combo}` : ''}`, RAIN.x - 30, RAIN.y - 20, '#fde047');
    if (!REDUCE_MOTION) coinFx.push({ x: RAIN.x, y: RAIN.y, t: 0, d: 0.6 });
    sayBubble(info.okQuotes[Math.floor(Math.random() * info.okQuotes.length)], 1.2);
    mode = 'anim'; RAIN.result = 'ok'; RAIN.burst = 0.45; RAIN.over = false;
  } else {
    if (cur.unit && !cur._wrong) { cur._wrong = true; missFromQuestion(cur, op); progRecord(cur.unit, false); }
    btn.classList.add('bad'); btn.disabled = true;
    playMarioSfx('bad');
    lives--; hit = 0.7; heartPulse = 0.7; RAIN.combo = 0;
    sayBubble(info.badQuotes[Math.floor(Math.random() * info.badQuotes.length)], 1.4);
    addFloatingText('-1 ❤️ ざんねん!', rainCharX, GY - 75, '#f87171');
    if (lives <= 0) { mode = 'anim'; RAIN.result = 'miss'; RAIN.burst = 0.6; RAIN.over = true; }
  }
}

function drawRainDrop(ctx, x, y, label, near) {
  const r = 32;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (y - RAIN_TOP) / 40 + 0.15); // hiện dần khi bắt đầu rơi
  ctx.translate(x, y);
  const wob = REDUCE_MOTION ? 0 : Math.sin(T * 5 + x) * 0.04;
  ctx.rotate(wob);
  const g = ctx.createRadialGradient(-10, -12, 4, 0, 0, r + 8);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.6, '#dbeafe');
  g.addColorStop(1, near ? '#fecaca' : '#93c5fd');
  ctx.fillStyle = g; ctx.strokeStyle = SOFT_EDGE; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.6);
  ctx.bezierCurveTo(r * 0.45, -r * 1.0, r, -r * 0.7, r, 0);
  ctx.arc(0, 0, r, 0, Math.PI, false);
  ctx.bezierCurveTo(-r, -r * 0.7, -r * 0.45, -r * 1.0, 0, -r * 1.6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(-14, -12, 6, 10, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e293b'; ctx.font = '900 34px ' + FF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 3);
  ctx.restore();
  ctx.textBaseline = 'alphabetic';
}

function drawRainScene(ctx) {
  if (window.USE_BAKED_STAGE2 !== false && stage2BakedReady()) drawStage2Backdrop(ctx);
  else drawStage2BackdropLive(ctx);

  // Trời mưa: phủ màu xanh xám nhẹ và vài vệt mưa (ít hơn ở mức đồ họa thấp, không động khi giảm chuyển động)
  ctx.fillStyle = 'rgba(71, 95, 140, 0.2)';
  ctx.fillRect(0, 0, LOGICAL_W, GY);
  const streaks = QUALITY.level === 0 ? 14 : 34;
  ctx.strokeStyle = 'rgba(219, 234, 254, 0.5)'; ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let k = 0; k < streaks; k++) {
    const sx = (k * 97 + 31) % LOGICAL_W;
    const sy = REDUCE_MOTION ? (k * 53) % GY : ((T * 520 + k * 53) % (GY + 40)) - 20;
    ctx.moveTo(sx, sy); ctx.lineTo(sx - 4, sy + 14);
  }
  ctx.stroke();

  const falling = mode === 'quiz';
  const p = Math.max(0, Math.min(1, (RAIN.y - RAIN_TOP) / (RAIN_LAND - RAIN_TOP)));

  // Bóng báo chỗ chữ sẽ chạm đất, đậm và đỏ dần khi gần tới
  if (falling) {
    ctx.fillStyle = `rgba(${p > 0.7 ? '220, 38, 38' : '30, 41, 59'}, ${0.12 + p * 0.28})`;
    ctx.beginPath(); ctx.ellipse(RAIN.x, GY + 2, 14 + p * 24, 4 + p * 6, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Nhân vật chạy tới dưới chữ đang rơi, nhảy lên khi hứng được
  let charY = GY + 6;
  if (mode === 'anim' && RAIN.result === 'ok') charY -= Math.sin(Math.min(1, (0.45 - RAIN.burst) / 0.45) * Math.PI) * 26;
  if (hit > 0 && Math.floor(hit * 16) % 2 === 0) ctx.globalAlpha = 0.45;
  const moving = falling && Math.abs(RAIN.x - RAIN.charX) > 4;
  drawSelectedChar(ctx, CFG.char, rainCharX, charY, moving, mode === 'anim' && RAIN.result === 'ok', 1.08, mode !== 'win');
  ctx.globalAlpha = 1;

  if (falling && cur) drawRainDrop(ctx, RAIN.x, RAIN.y, cur.big, p > 0.7);

  // Combo
  if (RAIN.combo >= 2 && mode !== 'win') {
    const txt = `COMBO x${RAIN.combo}`;
    ctx.font = '900 14px ' + FF;
    const w = ctx.measureText(txt).width + 26;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
    ctx.beginPath(); ctx.roundRect((LOGICAL_W - w) / 2, 58, w, 26, 13); ctx.fill();
    ctx.fillStyle = '#fde047'; ctx.textAlign = 'center';
    ctx.fillText(txt, LOGICAL_W / 2, 76);
  }
}
