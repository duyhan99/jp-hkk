const $ = id => document.getElementById(id);
const cv = $('cv');
const c = cv.getContext('2d');
const LOGICAL_W = 880;
const LOGICAL_H = 400;

/* Chất lượng đồ họa tự thích ứng: 2 = cao, 1 = vừa (không trang trí phụ), 0 = thấp (1x + 30fps).
   Tự hạ mức khi khung hình chậm và nhớ lại ở lần mở sau. Ép mức bằng ?quality=0|1|2 (không tự đổi). */
const QUALITY_KEY = 'hira-quality';
const QUALITY = { level: 2, locked: false, dprCap: 1.5, fps: 60, light: true, flora: true, charShade: true };
function applyQuality(level) {
  QUALITY.level = level;
  QUALITY.dprCap = level >= 2 ? 1.5 : 1;
  QUALITY.fps = level >= 1 ? 60 : 30;
  QUALITY.light = level >= 1;
  QUALITY.flora = level >= 2;
  QUALITY.charShade = level >= 2;
}
(() => {
  const forced = new URLSearchParams(location.search).get('quality');
  if (forced !== null && ['0', '1', '2'].includes(forced)) { QUALITY.locked = true; applyQuality(+forced); return; }
  try { const v = localStorage.getItem(QUALITY_KEY); if (v !== null && ['0', '1', '2'].includes(v)) applyQuality(+v); } catch (e) { /* bỏ qua */ }
})();

// Bố cục điện thoại (dọc hoặc xoay ngang). Khớp với media query trong style.css.
const PHONE_MQ = window.matchMedia('(max-width: 639px)');
const LANDSCAPE_MQ = window.matchMedia('(orientation: landscape) and (max-height: 500px)');
const COMPACT = { on: false, k: 1, left: 0, right: LOGICAL_W };
// Vùng cảnh cần thấy trên điện thoại: [bề rộng tối thiểu, tâm] theo toạ độ canvas. Màn 6 chạy hết đường đua nên giữ toàn cảnh.
const STAGE_VIEW = { 1: [580, 400], 2: [580, 420], 3: [580, 420], 4: [580, 440], 5: [600, 490], 6: [LOGICAL_W, 440] };

function syncStageSizeAndHiDPI() {
  // Giới hạn theo mức chất lượng (cao 1.5, vừa/thấp 1): màn Retina vẫn đủ nét cho đồ họa dạng hoạt hình
  const dpr = Math.min(window.devicePixelRatio || 1, QUALITY.dprCap);
  const targetCanvasW = Math.round(LOGICAL_W * dpr);
  const targetCanvasH = Math.round(LOGICAL_H * dpr);

  if (cv.width !== targetCanvasW || cv.height !== targetCanvasH) {
    cv.width = targetCanvasW;
    cv.height = targetCanvasH;
  }

  const stageWrap = $('stageWrap');
  const stageBox = $('stageBox');
  if (!stageWrap || !stageBox || stageWrap.classList.contains('hidden')) return;
  const vh = window.innerHeight || document.documentElement.clientHeight || 720;
  const hdrEl = $('topHdr');
  const hdrH = hdrEl ? hdrEl.offsetHeight : 54;
  COMPACT.on = PHONE_MQ.matches || LANDSCAPE_MQ.matches;
  document.body.classList.toggle('compact', COMPACT.on);

  if (COMPACT.on) {
    // Điện thoại: phóng cảnh theo chiều cao còn trống, cắt bớt hai mép (chỉ hiện phần có nhân vật), HUD nằm ngoài canvas.
    // Chỉ dựa vào kích thước màn hình và màn chơi (không dựa vào chiều cao khung câu hỏi) để cảnh không giật giữa các câu.
    const W = stageWrap.clientWidth;
    const land = LANDSCAPE_MQ.matches;
    const [visMin, center] = mode === 'win' ? [LOGICAL_W, 440] : (STAGE_VIEW[CFG.stageMode] || [LOGICAL_W, 440]);
    const reserve = land ? 0 : CFG.stageMode === 3 ? 350 : CFG.stageMode === 5 ? 330 : 290;
    const avail = vh - hdrH - $('hud').offsetHeight - reserve - 30;
    const full = W * LOGICAL_H / LOGICAL_W;
    const zoomed = Math.min(avail, W * LOGICAL_H / visMin);
    const H = Math.round(land ? Math.max(110, zoomed) : Math.max(full, zoomed));
    const k = H / LOGICAL_H, boxW = Math.min(W, LOGICAL_W * k), visW = boxW / k;
    const left = Math.max(0, Math.min(LOGICAL_W - visW, center - visW / 2));
    Object.assign(stageBox.style, { maxWidth: 'none', width: boxW + 'px', height: H + 'px', aspectRatio: 'auto' });
    Object.assign(cv.style, { width: LOGICAL_W * k + 'px', maxWidth: 'none', height: H + 'px', transform: `translateX(${-left * k}px)` });
    COMPACT.k = k; COMPACT.left = left; COMPACT.right = left + visW;
    return;
  }
  Object.assign(stageBox.style, { width: '', height: '', aspectRatio: '' });
  Object.assign(cv.style, { width: '', maxWidth: '', height: '', transform: '' });
  COMPACT.k = 1; COMPACT.left = 0; COMPACT.right = LOGICAL_W;
  const pEl = $('p');
  const pH = (pEl && !pEl.classList.contains('hidden')) ? pEl.offsetHeight : 185;
  // Dành khoảng đệm cho padding của body và gap giữa 3 khối (header, canvas, quiz)
  const availH = Math.max(135, vh - (hdrH + pH + 38));
  stageBox.style.maxWidth = Math.min(920, Math.floor(availH * (LOGICAL_W / LOGICAL_H))) + 'px';
}

window.addEventListener('resize', syncStageSizeAndHiDPI);

const FF = '"Nunito", "Be Vietnam Pro", "Noto Sans JP", system-ui, -apple-system, sans-serif';
const PF = '"Nunito", "Be Vietnam Pro", sans-serif';
const GY = 316;
const PX = 210;

let CFG = load();
let ev = [], i = 0, cam = 0, mode = 'idle', lives = 3, anim = 0, hit = 0, cur = null, mx = 2000;
let T = 0, last = 0, score = 0, coins = 0, running = false;
// Hiệu ứng HUD (chỉ để hiển thị, không ảnh hưởng điểm/tim/xu)
let coinPulse = 0, heartPulse = 0, coinFx = [], winT = 0;
// Viền mềm cho phong cảnh (thay cho nét đen dày kiểu comic)
const SOFT_EDGE = 'rgba(88, 58, 42, 0.5)';
const REDUCE_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let bub = { t: '', l: 0 };
let sp = [];
let floatingTexts = [];

// Biến trạng thái riêng cho Màn 2 (Bảo vệ vườn cà chua & rau cải)
let m2ThiefX = 650;
let bossHpShown = 1; // thanh máu hiển thị của Boss (mượt dần về giá trị thật)
let m2ThiefFly = 0; // Tiến trình tên trộm bị đánh văng lên trời
let m2StolenAnim = 0; // Hiệu ứng tên trộm chôm rau củ khi chọn sai
let m2Projectile = null; // Quả cà chua / cầu lửa năng lượng bay từ nhân vật sang tên trộm
let m2Decks = { w1: [], w2: [], w3: [] };

function load() {
  let o = {};
  try {
    o = JSON.parse(localStorage.getItem('hira-chiikawa-mario-v4') || '{}');
  } catch (e) {}
  // người chơi cũ: đổi nhân vật đời trước sang đội thám tử
  o.char = CHAR_INFO[o.char] ? o.char : { hachiware: 'hari', usagi: 'kitsu', calcifer: 'kamo', haru: 'kamo' }[o.char] || 'poko';
  return Object.assign({}, DEFAULT, o);
}

function savec() {
  try {
    localStorage.setItem('hira-chiikawa-mario-v4', JSON.stringify(CFG));
  } catch (e) {}
}
