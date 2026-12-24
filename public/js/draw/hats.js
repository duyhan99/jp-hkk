/* ============================================================================================
   PHỤ KIỆN ĐỘI ĐẦU (mua bằng xu ở Cửa hàng, xem daily.js). Tất cả là hình tự vẽ.
   Mỗi hàm vẽ quanh gốc (0,0) = đỉnh đầu nhân vật; cao tối đa ~26 để không bị cắt ở ô xem trước.
   ============================================================================================ */
const HATS = [
  { id: 'leaf', name: 'Mầm non', price: 30, draw: ctx => {
    hatPath(ctx, '#86efac', p => { p.moveTo(0, 2); p.quadraticCurveTo(-3, -8, 0, -12); p.quadraticCurveTo(-17, -10, -16, -23); p.quadraticCurveTo(-3, -24, 0, -12); p.quadraticCurveTo(3, -25, 17, -23); p.quadraticCurveTo(17, -10, 0, -12); });
  } },
  { id: 'sakura', name: 'Hoa anh đào', price: 60, draw: ctx => {
    ctx.translate(17, 1);
    for (let k = 0; k < 5; k++) { ctx.save(); ctx.rotate((k * Math.PI * 2) / 5); hatPath(ctx, '#fbcfe8', p => p.ellipse(0, -7.5, 5.2, 6.5, 0, 0, 7)); ctx.restore(); }
    hatPath(ctx, '#fde047', p => p.arc(0, 0, 3.6, 0, 7));
  } },
  { id: 'bow', name: 'Nơ đỏ', price: 90, draw: ctx => {
    ctx.translate(0, -3);
    hatPath(ctx, '#fb7185', p => { p.moveTo(0, 0); p.quadraticCurveTo(-10, -14, -20, -9); p.quadraticCurveTo(-23, 1, -19, 9); p.quadraticCurveTo(-9, 11, 0, 0); p.quadraticCurveTo(10, -14, 20, -9); p.quadraticCurveTo(23, 1, 19, 9); p.quadraticCurveTo(9, 11, 0, 0); });
    hatPath(ctx, '#e11d48', p => p.ellipse(0, 0, 5, 6, 0, 0, 7));
  } },
  { id: 'straw', name: 'Mũ rơm', price: 120, draw: ctx => {
    hatPath(ctx, '#fcd34d', p => p.ellipse(0, 4, 33, 7.5, 0, 0, 7));
    hatPath(ctx, '#fde68a', p => { p.moveTo(-18, 3); p.quadraticCurveTo(-18, -20, 0, -20); p.quadraticCurveTo(18, -20, 18, 3); p.quadraticCurveTo(0, 8, -18, 3); });
    hatPath(ctx, '#ef4444', p => { p.moveTo(-18, 3); p.lineTo(-17.5, -5); p.quadraticCurveTo(0, 0, 17.5, -5); p.lineTo(18, 3); p.quadraticCurveTo(0, 8, -18, 3); });
  } },
  { id: 'party', name: 'Mũ sinh nhật', price: 150, draw: ctx => {
    hatPath(ctx, '#7dd3fc', p => { p.moveTo(-14, 3); p.lineTo(0, -21); p.lineTo(14, 3); p.quadraticCurveTo(0, 8, -14, 3); });
    for (const [x, y, col] of [[-5, -2, '#fde047'], [4, -8, '#fb7185'], [6, 1, '#fff']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 2.3, 0, 7); ctx.fill(); }
    hatPath(ctx, '#fde047', p => p.arc(0, -21, 4, 0, 7));
  } },
  { id: 'detective', name: 'Mũ thám tử', price: 180, draw: ctx => {
    const crown = p => { p.moveTo(-23, 4); p.quadraticCurveTo(-24, -19, 0, -20); p.quadraticCurveTo(24, -19, 23, 4); p.quadraticCurveTo(0, 9, -23, 4); };
    hatPath(ctx, '#b98549', crown);
    ctx.save(); ctx.beginPath(); crown(ctx); ctx.clip(); ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2;
    for (const x of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(x, -22); ctx.lineTo(x * 1.3, 8); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-26, -7); ctx.quadraticCurveTo(0, -3, 26, -7); ctx.stroke(); ctx.restore();
    ctx.beginPath(); crown(ctx); ctx.strokeStyle = '#3a281f'; ctx.lineWidth = 2.8; ctx.stroke();
    hatPath(ctx, '#a06d36', p => { p.moveTo(-20, 3); p.quadraticCurveTo(0, 10, 20, 3); p.quadraticCurveTo(14, 13, 0, 13); p.quadraticCurveTo(-14, 13, -20, 3); });
    hatPath(ctx, '#e5484d', p => { p.moveTo(0, -20); p.lineTo(-9, -25); p.lineTo(-8, -16); p.closePath(); p.moveTo(0, -20); p.lineTo(9, -25); p.lineTo(8, -16); p.closePath(); });
  } },
  { id: 'chef', name: 'Mũ đầu bếp', price: 200, draw: ctx => {
    hatPath(ctx, '#ffffff', p => { p.moveTo(-14, -5); p.bezierCurveTo(-28, -8, -24, -23, -12, -20); p.bezierCurveTo(-8, -28, 8, -28, 12, -20); p.bezierCurveTo(24, -23, 28, -8, 14, -5); p.closePath(); });
    hatPath(ctx, '#f1f5f9', p => { p.moveTo(-15, -6); p.quadraticCurveTo(0, -2, 15, -6); p.lineTo(15, 3); p.quadraticCurveTo(0, 8, -15, 3); p.closePath(); });
  } },
  { id: 'tomato', name: 'Mũ cà chua', price: 250, draw: ctx => {
    hatPath(ctx, '#ef4444', p => { p.moveTo(-26, 5); p.quadraticCurveTo(-27, -18, 0, -18); p.quadraticCurveTo(27, -18, 26, 5); p.quadraticCurveTo(0, 11, -26, 5); });
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-13, -8, 5, 3, -0.6, 0, 7); ctx.fill();
    hatPath(ctx, '#4ade80', p => { p.moveTo(0, -25); p.lineTo(3, -18); p.lineTo(15, -17); p.lineTo(5, -13); p.lineTo(7, -6); p.lineTo(0, -11); p.lineTo(-7, -6); p.lineTo(-5, -13); p.lineTo(-15, -17); p.lineTo(-3, -18); p.closePath(); });
  } },
  { id: 'crown', name: 'Vương miện', price: 300, draw: ctx => {
    hatPath(ctx, '#facc15', p => { p.moveTo(-17, 3); p.lineTo(-20, -16); p.lineTo(-9, -8); p.lineTo(0, -21); p.lineTo(9, -8); p.lineTo(20, -16); p.lineTo(17, 3); p.quadraticCurveTo(0, 8, -17, 3); });
    for (const [x, col] of [[-9, '#38bdf8'], [0, '#e11d48'], [9, '#38bdf8']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, -0.5, 2.7, 0, 7); ctx.fill(); }
  } }
];

function hatPath(ctx, fill, build) {
  ctx.fillStyle = fill; ctx.strokeStyle = '#3a281f'; ctx.lineWidth = 2.8; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); build(ctx); ctx.fill(); ctx.stroke();
}

// Đỉnh đầu (y) và độ lớn mũ (k) của từng nhân vật; nhịp nhún lấy từ crewBob() trong characters.js
const HAT_FIT = {
  poko: { y: -65, k: 1 },
  hari: { y: -61, k: 1 },
  kitsu: { y: -61, k: 1 },
  kamo: { y: -66, k: 0.92 }
};
const hatWorn = () => (typeof DAILY !== 'undefined' && HATS.find(h => h.id === DAILY.hat)) || null;
function drawWornHat(ctx, charKey, x, y, walk, scale) {
  const hat = hatWorn();
  if (!hat) return;
  const f = HAT_FIT[charKey] || HAT_FIT.poko;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale); ctx.translate(0, f.y - crewBob(walk)); ctx.scale(f.k, f.k);
  hat.draw(ctx);
  ctx.restore();
}
