/* ============================================================================================
   BĂNG TRỘM RAU & HIỆN TRƯỜNG VỤ ÁN (hình gốc của dự án, vẽ bằng code, dùng bộ cọ KIT ở characters.js)
   Gốc tọa độ là chân (0,0). Kẻ trộm quay mặt sang trái. mood: sneak | caught | gloat
   ============================================================================================ */
const THIEF_TYPES = ['uribo', 'moguta', 'kasuke'];
const CLUE_TYPES = ['kakashi', 'tracks', 'basket', 'crate'];

const THIEVES = (() => {
  const { INK, shape, oval, line, inside } = KIT;
  const CLOTH = '#0f766e', SWIRL = '#ccfbf1';

  // Hoa văn dây leo trên tấm vải bọc; mảnh vải này cũng là manh mối trong thùng gỗ
  const swirl = (c, x, y, r) => {
    c.beginPath(); c.arc(x, y, r, .4, 5.2); c.strokeStyle = SWIRL; c.lineWidth = 1.8; c.lineCap = 'round'; c.stroke();
  };
  const bundle = (c, x, y, r = 14) => {
    shape(c, CLOTH, oval(x - 5, y - r - 2, 6, 3.6, -.6), 2.4);
    shape(c, CLOTH, oval(x + 5, y - r - 2, 6, 3.6, .6), 2.4);
    shape(c, CLOTH, oval(x, y, r, r * .92), 2.8);
    swirl(c, x - 5, y - 3, 3.4); swirl(c, x + 5, y + 4, 3.4);
  };
  const eye = (c, x, y, mood, r = 3) => {
    if (mood === 'caught') { line(c, [[x - 3, y - 3], [x + 2, y], [x - 3, y + 3]], 2.2); return; }
    if (mood === 'gloat') { line(c, [[x - 3.5, y + 1], [x, y - 4, x + 3.5, y + 1]], 2.2); return; }
    shape(c, INK, oval(x, y, r, r * 1.2), 0);
    shape(c, '#fff', oval(x - 1, y - 1.3, 1, 1), 0);
  };
  const sweat = (c, x, y) => shape(c, '#7dd3fc', p => { p.moveTo(x, y - 6); p.quadraticCurveTo(x + 5, y + 2, x, y + 3); p.quadraticCurveTo(x - 5, y + 2, x, y - 6); }, 1.6);

  // Uribo: heo rừng con, lưng sọc dưa, ngậm củ cải
  const uribo = (c, step, mood) => {
    const fur = '#b07a4b', body = oval(4, -21, 25, 17);
    [[-10, step], [-2, -step], [14, step], [21, -step]].forEach(([x, s]) => shape(c, '#7a4f2e', oval(x + s * .5, -3, 4.5, 5), 2.4));
    line(c, [[28, -24], [35, -30, 33, -22]], 2.6);
    shape(c, fur, body, 0);
    inside(c, body, () => {
      [-37, -30, -23].forEach((y, k) => line(c, [[-4 + k * 2, y + 5], [14, y - 3, 34, y + 6]], 3.4, '#f6dfb4'));
      shape(c, '#e8c79a', oval(2, -4, 22, 7), 0);
    });
    shape(c, null, body);
    bundle(c, 17, -46, 12);
    shape(c, fur, oval(-15, -26, 15, 14));
    shape(c, fur, p => { p.moveTo(-11, -37); p.quadraticCurveTo(-7, -51, -1, -36); });
    shape(c, fur, p => { p.moveTo(-23, -36); p.quadraticCurveTo(-25, -49, -15, -40); });
    // củ cải ngậm ngang miệng
    if (mood !== 'caught') {
      [-.75, -.1, .5].forEach(r => { c.save(); c.translate(-33, -10); c.rotate(r); shape(c, '#65a30d', oval(-9, 0, 9, 3.4), 2); c.restore(); });
      shape(c, '#fdfdf8', p => { p.moveTo(-34, -15); p.bezierCurveTo(-24, -20, -8, -16, 1, -8); p.bezierCurveTo(-6, -3, -24, -1, -34, -5); p.quadraticCurveTo(-38, -10, -34, -15); }, 2.4);
      line(c, [[-25, -13], [-21, -13]], 1.4, '#cbd5c0'); line(c, [[-19, -8], [-15, -8]], 1.4, '#cbd5c0');
    }
    shape(c, '#f0a08a', oval(-28, -23, 6.5, 6), 2.6);
    shape(c, INK, oval(-30, -23, 1.2, 1.9), 0); shape(c, INK, oval(-26.5, -23, 1.2, 1.9), 0);
    eye(c, -17, -30, mood);
    if (mood === 'caught') shape(c, INK, oval(-20, -15, 3.2, 3.6), 0);
  };

  // Moguta: chuột chũi xám xanh, mũ thợ mỏ có đèn, chui lên từ ụ đất
  const moguta = (c, step, mood, flying) => {
    const fur = '#6b7a90', up = flying ? 0 : Math.abs(step) * .6;
    bundle(c, 20, -36, 13);
    shape(c, fur, p => { p.moveTo(-20, 0); p.bezierCurveTo(-26, -34 - up, -14, -48 - up, 0, -48 - up); p.bezierCurveTo(16, -48 - up, 24, -32 - up, 20, 0); p.closePath(); });
    shape(c, '#d9dee7', oval(-3, -11, 11, 9), 0);
    shape(c, '#f4b6b0', oval(-14, -25 - up, 8, 5.5, -.15), 2.4);
    shape(c, '#e4677a', oval(-21, -26.5 - up, 3.4, 3), 2);
    eye(c, -7, -33 - up, mood, 2.3); eye(c, 6, -33 - up, mood, 2.3);
    if (mood === 'gloat') line(c, [[-10, -19 - up], [-5, -15 - up, 1, -20 - up]], 2.2);
    // mũ và đèn
    shape(c, '#f59e0b', p => { p.moveTo(-17, -40 - up); p.quadraticCurveTo(-13, -60 - up, 2, -59 - up); p.quadraticCurveTo(16, -57 - up, 17, -40 - up); p.closePath(); });
    line(c, [[-21, -40 - up], [20, -40 - up]], 4);
    shape(c, '#fffbe0', oval(-9, -49 - up, 5, 5), 2.4);
    if (!flying) { c.save(); c.globalAlpha = .22; shape(c, '#fde68a', p => { p.moveTo(-14, -51 - up); p.lineTo(-52, -60); p.lineTo(-52, -30); p.lineTo(-14, -46 - up); }, 0); c.restore(); }
    // vuốt đào đất
    [[-19, -10, .3], [15, -9, -.3]].forEach(([x, y, r]) => {
      shape(c, '#f4b6b0', oval(x, y, 7, 6, r), 2.4);
      [-4, 0, 4].forEach(d => line(c, [[x + d, y + 3], [x + d - 1, y + 7]], 2, '#fff7ed'));
    });
    if (!flying) {
      shape(c, '#6b3f1d', p => { p.moveTo(-34, 4); p.quadraticCurveTo(-24, -9, -12, -3); p.quadraticCurveTo(0, -10, 12, -3); p.quadraticCurveTo(25, -9, 34, 4); p.closePath(); }, 2.4);
      [[-20, 0], [2, -2], [21, 0]].forEach(([x, y]) => shape(c, '#8f5a2d', oval(x, y, 3, 1.8), 0));
    }
  };

  // Kasuke: quạ trùm khăn chấm bi
  const kasuke = (c, step, mood, flying) => {
    const coat = '#34406b';
    [[-6, step], [6, -step]].forEach(([x, s]) => { line(c, [[x, -10], [x + s * .5, -1]], 2.8, '#d97706'); line(c, [[x - 6 + s * .5, 0], [x + 3 + s * .5, 0]], 2.8, '#d97706'); });
    shape(c, '#28325a', p => { p.moveTo(14, -22); p.lineTo(36, -20); p.lineTo(31, -14); p.lineTo(34, -9); p.lineTo(12, -10); p.closePath(); });
    bundle(c, 21, -40, 12);
    shape(c, coat, oval(0, -26, 21, 19));
    shape(c, '#8a97c4', oval(-7, -17, 11, 9), 0);
    // cánh: vỗ khi bị hất bay
    const w = flying ? -1.1 : Math.sin(T * 10) * .12;
    c.save(); c.translate(6, -27); c.rotate(w);
    shape(c, '#28325a', p => { p.moveTo(-6, -4); p.quadraticCurveTo(14, -8, 20, 8); p.lineTo(12, 7); p.lineTo(9, 12); p.lineTo(3, 8); p.quadraticCurveTo(-6, 8, -6, -4); }, 2.6);
    c.restore();
    // khăn trùm đầu
    const hood = p => { p.moveTo(-20, -27); p.bezierCurveTo(-24, -52, 8, -56, 17, -36); p.quadraticCurveTo(4, -40, -1, -24); p.quadraticCurveTo(-8, -40, -20, -27); p.closePath(); };
    shape(c, '#fff', hood, 0);
    inside(c, hood, () => [[-14, -39], [-5, -45], [5, -45], [12, -39], [2, -36]].forEach(([x, y]) => shape(c, '#60a5fa', oval(x, y, 2, 2), 0)));
    shape(c, null, hood, 2.8);
    shape(c, '#fff', oval(-6, -20, 5, 3, .5), 2.2);
    shape(c, '#fff', oval(-10, -31, 5, 5), 0);
    eye(c, -11, -31, mood, 2.6);
    const open = mood === 'caught' ? 6 : mood === 'gloat' ? 3 : 0;
    shape(c, '#fbbf24', p => { p.moveTo(-16, -30); p.quadraticCurveTo(-29, -31, -37, -24 - open); p.lineTo(-17, -24); p.closePath(); }, 2.4);
    shape(c, '#d97706', p => { p.moveTo(-17, -24); p.lineTo(-33, -22 + open); p.quadraticCurveTo(-24, -17 + open, -15, -20); p.closePath(); }, 2.2);
  };
  return { uribo, moguta, kasuke, bundle, swirl, sweat, CLOTH };
})();

function drawVeggieThief(ctx, x, gy, thiefType, flyProg = 0, stealProg = 0) {
  const flying = flyProg > 0, mood = flying ? 'caught' : stealProg > 0 ? 'gloat' : 'sneak';
  ctx.save();
  if (flying) {
    ctx.translate(x + flyProg * 280, gy - Math.sin(flyProg * Math.PI * .85) * 240 - flyProg * 90);
    ctx.translate(0, -24); ctx.rotate(flyProg * 14); ctx.translate(0, 24);
  } else {
    ctx.translate(x, gy);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(2, 4, 27, 6, 0, 0, 7); ctx.fill();
    if (thiefType !== 'moguta') ctx.translate(0, -Math.abs(Math.sin(T * 9)) * 4);
  }
  ctx.scale(1.12, 1.12);
  (THIEVES[thiefType] || THIEVES.uribo)(ctx, flying ? 0 : Math.sin(T * 10) * 4, mood, flying);
  if (flying) THIEVES.sweat(ctx, -30, -46);
  ctx.restore();
}

/* Dấu vết trên đường ở Màn 1 (phần 2, 3). done = đã trả lời đúng: manh mối được tìm ra */
const CLUES = (() => {
  const { INK, shape, oval, line, inside } = KIT;
  const STRAW = '#e9c46a', WOOD = '#c98d4f', WOOD_D = '#a56a33';
  const box = (x, y, w, h, r = 3) => p => p.roundRect(x, y, w, h, r);
  const tomato = (c, x, y, r = 6) => { shape(c, '#ef4444', oval(x, y, r, r * .92), 2.2); line(c, [[x - 3, y - r + 1], [x, y - r + 3], [x + 3, y - r + 1]], 2.2, '#15803d'); };
  const carrot = (c, x, y, rot) => {
    c.save(); c.translate(x, y); c.rotate(rot);
    line(c, [[0, -8], [-3, -15]], 2.6, '#16a34a'); line(c, [[0, -8], [3, -15]], 2.6, '#16a34a');
    shape(c, '#fb923c', p => { p.moveTo(-5, -8); p.quadraticCurveTo(0, -11, 5, -8); p.lineTo(0, 11); p.closePath(); }, 2.2);
    c.restore();
  };

  // Bù nhìn rơm: đang quay lưng ủ rũ, tìm ra manh mối thì quay lại giơ tay chào
  const kakashi = (c, done) => {
    const wave = done ? Math.sin(T * 6) * .18 : 0;
    shape(c, WOOD_D, box(-3, -34, 6, 34, 2), 2.4);
    const hand = (x, r) => {
      c.save(); c.translate(x, -36); c.rotate(r);
      [-4, 0, 4].forEach(d => line(c, [[Math.sign(x) * 17, 0], [Math.sign(x) * 25, d]], 2.4, '#b8892f'));
      shape(c, '#3b82a6', box(x > 0 ? -4 : -18, -6, 22, 12, 4), 2.4);
      c.restore();
    };
    hand(-8, done ? .25 : -.2); hand(8, done ? -.95 + wave : .2);
    shape(c, '#3b82a6', p => { p.moveTo(-13, -43); p.lineTo(13, -43); p.lineTo(16, -14); p.lineTo(-16, -14); p.closePath(); });
    if (done) line(c, [[-7, -43], [0, -31], [7, -43]], 2.4, '#e0f2fe');
    else shape(c, '#e0f2fe', box(-6, -33, 12, 9, 2), 2);
    [-11, -4, 4, 11].forEach(x => line(c, [[x, -14], [x + x * .15, -8]], 2.4, '#b8892f'));
    c.save(); c.translate(0, -43); c.rotate(done ? 0 : .14);
    shape(c, '#f8ead0', oval(0, -11, 13, 12));
    if (done) {
      line(c, [[-8, -7], [-5, -11, -2, -7]], 2.2); line(c, [[2, -7], [5, -11, 8, -7]], 2.2);
      line(c, [[-3.5, -4], [0, -1, 3.5, -4]], 2.2);
      shape(c, '#fda4af', oval(-9, -4.5, 2.2, 1.4), 0); shape(c, '#fda4af', oval(9, -4.5, 2.2, 1.4), 0);
    }
    shape(c, STRAW, p => { p.moveTo(-22, -15); p.quadraticCurveTo(-8, -20, 0, -33); p.quadraticCurveTo(8, -20, 22, -15); p.quadraticCurveTo(0, -10, -22, -15); });
    line(c, [[-10, -18], [0, -15, 10, -18]], 2.4, '#c2410c');
    c.restore();
  };

  // Ụ đất có dấu chân: thành biển đánh dấu hiện trường
  const tracks = (c, done) => {
    shape(c, '#8a5429', p => { p.moveTo(-32, 0); p.bezierCurveTo(-24, -26, 20, -30, 32, 0); p.closePath(); });
    [[-15, -8, -.3], [1, -14, .1], [16, -8, .4]].forEach(([x, y, r]) => {
      c.save(); c.translate(x, y); c.rotate(r);
      shape(c, '#4a2711', oval(0, 0, 3.6, 3), 0);
      [[-4, -4], [0, -5.6], [4, -4]].forEach(([a, b]) => shape(c, '#4a2711', oval(a, b, 1.5, 1.9), 0));
      c.restore();
    });
    if (!done) return;
    shape(c, '#facc15', p => { p.moveTo(-13, -18); p.lineTo(-8, -46); p.lineTo(12, -46); p.lineTo(17, -18); p.closePath(); });
    shape(c, null, oval(0, -35, 5.5, 5.5), 2.6); line(c, [[4, -31], [9, -25]], 3.2);
  };

  // Giỏ rau bị lật: dựng lại, đầy rau
  const basket = (c, done) => {
    const weave = () => {
      const b = p => { p.moveTo(-20, -24); p.lineTo(20, -24); p.lineTo(15, 0); p.lineTo(-15, 0); p.closePath(); };
      shape(c, '#d9a35b', b, 0);
      inside(c, b, () => {
        [-17, -10].forEach(y => line(c, [[-22, y], [22, y]], 2, '#a56a33'));
        [-12, -4, 4, 12].forEach(x => line(c, [[x, -24], [x * .8, 0]], 2, '#a56a33'));
      });
      shape(c, null, b);
      shape(c, '#c98d4f', box(-23, -28, 46, 7, 3), 2.6);
    };
    if (done) {
      c.beginPath(); c.arc(0, -26, 20, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 6.5; c.stroke(); c.strokeStyle = '#c98d4f'; c.lineWidth = 2.6; c.stroke();
      carrot(c, -11, -34, -.35); carrot(c, 12, -33, .4); tomato(c, -4, -31, 7); tomato(c, 6, -30, 6);
      weave();
    } else {
      c.save(); c.translate(12, -22); c.rotate(-1.75); c.translate(0, 12); weave(); c.restore();
      tomato(c, -22, -6); carrot(c, -34, -6, 1.3); tomato(c, 30, -5, 5);
    }
  };

  // Thùng gỗ niêm phong: bật nắp, lộ mảnh vải bọc của băng trộm
  const crate = (c, done) => {
    if (done) {
      c.save(); c.translate(17, -33); c.rotate(-.95); shape(c, WOOD, box(0, -4, 42, 8), 2.8); c.restore();
      c.save(); c.translate(-5, -40 + Math.sin(T * 4) * 1.5); c.rotate(-.12);
      const rag = p => { p.moveTo(-12, -11); p.lineTo(11, -13); p.lineTo(13, 6); p.lineTo(7, 2); p.lineTo(3, 9); p.lineTo(-4, 3); p.lineTo(-11, 9); p.closePath(); };
      shape(c, THIEVES.CLOTH, rag, 2.6); THIEVES.swirl(c, -4, -4, 3.4); THIEVES.swirl(c, 6, -5, 3);
      c.restore();
    }
    shape(c, WOOD, box(-23, -34, 46, 34));
    [-23, -12].forEach(y => line(c, [[-22, y], [22, y]], 2, WOOD_D));
    shape(c, WOOD_D, box(-23, -34, 7, 34, 2), 2.4); shape(c, WOOD_D, box(16, -34, 7, 34, 2), 2.4);
    if (!done) {
      shape(c, WOOD, box(-26, -41, 52, 9), 2.8);
      shape(c, '#fff7ed', box(-6, -43, 12, 27, 2), 2.2);
      shape(c, '#dc2626', oval(0, -26, 4.2, 4.2), 0);
    }
  };
  return { kakashi, tracks, basket, crate };
})();

function drawClue(ctx, x, gy, type, done = false) {
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(1.08, 1.08);
  (CLUES[type] || CLUES.crate)(ctx, done);
  ctx.restore();
}
