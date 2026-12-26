/* ============================================================================================
   5. ĐỘI THÁM TỬ VƯỜN RAU: POKO, HARI, KITSU, KAMO & BÁC GUMA (nhân vật gốc của dự án, vẽ hoàn toàn bằng code)
   Gốc tọa độ là chân (0,0), y âm hướng lên, đỉnh đầu khoảng -62…-68. Nét mặt (mood): normal | blink | happy | sad.
   ============================================================================================ */
const crewBob = walk => (walk ? Math.abs(Math.sin(T * 11)) * 3.8 : Math.sin(T * 3.5) * 1.2); // hats.js dùng chung để mũ nhún theo đầu
// Nét mặt theo diễn biến game: mất tim thì buồn, được xu hoặc thắng thì vui, thỉnh thoảng chớp mắt
function crewMood() {
  if (hit > 0 || mode === 'over') return 'sad';
  if (coinPulse > 0 || mode === 'win') return 'happy';
  return T % 3.6 > 3.47 ? 'blink' : 'normal';
}

// Bộ cọ dùng chung cho nhân vật và kẻ trộm (thieves.js)
const KIT = (() => {
  const INK = '#3a281f';
  // Hình khối: tô rồi viền; lw = 0 thì không viền
  const shape = (c, fill, build, lw = 3) => {
    c.beginPath(); build(c);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  };
  const oval = (x, y, a, b, r = 0) => p => p.ellipse(x, y, a, b, r, 0, 7);
  // Nét: điểm 2 số là đoạn thẳng, điểm 4 số là đường cong bậc hai
  const line = (c, pts, w = 2.4, col = INK) => {
    c.beginPath();
    pts.forEach((q, k) => (k ? (q.length === 4 ? c.quadraticCurveTo(...q) : c.lineTo(...q)) : c.moveTo(...q)));
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke();
  };
  const inside = (c, build, draw) => { c.save(); c.beginPath(); build(c); c.clip(); draw(); c.restore(); };
  return { INK, shape, oval, line, inside };
})();

const CREW = (() => {
  const { INK, shape, oval, line, inside } = KIT;
  const arm = (c, col, x, y, r) => shape(c, col, oval(x, y, 7.5, 5, r));
  const feet = (c, col, s, dx = 10, r = 6.5) => { shape(c, col, oval(-dx + s, -2, r, 5)); shape(c, col, oval(dx - s, -2, r, 5)); };

  // Hai mắt đối xứng quanh x = 0. white: có tròng trắng (mắt trên nền tối); col: màu nét khi nhắm hoặc cười
  function eyes(c, dx, y, mood, { white = false, col = INK, r = 3.4 } = {}) {
    for (const s of [-1, 1]) {
      const x = s * dx;
      if (mood === 'blink') line(c, [[x - 4, y], [x + 4, y]], 2.6, col);
      else if (mood === 'happy') line(c, [[x - 4.5, y + 2], [x, y - 5, x + 4.5, y + 2]], 2.6, col);
      else {
        if (white) shape(c, '#fff', oval(x, y, 4.2, 5.1), 0);
        shape(c, INK, oval(white ? x - s * 0.5 : x, y + (white ? 0.5 : 0), white ? 2.7 : r, white ? 3.5 : r * 1.35), 0);
        if (!white) shape(c, '#fff', oval(x + 1.1, y - 1.8, 1.25, 1.25), 0);
        if (mood === 'sad') line(c, [[x - s * 4.5, y - 9.5], [x + s * 4, y - 6.5]], 2.3, col);
      }
    }
  }
  const mouth = (c, y, mood, normal) => {
    if (mood === 'sad') line(c, [[-3.5, y + 3], [0, y - 1.5, 3.5, y + 3]], 2.2);
    else if (mood === 'happy') shape(c, '#e8505b', p => { p.moveTo(-4.5, y - 1); p.lineTo(4.5, y - 1); p.quadraticCurveTo(4, y + 6.5, 0, y + 6.5); p.quadraticCurveTo(-4, y + 6.5, -4.5, y - 1); }, 2);
    else normal();
  };
  const torso = (c, fur) => shape(c, fur, p => { p.moveTo(-17, -26); p.bezierCurveTo(-26, -4, -12, -3, 0, -3); p.bezierCurveTo(12, -3, 26, -4, 17, -26); p.closePath(); });

  // ---- Đồ nghề ----
  const lens = c => {
    c.save(); c.translate(38, -29); c.rotate(0.2);
    shape(c, '#a8703a', p => p.roundRect(-2.6, 9, 5.2, 15, 2.5), 2.4);
    shape(c, 'rgba(186,230,253,.85)', oval(0, 0, 10, 10), 3.2); line(c, [[-5, -3], [-2, -6.5, 2, -6]], 2, '#fff');
    c.restore();
  };
  const tube = c => {
    const glass = p => { p.moveTo(-4, -11); p.lineTo(4, -11); p.lineTo(4, 5); p.quadraticCurveTo(0, 11, -4, 5); p.closePath(); };
    c.save(); c.translate(36, -27); c.rotate(0.15);
    shape(c, '#e0f2fe', glass, 0); inside(c, glass, () => { c.fillStyle = '#4ade80'; c.fillRect(-5, -1, 10, 12); }); shape(c, null, glass, 2.4);
    c.restore();
  };
  const notebook = c => {
    c.save(); c.translate(-31, -20); c.rotate(-0.25);
    shape(c, '#fffdf5', p => p.roundRect(-8, -10, 16, 20, 2), 2.4); shape(c, '#0f766e', p => p.roundRect(-8, -10, 16, 5, 2), 2);
    line(c, [[-4, 0], [4, 0]], 1.6, '#94a3b8'); line(c, [[-4, 5], [2, 5]], 1.6, '#94a3b8');
    c.restore();
  };
  const megaphone = c => {
    c.save(); c.translate(-30, -27); c.rotate(-0.35);
    shape(c, '#fef3c7', p => { p.moveTo(3, -4); p.lineTo(-13, -11); p.lineTo(-13, 11); p.lineTo(3, 4); p.closePath(); }, 2.6);
    shape(c, '#e5484d', p => p.roundRect(2, -5, 7, 10, 2), 2.4);
    c.restore();
  };
  // Vợt bắt trộm: cầm ở tay phải trong các màn canh vườn, vung lên khi trả lời đúng
  const net = (c, col, swinging) => {
    const mesh = p => { p.moveTo(-11, -33); p.quadraticCurveTo(-9, -53, 3, -55); p.quadraticCurveTo(11, -48, 11, -33); p.closePath(); };
    c.save(); c.translate(29, -13);
    c.rotate(0.3 + (swinging ? Math.sin(anim * 14) * 0.6 + 0.35 : Math.sin(T * 4) * 0.06));
    line(c, [[0, 9], [0, -30]], 6); line(c, [[0, 9], [0, -30]], 2.8, '#c98f4e');
    shape(c, 'rgba(255,255,255,.6)', mesh, 0);
    inside(c, mesh, () => { for (let k = -20; k < 20; k += 6) { line(c, [[k, -30], [k + 14, -58]], 1, '#94a3b8'); line(c, [[k, -30], [k - 14, -58]], 1, '#94a3b8'); } });
    shape(c, null, mesh, 2.4);
    shape(c, col, oval(0, -33, 12, 3.6), 2.6);
    c.restore();
  };

  // ---- Nhân vật: nhận { step: nhịp chân, mood, armed: đang cầm vợt } ----
  function poko(c, { step, mood, armed }) { // tanuki, thám tử trưởng
    const fur = '#a98467', dark = '#5f4636';
    feet(c, fur, step, 9); torso(c, fur);
    shape(c, '#c98f4e', p => { p.moveTo(-17, -27); p.quadraticCurveTo(-28, -14, -25, -5); p.quadraticCurveTo(0, 1, 25, -5); p.quadraticCurveTo(28, -14, 17, -27); p.closePath(); }, 2.8);
    line(c, [[0, -22], [0, -3]], 2.2); shape(c, dark, oval(5, -8, 1.6, 1.6), 0);
    shape(c, '#dba765', p => { p.moveTo(-19, -28); p.quadraticCurveTo(-29, -19, -27, -13); p.quadraticCurveTo(-12, -9, -1, -17); p.quadraticCurveTo(12, -9, 27, -13); p.quadraticCurveTo(29, -19, 19, -28); p.closePath(); }, 2.6);
    arm(c, fur, -26, -12, -0.5);
    shape(c, dark, oval(-21, -61, 7.5, 7.5)); shape(c, dark, oval(21, -61, 7.5, 7.5));
    const head = p => { p.moveTo(0, -67); p.bezierCurveTo(24, -67, 33, -50, 35, -38); p.bezierCurveTo(32, -24, 16, -21, 0, -21); p.bezierCurveTo(-16, -21, -32, -24, -35, -38); p.bezierCurveTo(-33, -50, -24, -67, 0, -67); };
    shape(c, '#b8926f', head, 0);
    inside(c, head, () => { for (const s of [-1, 1]) shape(c, dark, oval(s * 15, -41, 12, 8.5, s * 0.5), 0); shape(c, '#f7ead7', oval(0, -29, 13, 10), 0); });
    shape(c, null, head);
    eyes(c, 13, -43, mood, { white: true, col: mood === 'sad' ? INK : '#fff' });
    shape(c, INK, oval(0, -36, 3.6, 2.6), 0);
    mouth(c, -30, mood, () => { line(c, [[-5, -30], [-2, -27, 0, -31]], 2.2); line(c, [[5, -30], [2, -27, 0, -31]], 2.2); });
    if (!armed) lens(c);
    return () => arm(c, fur, 32, -12, 0.3);
  }

  function hari(c, { step, mood, armed }) { // nhím, giám định viên
    const skin = '#fbe7cf';
    shape(c, '#8a6a55', p => {
      const n = 13;
      for (let k = 0; k <= n; k++) {
        const a = Math.PI * (1.12 - 1.24 * k / n), b = a - 0.62 * Math.PI / n;
        p[k ? 'lineTo' : 'moveTo'](Math.cos(a) * 39, -30 - Math.sin(a) * 37);
        if (k < n) p.lineTo(Math.cos(b) * 30, -30 - Math.sin(b) * 29);
      }
      p.lineTo(26, -4); p.lineTo(-26, -4); p.closePath();
    });
    feet(c, '#f3d9bd', step);
    shape(c, skin, p => { p.moveTo(0, -46); p.quadraticCurveTo(12, -57, 23, -44); p.bezierCurveTo(29, -30, 25, -5, 0, -5); p.bezierCurveTo(-25, -5, -29, -30, -23, -44); p.quadraticCurveTo(-12, -57, 0, -46); });
    for (const s of [-1, 1]) shape(c, 'rgba(251,113,133,.55)', oval(s * 18.5, -27.5, 4.2, 2.8), 0);
    eyes(c, 12, -34, mood);
    shape(c, INK, oval(0, -30, 3.4, 2.7), 0);
    mouth(c, -24.5, mood, () => line(c, [[-3, -24], [0, -21.5, 3, -24]], 2.2));
    shape(c, '#ffffff', p => { p.moveTo(-23, -19); p.quadraticCurveTo(-10, -13, 0, -15); p.quadraticCurveTo(10, -13, 23, -19); p.quadraticCurveTo(25, -6, 18, -4); p.quadraticCurveTo(0, 0, -18, -4); p.quadraticCurveTo(-25, -6, -23, -19); }, 2.6);
    line(c, [[0, -15], [0, -3]], 2.2); shape(c, '#38bdf8', p => p.roundRect(7, -11, 8, 5, 1.5), 1.8);
    if (!armed) tube(c);
    arm(c, skin, -28, -15, 0.3);
    return () => arm(c, skin, 29, -14, -0.5);
  }

  function kitsu(c, { step, mood }) { // cáo, điều tra viên
    const fur = '#f5893b', cream = '#fff7ed';
    c.save(); c.translate(14, -14); c.rotate(Math.sin(T * 3) * 0.07); c.translate(-14, 14);
    shape(c, fur, p => { p.moveTo(12, -10); p.bezierCurveTo(30, 0, 48, -14, 42, -34); p.bezierCurveTo(34, -34, 26, -24, 14, -20); p.closePath(); });
    shape(c, cream, p => { p.moveTo(43, -34); p.quadraticCurveTo(46, -26, 42, -18); p.quadraticCurveTo(36, -20, 32, -28); p.quadraticCurveTo(37, -34, 43, -34); }, 2.4);
    c.restore();
    feet(c, fur, step, 9); torso(c, fur);
    shape(c, '#4d7c5b', p => { p.moveTo(-17, -26); p.quadraticCurveTo(-24, -10, -19, -5); p.quadraticCurveTo(0, 0, 19, -5); p.quadraticCurveTo(24, -10, 17, -26); p.closePath(); }, 2.8);
    shape(c, '#fffdf5', p => { p.moveTo(-7, -24); p.lineTo(7, -24); p.lineTo(0, -9); p.closePath(); }, 2.2); line(c, [[0, -9], [0, -3]], 2.2);
    shape(c, '#fde047', oval(-11, -13, 3.2, 3.2), 1.8);
    notebook(c); arm(c, fur, -24, -14, -0.5);
    for (const s of [-1, 1]) {
      shape(c, fur, p => { p.moveTo(s * 6, -58); p.lineTo(s * 25, -84); p.quadraticCurveTo(s * 33, -66, s * 28, -48); p.closePath(); });
      shape(c, '#6b3a22', p => { p.moveTo(s * 15, -61); p.lineTo(s * 24, -74); p.quadraticCurveTo(s * 28, -64, s * 25, -56); p.closePath(); }, 0);
    }
    const head = p => { p.moveTo(0, -63); p.bezierCurveTo(22, -63, 32, -52, 35, -40); p.quadraticCurveTo(18, -22, 0, -20); p.quadraticCurveTo(-18, -22, -35, -40); p.bezierCurveTo(-32, -52, -22, -63, 0, -63); };
    shape(c, fur, head, 0);
    inside(c, head, () => { c.fillStyle = cream; c.beginPath(); c.moveTo(-40, -38); c.quadraticCurveTo(-12, -44, 0, -30); c.quadraticCurveTo(12, -44, 40, -38); c.lineTo(20, -10); c.lineTo(-20, -10); c.fill(); });
    shape(c, null, head);
    eyes(c, 14, -43, mood, { r: 3.1 });
    shape(c, INK, oval(0, -31, 3.2, 2.4), 0);
    mouth(c, -27, mood, () => line(c, [[-1, -28], [3, -24, 8, -28]], 2.2));
    return () => arm(c, fur, 26, -13, 0.4);
  }

  function kamo(c, { step, mood }) { // vịt trời, tuần tra
    const wing = '#b58a63';
    shape(c, '#fb923c', oval(-9 + step, -1, 9, 4)); shape(c, '#fb923c', oval(9 - step, -1, 9, 4));
    shape(c, wing, p => { p.moveTo(-20, -30); p.bezierCurveTo(-32, -4, -14, -3, 4, -3); p.bezierCurveTo(24, -3, 30, -10, 42, -28); p.quadraticCurveTo(30, -26, 22, -30); p.closePath(); });
    shape(c, '#f97316', p => { p.moveTo(-22, -27); p.quadraticCurveTo(0, -15, 18, -26); p.quadraticCurveTo(22, -14, 12, -7); p.quadraticCurveTo(-6, -4, -21, -9); p.quadraticCurveTo(-27, -16, -22, -27); }, 2.6);
    line(c, [[-22, -14], [-4, -9, 15, -14]], 3, '#fef9c3');
    shape(c, '#fff', p => { p.moveTo(-22, -34); p.quadraticCurveTo(0, -20, 22, -34); p.lineTo(21, -28); p.quadraticCurveTo(0, -14, -22, -27); p.closePath(); }, 2.4);
    line(c, [[0, -68], [-2, -76, 5, -78]], 3);
    shape(c, '#1f8f6b', oval(0, -48, 26, 20.5)); shape(c, 'rgba(255,255,255,.28)', oval(-13, -60, 6, 3, -0.5), 0);
    eyes(c, 13, -50, mood, { white: true, col: mood === 'sad' ? INK : '#fff' });
    if (mood === 'happy') shape(c, '#e8505b', p => { p.moveTo(-8, -40); p.quadraticCurveTo(0, -27, 8, -40); p.closePath(); }, 2.4); // mỏ há ra
    shape(c, '#fbbf24', p => { p.moveTo(-10, -43); p.quadraticCurveTo(0, -51, 10, -43); p.quadraticCurveTo(13, -37, 0, -36); p.quadraticCurveTo(-13, -37, -10, -43); }, 2.6);
    line(c, mood === 'sad' ? [[-8, -39], [0, -43, 8, -39]] : [[-9, -41], [0, -43, 9, -41]], 1.8);
    megaphone(c); arm(c, wing, -22, -17, -0.6);
    return () => arm(c, wing, 27, -14, 0.3);
  }

  function guma(c, { step, mood }) { // gấu, chủ chợ đến thu mua
    const fur = '#7d5a42';
    feet(c, '#6f4e37', step, 13, 8);
    shape(c, fur, oval(0, -21, 27, 19));
    shape(c, '#0f766e', p => { p.moveTo(-15, -30); p.lineTo(15, -30); p.lineTo(19, -5); p.quadraticCurveTo(0, 0, -19, -5); p.closePath(); }, 2.6);
    shape(c, '#fef3c7', p => p.roundRect(-8, -18, 16, 10, 3), 2);
    shape(c, fur, oval(-22, -69, 8.5, 8.5)); shape(c, fur, oval(22, -69, 8.5, 8.5)); shape(c, fur, oval(0, -50, 33, 24));
    shape(c, '#ecd3b0', oval(0, -42, 14, 10), 2.4); shape(c, INK, oval(0, -46, 4.4, 3), 0); line(c, [[-5, -40], [0, -35, 5, -40]], 2.2);
    eyes(c, 17, -53, mood === 'blink' ? 'blink' : 'happy');
    shape(c, '#fff', p => { p.moveTo(-26, -63); p.quadraticCurveTo(0, -76, 26, -63); p.lineTo(24, -57); p.quadraticCurveTo(0, -69, -24, -57); p.closePath(); }, 2.4); shape(c, '#e5484d', oval(0, -66.5, 3, 3), 0);
    arm(c, fur, -29, -22, 0.6);
    return () => arm(c, fur, 29, -22, -0.6);
  }

  return { shape, line, net, draw: { poko, hari, kitsu, kamo, guma } };
})();

const CREW_NET_COLOR = { poko: '#38bdf8', hari: '#a78bfa', kitsu: '#f43f5e', kamo: '#facc15' };
function drawSelectedCharRaw(ctx, charKey, x, y, walk, jump, scale, showWeapon) {
  const key = CHAR_INFO[charKey] ? charKey : 'poko';
  const bob = crewBob(walk);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(0, 3, 24, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -bob);
  const rightArm = CREW.draw[key](ctx, { step: walk ? Math.sin(T * 11) * 4.5 : 0, mood: crewMood(), armed: showWeapon });
  if (showWeapon) CREW.net(ctx, CREW_NET_COLOR[key], mode === 'anim');
  rightArm(); // tay phải vẽ sau cùng để nắm lấy cán vợt hoặc đồ nghề
  ctx.restore();
  drawWornHat(ctx, key, x, y, walk, scale);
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


// Bác Guma (chủ chợ), dùng trong cảnh thu mua cuối màn
function drawBuyer(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(0, -Math.abs(Math.sin(T * 10)) * 2.5);
  CREW.draw.guma(ctx, { step: 0, mood: crewMood() })();
  ctx.restore();
}

// Vẽ cảnh Bác Guma chạy xe tải đến thu mua cà chua và củ cải từ vườn của nhân vật chính ở cuối game
function drawBuyerScene(ctx, gy, animTime, targetStopX = 520, gardenX = 122) {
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
  ctx.fillText('グマ青果🍅', 21, -23);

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

  // Đang chạy thì ngồi trong buồng lái, tới nơi thì xuống xe đứng chào
  if (driveProg < 0.98) drawBuyer(ctx, -14, -27, 0.86);
  else drawBuyer(ctx, -118, -2, 0.98);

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
      ? '🧺 グマおじ：畑のトマトと大根、ぜんぶ買い取ります〜！'
      : '🧺 まいどあり〜！立派なトマトと大根ですね！💰✨';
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
