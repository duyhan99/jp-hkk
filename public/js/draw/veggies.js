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

// Vẽ Quả Cà Chua đỏ mọng (dùng cho hiệu ứng ném cà chua và thùng xe Bác Guma)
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
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2.8;
  [-24, 24].forEach(px => {
    ctx.beginPath();
    ctx.roundRect(px - 5, -36, 10, 38, 3);
    ctx.fill();
    ctx.stroke();
  });

  // Bụi cỏ non & lá cà chua nhỏ ôm dưới chân cọc gỗ
  ctx.fillStyle = '#4ade80';
  ctx.strokeStyle = SOFT_EDGE;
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

  // Bóng mềm phía sau bảng
  ctx.fillStyle = 'rgba(60, 40, 30, 0.22)';
  ctx.beginPath();
  ctx.roundRect(-64, -20, 134, 40, 9);
  ctx.fill();

  // Nền bảng gỗ sáng màu kem vàng
  const boardGrad = ctx.createLinearGradient(0, -24, 0, 16);
  boardGrad.addColorStop(0, '#fffbeb');
  boardGrad.addColorStop(1, '#fde68a');
  ctx.fillStyle = boardGrad;
  ctx.strokeStyle = SOFT_EDGE;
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
