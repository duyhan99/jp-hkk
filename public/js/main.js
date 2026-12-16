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

  if (CFG.stageMode >= 2) {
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
          m2ThiefX = 830;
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

  if (CFG.stageMode >= 2) {
    drawStage2Scene(c);
  } else {
    drawStage1Scene(c);
  }
  drawSoftLighting(c);
  if (mode === 'win') drawWinSign(c);
  drawHUD(c);

  c.restore();
}

function loop(ts) {
  if (!last) last = ts;
  const dt = Math.min(0.05, (ts - last) / 1000);
  last = ts;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

// Khởi tạo giao diện ban đầu
syncStageSizeAndHiDPI();
selectCharacter(CFG.char || 'chiikawa');
selectStageMode(CFG.stageMode || 1);
selectScript(CFG.script || 'hira', true);
$('sfxIcon').innerHTML = icon(CFG.sfx ? 'volume-on' : 'volume-off');
requestAnimationFrame(loop);
