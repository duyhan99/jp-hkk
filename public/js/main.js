/* ============================================================================================
   10. VÒNG LẶP GAME CHÍNH (MAIN LOOP)
   ============================================================================================ */
function update(dt) {
  T += dt;
  if (bub.l > 0) bub.l = Math.max(0, bub.l - dt);
  if (hit > 0) hit = Math.max(0, hit - dt);
  if (mode === 'win') winT += dt;
  if (coinPulse > 0) coinPulse = Math.max(0, coinPulse - dt);
  if (heartPulse > 0) heartPulse = Math.max(0, heartPulse - dt);
  if (coinFx.length) coinFx = coinFx.filter(c => (c.t += dt) < c.d);
  if (m2StolenAnim > 0) m2StolenAnim = Math.max(0, m2StolenAnim - dt);
  if (REVIEW && REVIEW.boss && ev.length) {
    const left = ev.length - i - (mode === 'anim' ? 1 : 0);
    bossHpShown += (Math.max(0, left) / ev.length - bossHpShown) * Math.min(1, dt * 6);
  }

  sp.forEach(p => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.l -= dt;
  });
  sp = sp.filter(p => p.l > 0);

  floatingTexts.forEach(ft => {
    ft.y += ft.vy * dt;
    ft.l -= dt;
  });
  floatingTexts = floatingTexts.filter(ft => ft.l > 0);

  if (!$('ov').classList.contains('hidden')) {
    renderCharacterPreviews();
  }

  if (!running) return;

  if (CFG.stageMode === 6) {
    updateType(dt);
  } else if (CFG.stageMode === 5) {
    updateMatch(dt);
  } else if (CFG.stageMode === 4) {
    updateRain(dt);
  } else if (CFG.stageMode >= 2) {
    if (mode === 'walk') {
      if (i < ev.length) {
        m2ThiefX -= 220 * dt;
        if (m2ThiefX <= 535) {
          m2ThiefX = 535;
          mode = 'quiz';
          ask();
        }
      } else {
        end(true);
      }
    } else if (mode === 'anim') {
      anim += dt;
      if (m2Projectile) {
        m2Projectile.x += 620 * dt;
        m2Projectile.y -= 45 * dt;
        if (m2Projectile.x >= m2ThiefX) {
          m2Projectile = null;
        }
      }
      m2ThiefFly = Math.min(1, anim / 0.75);
      if (anim >= 0.78) {
        ev[i].done = true;
        i++;
        if (i >= ev.length) {
          end(true);
        } else {
          m2ThiefX = REVIEW && REVIEW.boss ? 535 : 830; // Boss đứng yên, kẻ trộm thì chạy vào lại
          m2ThiefFly = 0;
          mode = 'walk';
          showWalkPlaceholderQuiz();
        }
      }
    } else if (mode === 'win') {
      anim += dt;
    }
  } else {
    if (mode === 'walk') {
      const targetCam = i < ev.length ? ev[i].x - PX - 70 : mx - PX - 220;
      cam += 240 * dt;
      if (cam >= targetCam) {
        cam = targetCam;
        if (i < ev.length) {
          mode = 'quiz';
          ask();
        } else {
          end(true);
        }
      }
    } else if (mode === 'anim') {
      anim += dt;
      cam += 185 * dt;
      if (anim >= 0.75) {
        ev[i].done = true;
        i++;
        mode = 'walk';
        if (i < ev.length) showWalkPlaceholderQuiz();
      }
    } else if (mode === 'win') {
      anim += dt;
    }
  }
}

function draw() {
  const dpr = cv.width / LOGICAL_W;
  c.save();
  c.scale(dpr, dpr);
  c.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  if (CFG.stageMode === 6) {
    drawTypeScene(c);
  } else if (CFG.stageMode === 5) {
    drawMatchScene(c);
  } else if (CFG.stageMode === 4) {
    drawRainScene(c);
  } else if (CFG.stageMode >= 2) {
    drawStage2Scene(c);
  } else {
    drawStage1Scene(c);
  }
  drawSoftLighting(c);
  if (mode === 'win') drawWinSign(c);
  drawHUD(c);
  updateDomHud();

  c.restore();
}

// Theo dõi tốc độ khung hình: nếu trung bình > ~24ms (dưới ~42fps) sau khi khởi động thì hạ một mức chất lượng.
const qWin = { n: 0, sum: 0 };
function qualityWatch(gap) {
  if (QUALITY.locked || QUALITY.level === 0) return;
  if (mode === 'idle' || document.hidden || gap > 250) { qWin.n = 0; qWin.sum = 0; return; }
  qWin.n++;
  if (qWin.n > 20) qWin.sum += gap; // bỏ 20 khung đầu (khởi động, nạp ảnh)
  if (qWin.n >= 60) {
    const avg = qWin.sum / 40;
    qWin.n = 0; qWin.sum = 0;
    if (avg > 24) {
      applyQuality(QUALITY.level - 1);
      try { localStorage.setItem(QUALITY_KEY, String(QUALITY.level)); } catch (e) { /* bỏ qua */ }
      syncStageSizeAndHiDPI();
    }
  }
}

function loop(ts) {
  if (!last) last = ts;
  const gap = ts - last;
  // Mức thấp: giới hạn 30fps (bỏ qua khung rAF thừa)
  if (QUALITY.fps === 30 && gap < 28) { requestAnimationFrame(loop); return; }
  const dt = Math.min(0.05, gap / 1000);
  last = ts;
  qualityWatch(gap);

  // window.__SPEED chỉ để test tua nhanh thời gian game (mặc định 1); người chơi không đụng tới
  for (let s = 0, n = Math.max(1, Math.min(20, window.__SPEED | 0)); s < n; s++) update(dt);
  draw();
  requestAnimationFrame(loop);
}

// Khởi tạo giao diện ban đầu
syncStageSizeAndHiDPI();
renderProgress();
selectCharacter(CFG.char || 'chiikawa');
selectStageMode(CFG.stageMode || 1);
selectScript(CFG.script || 'hira', true);
$('sfxIcon').innerHTML = icon(CFG.sfx ? 'volume-on' : 'volume-off');
requestAnimationFrame(loop);
