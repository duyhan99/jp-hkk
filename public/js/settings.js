/* ============================================================================================
   8. BẢNG CÀI ĐẶT (SETTINGS PANEL) CHO MÀN 1 & MÀN 2
   ============================================================================================ */
const NUM_FIELDS = [
  ['lives', 'Số tim ❤️', 1, 9],
  ['c1', 'Phần 1 (Chữ đơn)', 1, 30],
  ['c2a', 'Phần 2 (Đọc cụm)', 1, 30],
  ['c2b', 'Phần 2 (Nghe âm)', 1, 30],
  ['c3', 'Phần 3 (Cụm dài)', 1, 30],
  ['len3', 'Số chữ Phần 3', 3, 7],
  ['rate', 'Tốc độ đọc (0.5-1.2)', 0.5, 1.2, 0.05]
];

function buildSettingsUI() {
  const numsBox = $('nums');
  numsBox.innerHTML = '';
  NUM_FIELDS.forEach(([k, label, min, max, step]) => {
    const lb = document.createElement('label');
    lb.className = 'bg-white/10 border border-white/20 rounded-xl px-2 py-1.5 flex flex-col justify-between gap-1';
    lb.innerHTML = `
      <span class="text-[10px] font-bold text-pink-200 leading-tight">${label}</span>
      <input type="number" id="inp_${k}" min="${min}" max="${max}" step="${step || 1}" value="${CFG[k]}"
        class="w-full bg-white text-[#2b1810] font-black text-center rounded py-0.5 border border-[#2b1810]">
    `;
    numsBox.appendChild(lb);
  });

  const grid = $('grid');
  grid.innerHTML = '';
  const activeSet = new Set(CFG.pool && CFG.pool.length >= 6 ? CFG.pool : H.map((_, idx) => idx));
  const scr = curScript();
  $('gridScriptName').textContent = SCRIPT_INFO[scr].short;
  H.forEach(([jp, ro], idx) => {
    const label = scr === 'kata' ? toKata(jp) : scr === 'mix' ? `${jp}${toKata(jp)}` : jp;
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.idx = idx;
    const setBtnStyle = on => {
      b.dataset.on = on ? '1' : '0';
      b.className = `rounded-lg py-1 px-0.5 text-center border transition flex flex-col items-center justify-center leading-none ${
        on
          ? 'bg-[#ffd93d] text-[#2b1810] border-[#2b1810] font-black shadow-sm'
          : 'bg-white/10 text-white/50 border-white/20 font-bold'
      }`;
    };
    setBtnStyle(activeSet.has(idx));
    b.innerHTML = `<span class="jp-text text-xs sm:text-sm">${label}</span><span class="text-[9px] opacity-80">${ro}</span>`;
    b.onclick = () => setBtnStyle(b.dataset.on !== '1');
    grid.appendChild(b);
  });

  $('chk_daku').checked = !!CFG.m2_daku;
  $('chk_yoon').checked = !!CFG.m2_yoon;
  $('chk_choon').checked = !!CFG.m2_choon;
  $('chk_sokuon').checked = !!CFG.m2_sokuon;
  $('n_m2w1').value = CFG.m2w1 || 15;
  $('n_m2w2').value = CFG.m2w2 || 15;
  $('n_m2w3').value = CFG.m2w3 || 15;

  // Màn 3: nhóm Kanji N5
  const gBox = $('m3Groups');
  gBox.innerHTML = '';
  const activeGroups = CFG.m3_groups && CFG.m3_groups.length ? CFG.m3_groups : Object.keys(KANJI_GROUPS);
  Object.entries(KANJI_GROUPS).forEach(([g, label]) => {
    const list = KANJI_N5.filter(k => k.g === g);
    const lb = document.createElement('label');
    lb.className = 'flex items-center gap-2.5 bg-white/10 p-2 rounded-xl border border-white/20 cursor-pointer hover:bg-white/15';
    lb.innerHTML = `
      <input type="checkbox" data-kgroup="${g}" class="w-4 h-4 accent-pink-500 shrink-0" ${activeGroups.includes(g) ? 'checked' : ''}>
      <div class="min-w-0">
        <div class="font-black text-white">${label} <span class="text-pink-200 font-bold">(${list.length} chữ)</span></div>
        <div class="jp-text text-[12px] text-pink-200 truncate">${list.map(k => k.k).join(' ')}</div>
      </div>`;
    gBox.appendChild(lb);
  });
  $('n_m3w1').value = CFG.m3w1 || 10;
  $('n_m3w2').value = CFG.m3w2 || 10;
  $('n_m3w3').value = CFG.m3w3 || 10;
}

function switchCfgTab(tabNum) {
  const ON = 'px-3 py-1 rounded-xl font-black text-xs border-2 border-white bg-[#ff3b7f] text-white flex items-center gap-1.5';
  const OFF = 'px-3 py-1 rounded-xl font-black text-xs border-2 border-white/40 bg-white/10 text-white/80 flex items-center gap-1.5';
  [1, 2, 3].forEach(n => {
    $(`cfgPanel${n}`).classList.toggle('hidden', n !== tabNum);
    $(`tabCfg${n}`).className = n === tabNum ? ON : OFF;
  });
}

$('tabCfg1').onclick = () => switchCfgTab(1);
$('tabCfg2').onclick = () => switchCfgTab(2);
$('tabCfg3').onclick = () => switchCfgTab(3);

function openSettings() {
  buildSettingsUI();
  switchCfgTab([1, 2, 3].includes(CFG.stageMode) ? CFG.stageMode : 1);
  $('cfgMsg').textContent = '';
  $('st').classList.remove('hidden');
}

$('cfgbtn').onclick = openSettings;
$('topCfgBtn').onclick = openSettings;
$('closeCfgX').onclick = () => $('st').classList.add('hidden');

$('all').onclick = () => {
  document.querySelectorAll('#grid button').forEach(b => {
    b.dataset.on = '1';
    b.className = 'rounded-lg py-1 px-0.5 text-center border transition flex flex-col items-center justify-center leading-none bg-[#ffd93d] text-[#2b1810] border-[#2b1810] font-black shadow-sm';
  });
};

$('none').onclick = () => {
  document.querySelectorAll('#grid button').forEach(b => {
    b.dataset.on = '0';
    b.className = 'rounded-lg py-1 px-0.5 text-center border transition flex flex-col items-center justify-center leading-none bg-white/10 text-white/50 border-white/20 font-bold';
  });
};

$('rst').onclick = () => {
  CFG = Object.assign({}, DEFAULT, { char: CFG.char, stageMode: CFG.stageMode, script: CFG.script });
  savec();
  buildSettingsUI();
  $('cfgMsg').textContent = 'Đã khôi phục mặc định!';
};

$('save').onclick = () => {
  const sel = [];
  document.querySelectorAll('#grid button').forEach(b => {
    if (b.dataset.on === '1') sel.push(+b.dataset.idx);
  });
  if (sel.length < 6) {
    $('cfgMsg').textContent = '⚠️ Vui lòng chọn ít nhất 6 chữ cái!';
    return;
  }
  NUM_FIELDS.forEach(([k, , min, max]) => {
    const val = parseFloat($(`inp_${k}`).value);
    if (!isNaN(val)) CFG[k] = Math.min(max, Math.max(min, val));
  });
  CFG.pool = sel.length === H.length ? null : sel;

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

  const groups = [...document.querySelectorAll('[data-kgroup]')].filter(x => x.checked).map(x => x.dataset.kgroup);
  CFG.m3_groups = groups.length ? groups : Object.keys(KANJI_GROUPS);
  CFG.m3w1 = Math.max(2, Math.min(60, parseInt($('n_m3w1').value, 10) || 10));
  CFG.m3w2 = Math.max(2, Math.min(60, parseInt($('n_m3w2').value, 10) || 10));
  CFG.m3w3 = Math.max(2, Math.min(60, parseInt($('n_m3w3').value, 10) || 10));

  savec();
  selectStageMode(CFG.stageMode);
  $('st').classList.add('hidden');
  if (running) start();
};

$('go').onclick = start;
