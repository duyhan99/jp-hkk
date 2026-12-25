/* ============================================================================================
   8. BẢNG CÀI ĐẶT (SETTINGS PANEL) CHO MÀN 1, 2 & 3
   ============================================================================================ */
const NUM_FIELDS = [
  ['lives', 'Số tim', 'Số lần được sai', 1, 9],
  ['c1', 'Phần 1 · Chữ đơn', 'Đọc 1 chữ', 1, 30],
  ['c2a', 'Phần 2 · Đọc cụm', 'Cụm 2–3 chữ', 1, 30],
  ['c2b', 'Phần 2 · Nghe âm', 'Nghe chọn chữ', 1, 30],
  ['c3', 'Phần 3 · Cụm dài', 'Đọc đoạn nhiều chữ', 1, 30],
  ['len3', 'Độ dài Phần 3', 'Số chữ mỗi đoạn', 3, 7],
  ['rate', 'Tốc độ đọc', '0.5 chậm – 1.2 nhanh', 0.5, 1.2, 0.05]
];
const M2_FIELDS = [
  ['m2w1', 'Đợt 1 · Âm đục/ghép', 15],
  ['m2w2', 'Đợt 2 · Trường âm/っ/ん', 15],
  ['m2w3', 'Đợt 3 · Nghe chọn từ', 15]
];
const M3_FIELDS = [
  ['m3w1', 'Đợt 1 · Kanji → nghĩa', 10],
  ['m3w2', 'Đợt 2 · Đọc từ Kanji', 10],
  ['m3w3', 'Đợt 3 · Nghe chọn Kanji', 10]
];

// Ô số có nút − / + (vùng chạm 44px), vẫn gõ được trực tiếp
function stepperHTML(id, label, hint, value, min, max, step = 1) {
  return `
    <div class="stepper">
      <label for="${id}" class="min-w-0">
        <span class="stepper-label">${label}</span>
        ${hint ? `<span class="stepper-hint">${hint}</span>` : ''}
      </label>
      <div class="stepper-ctrl">
        <button type="button" class="stepper-btn" data-step="-1" data-for="${id}" aria-label="Giảm ${label}">−</button>
        <input type="number" id="${id}" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${value}">
        <button type="button" class="stepper-btn" data-step="1" data-for="${id}" aria-label="Tăng ${label}">+</button>
      </div>
    </div>`;
}

function bindSteppers(root) {
  root.querySelectorAll('.stepper-btn').forEach(btn => {
    btn.onclick = () => {
      const inp = $(btn.dataset.for);
      const st = parseFloat(inp.step) || 1;
      const v = (parseFloat(inp.value) || 0) + st * +btn.dataset.step;
      const clamped = Math.min(+inp.max, Math.max(+inp.min, v));
      inp.value = st < 1 ? clamped.toFixed(2).replace(/0$/, '') : Math.round(clamped);
    };
  });
}

// Bảng 50 âm: 5 cột, chèn ô trống ở hàng や và わ cho thẳng cột
const GOJUON_LAYOUT = (() => {
  const rows = [];
  for (let r = 0; r < 7; r++) rows.push([0, 1, 2, 3, 4].map(c => r * 5 + c)); // あ〜ほ (0..34)
  rows.push([35, -1, 36, -1, 37]); // や ゆ よ
  rows.push([38, 39, 40, 41, 42]); // ら〜ろ
  rows.push([43, -1, 44, -1, 45]); // わ を ん
  return rows.flat();
})();

function setKanaBtn(b, on) {
  b.dataset.on = on ? '1' : '0';
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
}
function updateGridCount() {
  const n = document.querySelectorAll('#grid button[data-on="1"]').length;
  $('gridCount').textContent = n;
  $('gridCount').parentElement.classList.toggle('text-rose-600', n < 6);
}

function buildSettingsUI() {
  $('nums').innerHTML = NUM_FIELDS.map(([k, label, hint, min, max, step]) => stepperHTML(`inp_${k}`, label, hint, CFG[k], min, max, step)).join('');
  $('m2nums').innerHTML = M2_FIELDS.map(([k, label, def]) => stepperHTML(`n_${k}`, label, '', CFG[k] || def, 2, 60)).join('');
  $('m3nums').innerHTML = M3_FIELDS.map(([k, label, def]) => stepperHTML(`n_${k}`, label, '', CFG[k] || def, 2, 60)).join('');
  bindSteppers($('st'));

  const grid = $('grid');
  grid.innerHTML = '';
  const activeSet = new Set(CFG.pool && CFG.pool.length >= 6 ? CFG.pool : H.map((_, idx) => idx));
  const scr = curScript();
  $('gridScriptName').textContent = SCRIPT_INFO[scr].short;
  GOJUON_LAYOUT.forEach(idx => {
    if (idx < 0) {
      const sp = document.createElement('span');
      sp.setAttribute('aria-hidden', 'true');
      grid.appendChild(sp);
      return;
    }
    const [jp, ro] = H[idx];
    const label = scr === 'kata' ? toKata(jp) : scr === 'mix' ? `${jp}${toKata(jp)}` : jp;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'kana-btn';
    b.dataset.idx = idx;
    b.innerHTML = `<span class="jp-text kana-jp">${label}</span><span class="kana-ro">${ro}</span>`;
    b.setAttribute('aria-label', `${label} (${ro})`);
    setKanaBtn(b, activeSet.has(idx));
    b.onclick = () => { setKanaBtn(b, b.dataset.on !== '1'); updateGridCount(); };
    grid.appendChild(b);
  });
  updateGridCount();

  $('chk_voice').checked = CFG.voice !== false;
  $('chk_kreading').checked = CFG.kanjiReading !== false;
  $('chk_daku').checked = !!CFG.m2_daku;
  $('chk_yoon').checked = !!CFG.m2_yoon;
  $('chk_choon').checked = !!CFG.m2_choon;
  $('chk_sokuon').checked = !!CFG.m2_sokuon;

  // Màn 3: cấp Kanji (N5 / N4) và nhóm
  const lv = CFG.m3_levels && CFG.m3_levels.length ? CFG.m3_levels : [5];
  $('chk_lv5').checked = lv.includes(5);
  $('chk_lv4').checked = lv.includes(4);
  $('lvHint').textContent = `N5: ${KANJI_ALL.filter(k => (k.lv || 5) === 5).length} chữ · N4: ${KANJI_ALL.filter(k => k.lv === 4).length} chữ`;
  const activeGroups = CFG.m3_groups && CFG.m3_groups.length ? CFG.m3_groups : Object.keys(KANJI_GROUPS);
  $('m3Groups').innerHTML = Object.entries(KANJI_GROUPS).map(([g, label]) => {
    const list = KANJI_ALL.filter(k => k.g === g);
    return `
      <label class="cfg-check">
        <input type="checkbox" data-kgroup="${g}" ${activeGroups.includes(g) ? 'checked' : ''}>
        <span class="min-w-0">
          <span class="cfg-check-title">${label} <span class="font-bold text-slate-500">· ${list.length} chữ</span></span>
          <span class="cfg-check-sub jp-text truncate">${list.map(k => k.k).join(' ')}</span>
        </span>
      </label>`;
  }).join('');
}

function switchCfgTab(tabNum) {
  [1, 2, 3].forEach(n => {
    const on = n === tabNum;
    $(`cfgPanel${n}`).classList.toggle('hidden', !on);
    $(`tabCfg${n}`).setAttribute('aria-selected', on ? 'true' : 'false');
    $(`tabCfg${n}`).tabIndex = on ? 0 : -1;
  });
}

$('tabCfg1').onclick = () => switchCfgTab(1);
$('tabCfg2').onclick = () => switchCfgTab(2);
$('tabCfg3').onclick = () => switchCfgTab(3);
// Phím mũi tên trái/phải chuyển tab
document.querySelector('#st [role="tablist"]').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const cur = [1, 2, 3].find(n => $(`tabCfg${n}`).getAttribute('aria-selected') === 'true') || 1;
  const next = ((cur - 1 + (e.key === 'ArrowRight' ? 1 : 2)) % 3) + 1;
  switchCfgTab(next);
  $(`tabCfg${next}`).focus();
});

let cfgReturnFocus = null;
function closeSettings() {
  $('st').classList.add('hidden');
  if (cfgReturnFocus && cfgReturnFocus.focus) cfgReturnFocus.focus();
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('st').classList.contains('hidden')) closeSettings();
});
$('st').addEventListener('click', e => {
  if (e.target === $('st')) closeSettings();
});

function openSettings() {
  buildSettingsUI();
  switchCfgTab([1, 2, 3].includes(CFG.stageMode) ? CFG.stageMode : 1);
  setCfgMsg('');
  cfgReturnFocus = document.activeElement;
  $('st').classList.remove('hidden');
  $('closeCfgX').focus();
}

function setCfgMsg(text, ok) {
  const el = $('cfgMsg');
  el.innerHTML = text ? `<span class="inline-flex items-center gap-1.5">${icon(ok ? 'check-circle' : 'alert')}${text}</span>` : '';
  el.className = `flex-1 min-w-0 text-sm font-bold leading-snug ${ok ? 'text-emerald-700' : 'text-rose-600'}`;
}

$('cfgbtn').onclick = openSettings;
$('topCfgBtn').onclick = openSettings;
$('closeCfgX').onclick = closeSettings;

$('all').onclick = () => {
  document.querySelectorAll('#grid button').forEach(b => setKanaBtn(b, true));
  updateGridCount();
};

$('none').onclick = () => {
  document.querySelectorAll('#grid button').forEach(b => setKanaBtn(b, false));
  updateGridCount();
};

$('rst').onclick = () => {
  CFG = Object.assign({}, DEFAULT, { char: CFG.char, stageMode: CFG.stageMode, script: CFG.script, vocabLv: CFG.vocabLv });
  savec();
  buildSettingsUI();
  setCfgMsg('Đã khôi phục mặc định', true);
};

$('save').onclick = () => {
  const sel = [];
  document.querySelectorAll('#grid button').forEach(b => {
    if (b.dataset.on === '1') sel.push(+b.dataset.idx);
  });
  if (sel.length < 6) {
    switchCfgTab(1);
    setCfgMsg('Màn 1 cần ít nhất 6 chữ');
    return;
  }
  NUM_FIELDS.forEach(([k, , , min, max]) => {
    const val = parseFloat($(`inp_${k}`).value);
    if (!isNaN(val)) CFG[k] = Math.min(max, Math.max(min, val));
  });
  CFG.pool = sel.length === H.length ? null : sel;

  CFG.voice = $('chk_voice').checked;
  CFG.kanjiReading = $('chk_kreading').checked;
  CFG.m2_daku = $('chk_daku').checked;
  CFG.m2_yoon = $('chk_yoon').checked;
  CFG.m2_choon = $('chk_choon').checked;
  CFG.m2_sokuon = $('chk_sokuon').checked;
  if (!CFG.m2_daku && !CFG.m2_yoon && !CFG.m2_choon && !CFG.m2_sokuon) {
    CFG.m2_daku = true;
    $('chk_daku').checked = true;
  }
  CFG.m2w1 = Math.max(2, Math.min(60, parseInt($('n_m2w1').value, 10) || 15));
  CFG.m2w2 = Math.max(2, Math.min(60, parseInt($('n_m2w2').value, 10) || 15));
  CFG.m2w3 = Math.max(2, Math.min(60, parseInt($('n_m2w3').value, 10) || 15));

  const lvs = [$('chk_lv5').checked && 5, $('chk_lv4').checked && 4].filter(Boolean);
  CFG.m3_levels = lvs.length ? lvs : [5];
  if (!lvs.length) $('chk_lv5').checked = true;
  const groups = [...document.querySelectorAll('[data-kgroup]')].filter(x => x.checked).map(x => x.dataset.kgroup);
  CFG.m3_groups = groups.length ? groups : Object.keys(KANJI_GROUPS);
  CFG.m3w1 = Math.max(2, Math.min(60, parseInt($('n_m3w1').value, 10) || 10));
  CFG.m3w2 = Math.max(2, Math.min(60, parseInt($('n_m3w2').value, 10) || 10));
  CFG.m3w3 = Math.max(2, Math.min(60, parseInt($('n_m3w3').value, 10) || 10));

  savec();
  selectStageMode(CFG.stageMode);
  closeSettings();
  if (running) start();
};

$('go').onclick = () => { REVIEW = null; start(); };
