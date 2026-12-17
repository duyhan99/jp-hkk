/* ============================================================================================
   GỘP KANJI N5 + N4 (Màn 3): KANJI_ALL, KANJI_SIMILAR mở rộng, KANJI_WORDS
   Nạp SAU kanji-n5.js và kanji-n4.js (file sinh tự động bởi tools/build-kanji.js).
   ============================================================================================ */
const KANJI_ALL = KANJI_N5.concat(KANJI_N4);

// Nhóm chữ dễ nhầm với nhau (dùng làm đáp án nhiễu); chỉ chữ có trong dữ liệu mới có tác dụng
KANJI_SIMILAR.push(
  ['待', '持', '特'], ['問', '間', '開', '聞'], ['買', '売', '読'], ['借', '貸'], ['妹', '姉'], ['兄', '弟'],
  ['新', '親'], ['体', '休', '本'], ['午', '牛'], ['犬', '大'], ['作', '昨'], ['思', '急'], ['住', '注'],
  ['教', '数'], ['青', '晴'], ['歩', '少'], ['去', '会'], ['送', '近'], ['場', '堂'], ['楽', '薬']
);

// Danh sách từ ví dụ (không trùng), kèm nhóm và cấp của chữ Kanji gốc
const KANJI_WORDS = (() => {
  const seen = new Set(), out = [];
  KANJI_ALL.forEach(kj => kj.w.forEach(([jp, kana, mean, wrong]) => {
    if (seen.has(jp)) return;
    seen.add(jp);
    out.push({ jp, kana, mean, wrong: wrong || [], g: kj.g, k: kj.k, lv: kj.lv || 5 });
  }));
  return out;
})();
