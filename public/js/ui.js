function renderCharacterPreviews() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const baseW = 100;
  const baseH = 92;
  const list = [
    ['pre_hachiware', 'hachiware'],
    ['pre_chiikawa', 'chiikawa'],
    ['pre_usagi', 'usagi'],
    ['pre_calcifer', 'calcifer']
  ];
  list.forEach(([id, key]) => {
    const pcv = $(id);
    if (!pcv) return;
    if (pcv.width !== Math.round(baseW * dpr) || pcv.height !== Math.round(baseH * dpr)) {
      pcv.width = Math.round(baseW * dpr);
      pcv.height = Math.round(baseH * dpr);
    }
    const pctx = pcv.getContext('2d');
    pctx.save();
    pctx.scale(dpr, dpr);
    pctx.clearRect(0, 0, baseW, baseH);
    drawSelectedChar(pctx, key, baseW / 2, baseH - 9, false, false, 1.02, false);
    pctx.restore();
  });
}

const CHAR_DEFAULT_BADGES = {
  hachiware: { text: 'Bạn thân 📷', cls: 'bg-sky-600 text-white' },
  chiikawa: { text: 'Đáng yêu 🌸', cls: 'bg-pink-600 text-white' },
  usagi: { text: 'Năng động ⚡', cls: 'bg-amber-600 text-white' },
  calcifer: { text: 'Tinh linh lửa 🔥', cls: 'bg-orange-600 text-white' }
};

function selectCharacter(charKey) {
  if (charKey === 'haru') charKey = 'calcifer';
  CFG.char = charKey;
  savec();
  playMarioSfx('select');

  document.querySelectorAll('[data-char]').forEach(el => {
    const k = el.getAttribute('data-char');
    const isSel = k === charKey;
    el.classList.toggle('selected', isSel);
    const badge = el.querySelector('.char-badge');
    if (badge) {
      if (isSel) {
        badge.textContent = '✓ Đang chọn';
        badge.className = 'char-badge text-[10px] font-black px-2.5 py-0.5 rounded-full bg-[#e11d48] text-white border border-[#1e293b]';
      } else {
        const def = CHAR_DEFAULT_BADGES[k] || CHAR_DEFAULT_BADGES.chiikawa;
        badge.textContent = def.text;
        badge.className = `char-badge text-[10px] font-black px-2.5 py-0.5 rounded-full ${def.cls} border border-[#1e293b]`;
      }
    }
  });

  document.querySelectorAll('[data-char-quick]').forEach(el => {
    const active = el.getAttribute('data-char-quick') === charKey;
    el.className = `quick-char-btn px-2 py-1 rounded-lg text-xs font-black transition flex items-center gap-1 ${
      active ? 'bg-yellow-400 text-[#1e293b] shadow-xs scale-105' : 'text-white hover:bg-white/20'
    }`;
  });

  const info = CHAR_INFO[charKey] || CHAR_INFO.chiikawa;
  sayBubble(info.startQuotes[0], 1.3);
}

function selectStageMode(stageNum) {
  CFG.stageMode = +stageNum;
  savec();
  playMarioSfx('select');

  document.querySelectorAll('[data-stage-mode]').forEach(el => {
    el.classList.toggle('selected', +el.getAttribute('data-stage-mode') === CFG.stageMode);
  });

  const totalM2 = (+CFG.m2w1 || 15) + (+CFG.m2w2 || 15) + (+CFG.m2w3 || 15);
  if (CFG.stageMode === 2) {
    $('go').innerHTML = `<span>🛡️ BẮT ĐẦU MÀN 2: BẢO VỆ VƯỜN RAU (${totalM2} CÂU)</span>`;
    $('hdrSub').textContent = `Màn 2 (${totalM2} câu): Bảo vệ vườn cà chua & củ cải, cuối màn Shisa đến thu mua!`;
  } else {
    $('go').innerHTML = '<span>▶ BẮT ĐẦU MÀN 1: NHỔ CỦ CẢI & BÁN CHO SHISA</span>';
    $('hdrSub').textContent = 'Màn 1: Nhổ củ cải trắng (46 chữ Hiragana) & Bán nông sản cho Shisa!';
  }
}

document.querySelectorAll('[data-char]').forEach(el => {
  el.addEventListener('click', () => selectCharacter(el.getAttribute('data-char')));
});
document.querySelectorAll('[data-char-quick]').forEach(el => {
  el.addEventListener('click', () => selectCharacter(el.getAttribute('data-char-quick')));
});
document.querySelectorAll('[data-stage-mode]').forEach(el => {
  el.addEventListener('click', () => selectStageMode(el.getAttribute('data-stage-mode')));
});
