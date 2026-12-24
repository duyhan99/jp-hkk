function renderCharacterPreviews() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const baseW = 100;
  const baseH = 92;
  const list = [
    ['pre_hachiware', 'hachiware'],
    ['pre_chiikawa', 'chiikawa'],
    ['pre_usagi', 'usagi'],
    ['pre_calcifer', 'calcifer'],
    ['qc_hachiware', 'hachiware'],
    ['qc_chiikawa', 'chiikawa'],
    ['qc_usagi', 'usagi'],
    ['qc_calcifer', 'calcifer']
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
    drawSelectedChar(pctx, key, baseW / 2, baseH - 9, false, false, hatWorn() ? 0.92 : 1.02, false);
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
    el.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  });

  document.querySelectorAll('[data-char-quick]').forEach(el => {
    const active = el.getAttribute('data-char-quick') === charKey;
    el.className = `quick-char-btn ${active ? 'bg-yellow-400' : 'hover:bg-white/20'}`;
    el.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  const info = CHAR_INFO[charKey] || CHAR_INFO.chiikawa;
  sayBubble(info.startQuotes[0], 1.3);
}

function selectStageMode(stageNum, silent) {
  REVIEW = null; // chọn màn thủ công thì thoát chế độ ôn tập
  CFG.stageMode = +stageNum;
  savec();
  if (!silent) playMarioSfx('select');

  document.querySelectorAll('[data-stage-mode]').forEach(el => {
    const on = +el.getAttribute('data-stage-mode') === CFG.stageMode;
    el.classList.toggle('selected', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  // Màn 3 (Kanji) không dùng bước chọn bảng chữ
  $('scriptField').classList.toggle('is-disabled', CFG.stageMode === 3);
  $('scriptHint').textContent = CFG.stageMode === 3 ? '(Màn 3 dùng Kanji)' : [4, 5, 6].includes(CFG.stageMode) ? '(Màn 1, 2, 4, 5 & 6)' : '(Màn 1 & 2)';

  const totalM2 = (+CFG.m2w1 || 15) + (+CFG.m2w2 || 15) + (+CFG.m2w3 || 15);
  updateHeaderTitle();
  const totalM3 = (+CFG.m3w1 || 10) + (+CFG.m3w2 || 10) + (+CFG.m3w3 || 10);
  const m3Lv = CFG.m3_levels && CFG.m3_levels.length ? CFG.m3_levels : [5];
  $('m3CountBadge').textContent = `${KANJI_ALL.filter(k => m3Lv.includes(k.lv || 5)).length} chữ`;
  if (CFG.stageMode === 6) {
    const n = typeN();
    $('go').innerHTML = `${icon('play')}<span>Chơi Màn 6</span><span class="text-sm font-bold opacity-90">· ${n} chữ</span>`;
    $('hdrSub').textContent = `Màn 6 (${n} chữ): Gõ romaji thật nhanh và chính xác, xếp hạng S đến C, lưu kỷ lục. Không bị thua!`;
  } else if (CFG.stageMode === 5) {
    const r = matchRounds();
    $('go').innerHTML = `${icon('play')}<span>Chơi Màn 5</span><span class="text-sm font-bold opacity-90">· ${r} vòng</span>`;
    $('hdrSub').textContent = `Màn 5 (${r} vòng × ${matchPairsN()} cặp): Kéo chữ vào cách đọc đúng để cho cà chua vào rổ. Không bị thua!`;
  } else if (CFG.stageMode === 4) {
    const n = +CFG.rainN || 30;
    $('go').innerHTML = `${icon('play')}<span>Chơi Màn 4</span><span class="text-sm font-bold opacity-90">· ${n} chữ</span>`;
    $('hdrSub').textContent = `Màn 4 (${n} chữ): Mưa kana, chọn đúng cách đọc trước khi chữ chạm đất, combo càng cao chữ rơi càng nhanh!`;
  } else if (CFG.stageMode === 3) {
    $('go').innerHTML = `${icon('play')}<span>Chơi Màn 3</span><span class="text-sm font-bold opacity-90">· ${totalM3} câu</span>`;
    $('hdrSub').textContent = `Màn 3 (${totalM3} câu): Kanji ${kanjiLevelLabel()} – nghĩa Hán Việt, cách đọc & nghe chọn chữ!`;
  } else if (CFG.stageMode === 2) {
    $('go').innerHTML = `${icon('play')}<span>Chơi Màn 2</span><span class="text-sm font-bold opacity-90">· ${totalM2} câu</span>`;
    $('hdrSub').textContent = `Màn 2 (${totalM2} câu): Bảo vệ vườn cà chua & củ cải, cuối màn Shisa đến thu mua!`;
  } else {
    const totalM1 = (+CFG.c1 || 10) + (+CFG.c2a || 8) + (+CFG.c2b || 8) + (+CFG.c3 || 6);
    $('go').innerHTML = `${icon('play')}<span>Chơi Màn 1</span><span class="text-sm font-bold opacity-90">· ${totalM1} câu</span>`;
    $('hdrSub').textContent = `Màn 1: Nhổ củ cải trắng (46 chữ ${SCRIPT_INFO[curScript()].short}) & Bán nông sản cho Shisa!`;
  }
}

// Nhãn cấp Kanji đang bật, ví dụ "N5", "N4" hoặc "N5+N4"
function kanjiLevelLabel() {
  const lv = (CFG.m3_levels && CFG.m3_levels.length ? CFG.m3_levels : [5]).slice().sort((a, b) => b - a);
  return lv.map(x => 'N' + x).join('+');
}

// Tiêu đề header theo màn chơi & bảng chữ đang chọn
function updateHeaderTitle() {
  if (CFG.stageMode === 3) {
    $('hdrBadge').textContent = '漢字 GAME';
    $('hdrTitle').innerHTML = `<span class="hidden sm:inline">だいこん </span>KANJI ${kanjiLevelLabel()}<span class="hidden sm:inline"> WORLD</span>`;
    return;
  }
  const script = curScript();
  const titles = { hira: 'HIRAGANA', kata: 'KATAKANA', mix: 'KANA' };
  $('hdrBadge').textContent = `${SCRIPT_INFO[script].jp} GAME`;
  $('hdrTitle').innerHTML = `<span class="hidden sm:inline">だいこん </span>${titles[script]}<span class="hidden sm:inline"> WORLD</span>`;
}

// Chọn bảng chữ: 'hira' | 'kata' | 'mix'
function selectScript(script, silent) {
  if (!SCRIPT_INFO[script]) script = 'hira';
  CFG.script = script;
  savec();
  if (!silent) playMarioSfx('select');

  document.querySelectorAll('[data-script]').forEach(el => {
    const on = el.getAttribute('data-script') === script;
    el.classList.toggle('selected', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  const info = SCRIPT_INFO[script];
  $('ovScriptTag').textContent = info.short.toUpperCase();
  $('m1CountBadge').textContent = { hira: '46 chữ (あ〜ん)', kata: '46 chữ (ア〜ン)', mix: '46 chữ (あ〜ん・ア〜ン)' }[script];
  $('m2Desc').textContent = script === 'hira'
    ? 'Âm đục, âm ghép, trường âm, っ & ん'
    : script === 'kata'
      ? 'Từ ngoại lai: ー, ッ, ン, âm ghép'
      : 'Biến âm Hiragana + Katakana';
  selectStageMode(CFG.stageMode || 1, true);
}

document.querySelectorAll('[data-script]').forEach(el => {
  el.addEventListener('click', () => selectScript(el.getAttribute('data-script')));
});

document.querySelectorAll('[data-char]').forEach(el => {
  el.addEventListener('click', () => selectCharacter(el.getAttribute('data-char')));
});
document.querySelectorAll('[data-char-quick]').forEach(el => {
  el.addEventListener('click', () => selectCharacter(el.getAttribute('data-char-quick')));
});
document.querySelectorAll('[data-stage-mode]').forEach(el => {
  el.addEventListener('click', () => selectStageMode(el.getAttribute('data-stage-mode')));
});
