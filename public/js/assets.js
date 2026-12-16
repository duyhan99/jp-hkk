// Polyfill an toàn cho roundRect trên các trình duyệt cũ
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const radius = typeof r === 'number' ? r : (Array.isArray(r) ? r[0] : 0);
    const rr = Math.min(radius, w / 2, h / 2);
    this.moveTo(x + rr, y);
    this.arcTo(x + w, y, x + w, y + h, rr);
    this.arcTo(x + w, y + h, x, y + h, rr);
    this.arcTo(x, y + h, x, y, rr);
    this.arcTo(x, y, x + w, y, rr);
    this.closePath();
    return this;
  };
}

/* ============================================================================================
   0. HÌNH ẢNH ĐÍNH KÈM: CALCIFER, SHISA & VƯỜN RAU HATAKE.PNG (EMBEDDED BASE64)
   ============================================================================================ */
const IMG_CALCIFER_SRC = "assets/calcifer.webp";
const IMG_SHISA_SRC = "assets/shisa.webp";
const IMG_HATAKE_SRC = "assets/hatake.webp";
const IMG_CALCIFER = new Image();
IMG_CALCIFER.src = IMG_CALCIFER_SRC;

const IMG_SHISA = new Image();
IMG_SHISA.src = IMG_SHISA_SRC;

const IMG_HATAKE = new Image();
IMG_HATAKE.src = IMG_HATAKE_SRC;

// Ảnh nền tĩnh Màn 2/3 do tools/bake-scenery.js xuất ra từ code vẽ (xem scenery.js)
const IMG_STAGE2_BG = new Image();
IMG_STAGE2_BG.src = 'assets/stage2-bg.webp';
const IMG_STAGE2_FG = new Image();
IMG_STAGE2_FG.src = 'assets/stage2-fg.webp';
// Dải lặp cho nền cuộn ngang của Màn 1
const IMG_S1_MOUNTAINS = new Image();
IMG_S1_MOUNTAINS.src = 'assets/stage1-mountains.webp';
const IMG_S1_BUSHES = new Image();
IMG_S1_BUSHES.src = 'assets/stage1-bushes.webp';
const stage1BakedReady = () =>
  IMG_S1_MOUNTAINS.complete && IMG_S1_MOUNTAINS.naturalWidth > 0 &&
  IMG_S1_BUSHES.complete && IMG_S1_BUSHES.naturalWidth > 0;
const stage2BakedReady = () =>
  IMG_STAGE2_BG.complete && IMG_STAGE2_BG.naturalWidth > 0 &&
  IMG_STAGE2_FG.complete && IMG_STAGE2_FG.naturalWidth > 0;

window.addEventListener('DOMContentLoaded', () => {
  const m2Icon = document.getElementById('mode2HatakeIcon');
  if (m2Icon) m2Icon.src = IMG_HATAKE_SRC;
});

IMG_CALCIFER.onload = () => {
  if (typeof renderCharacterPreviews === 'function') renderCharacterPreviews();
};
