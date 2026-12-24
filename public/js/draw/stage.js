/* ============================================================================================
   9. VẼ CHƯỚNG NGẠI VẬT MARIO (ỐNG NƯỚC, GOOMBA, KOOPA, GẠCH QUESTION BLOCK) & THANH HUD
   ============================================================================================ */
function drawMarioObstacle(ctx, x, gy, type = 'pipe', done = false) {
  ctx.save();
  ctx.translate(x, gy);

  if (type === 'pipe') {
    const pGrad = ctx.createLinearGradient(-24, -56, 24, -56);
    pGrad.addColorStop(0, '#16a34a');
    pGrad.addColorStop(0.3, '#86efac');
    pGrad.addColorStop(0.7, '#22c55e');
    pGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 3;
    ctx.fillRect(-22, -48, 44, 48);
    ctx.strokeRect(-22, -48, 44, 48);
    ctx.fillRect(-26, -62, 52, 16);
    ctx.strokeRect(-26, -62, 52, 16);
  } else if (type === 'goomba') {
    const flatten = done ? 0.45 : 1;
    ctx.scale(1, flatten);
    const step = done ? 0 : Math.sin(T * 8) * 3;
    ctx.fillStyle = '#1e1410';
    ctx.beginPath();
    ctx.ellipse(-7, -4 + step * 0.3, 6.5, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(7, -4 - step * 0.3, 6.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-10, -18, 20, 14, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.quadraticCurveTo(0, -48, 22, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === 'koopa') {
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, -18, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(0, -12, 15, 7, 0, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  } else {
    const bounce = done ? 0 : Math.sin(T * 5) * 3;
    ctx.translate(0, -56 + bounce);
    ctx.fillStyle = done ? '#d6d3d1' : '#facc15';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-20, -20, 40, 40, 5);
    ctx.fill();
    ctx.stroke();
    if (!done) {
      ctx.fillStyle = '#92400e';
      ctx.font = '900 22px ' + FF;
      ctx.textAlign = 'center';
      ctx.fillText('?', 0, 8);
    }
  }

  ctx.restore();
}

/* Vẽ sẵn từng kiểu củ cải (theo cỡ + góc) thành ảnh nhỏ rồi dán lại: ~70 củ/khung hình thay vì vẽ lại hàng chục nét mỗi củ */
const _radishSprites = {};
const RADISH_BOX = 104;
function drawRadishWithMounds(b, rowCfg, tilt) {
  const o = RADISH_BOX / 2;
  b.fillStyle = '#4e2a12';
  b.strokeStyle = SOFT_EDGE;
  b.lineWidth = 1.6;
  b.beginPath();
  b.ellipse(o, o + 3, rowCfg.moundRx, rowCfg.moundRy, 0, 0, Math.PI * 2);
  b.fill();
  b.stroke();
  drawDaikonRadish(b, o, o - 2, rowCfg.scale, tilt, true);
  b.fillStyle = '#6f3f1d';
  b.lineWidth = 1.5;
  b.beginPath();
  b.ellipse(o, o + 4.5, rowCfg.moundRx * 0.85, rowCfg.moundRy * 0.58, 0, 0, Math.PI);
  b.fill();
  b.stroke();
}
function drawCachedRadish(ctx, x, y, rowCfg, tilt) {
  const m = ctx.getTransform();
  const sc = Math.hypot(m.a, m.b) || 1;
  const key = rowCfg.scale + '|' + tilt + '|' + sc.toFixed(2);
  let spr = _radishSprites[key];
  if (!spr) {
    spr = document.createElement('canvas');
    spr.width = spr.height = Math.ceil(RADISH_BOX * sc);
    const b = spr.getContext('2d');
    b.scale(sc, sc);
    drawRadishWithMounds(b, rowCfg, tilt);
    _radishSprites[key] = spr;
  }
  ctx.drawImage(spr, x - RADISH_BOX / 2, y - RADISH_BOX / 2, RADISH_BOX, RADISH_BOX);
}

function drawMarioStage1GardenGround(ctx, camX, groundY) {
  ctx.save();
  const h = LOGICAL_H - groundY;

  // 1. Nền đất vườn củ cải màu nâu tơi xốp màu mỡ (thay thế hoàn toàn nền đất gạch)
  const soilGrad = ctx.createLinearGradient(0, groundY, 0, LOGICAL_H);
  soilGrad.addColorStop(0, '#5c3418');
  soilGrad.addColorStop(0.35, '#6f3f1d');
  soilGrad.addColorStop(1, '#4a2711');
  ctx.fillStyle = soilGrad;
  ctx.fillRect(0, groundY, LOGICAL_W, h);

  // 2. Lớp cỏ xanh non đầu bờ luống củ cải (groundY -> groundY + 13)
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(0, groundY, LOGICAL_W, 12);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, groundY + 1, LOGICAL_W, 5);

  const scallopW = 18;
  const sOff = -(((camX % scallopW) + scallopW) % scallopW);
  ctx.fillStyle = '#16a34a';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let sx = sOff - scallopW; sx < LOGICAL_W + scallopW; sx += scallopW) {
    ctx.moveTo(sx, groundY + 10);
    ctx.quadraticCurveTo(sx + scallopW * 0.5, groundY + 17, sx + scallopW, groundY + 10);
  }
  ctx.stroke();

  // Đường viền mặt cỏ đậm nét
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(LOGICAL_W, groundY);
  ctx.stroke();

  // 3. Các luống đất trồng củ cải (Daikon Radish Garden Ridges) chạy dọc toàn bộ mặt đất Màn 1
  const ridgeRows = [
    { y: groundY + 26, spacing: 36, scale: 0.48, moundRx: 14, moundRy: 6.5 },
    { y: groundY + 52, spacing: 40, scale: 0.54, moundRx: 15.5, moundRy: 7 },
    { y: groundY + 78, spacing: 44, scale: 0.58, moundRx: 16.5, moundRy: 7.5 }
  ];

  ridgeRows.forEach((rowCfg, rIdx) => {
    if (rowCfg.y - 12 >= LOGICAL_H) return;

    // Dải luống đất vun cao chạy ngang
    ctx.fillStyle = rIdx % 2 === 0 ? '#784421' : '#693b1c';
    ctx.fillRect(0, rowCfg.y - 7, LOGICAL_W, 14);
    ctx.strokeStyle = '#3e200d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, rowCfg.y - 7);
    ctx.lineTo(LOGICAL_W, rowCfg.y - 7);
    ctx.moveTo(0, rowCfg.y + 7);
    ctx.lineTo(LOGICAL_W, rowCfg.y + 7);
    ctx.stroke();

    const step = rowCfg.spacing;
    const rowShift = (rIdx % 2) * (step * 0.5);
    const offX = -((((camX - rowShift) % step) + step) % step);

    for (let rx = offX - step; rx < LOGICAL_W + step; rx += step) {
      const worldCol = Math.round((rx + camX - rowShift) / step);
      const cx = rx + step * 0.5;
      const cy = rowCfg.y;

      // Mô đất + củ cải + đất vồng phủ chân: vẽ sẵn thành một ảnh nhỏ rồi dán lại
      const tilt = ((worldCol + rIdx) % 3 - 1) * 0.08;
      const sway = Math.sin(T * 2.8 + worldCol * 0.7 + rIdx) * 0.8;
      drawCachedRadish(ctx, cx, cy + sway, rowCfg, tilt);

      // Điểm xuyết cỏ non nhỏ xen giữa các gốc củ cải
      if (((worldCol + rIdx) % 2 + 2) % 2 === 0) {
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + rowCfg.moundRx - 2, cy + 2);
        ctx.lineTo(cx + rowCfg.moundRx + 2, cy - 3);
        ctx.moveTo(cx + rowCfg.moundRx, cy + 2);
        ctx.lineTo(cx + rowCfg.moundRx + 4, cy - 2);
        ctx.stroke();
      }
    }
  });

  ctx.restore();
}

function drawMarioStage1VeggiePatch(ctx, GY, currentLives, customX, scale) {
  ctx.save();
  const baseX = customX !== undefined ? customX : 108;
  const s = scale !== undefined ? scale : 1;
  ctx.translate(baseX, GY);
  ctx.scale(s, s);

  const activeTomatoes = Math.max(2, currentLives || 5);

  // 1. Hàng rào cọc trắng phía sau vườn rau củ cải
  for (let fx = -64; fx <= 64; fx += 16) {
    ctx.fillStyle = '#fefce8';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx - 5, -6);
    ctx.lineTo(fx - 5, -30);
    ctx.lineTo(fx, -37);
    ctx.lineTo(fx + 5, -30);
    ctx.lineTo(fx + 5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Thanh ngang hàng rào
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(-68, -23, 136, 5);
  ctx.strokeRect(-68, -23, 136, 5);

  // 2. Luống đất tơi xốp nhô cao
  ctx.fillStyle = '#6b2c0e';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-76, -14, 152, 18, 8);
  ctx.fill();
  ctx.stroke();

  // 3. Hàng bắp cải & củ cải xanh tươi
  const cabbagePositions = [-54, -27, 0, 27, 54];
  cabbagePositions.forEach((cx, idx) => {
    const bounce = Math.sin(T * 3.5 + idx) * 1.2;
    // Lá bắp cải ngoài
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 6, -15 + bounce, 9, 0, Math.PI * 2);
    ctx.arc(cx + 6, -15 + bounce, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bắp cải non ở giữa
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(cx, -17 + bounce, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vân lá sáng
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx - 2, -19 + bounce, 5, Math.PI * 0.9, Math.PI * 1.6);
    ctx.stroke();
  });

  // 4. Giàn cà chua & rau củ
  const vinePositions = [-44, -15, 15, 44];
  vinePositions.forEach((vx, idx) => {
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(vx, -12);
    ctx.lineTo(vx, -46);
    ctx.stroke();

    // Tán lá xanh đậm viền đen
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(vx, -38, 12, 0, Math.PI * 2);
    ctx.arc(vx - 8, -30, 10, 0, Math.PI * 2);
    ctx.arc(vx + 8, -30, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const isRipe = idx < activeTomatoes;
    const tx = vx + (idx % 2 === 0 ? -4 : 4);
    const ty = -33;
    ctx.fillStyle = isRipe ? '#ef4444' : '#f97316';
    ctx.beginPath();
    ctx.arc(tx, ty, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e1410';
    ctx.fillRect(tx - 3, ty - 3, 1.8, 5);
    ctx.fillRect(tx + 1.2, ty - 3, 1.8, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tx - 3, ty - 3, 1.2, 2);
    ctx.fillRect(tx + 1.2, ty - 3, 1.2, 2);

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(tx - 5, ty - 7);
    ctx.lineTo(tx, ty - 11);
    ctx.lineTo(tx + 5, ty - 7);
    ctx.closePath();
    ctx.fill();
  });

  // 5. Luống củ cải trắng phía trước vườn rau (thay cho hàng gạch đỏ cũ)
  ctx.fillStyle = '#5c3418';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-74, -6, 148, 14, 7);
  ctx.fill();
  ctx.stroke();

  const frontRadishXs = [-56, -34, -12, 12, 34, 56];
  frontRadishXs.forEach((rx, idx) => {
    drawDaikonRadish(ctx, rx, -2, 0.46, (idx % 2 === 0 ? -0.06 : 0.06), true);
  });

  // 6. Bảng hiệu "🍄 やさい畑 🍅" thiết kế theo Khối Vàng Super Mario (? Block) cắm trên vườn rau
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2.2;
  ctx.fillRect(-5, -56, 10, 22);
  ctx.strokeRect(-5, -56, 10, 22);

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.roundRect(-52, -80, 104, 26, 5);
  ctx.fill();
  ctx.stroke();

  // Viền cam bên trong & 4 đinh tán góc kiểu khối vàng Mario
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-49, -77, 98, 20);
  ctx.fillStyle = '#92400e';
  [[-47, -75], [44, -75], [-47, -60], [44, -60]].forEach(([rx, ry]) => {
    ctx.fillRect(rx, ry, 3, 3);
  });

  ctx.fillStyle = '#1e1410';
  ctx.font = '900 11.5px "M PLUS Rounded 1c", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🍄 やさい畑 🍅', 0, -67);

  ctx.restore();
}

// Khung cảnh Phần 1 Màn 1: Vườn củ cải trắng đến mùa thu hoạch
function drawStage1HarvestRadishBed(ctx, x, gy, idx, isDone) {
  ctx.save();
  ctx.translate(x, gy);

  // Luống đất tơi xốp mùa thu hoạch củ cải
  ctx.fillStyle = '#5c2808';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-48, -8, 96, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Các củ cải phụ nhô lên báo hiệu mùa thu hoạch rộ
  drawDaikonRadish(ctx, -32, -4, 0.56, true, -0.15);
  drawDaikonRadish(ctx, 28, -4, 0.58, true, 0.14);

  // Rổ tre thu hoạch củ cải đặt cạnh luống
  ctx.fillStyle = '#d97706';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, -2);
  ctx.lineTo(36, -18);
  ctx.lineTo(72, -18);
  ctx.lineTo(66, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (isDone) {
    drawDaikonRadish(ctx, 54, -20, 0.5, true, 0.35);
  }

  // Biển báo "Vườn củ cải mùa thu hoạch" ở đầu Phần 1
  if (idx === 0) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-95, -52, 6, 50);
    ctx.strokeRect(-95, -52, 6, 50);
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(-152, -74, 120, 24, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#15803d';
    ctx.font = '900 10.5px ' + FF;
    ctx.textAlign = 'center';
    ctx.fillText('🌱 だいこん収穫期', -92, -58);
  }

  ctx.restore();
}

// Xe kéo thu hoạch & chở củ cải trắng (Phần 1 kéo xe đi thu hoạch củ cải, Phần 2 & 3 chở củ cải đi chợ)
function drawStage1DaikonCart(ctx, x, gy, radishCount, isMoving, stagePart = 1) {
  ctx.save();
  const bounce = isMoving ? Math.sin(T * 18) * 1.6 : 0;
  ctx.translate(x, gy + bounce);

  // Bóng đổ dưới xe kéo
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 3 - bounce, 46, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Càng xe gỗ & dây kéo nối trực tiếp từ xe kéo sang tay nhân vật chính
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(32, -16);
  ctx.lineTo(58, -24);
  ctx.stroke();

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(32, -16);
  ctx.lineTo(58, -24);
  ctx.stroke();

  // Tay cầm ngang ở đầu càng xe kéo
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(53, -28, 8, 7, 2);
  ctx.fill();
  ctx.stroke();

  // Số củ cải trắng trên thùng xe kéo (Phần 1 tăng dần từng củ khi thu hoạch; Phần 2 & 3 chất đầy xe)
  const totalShown = stagePart === 1
    ? Math.min(8, Math.max(0, radishCount))
    : Math.min(8, Math.max(5, radishCount));
  for (let r = 0; r < totalShown; r++) {
    const rx = -24 + (r % 4) * 15;
    const ry = -32 - Math.floor(r / 4) * 11;
    const tilt = (r % 2 === 0 ? -0.22 : 0.25);
    drawDaikonRadish(ctx, rx, ry, 0.56, true, tilt);
  }

  // Thùng xe kéo bằng gỗ
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-38, -28, 74, 20, 4);
  ctx.fill();
  ctx.stroke();

  // Bảng tên trên thành xe kéo
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(-31, -24, 60, 12);
  ctx.strokeRect(-31, -24, 60, 12);
  ctx.fillStyle = stagePart === 1 ? '#15803d' : '#b91c1c';
  ctx.font = '900 9px ' + FF;
  ctx.textAlign = 'center';
  ctx.fillText(stagePart === 1 ? '🌱 収穫カート' : '🛒 市場へ', -1, -15);

  // 2 bánh xe gỗ quay tròn khi nhân vật kéo xe đi
  const wheelAngle = isMoving ? T * 10 : cam * 0.08;
  [-22, 20].forEach(wx => {
    ctx.save();
    ctx.translate(wx, -7);
    ctx.rotate(wheelAngle);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 0); ctx.lineTo(8, 0);
    ctx.moveTo(0, -8); ctx.lineTo(0, 8);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.restore();
}

// Khung cảnh Phần 3 Màn 1: Gần đến chợ (Đèn lồng đỏ Nhật Bản, cổng chào & cờ hiệu chợ)
function drawStage1NearMarketDecor(ctx, x, gy, isFirstInPart3) {
  ctx.save();
  ctx.translate(x, gy);

  // Cột gỗ treo đèn lồng đỏ báo hiệu sắp vào khu chợ
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = SOFT_EDGE;
  ctx.lineWidth = 2.2;
  ctx.fillRect(-4, -92, 8, 92);
  ctx.strokeRect(-4, -92, 8, 92);

  // Thanh ngang treo đèn lồng
  ctx.fillRect(-26, -88, 52, 6);
  ctx.strokeRect(-26, -88, 52, 6);

  // 2 chiếc đèn lồng chợ Nhật Bản (提灯) đung đưa nhẹ
  [-18, 18].forEach((lx, lIdx) => {
    const swing = Math.sin(T * 3.5 + lIdx) * 1.5;
    ctx.save();
    ctx.translate(lx + swing, -70);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef2f2';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.fillStyle = '#1e1410';
    ctx.font = '900 8.5px ' + FF;
    ctx.textAlign = 'center';
    ctx.fillText(lIdx === 0 ? '市' : '場', 0, 3);
    ctx.restore();
  });

  if (isFirstInPart3) {
    // Biển báo co giãn theo chiều dài chữ (font khác nhau thì chữ rộng khác nhau) và luôn nằm trọn trong khung cảnh
    const label = '🏮 もうすぐ市場 (Gần đến chợ)';
    ctx.font = '900 11.5px ' + FF;
    const bw = Math.ceil(ctx.measureText(label).width) + 20, bh = 24;
    const dx = Math.max(6 - (x - bw / 2), Math.min(0, LOGICAL_W - 6 - (x + bw / 2))); // kéo vào nếu tràn mép
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = SOFT_EDGE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + dx, -118, bw, bh, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, dx, -118 + bh / 2 + 0.5);
    ctx.textBaseline = 'alphabetic';
  }

  ctx.restore();
}

// Núi và dải bụi hoa/cây anh đào của Màn 1 từ ảnh dải lặp đã xuất sẵn (tools/bake-scenery.js).
// Mỗi lớp cuộn với tốc độ riêng; ảnh được dán lặp lại theo chu kỳ (460px cho núi, 1020px cho bụi hoa).
function drawStage1Parallax(ctx) {
  const MH = 330;
  // Chỉ dán các bản sao đang nằm trong khung nhìn 880px
  const mOff = (cam * 0.35) % 460;
  for (let x = -mOff; x < LOGICAL_W; x += 460) ctx.drawImage(IMG_S1_MOUNTAINS, x, 0, 460, MH);
  const bOff = (cam * 0.55) % 1020;
  for (let x = -bOff; x < LOGICAL_W; x += 1020) ctx.drawImage(IMG_S1_BUSHES, x, 0, 1020, MH);
}

// Bản vẽ trực tiếp (dự phòng khi ảnh chưa tải xong, và là nguồn để xuất ảnh)
function drawStage1ParallaxLive(ctx) {
  for (let m = -1; m < 6; m++) {
    const mxPos = m * 460 - (cam * 0.35) % 460;
    drawIrasutoyaMountain(ctx, mxPos + 180, GY, 0.88);
  }
  for (let s = -1; s < 8; s++) {
    const sxPos = s * 340 - (cam * 0.55) % 340;
    drawFlowerBush(ctx, sxPos + 18, GY, 0.66, s);
    drawBushSimple1(ctx, sxPos + 90, GY, 0.72);
    drawFlowerBush(ctx, sxPos + 162, GY, 0.7, s + 1);
    drawSakuraTree(ctx, sxPos + 230, GY, 0.78);
    drawBushSimple1(ctx, sxPos + 298, GY, 0.64);
  }
}

function drawStage1Scene(ctx) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, GY);
  skyGrad.addColorStop(0, '#5c94fc');
  skyGrad.addColorStop(0.7, '#9ec2ff');
  skyGrad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, LOGICAL_W, GY);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let cIdx = 0; cIdx < 6; cIdx++) {
    const cx = (((cIdx * 220 - cam * 0.18 + T * 10) % 1200) + 1200) % 1200 - 120;
    const cy = 58 + (cIdx % 3) * 26;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy - 6, 22, 0, Math.PI * 2);
    ctx.arc(cx + 34, cy, 17, 0, Math.PI * 2);
    ctx.fill();
  }

  if (window.USE_BAKED_STAGE1 !== false && stage1BakedReady()) drawStage1Parallax(ctx);
  else drawStage1ParallaxLive(ctx);

  // Nền đất & luống vườn rau Màn 1 theo phong cách game Super Mario
  drawMarioStage1GardenGround(ctx, cam, GY);

  const startGardenX = 82 - cam;
  if (startGardenX > -200 && startGardenX < LOGICAL_W + 200) {
    drawMarioStage1VeggiePatch(ctx, GY, lives, startGardenX, 0.92);
  }

  const firstPart2Idx = ev.findIndex(item => item.s === 2);
  const firstPart3Idx = ev.findIndex(item => item.s === 3);

  ev.forEach((e, idx) => {
    const sx = e.x - cam;
    if (sx < -180 || sx > LOGICAL_W + 180) return;

    // Bối cảnh riêng theo từng phần của Màn 1:
    if (e.s === 1) {
      // Phần 1: Khung cảnh vườn củ cải đến mùa thu hoạch (không có chướng ngại vật)
      drawStage1HarvestRadishBed(ctx, sx - 65, GY, idx, e.done);
    } else if (e.s === 2 && idx === firstPart2Idx) {
      // Cột mốc bắt đầu Phần 2: Chất củ cải lên xe và di chuyển đến chợ
      ctx.save();
      ctx.translate(sx - 135, GY);
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = SOFT_EDGE;
      ctx.lineWidth = 2;
      ctx.fillRect(-3, -54, 6, 54);
      ctx.strokeRect(-3, -54, 6, 54);
      ctx.font = '900 11.5px ' + FF;
      const lbl = '🛒 だいこん車出発!', lw = Math.ceil(ctx.measureText(lbl).width) + 20;
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.roundRect(-lw / 2, -78, lw, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, 0, -65.5);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
    } else if (e.s === 3) {
      // Phần 3: Khung cảnh gần đến chợ (cổng đèn lồng chợ Nhật Bản)
      drawStage1NearMarketDecor(ctx, sx - 115, GY, idx === firstPart3Idx);
    }

    const radishX = sx - 65;
    if (!e.done) {
      if (idx === i && mode === 'anim') {
        if (e.s === 1) {
          // Ở Phần 1: Củ cải được nhổ lên và bay vào thùng xe kéo của nhân vật chính
          const tPull = Math.min(1, anim / 0.65);
          const cartTargetX = PX - 68;
          const curRadX = radishX + (cartTargetX - radishX) * tPull;
          const curRadY = GY - 6 - Math.sin(tPull * Math.PI) * 72 - tPull * 24;
          drawDaikonRadish(ctx, curRadX, curRadY, 0.9 - tPull * 0.25, true, tPull * 0.6);
        } else {
          const pullY = GY - 6 - Math.min(1, anim / 0.35) * 58;
          drawDaikonRadish(ctx, radishX, pullY, 0.95, true, Math.sin(anim * 22) * 0.25);
        }
      } else {
        drawDaikonRadish(ctx, radishX, GY - 2, 0.92, false, 0);
      }
    } else if (e.s !== 1) {
      drawDaikonRadish(ctx, radishX + 18, GY - 28, 0.65, true, 0.45);
    }

    // Lược bỏ chướng ngại vật ở Phần 1 (e.s === 1), giữ nguyên chướng ngại vật ở Phần 2 và Phần 3 (e.s >= 2)
    if (e.s >= 2) {
      drawMarioObstacle(ctx, sx, GY, e.obsType, e.done);
    }
  });

  const endScreenX = mx - cam;
  if (endScreenX > -350 && endScreenX < LOGICAL_W + 350) {
    drawIchibaYataiStall(ctx, endScreenX - 180, GY, 0.85);
    drawMarioStage1VeggiePatch(ctx, GY, lives, endScreenX - 15, 0.95);
    if (mode === 'win') {
      drawShisaBuyerScene(ctx, GY, anim, endScreenX + 215, endScreenX - 15);
    }
  }

  const curStageEv = ev[Math.min(i, Math.max(0, ev.length - 1))];
  const curPart = curStageEv ? curStageEv.s : 1;

  let py = GY;
  const isWalking = mode === 'walk';
  const isJumping = mode === 'anim';
  if (isJumping) {
    const p = Math.min(1, anim / 0.75);
    // Ở Phần 1 không có chướng ngại vật nên nhân vật nhún nhẹ thu hoạch củ cải; Phần 2 & 3 nhảy vượt chướng ngại vật
    py = GY - Math.sin(p * Math.PI) * (curPart === 1 ? 28 : 105);
  }

  // Nhân vật chính kéo xe đi thu hoạch củ cải ngay từ Phần 1, và tiếp tục kéo xe củ cải đi chợ ở Phần 2 & 3
  drawStage1DaikonCart(ctx, PX - 68, GY, i, isWalking || isJumping, mode === 'win' ? 3 : curPart);

  if (hit > 0 && Math.floor(hit * 16) % 2 === 0) ctx.globalAlpha = 0.45;
  drawSelectedChar(ctx, CFG.char, PX, py, isWalking, isJumping, 1.05, false);
  ctx.globalAlpha = 1;
}

// Nền Màn 2/3 từ ảnh đã xuất sẵn; chỉ mây, sóng, khói vẽ bằng canvas vì chúng chuyển động.
// Thứ tự lớp giữ nguyên như bản vẽ trực tiếp: trời → mây → núi…bãi cỏ → sóng → nhà & cây → khói.
function drawStage2Backdrop(ctx) {
  drawStage2Sky(ctx, GY);
  drawStage2Clouds(ctx);
  ctx.drawImage(IMG_STAGE2_BG, 0, 0, 880, 400);
  drawStage2Waves(ctx);
  ctx.drawImage(IMG_STAGE2_FG, 0, 0, 880, 400);
  ctx.save();
  ctx.translate(415, 250);
  ctx.scale(0.74, 0.74);
  drawKayabukiSmoke(ctx);
  ctx.restore();
}

// Bản vẽ trực tiếp (dự phòng khi ảnh chưa tải xong, và dùng để xuất ảnh)
function drawStage2BackdropLive(ctx) {
  drawStage2HatakeLandscape(ctx, GY);

  drawKayabukiHouse(ctx, 415, 250, 0.74);
  drawAppleTree(ctx, 595, 252, 0.72);
  drawGreenTree(ctx, 735, 252, 0.76);
  drawSakuraTree(ctx, 275, 250, 0.68);
}

/* ---- Boss ôn chữ hay sai: モジバケ (Quái chữ lỗi), nhân vật gốc của dự án ----
   Một khối mực tím có sừng, bụng hiện chữ đang hỏi, các mảnh chữ vỡ bay quanh. Câu đúng làm nó rung và tụt máu;
   câu sai nó lao tới. m2ThiefFly (0→1) = phản ứng trúng đòn, m2StolenAnim (0.85→0) = đòn phản công. */
const isBoss = () => !!(REVIEW && REVIEW.boss);
function drawBoss(ctx, bx, gy) {
  const kana = REVIEW.type === 'kana';
  const c1 = kana ? '#8b5cf6' : '#14b8a6', c2 = kana ? '#4c1d95' : '#115e59', glow = kana ? '#c4b5fd' : '#99f6e4';
  const hurt = m2ThiefFly > 0 && m2ThiefFly < 1 ? 1 - m2ThiefFly : 0;
  const atk = m2StolenAnim > 0 ? 1 - m2StolenAnim / 0.85 : 0;
  const win = mode === 'win';
  const fade = win ? Math.max(0, 1 - winT / 1.1) : 1;
  if (fade <= 0) return;
  const wob = REDUCE_MOTION ? 0 : Math.sin(T * 3);
  const shake = REDUCE_MOTION ? 0 : Math.sin(T * 70) * 6 * hurt;
  const lunge = Math.sin(Math.min(1, atk) * Math.PI) * 78;

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(bx - lunge + shake, gy);
  // Bóng dưới chân
  ctx.fillStyle = 'rgba(30, 20, 40, 0.28)';
  ctx.beginPath(); ctx.ellipse(0, 2, 62 - lunge * 0.1, 9, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.scale(1 + wob * 0.025 + hurt * 0.08, 1 - wob * 0.03 - hurt * 0.1);
  // Mảnh chữ vỡ bay quanh
  ctx.font = '900 20px ' + FF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ['?', '□', '✕', '？'].forEach((g, k) => {
    const a = T * 1.4 + k * 1.6;
    ctx.globalAlpha = fade * 0.55;
    ctx.fillStyle = glow;
    ctx.fillText(g, Math.cos(a) * 84, -70 + Math.sin(a * 1.3) * 50);
  });
  ctx.globalAlpha = fade;
  // Thân: khối mực có chân lượn
  const g = ctx.createLinearGradient(0, -132, 0, 10);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.strokeStyle = SOFT_EDGE; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-62, 0);
  ctx.bezierCurveTo(-82, -70, -50, -132, 0, -132);
  ctx.bezierCurveTo(50, -132, 82, -70, 62, 0);
  ctx.quadraticCurveTo(48, 13, 34, 0); ctx.quadraticCurveTo(20, 14, 6, 0);
  ctx.quadraticCurveTo(-8, 14, -22, 0); ctx.quadraticCurveTo(-36, 13, -48, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Sừng
  ctx.fillStyle = '#fde68a';
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 24, -126); ctx.lineTo(sd * 40, -156); ctx.lineTo(sd * 46, -118); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  // Bụng sáng hiện chữ đang hỏi
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath(); ctx.roundRect(-32, -64, 64, 44, 14); ctx.fill();
  const q = mode === 'quiz' && cur && cur.big && cur.big !== '🔊' && [...cur.big].length <= 3 ? cur.big : '？';
  ctx.fillStyle = c2; ctx.font = '900 ' + (q.length > 2 ? 20 : 28) + 'px ' + FF;
  ctx.fillText(q, 0, -41);
  // Mắt: giận dữ, trúng đòn thì thành dấu ✕
  [-1, 1].forEach(sd => {
    const ex = sd * 25, ey = -92;
    if (hurt > 0.15) {
      ctx.strokeStyle = '#1e1b2e'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(ex - 7, ey - 7); ctx.lineTo(ex + 7, ey + 7); ctx.moveTo(ex + 7, ey - 7); ctx.lineTo(ex - 7, ey + 7); ctx.stroke();
    } else {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = SOFT_EDGE; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(ex, ey, 11, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e1b2e';
      ctx.beginPath(); ctx.arc(ex - 3, ey + 1, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e1b2e'; ctx.lineWidth = 3.4; // lông mày xếch
      ctx.beginPath(); ctx.moveTo(ex - sd * 12, ey - 19 + (sd < 0 ? 5 : -2)); ctx.lineTo(ex + sd * 11, ey - 19 + (sd < 0 ? -2 : 5)); ctx.stroke();
    }
  });
  // Miệng răng cưa
  ctx.fillStyle = '#1e1b2e'; ctx.strokeStyle = SOFT_EDGE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-20, -72); ctx.lineTo(-12, -65); ctx.lineTo(-4, -72); ctx.lineTo(4, -65); ctx.lineTo(12, -72); ctx.lineTo(20, -65);
  ctx.lineTo(20, -70); ctx.lineTo(-20, -70); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Thanh máu + tên
  if (!win) {
    const hp = Math.max(0, Math.min(1, bossHpShown));
    ctx.textBaseline = 'alphabetic';
    ctx.font = '900 12px ' + FF; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.strokeStyle = 'rgba(30,20,40,0.7)'; ctx.lineWidth = 3;
    ctx.strokeText('モジバケ', 0, -171); ctx.fillText('モジバケ', 0, -171);
    ctx.fillStyle = 'rgba(30,20,40,0.55)';
    ctx.beginPath(); ctx.roundRect(-52, -166, 104, 10, 5); ctx.fill();
    const hg = ctx.createLinearGradient(-52, 0, 52, 0); hg.addColorStop(0, '#f87171'); hg.addColorStop(1, '#fb923c');
    ctx.fillStyle = hg;
    if (hp > 0.01) { ctx.beginPath(); ctx.roundRect(-52, -166, 104 * hp, 10, 5); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-52, -166, 104, 10, 5); ctx.stroke();
  }
  ctx.restore();
  ctx.textBaseline = 'alphabetic';
}

function drawStage2Scene(ctx) {
  if (window.USE_BAKED_STAGE2 !== false && stage2BakedReady()) drawStage2Backdrop(ctx);
  else drawStage2BackdropLive(ctx);

  // Cắm tấm bảng "🍅 やさい畑 🥬" ngay trên vườn rau lớn (không còn vườn cà chua nhỏ cạnh nhân vật chính)
  drawTomatoAndCabbageGarden(ctx, 258, lives, 128, 1.05);

  const charX = 262;
  let charY = GY + 6;
  if (mode === 'anim') {
    charY -= Math.sin(Math.min(1, anim / 0.45) * Math.PI) * 26;
  }
  if (hit > 0 && Math.floor(hit * 16) % 2 === 0) ctx.globalAlpha = 0.45;
  drawSelectedChar(ctx, CFG.char, charX, charY, mode === 'walk', mode === 'anim', 1.08, mode !== 'win');
  ctx.globalAlpha = 1;

  if (m2Projectile) {
    if (CFG.char === 'calcifer') {
      ctx.save();
      ctx.translate(m2Projectile.x, m2Projectile.y);
      const fg = ctx.createRadialGradient(0, 0, 2, 0, 0, 16);
      fg.addColorStop(0, '#fef08a');
      fg.addColorStop(0.5, '#f97316');
      fg.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawTomatoFruit(ctx, m2Projectile.x, m2Projectile.y, 11);
  }

  if (isBoss()) {
    drawBoss(ctx, m2ThiefX, GY + 6);
  } else if (mode === 'win') {
    drawShisaBuyerScene(ctx, GY + 6, anim, 560, 128);
  } else if (i < ev.length) {
    const curEv = ev[i];
    drawVeggieThief(ctx, m2ThiefX, GY + 6, curEv.thiefType, m2ThiefFly, m2StolenAnim);
  }
}

/* Cỏ và hoa dày ở rìa dưới, cuộn nhanh hơn nền (parallax) ở Màn 1 */
const FLORA = (() => {
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const a = [];
  for (let k = 0; k < 46; k++) {
    a.push({ x: (k / 46) * 1760 + r() * 20, h: 14 + r() * 14, blades: 3 + Math.floor(r() * 3),
      flower: r() < 0.38 ? ['#ff9ebb', '#ffe27a', '#ffffff', '#c4b5fd'][Math.floor(r() * 4)] : null, ph: r() * 6 });
  }
  return a;
})();
function drawForegroundFlora(ctx) {
  const off = CFG.stageMode === 1 ? (cam * 1.15) % 1760 : 0;
  ctx.save();
  FLORA.forEach(f => {
    let x = f.x - off;
    if (x < -30) x += 1760;
    if (x > LOGICAL_W + 30) return;
    const sw = REDUCE_MOTION ? 0 : Math.sin(T * 1.6 + f.ph) * 2;
    for (let b = 0; b < f.blades; b++) {
      const dx = (b - (f.blades - 1) / 2) * 5;
      const g = ctx.createLinearGradient(0, LOGICAL_H, 0, LOGICAL_H - f.h);
      g.addColorStop(0, '#2f8f3f');
      g.addColorStop(1, '#9be36a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + dx - 3, LOGICAL_H + 1);
      ctx.quadraticCurveTo(x + dx + sw * 0.5, LOGICAL_H - f.h * 0.5, x + dx + dx * 0.5 + sw, LOGICAL_H - f.h + Math.abs(b - 1) * 2);
      ctx.quadraticCurveTo(x + dx + 1, LOGICAL_H - f.h * 0.45, x + dx + 3, LOGICAL_H + 1);
      ctx.fill();
    }
    if (f.flower) {
      const fy = LOGICAL_H - f.h - 3;
      ctx.fillStyle = f.flower;
      for (let p = 0; p < 5; p++) {
        const an = (p / 5) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.arc(x + sw + Math.cos(an) * 3.2, fy + Math.sin(an) * 3.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(x + sw, fy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();
}

/* Chiều sâu kiểu 2.5D: ánh sáng ấm xiên, tối nhẹ ở đáy, lá nhiều tầng phía trước (không viền) */
let _lightBuf = null;
function drawSoftLighting(ctx) {
  if (!QUALITY.light) return;
  ctx.save();
  // ánh nắng ấm + tối nhẹ ở đáy: lớp tĩnh, vẽ một lần rồi dán lại
  const sc = Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || 1;
  if (!_lightBuf || _lightBuf._sc !== sc) {
    _lightBuf = document.createElement('canvas');
    _lightBuf._sc = sc;
    _lightBuf.width = Math.ceil(LOGICAL_W * sc);
    _lightBuf.height = Math.ceil(LOGICAL_H * sc);
    const b = _lightBuf.getContext('2d');
    b.scale(sc, sc);
    const sun = b.createRadialGradient(120, -20, 10, 120, -20, 520);
    sun.addColorStop(0, 'rgba(255, 244, 200, 0.34)');
    sun.addColorStop(1, 'rgba(255, 244, 200, 0)');
    b.fillStyle = sun;
    b.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    const vg = b.createLinearGradient(0, GY - 10, 0, LOGICAL_H);
    vg.addColorStop(0, 'rgba(30, 70, 40, 0)');
    vg.addColorStop(1, 'rgba(30, 70, 40, 0.22)');
    b.fillStyle = vg;
    b.fillRect(0, GY - 10, LOGICAL_W, LOGICAL_H - GY + 10);
  }
  ctx.drawImage(_lightBuf, 0, 0, LOGICAL_W, LOGICAL_H);
  if (!QUALITY.flora) { ctx.restore(); return; }
  drawForegroundFlora(ctx);
  // lá phía trước ở hai góc dưới, đung đưa rất nhẹ
  const sway = REDUCE_MOTION ? 0 : Math.sin(T * 1.3) * 0.04;
  const leaf = (x, y, rot, len, c1, c2) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot + sway);
    const g = ctx.createLinearGradient(0, 0, 0, -len);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.42, -len * 0.45, 0, -len);
    ctx.quadraticCurveTo(-len * 0.42, -len * 0.45, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -len * 0.08);
    ctx.lineTo(0, -len * 0.82);
    ctx.stroke();
    ctx.restore();
  };
  const H = LOGICAL_H, W = LOGICAL_W;
  [[-4, H + 6, -0.55, 74], [26, H + 10, -0.15, 86], [58, H + 8, 0.35, 66], [8, H + 12, -1.0, 58]].forEach(l =>
    leaf(l[0], l[1], l[2], l[3], '#2f9e44', '#8ae26a'));
  [[W + 4, H + 6, 0.55, 76], [W - 28, H + 10, 0.15, 88], [W - 62, H + 8, -0.35, 64], [W - 6, H + 12, 1.0, 60]].forEach(l =>
    leaf(l[0], l[1], l[2], l[3], '#2b8a3e', '#86d96a'));
  ctx.restore();
}

/* Biển gỗ "ステージクリア!" rơi xuống + hào quang + cánh hoa khi hoàn thành màn (chỉ hiển thị) */
function drawWinSign(ctx) {
  const t = REDUCE_MOTION ? 1 : Math.min(1, winT / 0.55);
  const ease = 1 - Math.pow(1 - t, 3);
  const bounce = t < 1 ? Math.sin(t * Math.PI) * 6 : Math.sin(winT * 2) * 1.5 * (REDUCE_MOTION ? 0 : 1);
  const cx = LOGICAL_W / 2, w = 300, h = 66;
  const y = 54 - (1 - ease) * 120 + bounce;
  ctx.save();
  ctx.globalAlpha = Math.min(1, t * 1.6);
  // hào quang vàng phía sau biển
  const g = ctx.createRadialGradient(cx, y + h / 2, 10, cx, y + h / 2, 210);
  g.addColorStop(0, 'rgba(255, 236, 150, 0.55)');
  g.addColorStop(1, 'rgba(255, 236, 150, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - 230, y - 90, 460, 260);
  // biển gỗ
  ctx.shadowColor = 'rgba(60, 30, 10, 0.4)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  const wg = ctx.createLinearGradient(0, y, 0, y + h);
  wg.addColorStop(0, '#c98a4b');
  wg.addColorStop(1, '#9a5f2d');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, y, w, h, 14);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255, 230, 190, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2 + 3, y + 3, w - 6, h - 6, 11);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90, 50, 20, 0.25)';
  ctx.lineWidth = 1.2;
  for (let k = 1; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 + 14, y + (h / 4) * k);
    ctx.lineTo(cx + w / 2 - 14, y + (h / 4) * k + (k % 2 ? 2 : -2));
    ctx.stroke();
  }
  ctx.font = '900 30px "M PLUS Rounded 1c", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(110, 60, 20, 0.85)';
  ctx.strokeText('ステージクリア!', cx, y + h / 2 + 1);
  ctx.fillStyle = '#fff3c4';
  ctx.fillText('ステージクリア!', cx, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  // cánh hoa anh đào rơi
  if (!REDUCE_MOTION && QUALITY.flora) {
    ctx.fillStyle = 'rgba(255, 183, 205, 0.9)';
    for (let k = 0; k < 14; k++) {
      const px = (k * 97 + winT * (18 + (k % 4) * 6)) % LOGICAL_W;
      const py = ((k * 53 + winT * (34 + (k % 3) * 12)) % (LOGICAL_H + 20)) - 10;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(winT * 1.5 + k);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// Nhãn tiến trình của màn đang chơi (dùng cho HUD canvas và HUD HTML)
function hudLabel() {
  const curStageArr = CFG.stageMode === 4 ? STG_M1 : CFG.stageMode === 3 ? STG_M3 : CFG.stageMode === 2 ? STG_M2 : STG_M1;
  const curEv = ev[Math.min(i, Math.max(0, ev.length - 1))];
  const stgIdx = curEv ? curEv.s - 1 : 0;
  const stageTitle = curStageArr[stgIdx] || curStageArr[0];
  return CFG.stageMode === 6
    ? (mode === 'win' ? `⌨️ 完結!! Hạng ${TYPE.result.rank}` : `⌨️ Gõ nhanh • ${Math.min(TYPE.glyphs + 1, typeN())}/${typeN()} • ${typeClock(TYPE.clock)}`)
    : CFG.stageMode === 5
    ? (mode === 'win' ? '🈴 完結!! Rổ cà chua đã đầy!' : `🍅 Ghép cặp • Vòng ${Math.min(MATCH.round + 1, matchRounds())}/${matchRounds()}`)
    : CFG.stageMode === 4
    ? (mode === 'win' ? '☔ 完結!! Hứng xong cơn mưa chữ!' : `☔ Mưa kana • Chữ ${Math.min(i + 1, ev.length)}/${ev.length}`)
    : isBoss()
    ? (mode === 'win' ? '👹 モジバケを倒した!' : `👹 モジバケ • Đòn ${Math.min(i + 1, ev.length)}/${ev.length}`)
    : REVIEW && REVIEW.type === 'daily'
    ? (mode === 'win' ? '📅 Ôn xong!' : `📅 Ôn hôm nay • Câu ${Math.min(i + 1, ev.length)}/${ev.length}`)
    : mode === 'win'
    ? '🌺 完結!! Shisa đang thu mua cà chua & củ cải!'
    : CFG.stageMode === 1
    ? `Câu ${Math.min(i + 1, ev.length)}/${ev.length}`
    : `${stageTitle} • Câu ${Math.min(i + 1, ev.length)}/${ev.length}`;
}

// HUD HTML cho điện thoại: chỉ chạm DOM khi nội dung đổi
let hudKey = '';
function updateDomHud() {
  if (!COMPACT.on) return;
  const noLives = CFG.stageMode === 5 || CFG.stageMode === 6;
  const total = CFG.lives || 3;
  const life = noLives ? `✗ ${CFG.stageMode === 6 ? TYPE.miss : MATCH.miss}` : total > 5 ? `❤️ ${Math.max(0, lives)}` : '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, total - lives));
  const parts = hudLabel().split(' • ');
  const title = parts.length > 1 ? parts[0] : mode === 'win' ? parts[0] : '';
  const count = parts.length > 1 ? parts.slice(1).join(' • ') : mode === 'win' ? '' : parts[0];
  const pct = mode === 'win' ? 100 : ev.length ? Math.min(100, Math.round(i / ev.length * 100)) : 0;
  const key = [life, coins, score, title, count, pct].join('|');
  if (key === hudKey) return;
  hudKey = key;
  $('hudLeft').textContent = `${life}  🪙 ${coins}  ★ ${score}`;
  $('hudTitle').textContent = title;
  $('hudCount').textContent = count;
  $('hudBar').style.width = pct + '%';
}

function drawHUD(ctx) {
  ctx.save();

  // Hiệu ứng tia tập trung Manga (Focus Speed-Lines / 集中線) ở viền màn hình khi hành động hoặc chiến thắng
  if (mode === 'anim' || mode === 'win' || hit > 0) {
    ctx.save();
    const cx = LOGICAL_W / 2;
    const cy = LOGICAL_H / 2;
    ctx.strokeStyle = hit > 0 ? 'rgba(225, 29, 72, 0.28)' : 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 2.2;
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2 + (T * 0.4);
      const rIn = 185 + (a % 3) * 28;
      const rOut = 520;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
      ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Khung HUD bên trái: viên thuốc kem, bóng mềm (Soft 2.5D). Điện thoại dùng HUD HTML (updateDomHud) nên bỏ qua
  let cx0 = COMPACT.left + 20;
  if (!COMPACT.on) {
  ctx.save();
  ctx.shadowColor = 'rgba(30, 41, 59, 0.28)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  const hg = ctx.createLinearGradient(0, 10, 0, 45);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(1, '#fdf3e3');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.roundRect(12, 10, 282, 35, 17.5);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(12, 10, 282, 35, 17.5);
  ctx.stroke();

  // Tim / xu / sao vẽ riêng từng phần để tạo phản ứng nhẹ khi mất tim hoặc nhận xu
  ctx.font = '900 13.5px ' + FF;
  ctx.textBaseline = 'alphabetic';
  const matchHud = CFG.stageMode === 5 || CFG.stageMode === 6; // Màn 5, 6 không có tim: hiện số lần sai
  const total = matchHud ? 1 : CFG.lives || 3;
  const hw = ctx.measureText('❤️').width + 1;
  const hk = heartPulse > 0 && !REDUCE_MOTION ? heartPulse / 0.7 : 0; // 1 → 0
  const shakeH = hk ? Math.sin(hk * 28) * 3 * hk : 0;
  for (let h = 0; h < total; h++) {
    if (matchHud) { ctx.fillStyle = '#9f1239'; ctx.textAlign = 'left'; ctx.fillText(`✗ ${CFG.stageMode === 6 ? TYPE.miss : MATCH.miss}`, 22, 32); break; }
    const lost = h >= lives;
    const justLost = lost && h === lives && hk > 0;
    ctx.save();
    ctx.translate(22 + h * hw + hw / 2 + (lost && !justLost ? 0 : shakeH * (lost ? 0 : 1)), 32 - 5);
    if (justLost) {
      const sc = 1 + 0.5 * hk;
      ctx.scale(sc, sc);
      ctx.globalAlpha = 0.4 + 0.6 * hk;
      ctx.fillStyle = '#3b2f3f';
      ctx.textAlign = 'center';
      ctx.fillText('❤️', 0, 5);
    } else {
      ctx.fillStyle = '#3b2f3f';
      ctx.textAlign = 'center';
      ctx.fillText(lost ? '🖤' : '❤️', 0, 5);
    }
    ctx.restore();
  }
  ctx.textAlign = 'left';
  cx0 = matchHud ? 22 + ctx.measureText(`✗ ${CFG.stageMode === 6 ? TYPE.miss : MATCH.miss}`).width + 16 : 22 + total * hw + 12;
  const cp = coinPulse > 0 && !REDUCE_MOTION ? Math.sin((1 - coinPulse / 0.55) * Math.PI) : 0;
  const coinTxt = `🪙 ${coins}`;
  const cwid = ctx.measureText(coinTxt).width;
  ctx.save();
  ctx.translate(cx0 + cwid / 2, 27);
  ctx.scale(1 + 0.28 * cp, 1 + 0.28 * cp);
  ctx.fillStyle = cp > 0.05 ? '#b45309' : '#3b2f3f';
  ctx.textAlign = 'center';
  ctx.fillText(coinTxt, 0, 5);
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3b2f3f';
  ctx.fillText(`★ ${score}`, cx0 + cwid + 14, 32);
  }

  // Xu bay từ chỗ hạ kẻ trộm / nhổ củ cải về HUD
  coinFx.forEach(c => {
    const k = Math.min(1, c.t / c.d), e = 1 - Math.pow(1 - k, 3);
    const tx = cx0 + 8, ty = 27;
    const x = c.x + (tx - c.x) * e;
    const y = c.y + (ty - c.y) * e - Math.sin(k * Math.PI) * 38;
    ctx.save();
    ctx.globalAlpha = 1 - Math.max(0, k - 0.8) * 5;
    ctx.font = '900 ' + (16 - 5 * k) + 'px ' + FF;
    ctx.textAlign = 'center';
    ctx.fillText('🪙', x, y);
    ctx.restore();
  });

  // Khung HUD tiến trình bên phải kiểu Manga Chapter Box
  if (!COMPACT.on) {
  const stgLabel = hudLabel();

  ctx.font = '900 12px ' + FF;
  const tw = Math.min(555, ctx.measureText(stgLabel).width + 28);
  const rx = LOGICAL_W - tw - 14;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  const pg = ctx.createLinearGradient(0, 10, 0, 45);
  pg.addColorStop(0, '#3a4560');
  pg.addColorStop(1, '#262f47');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.roundRect(rx, 10, tw, 35, 17.5);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(rx, 10, tw, 35, 17.5);
  ctx.stroke();

  const prog = ev.length > 0 ? Math.min(1, i / ev.length) : 0;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(rx + 12, 36, tw - 24, 5, 2.5);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.roundRect(rx + 12, 36, (tw - 24) * (mode === 'win' ? 1 : prog), 5, 2.5);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.fillText(stgLabel, rx + 14, 29);
  }

  // Bong bóng thoại nhân vật kiểu Manga (吹き出し) có đuôi nhọn và bóng đen đậm
  if (bub.l > 0 && bub.t) {
    const bx = CFG.stageMode === 4 ? rainCharX : CFG.stageMode >= 2 ? 262 : PX;
    const by = GY - 96;
    const fs = COMPACT.on ? Math.min(22, 13 / COMPACT.k) : 13.5; // giữ khoảng 13px thật trên điện thoại
    ctx.font = '900 ' + fs + 'px ' + FF;
    const bw = ctx.measureText(bub.t).width + 26;
    const bh = fs + 16.5;
    const leftX = Math.max(COMPACT.left + 6, Math.min(COMPACT.right - bw - 6, bx - bw / 2));
    const topY = by - bh;

    // Bóng đổ mềm
    ctx.fillStyle = 'rgba(60, 40, 30, 0.2)';
    ctx.beginPath();
    ctx.roundRect(leftX + 3, topY + 3, bw, bh, 14);
    ctx.fill();

    // Khung bong bóng thoại có đuôi trỏ xuống nhân vật
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(70, 45, 35, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(leftX, topY, bw, bh, 14);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(bx - 7, topY + bh - 1.5);
    ctx.lineTo(bx - 1, topY + bh + 9);
    ctx.lineTo(bx + 7, topY + bh - 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#18101c';
    ctx.fillText(bub.t, leftX + 13, topY + bh / 2 + fs * 0.37);
  }

  sp.forEach(p => {
    ctx.fillStyle = p.col;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Chữ hiệu ứng âm thanh nổi kiểu Manga Onomatopoeia (擬音語)
  floatingTexts.forEach(ft => {
    ctx.save();
    ctx.translate(ft.x, ft.y);
    ctx.rotate(-0.05);
    ctx.font = '900 17px "Dela Gothic One", "M PLUS Rounded 1c", ' + FF;
    ctx.strokeStyle = 'rgba(50, 30, 25, 0.55)';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.strokeText(ft.txt, 1, 1.5);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.strokeText(ft.txt, 0, 0);
    ctx.fillStyle = ft.col;
    ctx.fillText(ft.txt, 0, 0);
    ctx.restore();
  });

  ctx.restore();
}
