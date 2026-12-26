/* ============================================================================================
   6. LOGIC TẠO CÂU HỎI CHO CẢ MÀN 1 VÀ MÀN 2 (KÈM BỘ CHIA BÀI KHÔNG TRÙNG LẶP Ở MÀN 2)
   ============================================================================================ */
const poolArr = () => {
  if (REVIEW && REVIEW.kana) return REVIEW.kana;
  const p = CFG.pool && CFG.pool.length >= 6 ? CFG.pool : H.map((_, k) => k);
  return p.map(k => H[k]);
};
const sh = a => [...a].sort(() => Math.random() - 0.5);
const pick = n => sh(poolArr()).slice(0, n);
const fmt = a => a.map(x => x[1]).join('-');

function distract(ch) {
  const ans = fmt(ch), P = poolArr(), set = new Set();
  let g = 0;
  while (set.size < 3 && g++ < 200) {
    const cp = ch.slice();
    const n = Math.random() < 0.5 ? 1 : 2;
    for (let k = 0; k < n; k++) {
      cp[Math.floor(Math.random() * cp.length)] = P[Math.floor(Math.random() * P.length)];
    }
    const f = fmt(cp);
    if (f !== ans) set.add(f);
  }
  return [...set];
}

let lastDraw = null; // { deckKey, item } của lần rút bài gần nhất (để gắn đơn vị học vào câu hỏi)
let forced = null;   // ôn hằng ngày: ép câu hỏi dùng đúng mục này thay vì rút bài ({ item, script })
function drawFromDeck(deckKey, buildPoolFn) {
  if (forced) { lastDraw = { deckKey, item: forced.item }; return forced.item; }
  if (!m2Decks[deckKey] || m2Decks[deckKey].length === 0) {
    // xáo bài có trọng số: chữ hay sai / lâu chưa gặp có xu hướng được rút trước
    m2Decks[deckKey] = weightedShuffle(buildPoolFn(), it => progDeckWeight(deckKey, it));
  }
  const item = m2Decks[deckKey].pop();
  lastDraw = { deckKey, item };
  return item;
}

/* ---- Bảng chữ: 'hira' | 'kata' | 'mix' ---- */
const SCRIPT_INFO = {
  hira: { short: 'Hiragana', jp: 'ひらがな', sample: 'あ' },
  kata: { short: 'Katakana', jp: 'カタカナ', sample: 'ア' },
  mix: { short: 'Hiragana + Katakana', jp: 'ひら＋カタ', sample: 'あア' }
};
const curScript = () => (REVIEW && REVIEW.script ? REVIEW.script : SCRIPT_INFO[CFG.script] ? CFG.script : 'hira');
// Chọn bảng chữ cho 1 câu hỏi (chế độ Trộn: ngẫu nhiên từng câu)
const pickScript = () => {
  const s = curScript();
  return s === 'mix' ? (Math.random() < 0.5 ? 'hira' : 'kata') : s;
};
const inScript = (str, s) => (s === 'kata' ? toKata(str) : str);

// Đáp án nhiễu cho 1 chữ: ở Katakana ưu tiên các chữ dễ nhầm (シ/ツ, ソ/ン, ク/ケ...)
function confusableFirst(target, s, n) {
  const P = poolArr().filter(x => x[0] !== target[0]);
  let picked = [];
  if (s === 'kata' && KATA_CONFUSE[target[1]]) {
    const want = sh(KATA_CONFUSE[target[1]]).slice(0, 2);
    picked = H.filter(x => want.includes(x[1]));
  }
  const rest = sh(P.filter(x => !picked.includes(x)));
  return [...picked, ...rest].slice(0, n);
}

// Danh sách từ vựng Màn 2 theo bảng chữ đang chọn
function m2Words(group) {
  const s = curScript();
  const lists = {
    dy: [DAKU_YOON_WORDS, K_DAKU_YOON_WORDS],
    choon: [CHOON_WORDS, K_CHOON_WORDS],
    soku: [SOKUON_HATSUON_WORDS, K_SOKUON_HATSUON_WORDS]
  }[group];
  if (s === 'hira') return lists[0];
  if (s === 'kata') return lists[1];
  return [...lists[0], ...lists[1]];
}

/* ---- MÀN 3: KANJI N5 ---- */
// Cấp Kanji đang bật (mặc định N5). Đáp án nhiễu cũng chỉ lấy từ các cấp này để không lộ chữ chưa học.
const kanjiLevels = () => (CFG.m3_levels && CFG.m3_levels.length ? CFG.m3_levels : [5]);
const kanjiActive = () => { const lv = kanjiLevels(); return KANJI_ALL.filter(k => lv.includes(k.lv || 5)); };
const kanjiWordsActive = () => { const lv = kanjiLevels(); return KANJI_WORDS.filter(w => lv.includes(w.lv || 5)); };
const kanjiPool = () => {
  if (REVIEW && REVIEW.kanji) return KANJI_ALL.filter(k => REVIEW.kanji.has(k.k));
  const gs = Object.keys(KANJI_GROUPS).filter(g => CFG.m3_groups && CFG.m3_groups.includes(g));
  const use = gs.length ? gs : Object.keys(KANJI_GROUPS);
  return kanjiActive().filter(k => use.includes(k.g));
};
const kanjiWordPool = () => {
  const ks = new Set(kanjiPool().map(k => k.k));
  return KANJI_WORDS.filter(w => ks.has(w.k));
};
// Từ làm đáp án nhiễu: theo cấp đang bật (ván ôn tập thì lấy mọi cấp vì chữ yếu có thể thuộc cấp nào cũng được)
const kanjiWordsAll = () => (REVIEW ? KANJI_WORDS : kanjiWordsActive());
const similarOf = ch => {
  const out = new Set();
  KANJI_SIMILAR.forEach(grp => { if (grp.includes(ch)) grp.forEach(x => x !== ch && out.add(x)); });
  return [...out];
};
const kanjiLabel = kj => `${kj.hv} · ${kj.mean}`;

// Lấy n phần tử khác nhau theo thứ tự ưu tiên của các danh sách, bỏ trùng theo keyFn
function pickDistinct(lists, n, keyFn, exclude) {
  const seen = new Set(exclude), out = [];
  for (const list of lists) {
    for (const x of sh(list)) {
      const key = keyFn(x);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(x);
      if (out.length >= n) return out;
    }
  }
  return out;
}

function mkKanji(kind) {
  if (kind === 'k_mean') {
    const kj = drawFromDeck('k1', kanjiPool);
    const act = REVIEW ? KANJI_ALL : kanjiActive();
    const sim = act.filter(x => similarOf(kj.k).includes(x.k));
    const same = act.filter(x => x.g === kj.g && x.k !== kj.k);
    const others = act.filter(x => x.k !== kj.k);
    const wrong = pickDistinct([sim, same, others], 3, kanjiLabel, [kanjiLabel(kj)]).map(kanjiLabel);
    const word = kj.w[0];
    return { pr: '', big: kj.k, opts: sh([kanjiLabel(kj), ...wrong]), ans: kanjiLabel(kj), say: word[1], read: { kind: 'char', on: kj.on, kun: kj.kun } };
  }
  if (kind === 'k_read') {
    const w = drawFromDeck('k2', kanjiWordPool);
    const pool = kanjiWordsAll().filter(x => x.jp !== w.jp);
    const near = pool.filter(x => Math.abs(x.kana.length - w.kana.length) <= 1);
    // Từ dài có ít từ cùng độ dài: dự phòng bằng mọi từ trong cấp đang bật, cuối cùng là mọi cấp
    const wrong = pickDistinct([w.wrong, near.filter(x => x.g === w.g).map(x => x.kana), near.map(x => x.kana), pool.map(x => x.kana), KANJI_WORDS.map(x => x.kana)], 3, x => x, [w.kana]);
    return { pr: '', big: w.jp, opts: sh([w.kana, ...wrong]), ans: w.kana, say: w.kana, read: { kind: 'word', jp: w.jp, kana: w.kana, mean: w.mean, reveal: true } };
  }
  // k_listen: nghe cách đọc, chọn từ viết bằng Kanji
  const w = drawFromDeck('k3', kanjiWordPool);
  const chars = [...w.jp];
  const simChars = chars.flatMap(similarOf);
  const all = kanjiWordsAll();
  const share = all.filter(x => x.jp !== w.jp && [...x.jp].some(c => chars.includes(c) || simChars.includes(c)));
  const same = all.filter(x => x.jp !== w.jp && x.g === w.g);
  const okKana = x => x.kana !== w.kana;
  const wrong = pickDistinct([share.filter(okKana), same.filter(okKana), all.filter(okKana)], 3, x => x.jp, [w.jp]).map(x => x.jp);
  return { pr: '', big: '🔊', opts: sh([w.jp, ...wrong]), ans: w.jp, say: w.kana, read: { kind: 'word', jp: w.jp, kana: w.kana, mean: w.mean, reveal: true } };
}

// Gắn đơn vị học + bộ bài vào câu hỏi (để ghi nhận tiến độ và cho câu sai quay lại sớm)
function mk(kind) {
  lastDraw = null;
  const q = mkRaw(kind);
  if (lastDraw) {
    q.deckKey = lastDraw.deckKey;
    q.item = lastDraw.item;
    q.unit = progUnitOfQuestion(lastDraw.deckKey, lastDraw.item, q);
  }
  return q;
}

function mkRaw(kind) {
  if (kind.startsWith('k_')) return mkKanji(kind);
  if (kind.startsWith('v_')) return mkVocab(kind);
  const S = (forced && forced.script) || pickScript();

  if (kind === 'm2_read_syllable') {
    const item = drawFromDeck('w1', () => {
      let pool = [];
      if (CFG.m2_daku) pool.push(...DAKU_POOL.map(x => ({ type: 'syl', data: x })));
      if (CFG.m2_yoon) pool.push(...YOON_POOL.map(x => ({ type: 'syl', data: x })));
      if (CFG.m2_daku || CFG.m2_yoon) {
        pool.push(...m2Words('dy').map(w => ({ type: 'word', data: w })));
      }
      if (pool.length === 0) pool = [...DAKU_POOL, ...YOON_POOL].map(x => ({ type: 'syl', data: x }));
      return pool;
    });

    if (item.type === 'word') {
      const w = item.data;
      return { pr: '', big: w.jp, opts: sh([w.romaji, ...w.wrongR]), ans: w.romaji, say: w.jp };
    }

    const s = item.data;
    const jp = inScript(s[0], S);
    return { pr: '', big: jp, opts: sh([s[1], ...s[2]]), ans: s[1], say: jp };
  }

  if (kind === 'm2_read_word') {
    const w = drawFromDeck('w2', () => {
      let pool = [];
      if (CFG.m2_choon) pool.push(...m2Words('choon'));
      if (CFG.m2_sokuon) pool.push(...m2Words('soku'));
      if (pool.length === 0) pool = [...m2Words('choon'), ...m2Words('soku')];
      return pool;
    });
    return { pr: '', big: w.jp, opts: sh([w.romaji, ...w.wrongR]), ans: w.romaji, say: w.jp };
  }

  if (kind === 'm2_listen_word') {
    const item = drawFromDeck('w3', () => {
      let pool = [];
      if (CFG.m2_choon) pool.push(...m2Words('choon').map(w => ({ type: 'word', data: w })));
      if (CFG.m2_sokuon) pool.push(...m2Words('soku').map(w => ({ type: 'word', data: w })));
      if (CFG.m2_daku || CFG.m2_yoon) {
        pool.push(...m2Words('dy').map(w => ({ type: 'word', data: w })));
      }
      if (pool.length === 0) pool = [...m2Words('choon'), ...m2Words('soku')].map(w => ({ type: 'word', data: w }));
      return pool;
    });

    const w = item.data;
    return { pr: '', big: '🔊', opts: sh([w.jp, ...w.wrongJ]), ans: w.jp, say: w.jp };
  }

  if (kind === 'r1') {
    const ch = drawFromDeck('m1_r1', () => poolArr());
    const o = confusableFirst(ch, S, 3).map(x => x[1]);
    const jp = inScript(ch[0], S);
    return { pr: '', big: jp, opts: sh([ch[1], ...o]), ans: ch[1], say: jp };
  }
  if (kind === 'ls') {
    const target = drawFromDeck('m1_ls', () => poolArr());
    const ch = [target, ...confusableFirst(target, S, 3)];
    const ans = inScript(target[0], S);
    return {
      pr: '',
      big: '🔊',
      opts: sh(ch.map(x => inScript(x[0], S))),
      ans,
      say: ans,
      hint: target[1]
    };
  }
  const n = kind === 'rn' ? (Math.random() < 0.5 ? 2 : 3) : (+CFG.len3 || 5);
  const ch = pick(n), ans = fmt(ch);
  const jpStr = inScript(ch.map(x => x[0]).join(''), S);
  return { pr: '', big: jpStr, opts: sh([ans, ...distract(ch)]), ans, say: jpStr };
}

const QUESTION_VEG_PAIRS = [
  ['🍅', '🥬'],
  ['🥬', '🥕'],
  ['🍅', '🥦'],
  ['🌽', '🍆'],
  ['🎃', '🥒'],
  ['🍠', '🫑']
];
const OPT_VEG_ICONS = ['🍅', '🥬', '🥕', '🥦', '🌽', '🍆', '🥒', '🍠'];

const MINI_DAIKON_SVG = `<svg viewBox="0 0 120 120" class="w-5 h-5 sm:w-6 sm:h-6 shrink-0 drop-shadow-sm"><g transform="translate(60,62) rotate(35) scale(0.95)"><path d="M-12,-34 L-20,-62 L-11,-65 L-4,-36 Z" fill="#8bc353" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M2,-36 L14,-64 L23,-59 L9,-33 Z" fill="#8bc353" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M-18,-30 C-16,-45 -10,-58 -6,-67 L3,-63 C-2,-52 -6,-40 -8,-29 Z" fill="#a3d96c" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M-6,-32 C-2,-46 5,-58 11,-66 L20,-60 C13,-50 6,-39 2,-30 Z" fill="#a3d96c" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M5,-28 C12,-39 20,-48 28,-54 L34,-45 C25,-38 17,-30 11,-22 Z" fill="#a3d96c" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M-21,-24 C-12,-33 12,-33 21,-24 C27,-12 22,16 6,44 C2,51 -1,56 -4,59 C-7,62 -10,59 -8,54 C-6,49 -9,43 -14,32 C-24,10 -27,-12 -21,-24 Z" fill="#ffffff" stroke="#3c3c3c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-19,-18 C-10,-26 10,-26 19,-18 C21,-10 20,-2 18,4 Q0,10 -18,4 C-20,-2 -21,-10 -19,-18 Z" fill="#e5f9d0"/></g></svg>`;

/* ---- Phát âm: ưu tiên giọng thu sẵn (VOICEVOX:四国めたん, tools/gen-audio.py), không có thì dùng giọng trình duyệt ----
   - audio/manifest.json: chữ → file mp3 (âm tiết đơn và từ thật; Katakana dùng chung file với Hiragana)
   - cụm chữ ngẫu nhiên (Phần 2–3 Màn 1) được ghép từ các âm tiết đơn
   - tốc độ: CFG.rate 0.75 là bình thường; kéo thanh tốc độ thì playbackRate đổi theo (giữ nguyên cao độ) */
const VOICE = { files: null, cur: null, token: 0, ready: false };
const VOICE_BASE = 'audio/';
(function loadVoiceManifest() {
  try {
    fetch(VOICE_BASE + 'manifest.json').then(r => r.ok ? r.json() : null).then(m => { if (m && m.files) { VOICE.files = m.files; VOICE.ready = true; } }).catch(() => {});
  } catch (e) { /* không có manifest: dùng giọng trình duyệt */ }
})();

// Tách chuỗi thành các âm tiết đơn (kana + ゃゅょ nhỏ); trả về null nếu có ký tự không phải kana
function voiceUnits(t) {
  const m = t.match(/[぀-ゟ゠-ヿ][ゃゅょャュョ]?/g);
  return m && m.join('') === t ? m : null;
}

function voicePlaylist(t) {
  if (!VOICE.files || CFG.voice === false) return null;
  if (VOICE.files[t]) return [VOICE.files[t]];
  const us = voiceUnits(t);
  if (!us || us.length > 8) return null;
  const fs = us.map(u => VOICE.files[u]);
  return fs.every(Boolean) ? fs : null;
}

/* Nạp sẵn giọng đọc để phát được ngay, không phải chờ tải và giải mã lúc cần:
   - tốc độ thường: giải mã sẵn thành AudioBuffer, phát bằng Web Audio (trễ ít nhất)
   - tốc độ khác: giữ sẵn thẻ Audio, vì Web Audio đổi tốc độ thì méo cao độ
   - iPhone/iPad đời cũ (không có navigator.audioSession): Web Audio bị tắt theo nút gạt im lặng nên cũng dùng thẻ Audio */
const VOICE_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const VOICE_WARM_MAX = 60;
const voiceWarm = new Map(); // file → { buf, at } hoặc { el }
const voiceRate = () => Math.min(1.5, Math.max(0.6, (+CFG.rate || 0.75) / 0.75));
const voiceUseWeb = () => Math.abs(voiceRate() - 1) < 0.01 && (!VOICE_IOS || !!navigator.audioSession);

// Vị trí bắt đầu có tiếng (bỏ khoảng lặng đầu file, chừa 8ms cho khỏi cụt âm)
function voiceOnset(buf) {
  const d = buf.getChannelData(0);
  let peak = 0;
  for (let k = 0; k < d.length; k++) peak = Math.max(peak, Math.abs(d[k]));
  let k = 0;
  while (k < d.length && Math.abs(d[k]) < peak * 0.02) k++;
  return Math.max(0, k / buf.sampleRate - 0.008);
}

function voicePreload(...texts) {
  try {
    const web = voiceUseWeb();
    texts.forEach(t => (t && voicePlaylist(t) || []).forEach(f => {
      const old = voiceWarm.get(f);
      if (old && (web ? 'buf' in old : old.el)) return;
      if (web && !audioCtx) ensureAudio();
      if (web && !audioCtx) return;
      const item = web ? { buf: null, at: 0 } : { el: new Audio(VOICE_BASE + f) };
      voiceWarm.set(f, item);
      if (voiceWarm.size > VOICE_WARM_MAX) voiceWarm.delete(voiceWarm.keys().next().value);
      if (!web) { item.el.preload = 'auto'; return; }
      fetch(VOICE_BASE + f).then(r => r.arrayBuffer())
        .then(b => new Promise((ok, no) => audioCtx.decodeAudioData(b, ok, no)))
        .then(buf => { item.at = voiceOnset(buf); item.buf = buf; })
        .catch(() => { voiceWarm.delete(f); });
    }));
  } catch (e) { /* không nạp sẵn được thì lúc đọc sẽ tải như thường */ }
}

// Phát ngay bản đã giải mã; trả về false nếu chưa sẵn sàng
function playWarmBuffer(f, onended) {
  const w = voiceWarm.get(f);
  if (!w || !w.buf || !voiceUseWeb() || !audioCtx || audioCtx.state !== 'running') return false;
  if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (e) { /* bỏ qua */ } }
  const src = audioCtx.createBufferSource();
  src.buffer = w.buf;
  src.connect(audioCtx.destination);
  src.onended = onended;
  VOICE.cur = { pause: () => src.stop() };
  src.start(0, w.at);
  return true;
}

function stopVoice() {
  VOICE.token++;
  if (VOICE.cur) { try { VOICE.cur.pause(); } catch (e) { /* bỏ qua */ } VOICE.cur = null; }
}

function playPlaylist(list) {
  const my = ++VOICE.token;
  const rate = voiceRate();
  let i = 0;
  const next = () => {
    if (my !== VOICE.token || i >= list.length) return;
    const f = list[i++];
    if (playWarmBuffer(f, () => setTimeout(next, 60))) return;
    const warm = voiceWarm.get(f), a = (warm && warm.el) || new Audio(VOICE_BASE + f);
    if (warm && warm.el) a.currentTime = 0;
    a.preservesPitch = true; a.playbackRate = rate;
    VOICE.cur = a;
    a.onended = () => setTimeout(next, 60);
    a.onerror = () => { if (my === VOICE.token) speakFallback(list.__text); };
    const p = a.play();
    if (p && p.catch) p.catch(() => { /* trình duyệt chặn phát tự động: bỏ qua, lần bấm loa sẽ phát */ });
  };
  next();
}

function speakFallback(t) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ja-JP';
    u.rate = +CFG.rate || 0.75;
    const voices = window.speechSynthesis.getVoices() || [];
    const v = voices.find(v => v.lang && v.lang.startsWith('ja'));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function say(t) {
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    stopVoice();
    const list = voicePlaylist(t);
    if (list) { list.__text = t; playPlaylist(list); return; }
    speakFallback(t);
  } catch (e) {}
}

function sayBubble(t, dur = 1.4) {
  bub = { t, l: dur };
}

function addFloatingText(txt, x, y, col = '#ffd93d') {
  floatingTexts.push({ txt, x, y, vy: -65, l: 1.1, col });
}

function showWalkPlaceholderQuiz() {
  $('p').classList.remove('hidden');
  $('quizBody').classList.remove('hidden');
  $('endBanner').classList.add('hidden');
  // Cả Màn 1 và Màn 2: Lược bỏ hoàn toàn phần tiêu đề và nghĩa/hướng dẫn trong khung câu hỏi
  if ($('quizTopRow')) $('quizTopRow').classList.add('hidden');
  if ($('quizKeyHint')) $('quizKeyHint').classList.add('hidden');
  $('pr').classList.add('hidden');
  $('wordMeaning').classList.add('hidden');
  $('big').textContent = '・・・';
  readingHide();
  $('sp').classList.add('hidden');
  const box = $('opts');
  box.innerHTML = '';
  for (let idx = 0; idx < 4; idx++) {
    const b = document.createElement('button');
    b.disabled = true;
    b.className = 'q-block-btn bg-white rounded-2xl py-1.5 sm:py-2 px-3 font-black text-sm sm:text-lg flex items-center justify-between gap-2 opacity-60';
    b.innerHTML = `
      <span class="inline-flex items-center justify-center w-6 h-6 text-xs rounded-lg bg-white border-2 border-[#1e293b] text-[#1e293b]">
        ${idx + 1}
      </span>
      <span class="jp-text flex-1 text-center tracking-wide text-slate-400">...</span>
    `;
    box.appendChild(b);
  }
  syncStageSizeAndHiDPI();
}

// Hẹn giờ gắn với ván đang chơi: bỏ qua nếu người chơi đã về trang chủ hoặc mở ván khác trước khi tới giờ
let roundId = 0;
const later = (fn, ms) => { const r = roundId; setTimeout(() => { if (r === roundId) fn(); }, ms); };

function start() {
  roundId++;
  ensureAudio();
  playSfx('jump');
  ev = [];
  let k = 0;
  m2Decks = { w1: [], w2: [], w3: [] };

  if (CFG.stageMode === 6) {
    // Gõ nhanh: mỗi phần tử ev là một chữ; logic ở typing.js
    for (let j = 0; j < typeN(); j++) ev.push({ x: 0, s: 1, kind: 'type', done: false });
    m2Decks = { w1: [], w2: [], w3: [] };
    typeStartGame();
  } else if (CFG.stageMode === 5) {
    // Ghép cặp: mỗi phần tử ev là một vòng; bảng ghép dựng ở match.js
    for (let j = 0; j < matchRounds(); j++) ev.push({ x: 0, s: 1, kind: 'match', done: false });
    m2Decks = { w1: [], w2: [], w3: [] };
    matchStartGame();
  } else if (CFG.stageMode === 4) {
    // Mưa kana: mỗi chữ là một câu 'r1' (đọc 1 chữ); engine riêng ở draw/rain.js
    for (let j = 0; j < (+CFG.rainN || 30); j++) ev.push({ x: 0, s: 1, kind: 'r1', done: false });
    m2Decks = { w1: [], w2: [], w3: [] };
    rainStartGame();
  } else if (CFG.stageMode >= 2) {
    const thiefTypes = THIEF_TYPES;
    if (REVIEW && REVIEW.type === 'daily') {
      REVIEW.queue.forEach((unit, j) => ev.push({ x: 520, s: 1, kind: 'daily', unit, thiefType: thiefTypes[j % thiefTypes.length], done: false }));
    } else if (REVIEW && REVIEW.type === 'vocab') {
      vocabQuestions(REVIEW.topic).forEach((q, j) => ev.push({ x: 520, s: 1, kind: q.ask, ...q, thiefType: thiefTypes[j % thiefTypes.length], done: false }));
    } else if (REVIEW && REVIEW.boss) {
      // Boss ôn chữ hay sai: mỗi câu đúng là một đòn đánh; số câu theo số chữ cần ôn (8–14)
      const nWeak = REVIEW.type === 'kana' ? REVIEW.kana.length : REVIEW.kanji.size;
      const n = Math.min(14, Math.max(8, nWeak * 2));
      const kinds = REVIEW.type === 'kana' ? ['r1', 'r1', 'ls'] : ['k_mean', 'k_read', 'k_listen'];
      for (let j = 0; j < n; j++) ev.push({ x: 0, s: 1, kind: kinds[j % kinds.length], thiefType: 'boss', done: false });
    } else {
    const waves = CFG.stageMode === 3
      ? (REVIEW ? [[1, 'k_mean', 6], [2, 'k_read', 6], [3, 'k_listen', 6]] : [[1, 'k_mean', +CFG.m3w1 || 10], [2, 'k_read', +CFG.m3w2 || 10], [3, 'k_listen', +CFG.m3w3 || 10]])
      : [[1, 'm2_read_syllable', +CFG.m2w1 || 15], [2, 'm2_read_word', +CFG.m2w2 || 15], [3, 'm2_listen_word', +CFG.m2w3 || 15]];
    for (const [s, kind, n] of waves) {
      for (let j = 0; j < n; j++) {
        ev.push({
          x: 520,
          s,
          kind,
          thiefType: thiefTypes[(k + j) % thiefTypes.length],
          done: false
        });
        k++;
      }
    }
    }
    bossHpShown = 1;
    m2ThiefX = 760;
    m2ThiefFly = 0;
    m2StolenAnim = 0;
    m2Projectile = null;
  } else {
    // Ôn tập: ván ngắn ~20 câu, nhiều câu 1 chữ để luyện đúng chữ hay sai
    const counts = REVIEW ? [8, 4, 6, 2] : [+CFG.c1 || 10, +CFG.c2a || 8, +CFG.c2b || 8, +CFG.c3 || 6];
    for (const [s, kind, n] of [
      [1, 'r1', counts[0]],
      [2, 'rn', counts[1]],
      [2, 'ls', counts[2]],
      [3, 'r5', counts[3]]
    ]) {
      for (let j = 0; j < n; j++) {
        ev.push({
          x: 420 + k * 460,
          s,
          kind,
          clue: CLUE_TYPES[k % CLUE_TYPES.length],
          done: false
        });
        k++;
      }
    }
    mx = 420 + k * 460 + 360;
  }

  i = 0;
  cam = 0;
  mode = 'walk';
  lives = +CFG.lives || 3;
  anim = 0;
  hit = 0;
  coinPulse = 0; heartPulse = 0; coinFx = [];
  score = 0;
  coins = 0;
  sp = [];
  floatingTexts = [];

  missReset();
  document.body.classList.add('is-playing');
  $('matchBody').classList.add('hidden');
  $('typeBody').classList.add('hidden');
  renderCharacterPreviews();
  $('ov').classList.add('hidden');
  $('st').classList.add('hidden');
  $('stageWrap').classList.remove('hidden');
  $('homeBtn').classList.remove('hidden');
  showWalkPlaceholderQuiz();
  if (CFG.stageMode === 5) matchPrepareUI();
  if (CFG.stageMode === 6) typePrepareUI();
  syncStageSizeAndHiDPI();
  running = true;

  const info = CHAR_INFO[CFG.char] || CHAR_INFO.poko;
  sayBubble(info.startQuotes[Math.floor(Math.random() * info.startQuotes.length)], 1.8);
}

$('homeBtn').onclick = () => {
  roundId++;
  running = false;
  mode = 'idle';
  document.body.classList.remove('is-playing');
  $('stageWrap').classList.add('hidden');
  $('p').classList.add('hidden');
  $('st').classList.add('hidden');
  $('ov').classList.remove('hidden');
  $('homeBtn').classList.add('hidden');
  renderCharacterPreviews();
  selectStageMode((REVIEW && REVIEW.back) || CFG.stageMode || 1, true); // thoát ôn tập/Boss, trả tiêu đề về như thường (cũng đặt REVIEW = null)
  renderProgress();
};

$('btnReplaySame').onclick = () => { if (!(REVIEW && REVIEW.type === 'daily')) start(); else if (!startDaily()) $('homeBtn').onclick(); };
$('btnSwitchStage').onclick = () => {
  selectStageMode(CFG.stageMode % 6 + 1);
  start();
};
$('btnBackMenu').onclick = () => $('homeBtn').onclick();

$('sfxBtn').onclick = () => {
  CFG.sfx = !CFG.sfx;
  savec();
  $('sfxIcon').innerHTML = icon(CFG.sfx ? 'volume-on' : 'volume-off');
  if (CFG.sfx) playSfx('select');
};

if ($('fsBtn')) {
  $('fsBtn').onclick = () => {
    const docEl = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }
    const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
    if (req) {
      Promise.resolve(req.call(docEl)).catch(() => {
        try {
          // Đang bị nhúng trong iframe không cho fullscreen: mở trang ở tab mới
          window.open(location.href, '_blank');
        } catch (e) {}
      });
    }
  };
}

/* ============================================================================================
   7. HIỂN THỊ CÂU HỎI & XỬ LÝ TRẢ LỜI TRẮC NGHIỆM
   ============================================================================================ */
function ask() {
  const e = ev[i];
  forced = e.unit ? questionOfUnit(e.unit) : null;
  cur = mk(e.ask || (forced ? forced.kind : e.kind));
  forced = null;
  voicePreload(cur.say);

  $('p').classList.remove('hidden');
  $('quizBody').classList.remove('hidden');
  $('endBanner').classList.add('hidden');

  if (cur.big === '🔊') {
    $('big').innerHTML = icon('volume-on', 'icon icon-xl');
    $('big').setAttribute('aria-label', 'Nghe lại phát âm');
  } else {
    $('big').textContent = cur.big;
    $('big').style.setProperty('--n', [...cur.big].length);
    $('big').removeAttribute('aria-label');
  }
  $('big').onclick = () => {
    if (cur && cur.say) say(cur.say);
  };
  $('big').classList.toggle('big-vi', cur.vocab === 'jp'); // câu hỏi là nghĩa tiếng Việt
  $('big').classList.toggle('big-long', cur.vocab === 'mean' && [...cur.big].length > 5);
  readingShowForQuestion(cur);

  const pair = QUESTION_VEG_PAIRS[i % QUESTION_VEG_PAIRS.length];
  $('vegLeft').textContent = pair[0];
  $('vegRight').textContent = pair[1];

  // Cả Màn 1 và Màn 2: Lược bỏ hoàn toàn tiêu đề và nghĩa/hướng dẫn trong khung câu hỏi, chỉ để lại câu hỏi và đáp án
  if ($('quizTopRow')) $('quizTopRow').classList.add('hidden');
  if ($('quizKeyHint')) $('quizKeyHint').classList.add('hidden');
  $('pr').classList.add('hidden');
  $('wordMeaning').classList.add('hidden');

  if (cur.big === '🔊' && cur.say) {
    $('sp').classList.remove('hidden');
    $('sp').onclick = () => say(cur.say);
    later(() => say(cur.say), 80);
  } else {
    $('sp').classList.add('hidden');
  }

  const box = $('opts');
  box.innerHTML = '';
  // Đáp án dài (romaji, từ dài) thì xếp 2 cột cho thoáng để không phải xuống dòng giữa từ; đáp án ngắn thì 4 cột từ màn rộng
  const longest = Math.max(cur.vocab ? 9 : 0, ...cur.opts.map(o => [...String(o)].length));
  box.className = 'grid gap-2 sm:gap-2.5 w-full ' + (longest > 8 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4');
  cur.opts.forEach((op, idx) => {
    const b = document.createElement('button');
    b.className = 'q-block-btn bg-white rounded-2xl py-1.5 sm:py-2 px-3 font-black text-sm sm:text-lg flex items-center justify-between gap-2';
    const vegIcon = OPT_VEG_ICONS[(i + idx) % OPT_VEG_ICONS.length];
    // Đáp án Kanji "HÁN VIỆT · nghĩa": tách 2 tầng chữ (Hán Việt đậm, nghĩa nhạt hơn) cho dễ quét mắt
    const two = cur.read && cur.read.kind === 'char' && String(op).includes(' · ') ? String(op).split(' · ') : null;
    const label = two ? `<span class="opt-hv">${two[0]}</span><span class="sr-only"> · </span><span class="opt-mean">${two.slice(1).join(' · ')}</span>` : cur.vocab ? vocabOptLabel(cur, op) : op;
    b.innerHTML = `
      <span class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-lg bg-white border-2 border-[#1e293b] text-[#1e293b]">
        ${idx + 1}<span class="hidden sm:inline" aria-hidden="true">${vegIcon}</span>
      </span>
      <span class="jp-text flex-1 text-center tracking-wide text-[#1e293b] ${two || cur.vocab ? 'opt-two' : op.length > 9 ? 'text-sm sm:text-base leading-snug' : ''}">${label}</span>
    `;
    b.onclick = () => {
      b.blur();
      choose(op, b);
    };
    box.appendChild(b);
  });
  syncStageSizeAndHiDPI();
}

function spawnSparkles(x, y, col = '#fde047', count = 16) {
  for (let k = 0; k < count; k++) {
    const ang = (Math.PI * 2 * k) / count + Math.random() * 0.3;
    const spd = 65 + Math.random() * 125;
    sp.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 40,
      l: 0.55 + Math.random() * 0.35,
      col
    });
  }
}

function choose(op, btn) {
  if (mode !== 'quiz' || CFG.stageMode >= 5) return; // Màn 5, 6 không dùng nút đáp án
  if (CFG.stageMode === 4) return rainChoose(op, btn);
  const info = CHAR_INFO[CFG.char] || CHAR_INFO.poko;

  if (op === cur.ans) {
    if (cur.unit && !cur._wrong) progRecord(cur.unit, true); // đúng ngay lần đầu
    btn.classList.add('ok');
    document.querySelectorAll('#opts button').forEach(b => (b.disabled = true));
    playSfx('coin');
    playSfx('kick');
    if (cur.say) say(cur.say);
    readingReveal(cur);

    const pts = CFG.stageMode === 3 ? 200 : CFG.stageMode === 2 ? 150 : 100;
    score += pts;
    earnCoins(1);
    coinPulse = 0.55;
    if (!REDUCE_MOTION) {
      const fx = CFG.stageMode >= 2 ? m2ThiefX : ev[i].x - 65 - cam;
      coinFx.push({ x: fx, y: GY - 40, t: 0, d: 0.6 });
    }
    sayBubble(info.okQuotes[Math.floor(Math.random() * info.okQuotes.length)], 1.3);

    if (CFG.stageMode >= 2) {
      m2Projectile = { x: 280, y: GY - 34, targetX: m2ThiefX };
      m2ThiefFly = 0.01;
      spawnSparkles(m2ThiefX, GY - 28, '#4ade80', 18);
      addFloatingText(REVIEW && REVIEW.boss ? `+${pts} 💥 ヒット!` : `+${pts} 🍅 どろぼう退散!`, m2ThiefX - 40, GY - 65, '#4ade80');
    } else {
      const worldX = ev[i].x - 65;
      const screenX = worldX - cam;
      spawnSparkles(screenX, GY - 24, '#fde047', 18);
      addFloatingText(`+${pts} 🪙 大根GET!`, screenX - 20, GY - 60, '#fde047');
    }

    later(() => {
      mode = 'anim';
      anim = 0;
    }, 240);
  } else {
    if (!cur._wrong) missFromQuestion(cur, op);
    const firstWrong = !cur._wrong;
    cur._wrong = true;
    if (cur.unit && firstWrong) {
      progRecord(cur.unit, false);
      // cho chữ vừa sai quay lại sớm (sau ~2 câu nữa)
      const dk = m2Decks[cur.deckKey];
      if (dk) dk.splice(Math.max(0, dk.length - 2), 0, cur.item);
      // ôn hằng ngày: hỏi lại chữ vừa sai một lần ở cuối ván
      if (ev[i].unit && !ev[i].again) ev.push({ ...ev[i], again: true });
    }
    btn.classList.add('bad');
    btn.disabled = true;
    playSfx('bad');
    lives--;
    hit = 0.7;
    heartPulse = 0.7;
    sayBubble(info.badQuotes[Math.floor(Math.random() * info.badQuotes.length)], 1.4);

    if (CFG.stageMode >= 2) {
      m2StolenAnim = 0.85;
      addFloatingText(REVIEW && REVIEW.boss ? '-1 ❤️ モジバケの反撃!' : '-1 ❤️ 畑が危ない!', 140, GY - 85, '#f87171');
    } else {
      addFloatingText('-1 ❤️ ざんねん!', PX, GY - 75, '#f87171');
    }

    if (lives <= 0) {
      later(() => end(false), 450);
    }
  }
}

window.addEventListener('keydown', e => {
  if (mode === 'quiz' && ['1', '2', '3', '4'].includes(e.key)) {
    const idx = +e.key - 1;
    const btns = document.querySelectorAll('#opts button');
    if (btns[idx] && !btns[idx].disabled) btns[idx].click();
  }
});

function fireConfetti() {
  if (typeof window.confetti === 'function') {
    try {
      window.confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}
  }
}

// Lời tổng kết ván Boss: số chữ hay sai trước và sau ván (câu đúng ngay lần đầu đưa chữ lên hộp cao hơn)
function bossEndText(win) {
  const left = REVIEW.type === 'kana' ? new Set(progWeak().kana.map(o => o.h[1])).size : progWeak().kanji.length;
  const unit = REVIEW.type === 'kana' ? 'chữ cái' : 'Kanji';
  // một chữ chỉ ra khỏi danh sách hay sai khi lên hộp 2 (đúng ngay lần đầu 2 lần), nên đôi khi số chưa giảm sau 1 ván
  const state = left < REVIEW.weakBefore
    ? `Chữ ${unit} hay sai: ${REVIEW.weakBefore} → ${left}.`
    : `Chữ ${unit} hay sai: còn ${left} (một chữ cần đúng ngay lần đầu vài lần nữa mới thoát danh sách).`;
  return win
    ? `Bạn đã đánh bại モジバケ sau ${ev.length} đòn (Điểm: ${score}). ${state} Chơi lại để đánh tiếp, những chữ còn sai sẽ quay lại sớm!`
    : `モジバケ vẫn còn đứng vững: bạn đã tung ${i}/${ev.length} đòn (Điểm: ${score}). ${state} Bấm "Chơi lại màn này" để đấu lại.`;
}

function end(win) {
  renderProgress();
  renderMiss();
  mode = win ? 'win' : 'over';
  winT = 0;
  anim = 0;

  $('p').classList.remove('hidden');
  $('quizBody').classList.add('hidden');
  $('endBanner').classList.remove('hidden');
  $('endBanner').classList.add('flex');

  const charName = (CHAR_INFO[CFG.char] || CHAR_INFO.poko).name;
  if (win) {
    playSfx('win');
    fireConfetti();
    earnCoins(10, false);
    score += 1000;
    $('endBadge').textContent = CFG.stageMode === 6 ? `⌨️ HẠNG ${TYPE.result.rank}!` : CFG.stageMode === 5 ? `🈴 ${matchGrade()}!` : CFG.stageMode === 4 ? '☔ HỨNG XONG CƠN MƯA CHỮ!' : REVIEW && REVIEW.boss ? '👹 ĐÃ ĐÁNH BẠI モジバケ!' : '🧺 BÁC GUMA ĐẾN THU MUA NÔNG SẢN!';
    $('endBadge').className = 'px-3 py-0.5 rounded-full bg-yellow-400 border-2 border-[#2b1810] text-[#2b1810] font-black text-xs sm:text-sm shadow';
    $('endTitle').textContent = `🎉 Hoàn thành xuất sắc cùng ${charName}! (Điểm: ${score} • 🪙 ${coins})`;
    $('endDesc').textContent = REVIEW && REVIEW.boss
      ? bossEndText(true)
      : CFG.stageMode === 6
      ? typeEndText()
      : CFG.stageMode === 5
      ? `Bạn đã ghép đúng ${MATCH.total} cặp trong ${matchRounds()} vòng, sai ${MATCH.miss} lần. Xếp loại: ${matchGrade()}${MATCH.miss === 0 ? ' 🎌 Hoàn hảo!' : ''}. Chữ nào sai sẽ được ghi vào bảng tiến độ để ôn lại.`
      : CFG.stageMode === 4
      ? `Bạn đã hứng ${RAIN.caught}/${ev.length} giọt chữ, combo cao nhất x${RAIN.best} (Điểm: ${score}). Chữ nào hay sai sẽ được ghi vào bảng tiến độ để ôn lại.`
      : CFG.stageMode === 3
      ? `Bạn đã vượt qua ${ev.length} câu hỏi Kanji N5 và bảo vệ khu vườn thành công! Bác Guma (グマおじ) đã chạy xe tải đến thu mua cà chua 🍅 và củ cải trắng 大根 của bạn!`
      : CFG.stageMode === 2
      ? `Bạn đã trả lời đúng toàn bộ ${ev.length} câu hỏi và bảo vệ khu vườn thành công! Bác Guma (グマおじ) đã chạy xe tải đến thu mua cà chua 🍅 và củ cải trắng 大根 từ vườn của bạn!`
      : `Bạn đã vượt qua ${ev.length} thử thách nhổ củ cải trắng! Bác Guma (グマおじ) đã chạy xe tải đến tận vườn thu mua toàn bộ cà chua 🍅 và củ cải trắng 大根 của bạn!`;
  } else {
    $('endBadge').textContent = CFG.stageMode === 4 ? '💔 HẾT TIM, CHỮ RƠI HẾT RỒI' : REVIEW && REVIEW.boss ? '💔 HẾT TIM, モジバケ THẮNG' : '💔 HẾT LƯỢT TIM BẢO VỆ VƯỜN';
    $('endBadge').className = 'px-3 py-0.5 rounded-full bg-rose-500 border-2 border-[#2b1810] text-white font-black text-xs sm:text-sm shadow';
    $('endTitle').textContent = `😢 Đừng bỏ cuộc nhé! Hãy thử lại cùng ${charName}!`;
    $('endDesc').textContent = REVIEW && REVIEW.boss ? bossEndText(false) : CFG.stageMode === 4 ? `Bạn đã hứng ${RAIN.caught}/${ev.length} giọt chữ, combo cao nhất x${RAIN.best} (Điểm: ${score}). Bấm "Chơi lại màn này" để thử lại.` : `Bạn đã hoàn thành ${i}/${ev.length} câu hỏi (Điểm: ${score}). Hãy bấm "Chơi lại màn này" để tiếp tục bảo vệ vườn rau và đón xe thu mua của bác Guma nhé!`;
  }

  const daily = !!REVIEW && REVIEW.type === 'daily';
  const vocab = !!REVIEW && REVIEW.type === 'vocab';
  if (daily) $('endDesc').textContent = dailyReviewEndText(win);
  if (vocab) $('endDesc').textContent = vocabEndText(win);
  $('endDesc').textContent += dailyEndText();
  renderDaily(); // xu thưởng thắng ván vừa cộng thêm
  $('btnReplaySame').style.display = daily && !dailyDue().length ? 'none' : ''; // hết chữ đến hạn thì không còn gì để ôn tiếp
  $('replayLabel').textContent = daily ? 'Ôn tiếp' : vocab ? 'Luyện tiếp' : 'Chơi lại màn này';
  $('btnSwitchStage').style.display = daily || vocab || (REVIEW && REVIEW.boss) ? 'none' : ''; // ván Boss, ôn hằng ngày: không có 'sang màn kế'
  if (win && REVIEW && REVIEW.boss) spawnSparkles(m2ThiefX, GY - 60, '#c4b5fd', 44);
  $('btnSwitchStage').innerHTML = {
    1: 'Sang Màn 2 · Biến âm',
    2: 'Sang Màn 3 · Kanji N5',
    3: 'Sang Màn 4 · Mưa kana',
    4: 'Sang Màn 5 · Ghép cặp',
    5: 'Sang Màn 6 · Gõ nhanh',
    6: 'Về Màn 1 · Chữ cái'
  }[CFG.stageMode] + icon('arrow-right');

  syncStageSizeAndHiDPI();
}
