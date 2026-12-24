/* ============================================================================================
   5. VẼ 4 NHÂN VẬT: CHIIKAWA, HACHIWARE, USAGI & CALCIFER (THAY HARU-CHAN)
   ============================================================================================ */
function drawChiikawaFace(ctx, yOff = -42, isUsagi = false, isHachi = false) {
  const lineCol = '#3a281f';
  ctx.strokeStyle = lineCol;
  ctx.fillStyle = lineCol;

  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  if (isUsagi) {
    ctx.beginPath();
    ctx.arc(-11, yOff - 12, 6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, yOff - 12, 6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-13, yOff - 12);
    ctx.quadraticCurveTo(-9, yOff - 14, -6, yOff - 12);
    ctx.moveTo(6, yOff - 12);
    ctx.quadraticCurveTo(9, yOff - 14, 13, yOff - 12);
    ctx.stroke();
  }

  // Biểu cảm: chớp mắt định kỳ, mắt cười khi đúng, giọt nước mắt khi sai (chỉ hiển thị)
  const blink = !REDUCE_MOTION && ((T % 3.9) > 3.76 || ((T * 1.7) % 5.3) > 5.17);
  const happy = !REDUCE_MOTION && (mode === 'anim' || mode === 'win' || coinPulse > 0);
  const sad = !REDUCE_MOTION && hit > 0;
  if (happy || blink) {
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2.4;
    [-10, 10].forEach(ex => {
      ctx.beginPath();
      if (happy) ctx.arc(ex, yOff - 1, 4.6, Math.PI * 1.1, Math.PI * 1.9);
      else { ctx.moveTo(ex - 4.6, yOff - 2.5); ctx.lineTo(ex + 4.6, yOff - 2.5); }
      ctx.stroke();
    });
  }
  if (sad) {
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.ellipse(-13.5, yOff + 7, 1.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  (happy || blink ? [] : [-10, 10]).forEach(ex => {
    ctx.fillStyle = lineCol;
    ctx.beginPath();
    ctx.ellipse(ex, yOff - 3, 4.8, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 0.5, yOff - 4.8, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(ex + 0.5, yOff - 0.3, 1.6, 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  [-19, 19].forEach(bx => {
    ctx.fillStyle = '#ff9ebb';
    ctx.beginPath();
    ctx.ellipse(bx, yOff + 3.5, 6.8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.6;
    for (let k = -1.5; k <= 1.5; k++) {
      ctx.beginPath();
      ctx.moveTo(bx + k * 2.5 - 1, yOff + 5.5);
      ctx.lineTo(bx + k * 2.5 + 1, yOff + 1.5);
      ctx.stroke();
    }
  });

  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2.3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-4, yOff + 4);
  ctx.quadraticCurveTo(-2, yOff + 8, 0, yOff + 4.5);
  ctx.quadraticCurveTo(2, yOff + 8, 4, yOff + 4);
  ctx.stroke();

  ctx.fillStyle = '#ff85a2';
  ctx.beginPath();
  ctx.moveTo(-3.2, yOff + 5.5);
  ctx.quadraticCurveTo(0, yOff + 13.5, 3.2, yOff + 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isHachi) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(1.2, yOff + 5.5);
    ctx.lineTo(2.4, yOff + 8.2);
    ctx.lineTo(3.2, yOff + 5.5);
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(0, yOff + 13.5, 2.2, 0.2, Math.PI - 0.2);
  ctx.stroke();
}

// Vẽ cây gậy bắt trộm Sasumata đặc trưng của thế giới Chiikawa khi chơi Màn 2
function drawSasumataWeapon(ctx, charKey, isAttacking = false) {
  ctx.save();
  const swing = isAttacking ? Math.sin(anim * 14) * 0.65 + 0.4 : Math.sin(T * 4) * 0.08;
  ctx.translate(28, -22);
  ctx.rotate(0.35 + swing);

  const sasumataColor = charKey === 'hachiware' ? '#60a5fa' : charKey === 'usagi' ? '#facc15' : charKey === 'calcifer' ? '#fb923c' : '#f472b6';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, -28);
  ctx.stroke();

  ctx.strokeStyle = sasumataColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(0, -34, 9, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.strokeStyle = sasumataColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.restore();
}

function drawChiikawa(ctx, x, y, walk, jump, scale = 1.05, showWeapon = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = walk ? Math.abs(Math.sin(T * 11)) * 3.5 : Math.sin(T * 3.5) * 1.2;
  const legSwing = walk ? Math.sin(T * 11) * 4.5 : 0;
  ctx.translate(0, -bob);

  const lineCol = '#3a281f';
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 3 + bob, 22, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  [-17, 17].forEach(ex => {
    ctx.beginPath();
    ctx.arc(ex, -64, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-11, -3 + legSwing * 0.4, 6.5, 4.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(11, -3 - legSwing * 0.4, 6.5, 4.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, -34, 30, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-16, -62, 5.5, 3.5, 0, 0, Math.PI * 2);
  ctx.ellipse(16, -62, 5.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-29, -24 - legSwing * 0.3, 6.5, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(29, -24 + legSwing * 0.3, 6.5, 4, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -23);
  ctx.quadraticCurveTo(-2, -14, 18, -12);
  ctx.moveTo(-21, -20);
  ctx.quadraticCurveTo(-2, -11, 18, -9);
  ctx.stroke();

  ctx.save();
  ctx.translate(18, -10);
  ctx.fillStyle = '#ff9ebb';
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-5, -6, 3, 0, Math.PI * 2);
  ctx.arc(5, -6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = lineCol;
  ctx.beginPath();
  ctx.arc(-2.8, -1, 1.1, 0, Math.PI * 2);
  ctx.arc(2.8, -1, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 1.8, 2.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawChiikawaFace(ctx, -40, false, false);
  if (showWeapon) drawSasumataWeapon(ctx, 'chiikawa', mode === 'anim');
  ctx.restore();
}

function drawHachiware(ctx, x, y, walk, jump, scale = 1.05, showWeapon = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = walk ? Math.abs(Math.sin(T * 11)) * 3.5 : Math.sin(T * 3.5) * 1.2;
  const legSwing = walk ? Math.sin(T * 11) * 4.5 : 0;
  ctx.translate(0, -bob);

  const lineCol = '#3a281f';
  const blueCol = '#5c93b5';
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 3 + bob, 22, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = blueCol;
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.quadraticCurveTo(-5, 9, -1, 11);
  ctx.quadraticCurveTo(3, 11, 3, -3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-12, -2 + legSwing * 0.4, 5.5, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(12, -2 - legSwing * 0.4, 5.5, 5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, -34, 30, 31, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, -34, 30, 31, 0, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = blueCol;
  ctx.beginPath();
  ctx.moveTo(-34, -46);
  ctx.quadraticCurveTo(-14, -43, -3, -57);
  ctx.quadraticCurveTo(8, -42, 34, -46);
  ctx.lineTo(34, -75);
  ctx.lineTo(-34, -75);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = blueCol;
  ctx.beginPath();
  ctx.moveTo(-24, -55);
  ctx.lineTo(-21, -72);
  ctx.lineTo(-7, -62);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(7, -62);
  ctx.lineTo(20, -74);
  ctx.lineTo(25, -54);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, -34, 30, 31, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-29, -22 - legSwing * 0.3, 6.5, 4, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(29, -24 + legSwing * 0.3, 6.5, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-22, -21);
  ctx.lineTo(-3, -15);
  ctx.lineTo(23, -24);
  ctx.stroke();
  ctx.strokeStyle = '#6da8cc';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.translate(-2, -11);
  ctx.rotate(-0.1);
  ctx.fillStyle = '#2b2b2b';
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-9, -6, 18, 13, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-7, -4, 14, 3);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(2, 1.5, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(2, 1.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawChiikawaFace(ctx, -38, false, true);
  if (showWeapon) drawSasumataWeapon(ctx, 'hachiware', mode === 'anim');
  ctx.restore();
}

function drawUsagi(ctx, x, y, walk, jump, scale = 1.05, showWeapon = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = walk ? Math.abs(Math.sin(T * 13)) * 4.5 : Math.sin(T * 4) * 1.5;
  const legSwing = walk ? Math.sin(T * 13) * 5 : 0;
  ctx.translate(0, -bob);

  const lineCol = '#3a281f';
  const creamCol = '#fef0c5';
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 3 + bob, 22, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 3.2;
  [[-6, -0.15], [7, 0.2]].forEach(([ex, rot]) => {
    ctx.save();
    ctx.translate(ex, -62);
    ctx.rotate(rot);
    ctx.fillStyle = creamCol;
    ctx.beginPath();
    ctx.ellipse(0, -14, 5.5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffadc2';
    ctx.beginPath();
    ctx.ellipse(0, -13, 2.5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.fillStyle = creamCol;
  ctx.beginPath();
  ctx.ellipse(-12, -2 + legSwing * 0.4, 5.5, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(12, -2 - legSwing * 0.4, 5.5, 5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = creamCol;
  ctx.beginPath();
  ctx.ellipse(0, -34, 30, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = creamCol;
  ctx.beginPath();
  ctx.ellipse(-29, -24 - legSwing * 0.3, 6.5, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(10, -16);
  ctx.fillStyle = '#e53935';
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0.2, Math.PI * 1.45);
  ctx.quadraticCurveTo(-4, -3, -7, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff59d';
  ctx.beginPath();
  ctx.arc(-4.5, -4.5, 4.5, 0.3, Math.PI * 1.2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = creamCol;
  ctx.beginPath();
  ctx.ellipse(21, -15, 6.5, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawChiikawaFace(ctx, -38, true, false);
  if (showWeapon) drawSasumataWeapon(ctx, 'usagi', mode === 'anim');
  ctx.restore();
}

// Vẽ nhân vật Calcifer (カルシファー) từ ảnh đính kèm 0af3dc3175fba65332116dfc7978756c.jpg
function drawCalcifer(ctx, x, y, walk, jump, scale = 1.05, showWeapon = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = walk ? Math.abs(Math.sin(T * 12)) * 4.2 : Math.sin(T * 5) * 1.8;
  const flamePulseX = 1 + Math.sin(T * 10) * 0.035;
  const flamePulseY = 1 + Math.cos(T * 10) * 0.04;

  // Ánh sáng lửa ấm áp dưới khúc củi
  const glowGrad = ctx.createRadialGradient(0, -18, 4, 0, -18, 44);
  glowGrad.addColorStop(0, 'rgba(251, 146, 60, 0.45)');
  glowGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.ellipse(0, -14, 42, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 25, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -bob);
  ctx.scale(flamePulseX, flamePulseY);

  if (IMG_CALCIFER && IMG_CALCIFER.complete && IMG_CALCIFER.naturalWidth > 0) {
    const w = 68;
    const h = 83;
    ctx.drawImage(IMG_CALCIFER, -w / 2, -h + 4, w, h);
  } else {
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-28, -14, 56, 16, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-24, -12);
    ctx.quadraticCurveTo(-28, -45, 0, -76);
    ctx.quadraticCurveTo(28, -45, 24, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  for (let eIdx = 0; eIdx < 3; eIdx++) {
    const phase = (T * 2.2 + eIdx * 0.37) % 1;
    const ex = (eIdx === 0 ? -24 : eIdx === 1 ? 24 : 4) + Math.sin(T * 6 + eIdx) * 3;
    const ey = -45 - phase * 28;
    const er = (1 - phase) * 3.8;
    ctx.fillStyle = eIdx % 2 === 0 ? '#facc15' : '#fb923c';
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (showWeapon) {
    ctx.save();
    ctx.translate(0, -bob);
    drawSasumataWeapon(ctx, 'calcifer', mode === 'anim');
    ctx.restore();
  }

  ctx.restore();
}

function drawSelectedCharRaw(ctx, charKey, x, y, walk, jump, scale, showWeapon) {
  if (charKey === 'hachiware') drawHachiware(ctx, x, y, walk, jump, scale, showWeapon);
  else if (charKey === 'usagi') drawUsagi(ctx, x, y, walk, jump, scale, showWeapon);
  else if (charKey === 'calcifer' || charKey === 'haru') drawCalcifer(ctx, x, y, walk, jump, scale, showWeapon);
  else drawChiikawa(ctx, x, y, walk, jump, scale, showWeapon);
  drawWornHat(ctx, charKey, x, y, walk, scale);
}

// Vẽ nhân vật vào buffer rồi phủ ánh sáng/bóng mềm (source-atop chỉ tác động lên nét nhân vật), kèm hiệu ứng thở nhẹ.
let _charBuf = null;
const CHAR_BUF_W = 200, CHAR_BUF_H = 200, CHAR_BUF_FEET = 176;
function drawSelectedChar(ctx, charKey, x, y, walk, jump, scale = 1.05, showWeapon = false) {
  if (!QUALITY.charShade || !ctx.getTransform || !document.createElement) return drawSelectedCharRaw(ctx, charKey, x, y, walk, jump, scale, showWeapon);
  const m = ctx.getTransform();
  const sc = Math.hypot(m.a, m.b) || 1;
  const bw = Math.ceil(CHAR_BUF_W * sc), bh = Math.ceil(CHAR_BUF_H * sc);
  if (!_charBuf) _charBuf = document.createElement('canvas');
  if (_charBuf.width !== bw || _charBuf.height !== bh) { _charBuf.width = bw; _charBuf.height = bh; }
  const b = _charBuf.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.clearRect(0, 0, bw, bh);
  b.setTransform(sc, 0, 0, sc, 0, 0);
  drawSelectedCharRaw(b, charKey, CHAR_BUF_W / 2, CHAR_BUF_FEET, walk, jump, scale, showWeapon);
  b.globalCompositeOperation = 'source-atop';
  const hi = b.createRadialGradient(CHAR_BUF_W / 2 - 22, CHAR_BUF_FEET - 78, 4, CHAR_BUF_W / 2 - 22, CHAR_BUF_FEET - 78, 62);
  hi.addColorStop(0, 'rgba(255,255,255,0.32)');
  hi.addColorStop(1, 'rgba(255,255,255,0)');
  b.fillStyle = hi; b.fillRect(0, 0, CHAR_BUF_W, CHAR_BUF_H);
  const sh = b.createLinearGradient(0, CHAR_BUF_FEET - 42, 0, CHAR_BUF_FEET + 4);
  sh.addColorStop(0, 'rgba(120,80,150,0)');
  sh.addColorStop(1, 'rgba(120,80,150,0.2)');
  b.fillStyle = sh; b.fillRect(0, 0, CHAR_BUF_W, CHAR_BUF_H);
  b.globalCompositeOperation = 'source-over';
  const br = REDUCE_MOTION ? 0 : Math.sin(T * 2.4);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 - 0.008 * br, 1 + 0.016 * br);
  ctx.drawImage(_charBuf, -CHAR_BUF_W / 2, -CHAR_BUF_FEET, CHAR_BUF_W, CHAR_BUF_H);
  ctx.restore();
}

/* ============================================================================================
   5B. VẼ NHÂN VẬT SHISA (SHISAMODERNDESIGN.WEBP) CHẠY XE ĐẾN THU MUA CÀ CHUA & CỦ CẢI CUỐI GAME
   ============================================================================================ */
function drawShisaCharacter(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = Math.abs(Math.sin(T * 10)) * 2.5;
  ctx.translate(0, -bob);

  if (IMG_SHISA && IMG_SHISA.complete && IMG_SHISA.naturalWidth > 0) {
    const w = 74;
    const h = 73;
    ctx.drawImage(IMG_SHISA, -w / 2, -h + 5, w, h);
  } else {
    ctx.fillStyle = '#fdf7e2';
    ctx.strokeStyle = '#1b1410';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -34, 29, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// Vẽ Cảnh Shisa chạy xe tải đến thu mua cà chua và củ cải từ vườn của nhân vật chính ở cuối game
function drawShisaBuyerScene(ctx, gy, animTime, targetStopX = 520, gardenX = 122) {
  const driveProg = Math.min(1, animTime / 1.35);
  const easeOut = 1 - Math.pow(1 - driveProg, 3);
  const startTruckX = targetStopX + 390;
  const truckX = startTruckX - easeOut * 390;
  const engineBounce = driveProg < 1 ? Math.sin(T * 28) * 2.2 : Math.sin(T * 8) * 0.8;

  ctx.save();
  ctx.translate(truckX, gy + engineBounce);

  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(15, 4 - engineBounce, 122, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#4a3128';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(10, -58, 134, 40, 6);
  ctx.fill();
  ctx.stroke();

  const loadCount = animTime > 1.0 ? Math.min(7, Math.floor((animTime - 1.0) * 4.5) + 2) : 2;
  for (let k = 0; k < loadCount; k++) {
    const itemX = 28 + k * 17;
    if (k % 2 === 0) {
      drawDaikonRadish(ctx, itemX, -63, 0.6, true, 0.32);
    } else {
      drawTomatoFruit(ctx, itemX, -63, 10.5);
    }
  }

  ctx.fillStyle = '#d97706';
  ctx.fillRect(10, -45, 134, 8);
  ctx.strokeRect(10, -45, 134, 8);

  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(18, -35, 118, 16);
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 11px ' + FF;
  ctx.fillText('🌺シーサー青果買取🍅', 22, -23);

  ctx.fillStyle = '#4ade80';
  ctx.strokeStyle = '#4a3128';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-90, -18);
  ctx.lineTo(-90, -50);
  ctx.quadraticCurveTo(-88, -58, -74, -58);
  ctx.lineTo(-54, -58);
  ctx.lineTo(-38, -90);
  ctx.lineTo(14, -90);
  ctx.lineTo(14, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.roundRect(-36, -84, 44, 38, 6);
  ctx.fill();
  ctx.stroke();

  drawShisaCharacter(ctx, -14, -27, 0.86);

  if (driveProg >= 0.98) {
    drawShisaCharacter(ctx, -118, -2, 0.98);
  }

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(-90, -36, 4.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(-96, -22, 16, 7, 3);
  ctx.fill();
  ctx.stroke();

  const wheelRot = -truckX * 0.08;
  [-52, 94].forEach(wx => {
    ctx.save();
    ctx.translate(wx, -14);
    ctx.rotate(wheelRot);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0); ctx.lineTo(6, 0);
    ctx.moveTo(0, -6); ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.restore();
  });

  if (animTime > 0.45) {
    ctx.font = '900 13.5px ' + FF;
    const msg = animTime < 2.2
      ? '🌺 シーサー：畑のトマトと大根、ぜんぶ買い取ります〜！'
      : '🌺 まいどあり〜！立派なトマトと大根ですね！💰✨';
    const bw = ctx.measureText(msg).width + 24;
    const bx = Math.max(-210, -30 - bw / 2);
    const by = -132;
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 30, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    ctx.fillText(msg, bx + 12, by + 20);
  }

  ctx.restore();

  if (animTime > 0.9) {
    for (let p = 0; p < 4; p++) {
      const cycle = ((animTime - 0.9) * 1.15 + p * 0.25) % 1;
      const startX = gardenX + 20 + (p % 2) * 35;
      const endX = truckX + 45 + (p % 3) * 22;
      const curX = startX + (endX - startX) * cycle;
      const curY = gy - 42 - Math.sin(cycle * Math.PI) * 95;
      if (p % 2 === 0) {
        drawTomatoFruit(ctx, curX, curY, 10.5);
      } else {
        drawDaikonRadish(ctx, curX, curY, 0.58, true, cycle * 4.5);
      }
    }

    ctx.save();
    ctx.font = '900 22px ' + FF;
    const coinBob = Math.sin(T * 8) * 5;
    const midX = (gardenX + truckX) / 2 + 10;
    ctx.fillText('💰', midX - 28, gy - 82 + coinBob);
    ctx.fillText('🪙', midX + 12, gy - 68 - coinBob);
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#4a3128';
    ctx.lineWidth = 3.5;
    ctx.font = '900 15px ' + FF;
    ctx.strokeText('+1000¥ まいどあり!', midX - 55, gy - 108 + coinBob * 0.5);
    ctx.fillText('+1000¥ まいどあり!', midX - 55, gy - 108 + coinBob * 0.5);
    ctx.restore();
  }
}
