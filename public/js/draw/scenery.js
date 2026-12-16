/* Cờ dùng khi xuất ảnh nền (tools/bake-stage2.js): bỏ qua phần chuyển động để vẽ riêng bên ngoài */
const BAKE = { skipSky: false, skipClouds: false, skipWaves: false, skipSmoke: false };

/* ============================================================================================
   4. VẼ NÚI XANH, CÂY HOA SAKURA, BỤI CỎ, QUẦY CHỢ & BỐI CẢNH MÀN 2 (SÔNG, NHÀ TRANH, CÂY TÁO, CÂY XANH)
   ============================================================================================ */
function drawMiniBlossom(ctx, x, y, r, petalCol = '#ff85a2', centerCol = '#fde047') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = petalCol;
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 1.35;
  for (let p = 0; p < 5; p++) {
    const ang = (p * Math.PI * 2) / 5 - Math.PI / 2;
    const px = Math.cos(ang) * (r * 0.68);
    const py = Math.sin(ang) * (r * 0.68);
    ctx.beginPath();
    ctx.arc(px, py, r * 0.54, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Nhụy hoa tròn viền mực Manga + chấm sáng
  ctx.fillStyle = centerCol;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.12, -r * 0.12, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawIrasutoyaMountain(ctx, cx, gy, scale = 1) {
  ctx.save();
  ctx.translate(cx, gy);
  ctx.scale(scale, scale);

  // 1. Thân núi phong cách Manga Cel-Shaded (viền mực đen đậm + mảng sáng tối rõ nét)
  const mtGrad = ctx.createLinearGradient(0, -178, 0, 0);
  mtGrad.addColorStop(0, '#84cc16');
  mtGrad.addColorStop(0.6, '#65a30d');
  mtGrad.addColorStop(1, '#4d7c0f');
  ctx.fillStyle = mtGrad;
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-188, 0);
  ctx.quadraticCurveTo(-98, -138, -28, -168);
  ctx.quadraticCurveTo(0, -180, 28, -168);
  ctx.quadraticCurveTo(98, -138, 188, 0);
  ctx.closePath();
  ctx.fill();

  // Mảng ánh nắng chiếu sườn trái núi (Manga Cel Highlight)
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#a3e635';
  ctx.beginPath();
  ctx.moveTo(-188, 0);
  ctx.quadraticCurveTo(-98, -138, -28, -168);
  ctx.quadraticCurveTo(0, -180, 12, -165);
  ctx.quadraticCurveTo(-35, -95, -62, 0);
  ctx.closePath();
  ctx.fill();

  // Mảng bóng đổ sườn phải núi (Manga Shadow Tone)
  ctx.fillStyle = 'rgba(20, 83, 45, 0.28)';
  ctx.beginPath();
  ctx.moveTo(15, -172);
  ctx.quadraticCurveTo(98, -138, 188, 0);
  ctx.lineTo(48, 0);
  ctx.quadraticCurveTo(28, -90, 15, -172);
  ctx.closePath();
  ctx.fill();

  // Nét gạch bóng & vân sườn núi kiểu truyện tranh Manga
  ctx.strokeStyle = '#365314';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  [
    [-75, -110, -52, -78],
    [-40, -135, -22, -98],
    [32, -125, 55, -85],
    [72, -92, 102, -48],
    [-115, -62, -92, -28]
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });
  ctx.restore();

  // Viền ngoài toàn bộ ngọn núi bằng nét mực đen Manga
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-188, 0);
  ctx.quadraticCurveTo(-98, -138, -28, -168);
  ctx.quadraticCurveTo(0, -180, 28, -168);
  ctx.quadraticCurveTo(98, -138, 188, 0);
  ctx.stroke();

  // 2. Dải bụi cây & bụi hoa đan xen dưới chân núi có viền mực Manga sắc nét
  const footBumps = [
    [-176, -8, 24, 18],
    [-145, -7, 25, 17],
    [-112, -6, 24, 16],
    [-78, -9, 28, 20],
    [-46, -8, 25, 18],
    [-18, -4, 21, 14],
    [22, -6, 26, 16],
    [56, -8, 27, 18],
    [92, -9, 28, 20],
    [128, -8, 26, 19],
    [158, -7, 24, 17],
    [182, -6, 22, 15]
  ];

  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-198, 2);
  footBumps.forEach(([bx, by, rx, ry]) => {
    ctx.ellipse(bx, by, rx, ry, 0, Math.PI, 0, false);
  });
  ctx.lineTo(202, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lớp highlight tán cỏ non phía trên chân núi
  ctx.fillStyle = '#22c55e';
  footBumps.forEach(([bx, by, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(bx, by - 2, rx * 0.76, ry * 0.62, 0, Math.PI, 0, false);
    ctx.fill();
  });

  // Đan xen các bụi hoa rực rỡ và bụi cỏ xanh dưới chân núi
  const flowerPalettes = [
    ['#ff7eb6', '#fde047'],
    ['#facc15', '#ea580c'],
    ['#ffffff', '#facc15'],
    ['#fb7185', '#fef08a'],
    ['#60a5fa', '#fef08a']
  ];
  footBumps.forEach(([bx, by, rx, ry], idx) => {
    if (idx % 2 === 1) {
      // Bụi hoa dưới chân núi
      ctx.fillStyle = '#4ade80';
      ctx.strokeStyle = '#1e1410';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(bx, by + 1, rx * 0.82, ry * 0.75, 0, Math.PI, 0, false);
      ctx.fill();
      ctx.stroke();

      const [pCol, cCol] = flowerPalettes[idx % flowerPalettes.length];
      const [pCol2, cCol2] = flowerPalettes[(idx + 2) % flowerPalettes.length];
      drawMiniBlossom(ctx, bx - rx * 0.36, by - ry * 0.44, 4.8, pCol, cCol);
      drawMiniBlossom(ctx, bx + rx * 0.05, by - ry * 0.72, 5.4, pCol2, cCol2);
      drawMiniBlossom(ctx, bx + rx * 0.4, by - ry * 0.38, 4.6, pCol, cCol);
    } else {
      // Bụi cỏ non Manga đan xen
      ctx.strokeStyle = '#1e1410';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      [-6, 0, 6].forEach((gx, gIdx) => {
        ctx.beginPath();
        ctx.moveTo(bx + gx, by - ry * 0.3);
        ctx.quadraticCurveTo(bx + gx + (gIdx - 1) * 3.5, by - ry * 0.88, bx + gx + (gIdx - 1) * 5.5, by - ry * 1.02);
        ctx.stroke();
      });
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 1.8;
      [-6, 0, 6].forEach((gx, gIdx) => {
        ctx.beginPath();
        ctx.moveTo(bx + gx, by - ry * 0.3);
        ctx.quadraticCurveTo(bx + gx + (gIdx - 1) * 3.5, by - ry * 0.88, bx + gx + (gIdx - 1) * 5.5, by - ry * 1.02);
        ctx.stroke();
      });
    }
  });

  ctx.restore();
}

// Khói bếp của nhà tranh, toạ độ cục bộ của ngôi nhà (đã translate/scale)
function drawKayabukiSmoke(ctx) {
  // Khói bếp ấm áp bay lên từ mái nhà (Manga Cozy Smoke)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 1.5;
  for (let sm = 0; sm < 3; sm++) {
    const phase = (T * 0.6 + sm * 0.33) % 1;
    const sx = 34 + Math.sin(T * 2 + sm) * 6 + phase * 10;
    const sy = -142 - phase * 28;
    const sr = 5 + phase * 5;
    ctx.globalAlpha = Math.max(0, 1 - phase);
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawKayabukiHouse(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. Nền móng đá cổ truyền (石垣) viền mực Manga
  ctx.fillStyle = '#94a3b8';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-80, -8, 160, 10, 3);
  ctx.fill();
  ctx.stroke();
  [-52, -24, 4, 32, 58].forEach(sx => {
    ctx.beginPath();
    ctx.moveTo(sx, -8);
    ctx.lineTo(sx, 2);
    ctx.stroke();
  });

  // 2. Tường vữa trắng Shikkui & hiên gỗ Engawa (縁側)
  ctx.fillStyle = '#fffbeb';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.6;
  ctx.fillRect(-74, -58, 148, 52);
  ctx.strokeRect(-74, -58, 148, 52);

  // Cửa lùa giấy Shoji (障子) tỏa ánh sáng ấm áp bên trái
  const shojiGrad = ctx.createLinearGradient(-68, -52, -68, -18);
  shojiGrad.addColorStop(0, '#fef9c3');
  shojiGrad.addColorStop(1, '#fde68a');
  ctx.fillStyle = shojiGrad;
  ctx.fillRect(-68, -52, 70, 34);
  ctx.strokeRect(-68, -52, 70, 34);

  // Nan gỗ cửa lùa Shoji sắc nét
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.8;
  for (let gx = -56; gx <= -10; gx += 11.5) {
    ctx.beginPath();
    ctx.moveTo(gx, -52);
    ctx.lineTo(gx, -18);
    ctx.stroke();
  }
  for (let gyLine = -41; gyLine <= -28; gyLine += 11) {
    ctx.beginPath();
    ctx.moveTo(-68, gyLine);
    ctx.lineTo(2, gyLine);
    ctx.stroke();
  }

  // Bậc thềm gỗ Engawa phía dưới cửa Shoji
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.2;
  ctx.fillRect(-74, -18, 78, 12);
  ctx.strokeRect(-74, -18, 78, 12);

  // Cửa gỗ Noren lối vào bên phải
  ctx.fillStyle = '#451a03';
  ctx.fillRect(8, -48, 42, 42);
  ctx.strokeRect(8, -48, 42, 42);

  // Rèm Noren xanh chàm ngắn treo trước cửa nhà
  ctx.fillStyle = '#1d4ed8';
  [-1, 1].forEach((dir, idx) => {
    ctx.beginPath();
    ctx.roundRect(10 + idx * 20, -47, 18, 18, 2);
    ctx.fill();
    ctx.stroke();
  });

  // Các cột trụ gỗ đứng kiểu kiến trúc Manga Nhật Bản
  ctx.fillStyle = '#78350f';
  [-75, -45, 2, 50, 70].forEach(px => {
    ctx.fillRect(px, -58, 5.5, 52);
    ctx.strokeRect(px, -58, 5.5, 52);
  });

  // Chiếc đèn lồng đỏ nhỏ (提灯) treo bên hiên nhà
  ctx.save();
  ctx.translate(61, -38);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-3.5, -3, 7, 6);
  ctx.restore();

  // 3. Mái tranh Kayabuki (茅葺き屋根) dày dặn theo phong cách Manga Ghibli
  const roofGrad = ctx.createLinearGradient(0, -130, 0, -52);
  roofGrad.addColorStop(0, '#d97706');
  roofGrad.addColorStop(0.45, '#b45309');
  roofGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = roofGrad;
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-54, -122);
  ctx.lineTo(54, -122);
  ctx.quadraticCurveTo(75, -88, 96, -54);
  const botY = -51;
  const waveCount = 13;
  const startX = 96;
  const endX = -96;
  const stepW = (startX - endX) / waveCount;
  for (let w = 0; w < waveCount; w++) {
    const x1 = startX - w * stepW;
    const x2 = startX - (w + 1) * stepW;
    ctx.quadraticCurveTo((x1 + x2) / 2, botY + 6.5, x2, botY);
  }
  ctx.quadraticCurveTo(-75, -88, -54, -122);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mảng sáng nắng trên mái tranh (Manga Highlight)
  ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
  ctx.beginPath();
  ctx.moveTo(-52, -120);
  ctx.lineTo(10, -120);
  ctx.quadraticCurveTo(-18, -86, -42, -53);
  ctx.lineTo(-92, -53);
  ctx.quadraticCurveTo(-72, -88, -52, -120);
  ctx.closePath();
  ctx.fill();

  // Các đường vân rơm trên mái tranh
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.6;
  [
    [-46, -104, -68, -66],
    [-20, -108, -32, -64],
    [12, -108, 22, -64],
    [42, -104, 64, -66]
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  // Đỉnh nóc mái gỗ truyền thống (棟 / 千木)
  ctx.fillStyle = '#fde68a';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-56, -135, 112, 14, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.roundRect(-52, -123, 104, 5.5, 2.5);
  ctx.fill();
  ctx.stroke();

  if (!BAKE.skipSmoke) drawKayabukiSmoke(ctx);

  ctx.restore();
}

function drawIrasutoyaTreeTrunk(ctx) {
  // Thân cây gỗ phong cách Manga có viền mực đen đậm & vân vỏ cây
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-25, -2);
  ctx.quadraticCurveTo(-12, -10, -9, -54);
  ctx.lineTo(-26, -74);
  ctx.lineTo(-9, -70);
  ctx.lineTo(0, -98);
  ctx.lineTo(9, -70);
  ctx.lineTo(26, -74);
  ctx.lineTo(9, -54);
  ctx.quadraticCurveTo(12, -10, 25, -2);
  ctx.quadraticCurveTo(12, 0, 8, 5);
  ctx.lineTo(-8, 5);
  ctx.quadraticCurveTo(-12, 0, -25, -2);
  ctx.closePath();
  ctx.fill();

  // Mảng sáng bên trái thân cây (Cel-shading)
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(-18, -3);
  ctx.quadraticCurveTo(-9, -12, -7, -54);
  ctx.lineTo(-1, -54);
  ctx.quadraticCurveTo(-2, -14, -7, 3);
  ctx.closePath();
  ctx.fill();

  ctx.stroke();

  // Đường vân gỗ trên thân cây
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-2, -44);
  ctx.lineTo(-2, -12);
  ctx.moveTo(4, -34);
  ctx.lineTo(5, -8);
  ctx.stroke();
}

function drawAppleTree(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  drawIrasutoyaTreeTrunk(ctx);

  // 1. Tầng lá bóng đổ phía dưới (Manga Dark Shadow Foliage)
  const backPuffs = [[-38, -68, 19], [-24, -56, 19], [-8, -50, 17], [10, -50, 17], [26, -56, 19], [38, -68, 19]];
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  backPuffs.forEach(([fx, fy, r]) => {
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 2. Tán lá chính bồng bềnh viền mực đen kiểu Manga
  const mainPuffs = [
    [-42, -82, 18], [-45, -98, 18], [-38, -114, 18], [-26, -126, 18],
    [-10, -134, 18], [10, -134, 18], [26, -126, 18], [38, -114, 18],
    [45, -98, 18], [42, -82, 18], [-24, -70, 19], [24, -70, 19], [0, -72, 21]
  ];
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  mainPuffs.forEach(([px, py, r]) => {
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const canopyGrad = ctx.createLinearGradient(0, -148, 0, -55);
  canopyGrad.addColorStop(0, '#4ade80');
  canopyGrad.addColorStop(0.55, '#22c55e');
  canopyGrad.addColorStop(1, '#16a34a');
  ctx.fillStyle = canopyGrad;
  ctx.beginPath();
  ctx.arc(0, -96, 43, 0, Math.PI * 2);
  ctx.fill();
  mainPuffs.forEach(([px, py, r]) => {
    ctx.beginPath();
    ctx.arc(px, py, r - 1, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Mảng lá bắt nắng rực rỡ phía trên (Manga Sunlit Leaf Clusters)
  ctx.fillStyle = '#86efac';
  [[-22, -118, 12], [-4, -126, 14], [16, -118, 12], [-30, -98, 11]].forEach(([hx, hy, hr]) => {
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nét cong gợi chùm lá kiểu truyện tranh Manga
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2;
  [[-20, -112, 9], [14, -108, 9], [-6, -86, 10]].forEach(([lx, ly, lr]) => {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, Math.PI * 1.1, Math.PI * 1.85);
    ctx.stroke();
  });

  // 4. Những quả táo đỏ căng mọng có lá xanh & chấm sáng Anime
  [[-30, -88], [-10, -114], [20, -112], [30, -82], [2, -88]].forEach(([ax, ay]) => {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.8, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lá táo nhỏ
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.ellipse(3, -8, 4.2, 2.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Chấm sáng bóng trên quả táo
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-3, -2.5, 2.4, 1.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.restore();
}

function drawGreenTree(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  drawIrasutoyaTreeTrunk(ctx);

  // Cây tùng/bách 3 tầng tán lá phong cách Manga sắc nét
  const tiers = [
    { yBot: -56, yTop: -102, w: 46, dark: '#065f46', mid: '#10b981', light: '#6ee7b7' },
    { yBot: -84, yTop: -128, w: 38, dark: '#047857', mid: '#22c55e', light: '#86efac' },
    { yBot: -110, yTop: -156, w: 28, dark: '#059669', mid: '#4ade80', light: '#bbf7d0' }
  ];

  tiers.forEach(t => {
    // Tán lá viền mực đen đậm
    ctx.fillStyle = t.mid;
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, t.yTop);
    ctx.quadraticCurveTo(t.w * 0.55, (t.yTop + t.yBot) * 0.5, t.w, t.yBot);
    // Viền dưới lượn sóng đám lá
    const scallops = 4;
    const step = (t.w * 2) / scallops;
    for (let s = 0; s < scallops; s++) {
      const sx1 = t.w - s * step;
      const sx2 = t.w - (s + 1) * step;
      ctx.quadraticCurveTo((sx1 + sx2) * 0.5, t.yBot + 8, sx2, t.yBot);
    }
    ctx.quadraticCurveTo(-t.w * 0.55, (t.yTop + t.yBot) * 0.5, 0, t.yTop);
    ctx.closePath();
    ctx.fill();

    // Mảng sáng bên trái tán lá (Manga Cel Highlight)
    ctx.fillStyle = t.light;
    ctx.beginPath();
    ctx.moveTo(0, t.yTop + 4);
    ctx.quadraticCurveTo(-t.w * 0.42, (t.yTop + t.yBot) * 0.5, -t.w * 0.72, t.yBot - 2);
    ctx.quadraticCurveTo(-t.w * 0.25, t.yBot - 4, -4, (t.yTop + t.yBot) * 0.52);
    ctx.closePath();
    ctx.fill();

    ctx.stroke();
  });

  ctx.restore();
}

function drawStage2Sky(ctx, gy) {
  // 1. Bầu trời trong xanh tươi sáng kiểu Anime / Manga
  const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
  skyGrad.addColorStop(0, '#60a5fa');
  skyGrad.addColorStop(0.55, '#bae6fd');
  skyGrad.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 880, gy);
}

function drawStage2Clouds(ctx) {
  // 2. Những đám mây bông xốp viền mực Manga có bóng đổ dịu bên dưới
  const hatakeClouds = [
    { x: 65, y: 66, w: 146, h: 26 },
    { x: 245, y: 88, w: 86, h: 18 },
    { x: 495, y: 62, w: 132, h: 24 },
    { x: 790, y: 74, w: 162, h: 28 }
  ];
  hatakeClouds.forEach(cl => {
    const driftX = (((cl.x + T * 8) % 980) + 980) % 980 - 60;
    ctx.save();
    ctx.translate(driftX, cl.y);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-cl.w / 2, 0);
    ctx.quadraticCurveTo(-cl.w * 0.48, -cl.h * 0.9, -cl.w * 0.16, -cl.h * 0.7);
    ctx.quadraticCurveTo(cl.w * 0.1, -cl.h * 1.35, cl.w * 0.34, -cl.h * 0.65);
    ctx.quadraticCurveTo(cl.w * 0.52, -cl.h * 0.48, cl.w / 2, 0);
    ctx.closePath();
    ctx.fill();
    // Lớp bóng mây xanh nhạt phía đáy đám mây
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-cl.w * 0.42, -4, cl.w * 0.84, 3.5);
    ctx.stroke();
    ctx.restore();
  });
}

// Sóng nước lấp lánh trên mặt sông (di chuyển theo thời gian T)
function drawStage2Waves(ctx) {
  const riverTopY = 222;
  // Sóng nước và ánh sao lấp lánh trên mặt sông
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let rx = 0; rx < 12; rx++) {
    const waveX = (((rx * 82 - T * 26) % 960) + 960) % 960 - 40;
    const waveY = riverTopY + 6 + (rx % 3) * 5.5;
    ctx.beginPath();
    ctx.moveTo(waveX, waveY);
    ctx.quadraticCurveTo(waveX + 14, waveY - 2.5, waveX + 28, waveY);
    ctx.stroke();
  }
}

function drawStage2HatakeLandscape(ctx, gy) {
  if (!BAKE.skipSky) drawStage2Sky(ctx, gy);
  if (!BAKE.skipClouds) drawStage2Clouds(ctx);

  const riverTopY = 222;
  const riverH = 24;
  const bankTopY = riverTopY + riverH;
  const bankH = 12;
  const fieldTopY = bankTopY + bankH;

  // 3. Dãy núi trùng điệp phía xa theo phong cách Manga Cel-Shaded
  const mtGrad = ctx.createLinearGradient(0, 56, 0, riverTopY);
  mtGrad.addColorStop(0, '#84cc16');
  mtGrad.addColorStop(0.65, '#65a30d');
  mtGrad.addColorStop(1, '#4d7c0f');
  ctx.fillStyle = mtGrad;
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(0, riverTopY);
  ctx.lineTo(0, 178);
  ctx.quadraticCurveTo(55, 118, 95, 118);
  ctx.quadraticCurveTo(138, 118, 198, 175);
  ctx.quadraticCurveTo(285, 62, 360, 56);
  ctx.quadraticCurveTo(435, 62, 558, 180);
  ctx.quadraticCurveTo(628, 122, 672, 122);
  ctx.quadraticCurveTo(718, 122, 782, 176);
  ctx.quadraticCurveTo(836, 128, 880, 124);
  ctx.lineTo(880, riverTopY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mảng ánh nắng trên các sườn núi bên trái (Manga Ridge Highlight)
  ctx.fillStyle = 'rgba(190, 242, 100, 0.45)';
  ctx.beginPath();
  ctx.moveTo(198, 175);
  ctx.quadraticCurveTo(285, 62, 360, 56);
  ctx.quadraticCurveTo(335, 118, 305, 180);
  ctx.closePath();
  ctx.fill();

  // Nét gạch sườn núi kiểu truyện tranh
  ctx.strokeStyle = '#365314';
  ctx.lineWidth = 1.8;
  [
    [82, 132, 65, 165],
    [325, 82, 290, 138],
    [395, 92, 435, 146],
    [662, 136, 645, 168]
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  // 4. Bụi cây & bụi hoa đan xen dưới chân núi ven sông (có viền mực đen Manga)
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, riverTopY);
  for (let bx = 0; bx <= 890; bx += 34) {
    const r = 16 + (bx % 3) * 3;
    ctx.arc(bx, riverTopY - 2, r, Math.PI, 0, false);
  }
  ctx.lineTo(880, riverTopY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const m2FlowerCols = [
    ['#ff7eb6', '#fde047'],
    ['#facc15', '#ea580c'],
    ['#ffffff', '#facc15'],
    ['#fb7185', '#fef08a']
  ];
  let bIdx = 0;
  for (let bx = 0; bx <= 890; bx += 34) {
    const r = 16 + (bx % 3) * 3;
    // Mảng lá non sáng trên đỉnh mỗi bụi cây
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(bx, riverTopY - 4, r * 0.68, Math.PI, 0, false);
    ctx.fill();

    if (bIdx % 2 === 1) {
      const [pCol, cCol] = m2FlowerCols[bIdx % m2FlowerCols.length];
      const [pCol2, cCol2] = m2FlowerCols[(bIdx + 1) % m2FlowerCols.length];
      drawMiniBlossom(ctx, bx - r * 0.35, riverTopY - r * 0.55, 4.0, pCol, cCol);
      drawMiniBlossom(ctx, bx + r * 0.08, riverTopY - r * 0.78, 4.5, pCol2, cCol2);
      drawMiniBlossom(ctx, bx + r * 0.42, riverTopY - r * 0.48, 3.8, pCol, cCol);
    } else {
      // Cỏ non đan xen
      ctx.strokeStyle = '#bef264';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx - 3, riverTopY - 5);
      ctx.lineTo(bx - 6, riverTopY - 13);
      ctx.moveTo(bx + 3, riverTopY - 5);
      ctx.lineTo(bx + 6, riverTopY - 13);
      ctx.stroke();
    }
    bIdx++;
  }

  // 5. Dòng sông xanh biếc lấp lánh phong cách Manga / Anime
  const riverGrad = ctx.createLinearGradient(0, riverTopY, 0, riverTopY + riverH);
  riverGrad.addColorStop(0, '#0284c7');
  riverGrad.addColorStop(0.45, '#38bdf8');
  riverGrad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = riverGrad;
  ctx.fillRect(0, riverTopY, 880, riverH);

  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, riverTopY);
  ctx.lineTo(880, riverTopY);
  ctx.moveTo(0, bankTopY);
  ctx.lineTo(880, bankTopY);
  ctx.stroke();

  if (!BAKE.skipWaves) drawStage2Waves(ctx);

  // 6. Bờ kè đá cuội ven sông (Manga Riverbank Stones)
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(0, bankTopY, 880, bankH);
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 1.8;
  for (let sx = 0; sx < 880; sx += 28) {
    ctx.fillStyle = (sx / 28) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(sx + 1, bankTopY + 1.5, 25, bankH - 3, 4);
    ctx.fill();
    ctx.stroke();
  }

  // 7. Nền cỏ xanh mướt và vườn rau cà chua trải dài từ hình ảnh hatake.png (giữ nguyên 100%)
  const meadowGrad = ctx.createLinearGradient(0, fieldTopY - 4, 0, 400);
  meadowGrad.addColorStop(0, '#74b816');
  meadowGrad.addColorStop(1, '#5c940d');
  ctx.fillStyle = meadowGrad;
  ctx.fillRect(0, fieldTopY - 4, 880, 400 - (fieldTopY - 4));

  if (IMG_HATAKE && IMG_HATAKE.complete && IMG_HATAKE.naturalWidth > 0) {
    const tileW = 228;
    const gardenTopY = fieldTopY - 6;
    const gardenH = 400 - gardenTopY + 6;
    for (let tx = -6; tx < 880; tx += tileW - 6) {
      // Cắt phần vườn bắp cải, cà chua, củ cải và rau xanh từ hatake.png (sy=48..216)
      ctx.drawImage(IMG_HATAKE, 4, 48, 216, 168, tx, gardenTopY, tileW, gardenH);
    }
  }
}

function drawSakuraTree(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. Thân cây hoa Anh Đào (桜) cổ thụ viền mực đen Manga
  ctx.fillStyle = '#5c3418';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.quadraticCurveTo(-15, -10, -11, -38);
  ctx.lineTo(-13, -55);
  ctx.quadraticCurveTo(-30, -64, -39, -82);
  ctx.lineTo(-31, -86);
  ctx.quadraticCurveTo(-21, -70, -10, -64);
  ctx.lineTo(-4, -98);
  ctx.lineTo(4, -98);
  ctx.lineTo(9, -56);
  ctx.quadraticCurveTo(18, -60, 26, -66);
  ctx.lineTo(30, -59);
  ctx.quadraticCurveTo(20, -51, 10, -47);
  ctx.lineTo(12, -26);
  ctx.quadraticCurveTo(16, -9, 28, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Tán hoa Anh Đào bồng bềnh viền mực đen đậm kiểu Manga
  const sakuraPuffs = [
    [-44, -76, 30], [44, -76, 30], [-58, -88, 21], [58, -88, 21],
    [-48, -110, 25], [48, -110, 25], [-28, -128, 26], [28, -128, 26],
    [0, -138, 25], [-28, -64, 24], [28, -64, 24], [0, -96, 48]
  ];

  // Vẽ viền mực đen bao quanh đám mây hoa Sakura
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 3;
  sakuraPuffs.forEach(([px, py, r]) => {
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Tô nền hồng pastel chuyển sắc mềm mại
  const canopyGrad = ctx.createRadialGradient(0, -112, 12, 0, -92, 86);
  canopyGrad.addColorStop(0, '#ffe4e6');
  canopyGrad.addColorStop(0.55, '#f9a8d4');
  canopyGrad.addColorStop(1, '#f472b6');
  ctx.fillStyle = canopyGrad;
  sakuraPuffs.forEach(([px, py, r]) => {
    ctx.beginPath();
    ctx.arc(px, py, r - 1, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Mảng sáng hồng phấn trên đỉnh tán hoa (Manga Highlight)
  ctx.fillStyle = '#fff1f2';
  [[-22, -124, 15], [4, -132, 16], [24, -122, 14], [-38, -104, 13]].forEach(([hx, hy, hr]) => {
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. Điểm xuyết các bông hoa Sakura 5 cánh nở rộ trên tán cây
  [
    [-36, -84, 5.2], [-14, -112, 5.8], [18, -116, 5.5],
    [36, -86, 5.2], [2, -82, 6.0], [-22, -68, 4.8], [24, -68, 4.8]
  ].forEach(([bx, by, br]) => {
    drawMiniBlossom(ctx, bx, by, br, '#ffffff', '#f43f5e');
  });

  ctx.restore();
}

function drawBushSimple1(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // Tán bụi cỏ xanh phong cách Manga có viền mực đen đậm & 3 lớp sáng tối
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-64, 0);
  ctx.bezierCurveTo(-74, -16, -48, -36, -24, -30);
  ctx.bezierCurveTo(-5, -46, 20, -44, 38, -28);
  ctx.bezierCurveTo(58, -28, 72, -14, 64, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lớp lá xanh tươi ở giữa
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(-24, -15, 17, Math.PI, 0, false);
  ctx.arc(4, -20, 21, Math.PI, 0, false);
  ctx.arc(30, -14, 16, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();

  // Lớp lá non bắt nắng trên đỉnh bụi cỏ
  ctx.fillStyle = '#86efac';
  ctx.beginPath();
  ctx.arc(-22, -19, 9, Math.PI, 0, false);
  ctx.arc(4, -25, 12, Math.PI, 0, false);
  ctx.arc(28, -18, 8, Math.PI, 0, false);
  ctx.fill();

  // Các ngọn cỏ nhọn vươn lên kiểu Manga
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  [[-38, -20, -44, -29], [2, -32, 0, -42], [36, -20, 43, -28]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  ctx.restore();
}

function drawFlowerBush(ctx, x, y, s = 1, variant = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // 1. Tán lá bụi hoa phong cách Manga có viền mực đen đậm & bóng đổ
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.bezierCurveTo(-66, -15, -44, -34, -20, -29);
  ctx.bezierCurveTo(-4, -43, 18, -41, 34, -27);
  ctx.bezierCurveTo(52, -27, 64, -13, 58, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lớp tán lá sáng ở giữa
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(-22, -14, 16, Math.PI, 0, false);
  ctx.arc(4, -19, 19, Math.PI, 0, false);
  ctx.arc(28, -13, 15, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();

  // Mảng highlight lá non kiểu Anime
  ctx.fillStyle = '#86efac';
  ctx.beginPath();
  ctx.arc(-20, -18, 8.5, Math.PI, 0, false);
  ctx.arc(4, -24, 10.5, Math.PI, 0, false);
  ctx.arc(26, -17, 7.5, Math.PI, 0, false);
  ctx.fill();

  // 2. Các bông hoa 5 cánh viền mực Manga nở rộ trên bụi hoa
  const palettes = [
    [['#ff7eb6', '#fde047'], ['#ffffff', '#facc15'], ['#fb7185', '#fef08a']],
    [['#facc15', '#ea580c'], ['#60a5fa', '#fef08a'], ['#ff7eb6', '#fde047']],
    [['#fb7185', '#fef08a'], ['#fde047', '#d97706'], ['#ffffff', '#facc15']]
  ];
  const pal = palettes[((variant % palettes.length) + palettes.length) % palettes.length];
  const spots = [
    [-34, -14, 6.4, pal[0]],
    [-14, -25, 7.2, pal[1]],
    [6, -17, 6.8, pal[2]],
    [22, -26, 7.0, pal[0]],
    [38, -13, 6.2, pal[1]]
  ];
  spots.forEach(([fx, fy, fr, [pCol, cCol]]) => {
    drawMiniBlossom(ctx, fx, fy, fr, pCol, cCol);
  });

  ctx.restore();
}

function drawIchibaYataiStall(ctx, x, gy, scale = 1) {
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(scale, scale);

  // Bóng đổ dưới nền đất của quầy chợ
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 118, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tấm vách gỗ phía sau quầy hàng
  ctx.fillStyle = '#4a2c11';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.4;
  ctx.fillRect(-84, -148, 168, 92);
  ctx.strokeRect(-84, -148, 168, 92);

  // Kệ gỗ tầng trên phía trong quầy trưng bày thêm nông sản
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-78, -108, 156, 7);
  ctx.strokeRect(-78, -108, 156, 7);

  // Nông sản trưng bày trên kệ tầng trên (Bí ngô Kabocha, Bắp ngô, Cà chua, Củ cải)
  // Bí ngô xanh Kabocha
  [-58, -38].forEach(px => {
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(px, -116, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(px, -116, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  // Bắp ngô vàng tươi trên kệ
  [-12, 8, 26].forEach(cx => {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(cx, -116, 7.5, 5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(cx + 4, -115, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  // Củ cải & cà chua trên kệ phải
  drawDaikonRadish(ctx, 50, -112, 0.44, true, 0.28);
  drawTomatoFruit(ctx, 66, -115, 6.8);

  // Hai cột trụ gỗ chính của quầy chợ
  ctx.fillStyle = '#5c3818';
  ctx.fillRect(-86, -152, 10, 100);
  ctx.strokeRect(-86, -152, 10, 100);
  ctx.fillRect(76, -152, 10, 100);
  ctx.strokeRect(76, -152, 10, 100);

  // Rèm Noren truyền thống Nhật Bản treo dưới mái hiên
  for (let n = 0; n < 5; n++) {
    const nx = -74 + n * 30;
    ctx.fillStyle = n % 2 === 0 ? '#fef3c7' : '#dcfce7';
    ctx.beginPath();
    ctx.roundRect(nx, -146, 26, 20, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#14532d';
    ctx.font = '900 9.5px ' + FF;
    ctx.textAlign = 'center';
    ctx.fillText(['や', 'さ', 'い', '市', '場'][n], nx + 13, -133);
  }

  // Hai chiếc đèn lồng đỏ đung đưa ở 2 bên đầu mái quầy bán rau
  [-92, 92].forEach((lx, lIdx) => {
    const swing = Math.sin(T * 3.8 + lIdx) * 1.8;
    ctx.save();
    ctx.translate(lx + swing, -130);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(-6.5, -6.5, 13, 13);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '900 8.5px ' + FF;
    ctx.textAlign = 'center';
    ctx.fillText(lIdx === 0 ? '新' : '鮮', 0, 3);
    ctx.restore();
  });

  // Mái che sọc xanh-trắng-vàng kiểu chợ rau Nhật Bản
  const topW = 158, botW = 198, roofTopY = -192, roofBotY = -146;
  const cols = 9;
  for (let cIdx = 0; cIdx < cols; cIdx++) {
    const t0 = cIdx / cols;
    const t1 = (cIdx + 1) / cols;
    const tx0 = -topW / 2 + topW * t0;
    const tx1 = -topW / 2 + topW * t1;
    const bx0 = -botW / 2 + botW * t0;
    const bx1 = -botW / 2 + botW * t1;

    ctx.fillStyle = cIdx % 2 === 0 ? '#84cc16' : '#15803d';
    ctx.beginPath();
    ctx.moveTo(tx0, roofTopY);
    ctx.lineTo(tx1, roofTopY);
    ctx.lineTo(bx1, roofBotY);
    ctx.lineTo(bx0, roofBotY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Diềm lượn sóng dưới mái hiên
    ctx.beginPath();
    ctx.arc((bx0 + bx1) / 2, roofBotY, (bx1 - bx0) / 2, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  }

  // Bảng hiệu gỗ lớn trên nóc quầy chợ: "🥬 新鮮！やさい市場 🍅"
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-78, -208, 156, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 11px ' + FF;
  ctx.textAlign = 'center';
  ctx.fillText('🥬 新鮮！やさい市場 🍅', 0, -192);

  // Mặt bàn gỗ nghiêng trưng bày các khay rau củ đa dạng
  ctx.fillStyle = '#854d0e';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-96, -34);
  ctx.lineTo(-84, -68);
  ctx.lineTo(84, -68);
  ctx.lineTo(96, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5 Khay gỗ / rổ tre đầy ắp các loại rau củ đa dạng trên mặt quầy:
  const trays = [-70, -35, 0, 35, 70];
  trays.forEach(tx => {
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(tx - 15, -65, 30, 27, 3);
    ctx.fill();
    ctx.stroke();
  });

  // Khay 1 (Trái): Củ cải trắng Daikon tươi ngon (大根)
  drawDaikonRadish(ctx, -75, -56, 0.52, true, -0.2);
  drawDaikonRadish(ctx, -64, -55, 0.54, true, 0.18);

  // Khay 2: Cà chua đỏ chín mọng (トマト) xếp tầng
  [[-41, -46], [-29, -46], [-35, -56]].forEach(([tx, ty]) => {
    drawTomatoFruit(ctx, tx, ty, 6.8);
  });

  // Khay 3 (Giữa): Bắp cải xanh (キャベツ) & Súp lơ xanh (ブロッコリー)
  [[-6, -47], [6, -47], [0, -56]].forEach(([bx, by], bIdx) => {
    ctx.fillStyle = bIdx === 2 ? '#15803d' : '#22c55e';
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.arc(bx - 1.5, by - 1.5, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Khay 4: Cà rốt cam tươi (にんじん) có lá xanh
  [[29, -48, -0.22], [36, -54, 0.1], [41, -47, 0.25]].forEach(([cx, cy, rot]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    // Lá cà rốt
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(0, -8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Củ cà rốt cam
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4.5, -6);
    ctx.lineTo(4.5, -6);
    ctx.lineTo(0, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Khay 5 (Phải): Cà tím Nhật Bản (なす) bóng mượt & Ớt chuông vàng
  [[64, -48, -0.2], [75, -48, 0.2], [70, -56, 0]].forEach(([ex, ey, rot], eIdx) => {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(rot);
    ctx.fillStyle = eIdx === 2 ? '#eab308' : '#6b21a8';
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.2, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Đài quả
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(0, -6.5, 3, 0, Math.PI * 2);
    ctx.fill();
    // Vệt bóng sáng trên quả cà tím
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-1.8, -1, 1.3, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Thân quầy gỗ bên dưới kèm bảng giá và biểu ngữ chợ rau
  ctx.fillStyle = '#5c3818';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-96, -35, 192, 35, 4);
  ctx.fill();
  ctx.stroke();

  // Các thẻ bảng giá nhỏ cắm trước từng khay rau củ (¥100 / 特価)
  [[-70, '大根 ¥100'], [-35, 'トマト'], [0, 'キャベツ'], [35, 'にんじん'], [70, 'なす ¥80']].forEach(([px, label]) => {
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#1e1410';
    ctx.lineWidth = 1.4;
    ctx.fillRect(px - 15, -39, 30, 11);
    ctx.strokeRect(px - 15, -39, 30, 11);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '900 6.5px ' + FF;
    ctx.textAlign = 'center';
    ctx.fillText(label, px, -31.5);
  });

  // Biểu ngữ vải trắng-đỏ phía trước chân quầy
  ctx.fillStyle = '#fef2f2';
  ctx.fillRect(-68, -23, 136, 17);
  ctx.strokeRect(-68, -23, 136, 17);
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 10px ' + FF;
  ctx.textAlign = 'center';
  ctx.fillText('🥕 採れたて野菜・大特売！ 🍆', 0, -11);

  // Rổ tre đựng củ cải và bí ngô đặt thêm bên cạnh chân quầy cho sinh động
  ctx.fillStyle = '#d97706';
  ctx.strokeStyle = '#1e1410';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-118, -20, 22, 20, 4);
  ctx.fill();
  ctx.stroke();
  drawDaikonRadish(ctx, -111, -24, 0.48, true, -0.2);
  drawDaikonRadish(ctx, -103, -24, 0.48, true, 0.22);

  ctx.restore();
}
