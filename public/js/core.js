const $ = id => document.getElementById(id);
const cv = $('cv');
const c = cv.getContext('2d');
const LOGICAL_W = 880;
const LOGICAL_H = 400;

function syncStageSizeAndHiDPI() {
  // Giới hạn 1.5 để nhẹ máy yếu: màn Retina 2x vẫn đủ nét cho đồ họa dạng hoạt hình
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const targetCanvasW = Math.round(LOGICAL_W * dpr);
  const targetCanvasH = Math.round(LOGICAL_H * dpr);

  if (cv.width !== targetCanvasW || cv.height !== targetCanvasH) {
    cv.width = targetCanvasW;
    cv.height = targetCanvasH;
  }

  const stageWrap = $('stageWrap');
  const stageBox = $('stageBox');
  if (stageWrap && stageBox && !stageWrap.classList.contains('hidden')) {
    const vh = window.innerHeight || document.documentElement.clientHeight || 720;
    const hdrEl = $('topHdr');
    const pEl = $('p');
    const hdrH = hdrEl ? hdrEl.offsetHeight : 54;
    const pH = (pEl && !pEl.classList.contains('hidden')) ? pEl.offsetHeight : 185;
    // Dành khoảng đệm cho padding của body và gap giữa 3 khối (header, canvas, quiz)
    const chromeH = hdrH + pH + 38;
    const availH = Math.max(135, vh - chromeH);
    const maxWFromHeight = Math.floor(availH * (LOGICAL_W / LOGICAL_H));
    stageBox.style.maxWidth = Math.min(920, maxWFromHeight) + 'px';
  }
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
let m2ThiefFly = 0; // Tiến trình tên trộm bị đánh văng lên trời
let m2StolenAnim = 0; // Hiệu ứng tên trộm chôm rau củ khi chọn sai
let m2Projectile = null; // Quả cà chua / cầu lửa năng lượng bay từ nhân vật sang tên trộm
let m2Decks = { w1: [], w2: [], w3: [] };

function load() {
  let o = {};
  try {
    o = JSON.parse(localStorage.getItem('hira-chiikawa-mario-v4') || '{}');
  } catch (e) {}
  if (o.char === 'haru') o.char = 'calcifer';
  return Object.assign({}, DEFAULT, o);
}

function savec() {
  try {
    localStorage.setItem('hira-chiikawa-mario-v4', JSON.stringify(CFG));
  } catch (e) {}
}
