/* ============================================================================================
   3. VẼ CỦ CẢI TRẮNG (DAIKON), VƯỜN RAU ĐÍNH KÈM (HATAKE.PNG) & TÊN TRỘM (MÀN 2)
   ============================================================================================ */
function drawDaikonRadish(ctx, x, y, s = 1, showBody = true, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(tilt);

  const strokeCol = '#3c3c3c';
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const backStems = [
    [[-11, -3], [-18, -26], [-10, -29], [-4, -4]],
    [[3, -4], [12, -28], [20, -24], [9, -2]]
  ];
  ctx.fillStyle = '#8cc652';
  backStems.forEach(pts => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.lineTo(pts[3][0], pts[3][1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  const frontStems = [
    [[-15, 0], [-23, -21], [-15, -25], [-7, -2]],
    [[-5, -2], [-6, -28], [3, -28], [2, -2]],
    [[3, -2], [9, -24], [17, -19], [9, 1]],
    [[8, 1], [19, -15], [25, -9], [12, 5]]
  ];
  ctx.fillStyle = '#a3d96c';
  frontStems.forEach(pts => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.quadraticCurveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2 - 2, pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.quadraticCurveTo((pts[2][0] + pts[3][0]) / 2, (pts[2][1] + pts[3][1]) / 2 - 1, pts[3][0], pts[3][1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  if (showBody) {
    const defineRadishBody = () => {
      ctx.beginPath();
      ctx.moveTo(-16, 2);
      ctx.bezierCurveTo(-10, -5, 10, -5, 16, 2);
      ctx.bezierCurveTo(21, 12, 17, 34, 4, 54);
      ctx.bezierCurveTo(1, 59, -1, 63, -4, 65);
      ctx.bezierCurveTo(-7, 67, -9, 64, -7, 60);
      ctx.bezierCurveTo(-5, 56, -7, 50, -11, 41);
      ctx.bezierCurveTo(-19, 24, -21, 11, -16, 2);
      ctx.closePath();
    };

    ctx.save();
    defineRadishBody();
    ctx.clip();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-28, -10, 56, 85);

    ctx.fillStyle = '#f1fce4';
    ctx.beginPath();
    ctx.moveTo(-26, 20);
    ctx.quadraticCurveTo(0, 27, 26, 20);
    ctx.lineTo(26, -10);
    ctx.lineTo(-26, -10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e5f9d0';
    ctx.beginPath();
    ctx.moveTo(-26, 11);
    ctx.quadraticCurveTo(0, 18, 26, 11);
    ctx.lineTo(26, -10);
    ctx.lineTo(-26, -10);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    defineRadishBody();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 3.4;
    ctx.stroke();
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 3, 15, 6, 0, Math.PI, 0, false);
    ctx.closePath();
    ctx.fillStyle = '#e5f9d0';
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(0, 4, 18, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}

// Vẽ Quả Cà Chua đỏ mọng (dùng cho hiệu ứng ném cà chua và thùng xe Shisa)
function drawTomatoFruit(ctx, x, y, r = 11) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#2b1810';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.08, r * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.3, r * 0.25, r * 0.16, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#22c55e';
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.55);
  ctx.lineTo(-r * 0.5, -r * 1.05);
  ctx.lineTo(-r * 0.1, -r * 0.85);
  ctx.lineTo(0, -r * 1.25);
  ctx.lineTo(r * 0.1, -r * 0.85);
  ctx.lineTo(r * 0.5, -r * 1.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Cắm tấm bảng gỗ "🍅 やさい畑 🥬" trực tiếp ngay trên vườn rau lớn (đã bỏ vườn cà chua nhỏ cạnh nhân vật chính)
function drawTomatoAndCabbageGarden(ctx, gy, remainingLives, xCenter = 128, scale = 1.0) {
  ctx.save();
  const shakeX = m2StolenAnim > 0 ? Math.sin(T * 45) * 4 : 0;
  // Đặt chân bảng cắm thẳng xuống mặt vườn rau lớn
  ctx.translate(xCenter + shakeX, gy + 12);
  ctx.scale(scale, scale);

  // Bóng đổ dưới chân cọc gỗ trên vườn rau lớn
  ctx.fillStyle = 'rgba(24, 16, 28, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 48, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hai cọc gỗ cắm sâu xuống luống vườn rau lớn
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#18101c';
  ctx.lineWidth = 2.8;
  [-24, 24].forEach(px => {
    ctx.beginPath();
    ctx.roundRect(px - 5, -36, 10, 38, 3);
    ctx.fill();
    ctx.stroke();
  });

  // Bụi cỏ non & lá cà chua nhỏ ôm dưới chân cọc gỗ
  ctx.fillStyle = '#4ade80';
  ctx.strokeStyle = '#18101c';
  ctx.lineWidth = 2.2;
  [-24, 0, 24].forEach(gx => {
    ctx.beginPath();
    ctx.arc(gx, 0, 7, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Tấm bảng gỗ lớn "🍅 やさい畑 🥬" phong cách Manga nổi bật
  ctx.save();
  ctx.translate(0, -48);
  ctx.rotate(-0.03 + Math.sin(T * 2.5) * 0.012);

  // Đổ bóng khối Manga đen đậm phía sau bảng
  ctx.fillStyle = '#18101c';
  ctx.beginPath();
  ctx.roundRect(-64, -20, 134, 40, 9);
  ctx.fill();

  // Nền bảng gỗ sáng màu kem vàng
  const boardGrad = ctx.createLinearGradient(0, -24, 0, 16);
  boardGrad.addColorStop(0, '#fffbeb');
  boardGrad.addColorStop(1, '#fde68a');
  ctx.fillStyle = boardGrad;
  ctx.strokeStyle = '#18101c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-67, -24, 134, 40, 9);
  ctx.fill();
  ctx.stroke();

  // Viền chỉ khâu / viền gỗ bên trong bảng
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-61, -18, 122, 28, 6);
  ctx.stroke();

  // Đinh tán ở 2 đầu bảng
  ctx.fillStyle = '#78350f';
  [-54, 54].forEach(nx => {
    ctx.beginPath();
    ctx.arc(nx, -4, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Chữ "🍅 やさい畑 🥬" đậm nét Manga
  ctx.font = '900 15px "M PLUS Rounded 1c", ' + FF;
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.strokeText('🍅 やさい畑 🥬', 0, 2);
  ctx.fillStyle = '#b91c1c';
  ctx.fillText('🍅 やさい畑 🥬', 0, 2);

  ctx.restore();
  ctx.restore();
}

// Vẽ Tên Trộm Rau Củ (Goomba đeo khăn trộm, Chuột chũi Monty Mole, Quạ đen đeo bọc vải)
function drawVeggieThief(ctx, x, gy, thiefType = 'goomba_thief', flyProg = 0, stealProg = 0) {
  ctx.save();
  let drawX = x;
  let drawY = gy;
  let rot = 0;

  if (flyProg > 0) {
    drawX += flyProg * 280;
    drawY -= Math.sin(flyProg * Math.PI * 0.85) * 240 + flyProg * 90;
    rot = flyProg * 14;
  } else {
    const sneakBob = Math.abs(Math.sin(T * 9)) * 4;
    drawY -= sneakBob;
  }

  ctx.translate(drawX, drawY);
  ctx.rotate(rot);

  const step = Math.sin(T * 10) * 4;
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';

  if (flyProg === 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(18, -22);
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dcfce7';
  [[-5, -5], [6, -4], [-4, 6], [5, 5]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.ellipse(-6, -15, 6, 3.5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(4, -15, 6, 3.5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  if (thiefType === 'mole_thief') {
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(0, -24, 23, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(-5, -18, 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fcd34d';
    ctx.beginPath();
    ctx.ellipse(-18, -24, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(-25, -25, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.roundRect(-18, -36, 16, 8, 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-15, -34);
    ctx.lineTo(-11, -30);
    ctx.stroke();
  } else if (thiefType === 'crow_thief') {
    ctx.fillStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -10); ctx.lineTo(-8, 0 + step * 0.4);
    ctx.moveTo(6, -10); ctx.lineTo(8, 0 - step * 0.4);
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, -26, 21, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-16, -30);
    ctx.lineTo(-34, -24);
    ctx.lineTo(-16, -19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-9, -30, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-10, -30, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#1e1410';
    ctx.beginPath();
    ctx.ellipse(-8, -4 + step * 0.4, 7.5, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -4 - step * 0.4, 7.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.roundRect(-11, -19, 22, 15, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(-24, -17);
    ctx.quadraticCurveTo(0, -52, 24, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, -33); ctx.lineTo(-4, -28);
    ctx.moveTo(10, -33); ctx.lineTo(2, -28);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-7, -25, 3.5, 5.2, 0, 0, Math.PI * 2);
    ctx.ellipse(5, -25, 3.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e1410';
    ctx.beginPath();
    ctx.arc(-8.5, -25, 2, 0, Math.PI * 2);
    ctx.arc(3.5, -25, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#16a34a';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-19, -44, 38, 8, 4);
  ctx.fill();
  ctx.stroke();

  if (stealProg > 0) {
    drawTomatoFruit(ctx, -26, -18, 9);
  }

  ctx.restore();
}
