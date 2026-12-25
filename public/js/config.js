/* ============================================================================================
   1. DỮ LIỆU MÀN 1 (46 CHỮ CÁI) & MÀN 2 (ÂM ĐỤC, BÁN ĐỤC, ÂM GHÉP, TRƯỜNG ÂM, ÂM NGẮT, CHỮ ん)
   ============================================================================================ */
const DEFAULT = {
  lives: 3,
  // Cài đặt Màn 1
  c1: 10,
  c2a: 8,
  c2b: 8,
  c3: 6,
  len3: 5,
  pool: null, // null = tất cả 46 chữ (chỉ số dùng chung cho Hiragana & Katakana)
  script: 'hira', // 'hira' | 'kata' | 'mix' (Trộn Hiragana + Katakana)
  // Cài đặt Màn 2 (Tăng số lượng câu hỏi: 15 câu mỗi đợt = 45 câu mặc định!)
  typeN: 30, // Màn 6 Gõ nhanh: số chữ mỗi ván
  matchRounds: 4, // Màn 5 Ghép cặp: số vòng
  matchPairs: 6, // và số cặp mỗi vòng
  rainN: 30, // Màn 4 Mưa kana: số chữ mỗi ván
  stageMode: 1, // 1: Nhổ củ cải ra chợ | 2: Bảo vệ vườn cà chua & rau cải
  m2_daku: true,
  m2_yoon: true,
  m2_choon: true,
  m2_sokuon: true,
  m2w1: 15,
  m2w2: 15,
  m2w3: 15,
  // Cài đặt Màn 3 (Kanji N5)
  m3_groups: ['num', 'time', 'ppl', 'act', 'nat', 'pos', 'body', 'place', 'life', 'study'],
  m3_levels: [5], // cấp Kanji: 5 = N5, 4 = N4 (theo danh sách JLPT kiểu mới)
  m3w1: 10,
  m3w2: 10,
  m3w3: 10,
  // Chung
  rate: 0.75,
  kanjiReading: true, // Màn 3: hiện phiên âm (hiragana + romaji) dưới chữ Kanji
  voice: true, // dùng giọng thu sẵn (VOICEVOX) khi có; tắt thì dùng giọng đọc của trình duyệt
  char: 'poko',
  vocabLv: 5, // cấp đang chọn ở màn Từ vựng (5 = N5, 4 = N4)
  sfx: true
};

const STG_M1 = [
  'Màn 1 - Phần 1: Vườn Củ Cải Mùa Thu Hoạch (Đọc 1 chữ cái)',
  'Màn 1 - Phần 2: Xe Củ Cải Đi Chợ (Đọc cụm 2-3 chữ & Nghe âm)',
  'Màn 1 - Phần 3: Gần Đến Chợ (Đọc đoạn 5 chữ cái)'
];

const STG_M3 = [
  'Màn 3 - Đợt 1: Kanji Nghĩa Là Gì? (Âm Hán Việt & nghĩa)',
  'Màn 3 - Đợt 2: Đọc Từ Kanji (Chọn cách đọc đúng)',
  'Màn 3 - Đợt 3: Nghe Chọn Kanji (Nghe phát âm, chọn chữ đúng)'
];

const STG_M2 = [
  'Màn 2 - Đợt 1: Chống Trộm Cà Chua (Âm đục & Âm ghép)',
  'Màn 2 - Đợt 2: Bảo Vệ Luống Cải (Trường âm, Âm ngắt っ & ん)',
  'Màn 2 - Đợt 3: Đánh Đuổi Trùm Trộm (Nghe phát âm chọn từ đúng)'
];

const CHAR_INFO = {
  poko: {
    name: 'Poko (ぽこ)',
    startQuotes: ['事件だ！出動！🔍', '手がかりをさがそう！', '畑はぼくが守る！'],
    okQuotes: ['見つけた！✨', '手がかり発見！🔍', 'その調子！', '名推理！✨'],
    badQuotes: ['えっ、ちがう…？💦', 'うーん、ちがうかも…', 'にげられた〜！']
  },
  hari: {
    name: 'Hari (はり)',
    startQuotes: ['し、調べてみます…！', '足あとを調べよう🧪', 'よーく見てね…'],
    okQuotes: ['一致しました！🧪', 'やっぱり…！✨', '正解です！'],
    badQuotes: ['あうぅ…💦', 'もう一回調べます…', '証拠が…！']
  },
  kitsu: {
    name: 'Kitsu (きつ)',
    startQuotes: ['おれにまかせろ！', 'すぐ追いつくぜ！💨', 'メモの準備OK！📝'],
    okQuotes: ['よっしゃ！💨', 'いただき！✨', '楽勝だぜ！'],
    badQuotes: ['ちぇっ…💦', 'しまった！', '次は負けない！']
  },
  kamo: {
    name: 'Kamo (かも)',
    startQuotes: ['パトロール開始！📣', 'どろぼうはどこだ！', 'みんな、集まれー！📣'],
    okQuotes: ['お手柄！📣', 'グワッ！✨', 'どろぼう退散！'],
    badQuotes: ['グワワ…💦', '油断した…！', '待てー！']
  }
};
