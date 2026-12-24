/* ============================================================================================
   HỌC: BẢNG CHỮ (#learn) VÀ DANH SÁCH CHỮ SAI CUỐI VÁN (#missBox)
   - Bảng chữ: Hiragana / Katakana / Kanji. Chạm để nghe, xem cách đọc, chữ dễ nhầm, từ ví dụ. Màu ô theo tiến độ (progress.js).
     Mở bảng KHÔNG ghi tiến độ: chỉ trả lời trong game mới tính là thuộc.
   - Danh sách sai: missAdd()/missFromQuestion() được gọi ở mọi màn khi trả lời sai, missReset() ở đầu ván.
   ============================================================================================ */

/* ---- Chữ sai trong ván ---- */
const MISS = new Map(); // khoá = chữ → { jp, sub, mean, say, picked, n }
const missReset = () => MISS.clear();
function missAdd(e) {
  const old = MISS.get(e.jp);
  if (old) old.n++; else MISS.set(e.jp, { ...e, n: 1 });
}
const cleanMean = s => String(s || '').replace(/\s*\([^)]*Âm[^)]*\)\s*$/i, ''); // bỏ chú thích kiểu "(Âm đục ば)"
// Từ câu hỏi trắc nghiệm vừa sai → một mục để ôn. picked: đáp án người chơi đã chọn (nếu có)
function missFromQuestion(q, picked) {
  const r = q.read;
  if (r && r.kind === 'char') return missAdd({ jp: q.big, sub: [r.on, r.kun].filter(Boolean).join('・'), mean: q.ans, say: q.say, picked });
  if (r) return missAdd({ jp: r.jp, sub: `${r.kana} · ${kanaToRomaji(r.kana)}`, mean: r.mean, say: r.kana, picked });
  const jp = q.big === '🔊' ? q.ans : q.big;
  const data = q.item && !Array.isArray(q.item) ? q.item.data || q.item : {};
  const rom = q.hint || data.romaji || (/^[a-z' -]+$/i.test(q.ans) ? q.ans : kanaToRomaji(jp));
  missAdd({ jp, sub: rom, mean: cleanMean(data.mean), say: q.say || jp, picked });
}

function renderMiss() {
  const list = [...MISS.values()].sort((a, b) => b.n - a.n);
  $('missBox').classList.toggle('hidden', !list.length);
  $('endBanner').classList.toggle('has-miss', !!list.length);
  if (!list.length) return;
  $('missTitle').textContent = `Chữ cần nhớ lại (${list.length})`;
  const box = $('missList');
  box.innerHTML = '';
  box.scrollLeft = box.scrollTop = 0;
  list.forEach(e => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'miss-item';
    b.setAttribute('aria-label', `Nghe ${e.jp}: ${e.sub}${e.mean ? ', ' + e.mean : ''}`);
    b.innerHTML = `<b class="jp-text">${e.jp}</b><span class="miss-info"><span class="miss-sub">${e.sub}</span>${e.mean ? `<span>${e.mean}</span>` : ''}${e.picked ? `<s>${e.picked}</s>` : ''}</span>${icon('volume-on')}`;
    b.onclick = () => say(e.say);
    box.appendChild(b);
  });
  // Ôn ngay: dùng chế độ ôn chữ hay sai có sẵn (các chữ vừa sai nằm trong đó)
  const type = CFG.stageMode === 3 ? 'kanji' : 'kana';
  const can = !REVIEW && progWeak()[type].length > 0;
  $('missReview').classList.toggle('hidden', !can);
  $('missReview').onclick = () => { if (startReview(type)) { start(); sayBubble('Ôn lại chữ hay sai nào!', 2); } };
}

/* ---- Bảng chữ ---- */
const HIRA_CONFUSE = {
  a: ['o'], o: ['a'], nu: ['me'], me: ['nu', 'no'], no: ['me'], ne: ['re', 'wa'], re: ['ne', 'wa'], wa: ['ne', 're'],
  ru: ['ro'], ro: ['ru'], ki: ['sa'], sa: ['ki', 'chi'], chi: ['sa', 'ra'], ra: ['chi'], ha: ['ho', 'ke'], ho: ['ha', 'ma'],
  ke: ['ha'], ma: ['ho', 'mo'], mo: ['ma'], i: ['ri'], ri: ['i'], ko: ['ni'], ni: ['ko', 'ta'], ta: ['ni'], ku: ['he'], he: ['ku'],
  tsu: ['shi'], shi: ['tsu']
};
// 46 chữ xếp theo hàng a-i-u-e-o; null = ô trống
const GOJUON = ['a i u e o', 'ka ki ku ke ko', 'sa shi su se so', 'ta chi tsu te to', 'na ni nu ne no', 'ha hi fu he ho', 'ma mi mu me mo', 'ya - yu - yo', 'ra ri ru re ro', 'wa - - - wo', 'n - - - -']
  .flatMap(r => r.split(' ').map(x => (x === '-' ? null : H.find(h => h[1] === x))));

const LEARN = { tab: 'hira', lv: 5, ret: null };
const LEARN_STATES = { none: 'chưa gặp', weak: 'hay sai', learning: 'đang học', done: 'đã thuộc' };
function learnState(unit) {
  const e = PROG.u[unit];
  if (!e) return 'none';
  if (e.b >= PROG_MASTER_BOX) return 'done';
  return e.w > 0 && e.b <= 1 ? 'weak' : 'learning';
}
const learnCell = (id, jp, sub, unit) => {
  const st = learnState(unit);
  return `<button type="button" class="learn-cell is-${st}" data-learn="${id}" aria-label="${jp}, ${sub}, ${LEARN_STATES[st]}"><b class="jp-text">${jp}</b><small>${sub}</small></button>`;
};
const learnHead = (title, units) => `<h3 class="learn-h">${title}<span>đã thuộc ${units.filter(u => learnState(u) === 'done').length}/${units.length}</span></h3>`;

function renderLearn() {
  document.querySelectorAll('[data-learn-tab]').forEach(b => {
    const on = b.dataset.learnTab === LEARN.tab;
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  });
  const isKanji = LEARN.tab === 'kanji';
  $('learnLv').classList.toggle('hidden', !isKanji);
  document.querySelectorAll('[data-learn-lv]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.learnLv === LEARN.lv)));
  const body = $('learnGrid');
  if (isKanji) {
    body.innerHTML = Object.entries(KANJI_GROUPS).map(([g, title]) => {
      const list = KANJI_ALL.filter(k => k.g === g && (k.lv || 5) === LEARN.lv);
      return list.length ? learnHead(title, list.map(k => 'k:' + k.k)) + `<div class="learn-grid kanji">${list.map(k => learnCell(k.k, k.k, k.hv, 'k:' + k.k)).join('')}</div>` : '';
    }).join('');
  } else {
    const sc = LEARN.tab, unit = x => `${sc}:${x[1]}`;
    const cell = x => (x ? learnCell(x[0], inScript(x[0], sc), x[1], unit(x)) : '<span></span>');
    body.innerHTML = [['Chữ cơ bản', GOJUON, ''], ['Âm đục, bán đục', DAKU_POOL, ''], ['Âm ghép', YOON_POOL, 'yoon']]
      .map(([t, list, cls]) => learnHead(t, list.filter(Boolean).map(unit)) + `<div class="learn-grid ${cls}">${list.map(cell).join('')}</div>`).join('');
  }
  $('learnScroll').scrollTop = 0;
  $('learnDetail').innerHTML = `<p class="learn-hint">${isKanji ? 'Chạm vào một Kanji để xem âm đọc và từ ví dụ.' : 'Chạm vào một chữ để nghe cách đọc.'}</p>`;
}

const learnWord = w => `<button type="button" class="learn-word" data-say="${w.say}" aria-label="Nghe ${w.jp}">${icon('volume-on')}<span><b class="jp-text">${w.jp}</b> <i>${w.kana ? `<span class="jp-text">${w.kana}</span> · ` : ''}${kanaToRomaji(w.kana || w.jp)}</i> ${w.mean}</span></button>`;

// Từ ví dụ chứa chữ kana (ưu tiên từ bắt đầu bằng chữ đó, N5 trước N4, từ ngắn). Chỉ lấy từ đã có giọng thu sẵn trong game.
function learnExamples(kana, sc) {
  const pool = sc === 'kata'
    ? [...K_DAKU_YOON_WORDS, ...K_CHOON_WORDS, ...K_SOKUON_HATSUON_WORDS].map(w => ({ jp: w.jp, mean: cleanMean(w.mean), say: w.jp }))
    : [...[...KANJI_WORDS].sort((a, b) => b.lv - a.lv).map(w => ({ jp: w.kana, mean: w.mean, say: w.kana, lv: w.lv })), ...[...DAKU_YOON_WORDS, ...CHOON_WORDS, ...SOKUON_HATSUON_WORDS].map(w => ({ jp: w.jp, mean: cleanMean(w.mean), say: w.jp }))];
  const units = s => s.match(/.[ゃゅょャュョ]?/g) || []; // き trong きゃ không tính là chữ き
  const seen = new Set();
  return pool.filter(w => units(w.jp).includes(kana) && !seen.has(w.jp) && seen.add(w.jp))
    .sort((a, b) => (b.jp.startsWith(kana) - a.jp.startsWith(kana)) || (b.lv || 5) - (a.lv || 5) || a.jp.length - b.jp.length).slice(0, 2);
}

function showLearn(id) {
  document.querySelectorAll('.learn-cell.sel').forEach(x => x.classList.remove('sel'));
  const cell = [...document.querySelectorAll('.learn-cell')].find(x => x.dataset.learn === id);
  if (cell) cell.classList.add('sel');
  let html, sound;
  if (LEARN.tab === 'kanji') {
    const k = KANJI_ALL.find(x => x.k === id);
    sound = k.w[0][1];
    html = `<div class="learn-top"><b class="jp-text learn-big">${k.k}</b><div><p class="learn-name">${k.hv} <span>${k.mean}</span></p><div class="learn-read">${readingHtml({ kind: 'char', on: k.on, kun: k.kun })}</div></div></div>
      <div class="learn-words">${k.w.map(([jp, kana, mean]) => learnWord({ jp, kana, mean, say: kana })).join('')}</div>`;
  } else {
    const sc = LEARN.tab, other = sc === 'kata' ? 'hira' : 'kata';
    const x = [...H, ...DAKU_POOL, ...YOON_POOL].find(h => h[0] === id);
    const conf = ((sc === 'kata' ? KATA_CONFUSE : HIRA_CONFUSE)[H.includes(x) ? x[1] : ''] || []).map(r => H.find(h => h[1] === r)).filter(Boolean);
    sound = inScript(x[0], sc);
    html = `<div class="learn-top"><button type="button" class="learn-big jp-text" data-say="${sound}" aria-label="Nghe lại ${sound}">${sound}</button><div><p class="learn-name">${x[1]} <span>${other === 'kata' ? 'Katakana' : 'Hiragana'}: <b class="jp-text">${inScript(x[0], other)}</b></span></p>
      ${conf.length ? `<p class="learn-conf">Dễ nhầm với ${conf.map(h => `<b class="jp-text">${inScript(h[0], sc)}</b> ${h[1]}`).join(', ')}</p>` : ''}</div></div>
      <div class="learn-words">${learnExamples(sound, sc).map(learnWord).join('')}</div>`;
  }
  $('learnDetail').innerHTML = html;
  $('learnDetail').scrollTop = 0;
  say(sound);
}

function openLearn(tab) {
  LEARN.tab = tab || (CFG.stageMode === 3 ? 'kanji' : CFG.script === 'kata' ? 'kata' : 'hira');
  LEARN.ret = document.activeElement;
  renderLearn();
  $('learn').classList.remove('hidden');
  $('learnClose').focus();
}
function closeLearn() {
  $('learn').classList.add('hidden');
  stopVoice();
  if (LEARN.ret && LEARN.ret.focus) LEARN.ret.focus();
}

$('learnBtn').onclick = () => openLearn();
$('learnClose').onclick = closeLearn;
$('learn').addEventListener('click', e => {
  if (e.target === $('learn')) return closeLearn();
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.learnTab) { LEARN.tab = b.dataset.learnTab; renderLearn(); }
  else if (b.dataset.learnLv) { LEARN.lv = +b.dataset.learnLv; renderLearn(); }
  else if (b.dataset.learn) showLearn(b.dataset.learn);
  else if (b.dataset.say) say(b.dataset.say);
});
$('learn').addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeLearn();
  if (e.key === 'Tab') { // giữ focus trong hộp thoại
    const f = [...$('learn').querySelectorAll('button')].filter(b => b.offsetParent && b.tabIndex >= 0);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    return;
  }
  const tabs = ['hira', 'kata', 'kanji'];
  if (e.target.dataset.learnTab && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    LEARN.tab = tabs[(tabs.indexOf(LEARN.tab) + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
    renderLearn();
    document.querySelector(`[data-learn-tab="${LEARN.tab}"]`).focus();
  }
});
