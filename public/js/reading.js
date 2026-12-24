/* ============================================================================================
   PHIÊN ÂM DƯỚI CHỮ KANJI (Màn 3)
   - kanaToRomaji(): hiragana/katakana -> romaji Hepburn đơn giản (không dấu gạch trên: おう = "ou", ー = lặp nguyên âm).
   - Dòng phiên âm dưới ô chữ lớn (#bigRead), bật/tắt bằng CFG.kanjiReading:
       k_mean   : hiện luôn âm On/Kun của chữ (không lộ đáp án vì đáp án là nghĩa Hán Việt)
       k_read   : đáp án chính là cách đọc nên chỉ hiện SAU KHI trả lời đúng
       k_listen : hiện sau khi trả lời đúng (từ Kanji = cách đọc = romaji)
   ============================================================================================ */
const ROM_BASE = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', ゐ: 'i', ゑ: 'e', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
};
const ROM_YOON = { ゃ: 'ya', ゅ: 'yu', ょ: 'yo' };
const ROM_SMALL = { ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', てぃ: 'ti', でぃ: 'di', うぃ: 'wi', うぇ: 'we', うぉ: 'wo', しぇ: 'she', ちぇ: 'che', じぇ: 'je' }; // âm ngoại lai

function kanaToRomaji(src) {
  // katakana -> hiragana (giữ nguyên ー)
  const s = [...String(src)].map(c => { const n = c.codePointAt(0); return n >= 0x30a1 && n <= 0x30f6 ? String.fromCodePoint(n - 0x60) : c; });
  let out = '', sokuon = false;
  for (let k = 0; k < s.length; k++) {
    const c = s[k], nx = s[k + 1];
    if (c === 'っ') { sokuon = true; continue; }
    if (c === 'ー') { const m = out.match(/[aiueo]$/); if (m) out += m[0]; continue; }
    let syl = ROM_BASE[c];
    if (syl === undefined) { out += c; sokuon = false; continue; } // ký tự lạ (dấu câu, v.v.): giữ nguyên
    if (nx && ROM_SMALL[c + nx]) { syl = ROM_SMALL[c + nx]; k++; }
    else if (nx && ROM_YOON[nx] && /i$/.test(syl) && c !== 'い') { // きゃ, しゃ, ちゃ, じゃ...
      const y = ROM_YOON[nx];
      syl = /^(sh|ch|j)i$/.test(syl) ? syl.slice(0, -1) + y.slice(1) : syl.slice(0, -1) + y;
      k++;
    } else if (nx && ROM_YOON[nx] && c === 'い') { syl = ROM_BASE[c]; }
    if (sokuon) { syl = (syl.startsWith('ch') ? 't' : syl[0]) + syl; sokuon = false; }
    if (c === 'ん' && nx && /[あいうえおやゆよ]/.test(nx)) syl = "n'";
    out += syl;
  }
  return out;
}

const readingOn = () => CFG.kanjiReading !== false;
function readingBox() { return $('bigRead'); }
function readingHide() { const b = readingBox(); if (b) { b.classList.add('hidden'); b.innerHTML = ''; } }

// Một ô nhỏ: "ひ · hi"
const readingChip = (label, kana) => `<span class="read-chip ${label === '音' ? 'read-on' : 'read-kun'}"><b>${label}</b><span class="jp-text read-kana">${kana}</span><i>${kanaToRomaji(kana)}</i></span>`;
function splitReadings(str) { return String(str || '').split('・').map(x => x.trim()).filter(Boolean); }

function readingHtml(r) {
  if (!r) return '';
  if (r.kind === 'char') {
    const on = splitReadings(r.on).map(k => readingChip('音', k)).join('');
    const kun = splitReadings(r.kun).map(k => readingChip('訓', k)).join('');
    return on + kun;
  }
  return `<span class="read-chip read-word">${r.jp === r.kana ? '<i class="solo">' : `<span class="jp-text">${r.jp}</span> <span class="jp-text">${r.kana}</span> <i>`}${r.romaji || kanaToRomaji(r.kana)}</i>${r.mean ? ` <em>${r.mean}</em>` : ''}</span>`;
}

// Gọi khi hiện câu hỏi mới: hiện ngay nếu không lộ đáp án
function readingShowForQuestion(q) {
  const b = readingBox();
  if (!b) return;
  readingHide();
  // Loại chỉ hiện sau khi trả lời: giữ sẵn chỗ trống để các nút đáp án không nhảy vị trí
  b.classList.toggle('reserve', readingOn() && !!(q && q.read && q.read.reveal));
  if (!readingOn() || !q || !q.read || q.read.reveal) return;
  b.innerHTML = readingHtml(q.read.hideMean ? { ...q.read, mean: '' } : q.read); // hideMean: nghĩa là đáp án nên chưa hiện
  b.classList.remove('hidden');
}
// Gọi khi trả lời đúng: hiện phiên âm kể cả loại giấu đáp án
function readingReveal(q) {
  const b = readingBox();
  if (!b || !readingOn() || !q || !q.read) return;
  b.innerHTML = readingHtml(q.read);
  b.classList.remove('hidden');
}
