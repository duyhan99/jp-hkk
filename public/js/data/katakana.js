/* ============================================================================================
   DỮ LIỆU KATAKANA
   - Màn 1 & âm đục/âm ghép Màn 2: dùng lại bảng Hiragana, đổi sang Katakana bằng toKata()
     (cùng thứ tự với H nên CFG.pool dùng chung được).
   - Từ vựng Màn 2: từ ngoại lai (外来語) viết bằng Katakana. Trường âm ー ghi bằng nguyên âm đôi
     (コーヒー = koohii).
   ============================================================================================ */

// Đổi Hiragana -> Katakana (ぁ..ゖ cách ァ..ヶ đúng 0x60 trong Unicode)
const toKata = str => String(str).replace(/[ぁ-ゖ]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60));

// 46 chữ Katakana, cùng thứ tự với H
const K = H.map(([jp, ro]) => [toKata(jp), ro]);

// Các cặp chữ Katakana dễ nhầm (theo romaji). Dùng làm đáp án nhiễu ưu tiên ở chế độ Katakana.
const KATA_CONFUSE = {
  shi: ['tsu', 'n', 'so'], tsu: ['shi', 'so', 'n'], so: ['n', 'tsu', 'shi'], n: ['so', 'shi', 'tsu'],
  ku: ['ke', 'ta', 'wa'], ke: ['ku', 'ta'], ta: ['ku', 'ke', 'yu'],
  wa: ['u', 'fu', 'ku'], u: ['wa', 'fu'], fu: ['wa', 'u', 'ra'],
  no: ['me', 'so', 'n'], me: ['no', 'nu', 'na'], nu: ['su', 'me', 'fu'], su: ['nu', 'ra'],
  chi: ['te', 'ra'], te: ['chi', 'wo'], wo: ['fu', 'te'],
  yu: ['ko', 'ro'], ko: ['yu', 'ro'], ro: ['ko', 'yu'],
  ra: ['fu', 'chi'], na: ['me', 'ta'], ma: ['mu', 'a'], mu: ['ma'], a: ['ma', 'ya'],
  ya: ['a', 'se'], se: ['ya', 'hi'], hi: ['se'], ri: ['n', 'so'], o: ['ho', 'ki'], ho: ['o', 'ki'], ki: ['sa', 'o']
};

// 1. Từ ngoại lai có Âm đục / Bán đục / Âm ghép
const K_DAKU_YOON_WORDS = [
  { jp: 'テレビ', romaji: 'terebi', mean: 'Ti vi (Âm đục ビ)', wrongR: ['terepi', 'tarebi', 'derebi'], wrongJ: ['テレピ', 'タレビ', 'デレビ'] },
  { jp: 'ラジオ', romaji: 'rajio', mean: 'Radio (Âm đục ジ)', wrongR: ['rashio', 'rajiyo', 'razio'], wrongJ: ['ラシオ', 'ラジヨ', 'ナジオ'] },
  { jp: 'ピザ', romaji: 'piza', mean: 'Bánh pizza (Bán đục ピ)', wrongR: ['pisa', 'biza', 'hiza'], wrongJ: ['ピサ', 'ビザ', 'ヒザ'] },
  { jp: 'バス', romaji: 'basu', mean: 'Xe buýt (Âm đục バ)', wrongR: ['pasu', 'banu', 'bazu'], wrongJ: ['パス', 'バヌ', 'バズ'] },
  { jp: 'ドア', romaji: 'doa', mean: 'Cánh cửa (Âm đục ド)', wrongR: ['toa', 'doma', 'doya'], wrongJ: ['トア', 'ドマ', 'ドヤ'] },
  { jp: 'ギター', romaji: 'gitaa', mean: 'Đàn ghi-ta (Âm đục ギ)', wrongR: ['kitaa', 'gita', 'gikaa'], wrongJ: ['キター', 'ギタ', 'ギクー'] },
  { jp: 'ゲーム', romaji: 'geemu', mean: 'Trò chơi (Âm đục ゲ)', wrongR: ['keemu', 'gemu', 'geema'], wrongJ: ['ケーム', 'ゲム', 'ゲーマ'] },
  { jp: 'デパート', romaji: 'depaato', mean: 'Trung tâm thương mại (デ + パ)', wrongR: ['tepaato', 'debaato', 'depato'], wrongJ: ['テパート', 'デバート', 'デパト'] },
  { jp: 'ボール', romaji: 'booru', mean: 'Quả bóng (Âm đục ボ)', wrongR: ['pooru', 'boru', 'boore'], wrongJ: ['ポール', 'ボル', 'ボーレ'] },
  { jp: 'ジュース', romaji: 'juusu', mean: 'Nước ép (Âm ghép ジュ)', wrongR: ['jusu', 'shuusu', 'juunu'], wrongJ: ['ジュス', 'シュース', 'ジューヌ'] },
  { jp: 'シャツ', romaji: 'shatsu', mean: 'Áo sơ mi (シャ + ツ)', wrongR: ['shashi', 'chatsu', 'shiyatsu'], wrongJ: ['シャシ', 'チャツ', 'ツャシ'] },
  { jp: 'チョコ', romaji: 'choko', mean: 'Sô-cô-la (Âm ghép チョ)', wrongR: ['shoko', 'chiyoko', 'joko'], wrongJ: ['ショコ', 'チヨコ', 'テョコ'] },
  { jp: 'ニュース', romaji: 'nyuusu', mean: 'Tin tức (Âm ghép ニュ)', wrongR: ['nyusu', 'niyuusu', 'nyuunu'], wrongJ: ['ニュス', 'ニユース', 'ニューヌ'] },
  { jp: 'メニュー', romaji: 'menyuu', mean: 'Thực đơn (Âm ghép ニュ)', wrongR: ['menyu', 'meniyuu', 'nonyuu'], wrongJ: ['メニュ', 'メニユー', 'ノニュー'] },
  { jp: 'ジャム', romaji: 'jamu', mean: 'Mứt (Âm ghép ジャ)', wrongR: ['shamu', 'jiyamu', 'jama'], wrongJ: ['シャム', 'ジヤム', 'ジャマ'] }
];

// 2. Từ ngoại lai có Trường âm (ー)
const K_CHOON_WORDS = [
  { jp: 'コーヒー', romaji: 'koohii', mean: 'Cà phê', wrongR: ['kohi', 'koohi', 'goohii'], wrongJ: ['コヒ', 'コーヒ', 'ゴーヒー'] },
  { jp: 'ケーキ', romaji: 'keeki', mean: 'Bánh kem', wrongR: ['keki', 'kuuki', 'geeki'], wrongJ: ['ケキ', 'クーキ', 'ゲーキ'] },
  { jp: 'スーパー', romaji: 'suupaa', mean: 'Siêu thị', wrongR: ['supaa', 'suupa', 'nuupaa'], wrongJ: ['スパー', 'スーパ', 'ヌーパー'] },
  { jp: 'ノート', romaji: 'nooto', mean: 'Quyển vở', wrongR: ['noto', 'meeto', 'noosu'], wrongJ: ['ノト', 'メート', 'ノーソ'] },
  { jp: 'タクシー', romaji: 'takushii', mean: 'Xe taxi', wrongR: ['takushi', 'takutsuu', 'kekushii'], wrongJ: ['タクシ', 'タクツー', 'ケクシー'] },
  { jp: 'カレー', romaji: 'karee', mean: 'Món cà ri', wrongR: ['kare', 'karei', 'garee'], wrongJ: ['カレ', 'カレイ', 'ガレー'] },
  { jp: 'ビール', romaji: 'biiru', mean: 'Bia', wrongR: ['biru', 'piiru', 'biiro'], wrongJ: ['ビル', 'ピール', 'ビーロ'] },
  { jp: 'メール', romaji: 'meeru', mean: 'Email / Thư điện tử', wrongR: ['meru', 'nooru', 'meere'], wrongJ: ['メル', 'ノール', 'メーレ'] },
  { jp: 'スプーン', romaji: 'supuun', mean: 'Cái thìa', wrongR: ['supun', 'subuun', 'nupuun'], wrongJ: ['スプン', 'スブーン', 'ヌプーン'] },
  { jp: 'ラーメン', romaji: 'raamen', mean: 'Mì ramen', wrongR: ['ramen', 'uumen', 'raamon'], wrongJ: ['ラメン', 'ウーメン', 'ラーメソ'] },
  { jp: 'セーター', romaji: 'seetaa', mean: 'Áo len', wrongR: ['setaa', 'seeta', 'zeetaa'], wrongJ: ['セター', 'セータ', 'ゼーター'] },
  { jp: 'ボールペン', romaji: 'boorupen', mean: 'Bút bi', wrongR: ['borupen', 'poorupen', 'boorupan'], wrongJ: ['ボルペン', 'ポールペン', 'ボールペソ'] },
  { jp: 'ハンバーガー', romaji: 'hanbaagaa', mean: 'Bánh hamburger', wrongR: ['hanbaga', 'hanpaagaa', 'hanbaakaa'], wrongJ: ['ハンバガ', 'ハンパーガー', 'ハソバーガー'] },
  { jp: 'アイスクリーム', romaji: 'aisukuriimu', mean: 'Kem lạnh', wrongR: ['aisukurimu', 'ainukuriimu', 'aisukeriimu'], wrongJ: ['アイスクリム', 'アイヌクリーム', 'アイスケリーム'] },
  { jp: 'エレベーター', romaji: 'erebeetaa', mean: 'Thang máy', wrongR: ['erebeta', 'erepeetaa', 'erebeekaa'], wrongJ: ['エレベタ', 'エレペーター', 'エレベーカー'] },
  { jp: 'コンピューター', romaji: 'konpyuutaa', mean: 'Máy tính', wrongR: ['konpyuta', 'konpiyuutaa', 'konbyuutaa'], wrongJ: ['コンピュタ', 'コンピユーター', 'コンビューター'] }
];

// 3. Từ ngoại lai có Âm ngắt (ッ nhỏ) & Âm mũi (ン)
const K_SOKUON_HATSUON_WORDS = [
  { jp: 'ベッド', romaji: 'beddo', mean: 'Cái giường (ッ + ド)', wrongR: ['bedo', 'betto', 'peddo'], wrongJ: ['ベド', 'ベツド', 'ペッド'] },
  { jp: 'サッカー', romaji: 'sakkaa', mean: 'Bóng đá (ッ + ー)', wrongR: ['sakaa', 'sakka', 'zakkaa'], wrongJ: ['サカー', 'サッカ', 'ザッカー'] },
  { jp: 'クッキー', romaji: 'kukkii', mean: 'Bánh quy (ッ + ー)', wrongR: ['kukii', 'kukki', 'kekkii'], wrongJ: ['クキー', 'クツキー', 'ケッキー'] },
  { jp: 'ポケット', romaji: 'poketto', mean: 'Túi áo (Âm ngắt ッ)', wrongR: ['poketo', 'boketto', 'poketsuto'], wrongJ: ['ポケト', 'ボケット', 'ポケツト'] },
  { jp: 'チケット', romaji: 'chiketto', mean: 'Vé (Âm ngắt ッ)', wrongR: ['chiketo', 'teketto', 'chiketsuto'], wrongJ: ['チケト', 'テケット', 'チケツト'] },
  { jp: 'ロボット', romaji: 'robotto', mean: 'Rô-bốt (Âm ngắt ッ)', wrongR: ['roboto', 'ropotto', 'robotsuto'], wrongJ: ['ロボト', 'ロポット', 'ロボツト'] },
  { jp: 'スリッパ', romaji: 'surippa', mean: 'Dép đi trong nhà (ッ + パ)', wrongR: ['suripa', 'suribba', 'nurippa'], wrongJ: ['スリパ', 'スリツパ', 'ヌリッパ'] },
  { jp: 'パン', romaji: 'pan', mean: 'Bánh mì (Âm mũi ン)', wrongR: ['ban', 'han', 'paso'], wrongJ: ['バン', 'ハン', 'パソ'] },
  { jp: 'ペン', romaji: 'pen', mean: 'Cây bút (Âm mũi ン)', wrongR: ['ben', 'hen', 'peso'], wrongJ: ['ベン', 'ヘン', 'ペソ'] },
  { jp: 'パンダ', romaji: 'panda', mean: 'Gấu trúc (ン + ダ)', wrongR: ['pada', 'banda', 'panta'], wrongJ: ['パダ', 'バンダ', 'パソダ'] },
  { jp: 'レモン', romaji: 'remon', mean: 'Quả chanh vàng (ン)', wrongR: ['remo', 'ramon', 'remoso'], wrongJ: ['レモ', 'ラモン', 'レモソ'] },
  { jp: 'ペンギン', romaji: 'pengin', mean: 'Chim cánh cụt (2 âm ン)', wrongR: ['pegin', 'bengin', 'penkin'], wrongJ: ['ペギン', 'ベンギン', 'ペンギソ'] },
  { jp: 'ワイン', romaji: 'wain', mean: 'Rượu vang (ワ + ン)', wrongR: ['wai', 'uin', 'fuain'], wrongJ: ['ワイ', 'ウイン', 'ワイソ'] },
  { jp: 'ハンカチ', romaji: 'hankachi', mean: 'Khăn tay (ン + チ)', wrongR: ['hakachi', 'hankate', 'bankachi'], wrongJ: ['ハカチ', 'ハンカテ', 'ハソカチ'] },
  { jp: 'オレンジ', romaji: 'orenji', mean: 'Quả cam (ン + ジ)', wrongR: ['oreji', 'orenshi', 'horenji'], wrongJ: ['オレジ', 'オレンシ', 'オレソジ'] }
];
