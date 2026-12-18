/* ============================================================================================
   DỮ LIỆU KANJI N5 (Màn 3). Cấp lv: 5 = N5 theo danh sách JLPT kiểu mới; 4 = chữ trước đây xếp N5 nhưng
   danh sách mới xếp N4 (hoặc ngoài danh sách: 分, 耳). Kanji N4 còn lại ở kanji-n4.js (file sinh tự động).
   Mỗi chữ: k = Kanji, hv = âm Hán Việt, mean = nghĩa, on/kun = âm On / âm Kun (viết hiragana),
            g = nhóm chủ đề, lv = cấp, w = từ ví dụ [chữ, cách đọc, nghĩa, (cách đọc sai hay gặp)]
   ============================================================================================ */
const KANJI_GROUPS = {
  num: 'Số đếm & tiền',
  time: 'Thời gian & ngày tháng',
  ppl: 'Con người & trường học',
  act: 'Động từ thường dùng',
  nat: 'Thiên nhiên & nơi chốn',
  pos: 'Phương hướng & tính chất',
  body: 'Cơ thể',
  place: 'Nơi chốn & nhà cửa',
  life: 'Đời sống & đồ vật',
  study: 'Học tập & ngôn ngữ'
};

const KANJI_N5 = [
  // ---- Số đếm & tiền
  { k: '一', hv: 'NHẤT', mean: 'một', on: 'いち', kun: 'ひと(つ)', g: 'num', lv: 5, w: [['一つ', 'ひとつ', 'một cái'], ['一人', 'ひとり', 'một người', ['いちにん', 'ひとにん', 'いちり']]] },
  { k: '二', hv: 'NHỊ', mean: 'hai', on: 'に', kun: 'ふた(つ)', g: 'num', lv: 5, w: [['二つ', 'ふたつ', 'hai cái'], ['二人', 'ふたり', 'hai người', ['ににん', 'ふたにん', 'にり']]] },
  { k: '三', hv: 'TAM', mean: 'ba', on: 'さん', kun: 'みっ(つ)', g: 'num', lv: 5, w: [['三つ', 'みっつ', 'ba cái', ['みつ', 'さんつ', 'みいつ']], ['三月', 'さんがつ', 'tháng Ba']] },
  { k: '四', hv: 'TỨ', mean: 'bốn', on: 'し', kun: 'よん・よっ(つ)', g: 'num', lv: 5, w: [['四つ', 'よっつ', 'bốn cái'], ['四月', 'しがつ', 'tháng Tư', ['よんがつ', 'よがつ', 'しげつ']]] },
  { k: '五', hv: 'NGŨ', mean: 'năm (số 5)', on: 'ご', kun: 'いつ(つ)', g: 'num', lv: 5, w: [['五つ', 'いつつ', 'năm cái'], ['五月', 'ごがつ', 'tháng Năm']] },
  { k: '六', hv: 'LỤC', mean: 'sáu', on: 'ろく', kun: 'むっ(つ)', g: 'num', lv: 5, w: [['六つ', 'むっつ', 'sáu cái'], ['六百', 'ろっぴゃく', 'sáu trăm', ['ろくひゃく', 'ろくびゃく', 'ろっひゃく']]] },
  { k: '七', hv: 'THẤT', mean: 'bảy', on: 'しち', kun: 'なな(つ)', g: 'num', lv: 5, w: [['七つ', 'ななつ', 'bảy cái'], ['七月', 'しちがつ', 'tháng Bảy', ['ななげつ', 'しちげつ', 'ななつき']]] },
  { k: '八', hv: 'BÁT', mean: 'tám', on: 'はち', kun: 'やっ(つ)', g: 'num', lv: 5, w: [['八つ', 'やっつ', 'tám cái'], ['八百', 'はっぴゃく', 'tám trăm', ['はちひゃく', 'はちびゃく', 'はっひゃく']]] },
  { k: '九', hv: 'CỬU', mean: 'chín', on: 'きゅう・く', kun: 'ここの(つ)', g: 'num', lv: 5, w: [['九つ', 'ここのつ', 'chín cái'], ['九月', 'くがつ', 'tháng Chín', ['きゅうがつ', 'くげつ', 'きゅうげつ']]] },
  { k: '十', hv: 'THẬP', mean: 'mười', on: 'じゅう', kun: 'とお', g: 'num', lv: 5, w: [['十日', 'とおか', 'ngày mùng 10', ['じゅうにち', 'とうか', 'じゅうか']]] },
  { k: '百', hv: 'BÁCH', mean: 'trăm', on: 'ひゃく', kun: '', g: 'num', lv: 5, w: [['三百', 'さんびゃく', 'ba trăm', ['さんひゃく', 'さんぴゃく', 'みひゃく']]] },
  { k: '千', hv: 'THIÊN', mean: 'nghìn', on: 'せん', kun: 'ち', g: 'num', lv: 5, w: [['三千', 'さんぜん', 'ba nghìn', ['さんせん', 'みせん', 'さんちん']]] },
  { k: '万', hv: 'VẠN', mean: 'mười nghìn', on: 'まん', kun: '', g: 'num', lv: 5, w: [['一万円', 'いちまんえん', '10.000 yên']] },
  { k: '円', hv: 'VIÊN', mean: 'yên (tiền), tròn', on: 'えん', kun: 'まる(い)', g: 'num', lv: 5, w: [['百円', 'ひゃくえん', '100 yên']] },

  // ---- Thời gian & ngày tháng
  { k: '日', hv: 'NHẬT', mean: 'ngày, mặt trời', on: 'にち・じつ', kun: 'ひ・か', g: 'time', lv: 5, w: [['毎日', 'まいにち', 'mỗi ngày'], ['日本', 'にほん', 'Nhật Bản']] },
  { k: '月', hv: 'NGUYỆT', mean: 'tháng, mặt trăng', on: 'げつ・がつ', kun: 'つき', g: 'time', lv: 5, w: [['月曜日', 'げつようび', 'thứ Hai'], ['今月', 'こんげつ', 'tháng này']] },
  { k: '火', hv: 'HỎA', mean: 'lửa', on: 'か', kun: 'ひ', g: 'time', lv: 5, w: [['火曜日', 'かようび', 'thứ Ba']] },
  { k: '水', hv: 'THỦY', mean: 'nước', on: 'すい', kun: 'みず', g: 'time', lv: 5, w: [['水', 'みず', 'nước'], ['水曜日', 'すいようび', 'thứ Tư']] },
  { k: '木', hv: 'MỘC', mean: 'cây, gỗ', on: 'もく', kun: 'き', g: 'time', lv: 5, w: [['木', 'き', 'cái cây'], ['木曜日', 'もくようび', 'thứ Năm']] },
  { k: '金', hv: 'KIM', mean: 'vàng, tiền', on: 'きん', kun: 'かね', g: 'time', lv: 5, w: [['お金', 'おかね', 'tiền'], ['金曜日', 'きんようび', 'thứ Sáu']] },
  { k: '土', hv: 'THỔ', mean: 'đất', on: 'ど', kun: 'つち', g: 'time', lv: 5, w: [['土曜日', 'どようび', 'thứ Bảy']] },
  { k: '曜', hv: 'DIỆU', mean: 'ngày trong tuần', on: 'よう', kun: '', g: 'time', lv: 4, w: [['日曜日', 'にちようび', 'Chủ nhật']] },
  { k: '年', hv: 'NIÊN', mean: 'năm', on: 'ねん', kun: 'とし', g: 'time', lv: 5, w: [['今年', 'ことし', 'năm nay', ['こんねん', 'いまとし', 'ことね']], ['来年', 'らいねん', 'năm sau']] },
  { k: '時', hv: 'THỜI', mean: 'giờ, thời gian', on: 'じ', kun: 'とき', g: 'time', lv: 5, w: [['時間', 'じかん', 'thời gian'], ['何時', 'なんじ', 'mấy giờ']] },
  { k: '分', hv: 'PHÂN', mean: 'phút, chia ra', on: 'ふん・ぶん', kun: 'わ(かる)', g: 'time', lv: 4, w: [['五分', 'ごふん', 'năm phút', ['ごぶん', 'ごぷん', 'いつふん']], ['分かる', 'わかる', 'hiểu']] },
  { k: '半', hv: 'BÁN', mean: 'một nửa', on: 'はん', kun: 'なか(ば)', g: 'time', lv: 5, w: [['半分', 'はんぶん', 'một nửa', ['はんふん', 'はんぷん', 'なかぶん']]] },
  { k: '今', hv: 'KIM', mean: 'bây giờ', on: 'こん', kun: 'いま', g: 'time', lv: 5, w: [['今', 'いま', 'bây giờ'], ['今日', 'きょう', 'hôm nay', ['こんにち', 'いまひ', 'きよう']]] },
  { k: '午', hv: 'NGỌ', mean: 'buổi trưa', on: 'ご', kun: '', g: 'time', lv: 5, w: [['午前', 'ごぜん', 'buổi sáng (AM)'], ['午後', 'ごご', 'buổi chiều (PM)']] },
  { k: '毎', hv: 'MỖI', mean: 'mỗi', on: 'まい', kun: '', g: 'time', lv: 5, w: [['毎週', 'まいしゅう', 'mỗi tuần']] },
  { k: '週', hv: 'CHU', mean: 'tuần', on: 'しゅう', kun: '', g: 'time', lv: 4, w: [['今週', 'こんしゅう', 'tuần này'], ['来週', 'らいしゅう', 'tuần sau']] },
  { k: '間', hv: 'GIAN', mean: 'khoảng, giữa', on: 'かん', kun: 'あいだ', g: 'time', lv: 5, w: [['間', 'あいだ', 'khoảng giữa']] },
  { k: '何', hv: 'HÀ', mean: 'cái gì', on: 'か', kun: 'なに・なん', g: 'time', lv: 5, w: [['何', 'なに', 'cái gì'], ['何人', 'なんにん', 'mấy người', ['なにじん', 'なんじん', 'なにひと']]] },

  // ---- Con người & trường học
  { k: '人', hv: 'NHÂN', mean: 'người', on: 'じん・にん', kun: 'ひと', g: 'ppl', lv: 5, w: [['人', 'ひと', 'người'], ['日本人', 'にほんじん', 'người Nhật', ['にほんにん', 'にっぽんひと', 'にほんひと']]] },
  { k: '男', hv: 'NAM', mean: 'đàn ông, con trai', on: 'だん', kun: 'おとこ', g: 'ppl', lv: 5, w: [['男の子', 'おとこのこ', 'bé trai']] },
  { k: '女', hv: 'NỮ', mean: 'phụ nữ, con gái', on: 'じょ', kun: 'おんな', g: 'ppl', lv: 5, w: [['女の人', 'おんなのひと', 'người phụ nữ']] },
  { k: '子', hv: 'TỬ', mean: 'con, trẻ con', on: 'し', kun: 'こ', g: 'ppl', lv: 5, w: [['子ども', 'こども', 'trẻ con']] },
  { k: '父', hv: 'PHỤ', mean: 'bố, cha', on: 'ふ', kun: 'ちち', g: 'ppl', lv: 5, w: [['父', 'ちち', 'bố (của mình)'], ['お父さん', 'おとうさん', 'bố (người khác)']] },
  { k: '母', hv: 'MẪU', mean: 'mẹ', on: 'ぼ', kun: 'はは', g: 'ppl', lv: 5, w: [['母', 'はは', 'mẹ (của mình)'], ['お母さん', 'おかあさん', 'mẹ (người khác)']] },
  { k: '友', hv: 'HỮU', mean: 'bạn bè', on: 'ゆう', kun: 'とも', g: 'ppl', lv: 5, w: [['友だち', 'ともだち', 'bạn bè']] },
  { k: '先', hv: 'TIÊN', mean: 'trước, đầu tiên', on: 'せん', kun: 'さき', g: 'ppl', lv: 5, w: [['先生', 'せんせい', 'giáo viên'], ['先月', 'せんげつ', 'tháng trước']] },
  { k: '生', hv: 'SINH', mean: 'sống, sinh ra', on: 'せい', kun: 'い(きる)・う(まれる)', g: 'ppl', lv: 5, w: [['学生', 'がくせい', 'học sinh, sinh viên']] },
  { k: '学', hv: 'HỌC', mean: 'học', on: 'がく', kun: 'まな(ぶ)', g: 'ppl', lv: 5, w: [['学校', 'がっこう', 'trường học', ['がくこう', 'がっこ', 'がくこ']], ['大学', 'だいがく', 'đại học']] },
  { k: '校', hv: 'HIỆU', mean: 'trường học', on: 'こう', kun: '', g: 'ppl', lv: 5, w: [['高校', 'こうこう', 'trường cấp 3', ['こうこ', 'たかこう', 'こっこう']]] },
  { k: '名', hv: 'DANH', mean: 'tên', on: 'めい', kun: 'な', g: 'ppl', lv: 5, w: [['名前', 'なまえ', 'tên', ['めいぜん', 'なぜん', 'めいまえ']]] },
  { k: '語', hv: 'NGỮ', mean: 'ngôn ngữ', on: 'ご', kun: 'かた(る)', g: 'ppl', lv: 5, w: [['日本語', 'にほんご', 'tiếng Nhật']] },
  { k: '本', hv: 'BẢN', mean: 'sách, gốc', on: 'ほん', kun: 'もと', g: 'ppl', lv: 5, w: [['本', 'ほん', 'quyển sách']] },

  // ---- Động từ thường dùng
  { k: '話', hv: 'THOẠI', mean: 'nói chuyện', on: 'わ', kun: 'はな(す)', g: 'act', lv: 5, w: [['話す', 'はなす', 'nói chuyện'], ['電話', 'でんわ', 'điện thoại']] },
  { k: '読', hv: 'ĐỘC', mean: 'đọc', on: 'どく', kun: 'よ(む)', g: 'act', lv: 5, w: [['読む', 'よむ', 'đọc']] },
  { k: '書', hv: 'THƯ', mean: 'viết', on: 'しょ', kun: 'か(く)', g: 'act', lv: 5, w: [['書く', 'かく', 'viết']] },
  { k: '聞', hv: 'VĂN', mean: 'nghe, hỏi', on: 'ぶん', kun: 'き(く)', g: 'act', lv: 5, w: [['聞く', 'きく', 'nghe'], ['新聞', 'しんぶん', 'tờ báo']] },
  { k: '見', hv: 'KIẾN', mean: 'nhìn, xem', on: 'けん', kun: 'み(る)', g: 'act', lv: 5, w: [['見る', 'みる', 'nhìn, xem']] },
  { k: '言', hv: 'NGÔN', mean: 'nói', on: 'げん', kun: 'い(う)', g: 'act', lv: 4, w: [['言う', 'いう', 'nói']] },
  { k: '食', hv: 'THỰC', mean: 'ăn', on: 'しょく', kun: 'た(べる)', g: 'act', lv: 5, w: [['食べる', 'たべる', 'ăn']] },
  { k: '飲', hv: 'ẨM', mean: 'uống', on: 'いん', kun: 'の(む)', g: 'act', lv: 4, w: [['飲む', 'のむ', 'uống'], ['飲み物', 'のみもの', 'đồ uống']] },
  { k: '買', hv: 'MÃI', mean: 'mua', on: 'ばい', kun: 'か(う)', g: 'act', lv: 4, w: [['買う', 'かう', 'mua'], ['買い物', 'かいもの', 'mua sắm']] },
  { k: '行', hv: 'HÀNH', mean: 'đi', on: 'こう', kun: 'い(く)', g: 'act', lv: 5, w: [['行く', 'いく', 'đi'], ['銀行', 'ぎんこう', 'ngân hàng']] },
  { k: '来', hv: 'LAI', mean: 'đến', on: 'らい', kun: 'く(る)', g: 'act', lv: 5, w: [['来る', 'くる', 'đến']] },
  { k: '出', hv: 'XUẤT', mean: 'ra', on: 'しゅつ', kun: 'で(る)', g: 'act', lv: 5, w: [['出る', 'でる', 'đi ra'], ['出口', 'でぐち', 'lối ra', ['でくち', 'しゅつぐち', 'だしぐち']]] },
  { k: '入', hv: 'NHẬP', mean: 'vào', on: 'にゅう', kun: 'はい(る)', g: 'act', lv: 5, w: [['入る', 'はいる', 'đi vào'], ['入口', 'いりぐち', 'lối vào', ['はいりぐち', 'にゅうぐち', 'いりくち']]] },
  { k: '休', hv: 'HƯU', mean: 'nghỉ ngơi', on: 'きゅう', kun: 'やす(む)', g: 'act', lv: 5, w: [['休む', 'やすむ', 'nghỉ'], ['休み', 'やすみ', 'ngày nghỉ']] },
  { k: '会', hv: 'HỘI', mean: 'gặp, hội', on: 'かい', kun: 'あ(う)', g: 'act', lv: 4, w: [['会う', 'あう', 'gặp'], ['会社', 'かいしゃ', 'công ty']] },

  // ---- Thiên nhiên & nơi chốn
  { k: '山', hv: 'SƠN', mean: 'núi', on: 'さん', kun: 'やま', g: 'nat', lv: 5, w: [['山', 'やま', 'ngọn núi'], ['富士山', 'ふじさん', 'núi Phú Sĩ', ['ふじやま', 'ふうじさん', 'ふしさん']]] },
  { k: '川', hv: 'XUYÊN', mean: 'sông', on: 'せん', kun: 'かわ', g: 'nat', lv: 5, w: [['川', 'かわ', 'con sông']] },
  { k: '天', hv: 'THIÊN', mean: 'trời', on: 'てん', kun: 'あめ', g: 'nat', lv: 5, w: [['天気', 'てんき', 'thời tiết']] },
  { k: '気', hv: 'KHÍ', mean: 'khí, tinh thần', on: 'き', kun: '', g: 'nat', lv: 5, w: [['元気', 'げんき', 'khỏe mạnh']] },
  { k: '雨', hv: 'VŨ', mean: 'mưa', on: 'う', kun: 'あめ', g: 'nat', lv: 5, w: [['雨', 'あめ', 'mưa']] },
  { k: '花', hv: 'HOA', mean: 'hoa', on: 'か', kun: 'はな', g: 'nat', lv: 4, w: [['花', 'はな', 'bông hoa'], ['花火', 'はなび', 'pháo hoa', ['はなひ', 'かび', 'はなか']]] },
  { k: '魚', hv: 'NGƯ', mean: 'cá', on: 'ぎょ', kun: 'さかな', g: 'nat', lv: 4, w: [['魚', 'さかな', 'con cá']] },
  { k: '電', hv: 'ĐIỆN', mean: 'điện', on: 'でん', kun: '', g: 'nat', lv: 5, w: [['電車', 'でんしゃ', 'tàu điện']] },
  { k: '車', hv: 'XA', mean: 'xe', on: 'しゃ', kun: 'くるま', g: 'nat', lv: 5, w: [['車', 'くるま', 'xe ô tô'], ['自転車', 'じてんしゃ', 'xe đạp']] },
  { k: '道', hv: 'ĐẠO', mean: 'con đường', on: 'どう', kun: 'みち', g: 'nat', lv: 4, w: [['道', 'みち', 'con đường']] },
  { k: '駅', hv: 'DỊCH', mean: 'nhà ga', on: 'えき', kun: '', g: 'nat', lv: 4, w: [['駅', 'えき', 'nhà ga']] },
  { k: '社', hv: 'XÃ', mean: 'công ty, xã hội', on: 'しゃ', kun: 'やしろ', g: 'nat', lv: 4, w: [['社長', 'しゃちょう', 'giám đốc']] },
  { k: '店', hv: 'ĐIẾM', mean: 'cửa hàng', on: 'てん', kun: 'みせ', g: 'nat', lv: 4, w: [['店', 'みせ', 'cửa hàng'], ['店員', 'てんいん', 'nhân viên bán hàng']] },
  { k: '国', hv: 'QUỐC', mean: 'đất nước', on: 'こく', kun: 'くに', g: 'nat', lv: 5, w: [['国', 'くに', 'đất nước'], ['外国', 'がいこく', 'nước ngoài']] },

  // ---- Phương hướng & tính chất
  { k: '上', hv: 'THƯỢNG', mean: 'trên', on: 'じょう', kun: 'うえ', g: 'pos', lv: 5, w: [['上', 'うえ', 'phía trên'], ['上手', 'じょうず', 'giỏi', ['うえて', 'じょうて', 'うえず']]] },
  { k: '下', hv: 'HẠ', mean: 'dưới', on: 'か', kun: 'した', g: 'pos', lv: 5, w: [['下', 'した', 'phía dưới'], ['下手', 'へた', 'kém, dở', ['したて', 'かて', 'したず']]] },
  { k: '中', hv: 'TRUNG', mean: 'giữa, bên trong', on: 'ちゅう', kun: 'なか', g: 'pos', lv: 5, w: [['中', 'なか', 'bên trong'], ['中国', 'ちゅうごく', 'Trung Quốc']] },
  { k: '外', hv: 'NGOẠI', mean: 'bên ngoài', on: 'がい', kun: 'そと', g: 'pos', lv: 5, w: [['外', 'そと', 'bên ngoài'], ['外国人', 'がいこくじん', 'người nước ngoài']] },
  { k: '前', hv: 'TIỀN', mean: 'phía trước', on: 'ぜん', kun: 'まえ', g: 'pos', lv: 5, w: [['前', 'まえ', 'phía trước']] },
  { k: '後', hv: 'HẬU', mean: 'phía sau', on: 'ご', kun: 'うし(ろ)・あと', g: 'pos', lv: 5, w: [['後ろ', 'うしろ', 'phía sau']] },
  { k: '左', hv: 'TẢ', mean: 'bên trái', on: 'さ', kun: 'ひだり', g: 'pos', lv: 5, w: [['左', 'ひだり', 'bên trái']] },
  { k: '右', hv: 'HỮU', mean: 'bên phải', on: 'う', kun: 'みぎ', g: 'pos', lv: 5, w: [['右', 'みぎ', 'bên phải']] },
  { k: '東', hv: 'ĐÔNG', mean: 'phía đông', on: 'とう', kun: 'ひがし', g: 'pos', lv: 5, w: [['東', 'ひがし', 'phía đông'], ['東京', 'とうきょう', 'Tokyo']] },
  { k: '西', hv: 'TÂY', mean: 'phía tây', on: 'せい', kun: 'にし', g: 'pos', lv: 5, w: [['西', 'にし', 'phía tây']] },
  { k: '南', hv: 'NAM', mean: 'phía nam', on: 'なん', kun: 'みなみ', g: 'pos', lv: 5, w: [['南', 'みなみ', 'phía nam']] },
  { k: '北', hv: 'BẮC', mean: 'phía bắc', on: 'ほく', kun: 'きた', g: 'pos', lv: 5, w: [['北', 'きた', 'phía bắc']] },
  { k: '大', hv: 'ĐẠI', mean: 'to, lớn', on: 'だい', kun: 'おお(きい)', g: 'pos', lv: 5, w: [['大きい', 'おおきい', 'to, lớn'], ['大人', 'おとな', 'người lớn', ['だいにん', 'おおひと', 'だいじん']]] },
  { k: '小', hv: 'TIỂU', mean: 'nhỏ', on: 'しょう', kun: 'ちい(さい)', g: 'pos', lv: 5, w: [['小さい', 'ちいさい', 'nhỏ']] },
  { k: '高', hv: 'CAO', mean: 'cao, đắt', on: 'こう', kun: 'たか(い)', g: 'pos', lv: 5, w: [['高い', 'たかい', 'cao, đắt']] },
  { k: '安', hv: 'AN', mean: 'rẻ, yên ổn', on: 'あん', kun: 'やす(い)', g: 'pos', lv: 4, w: [['安い', 'やすい', 'rẻ']] },
  { k: '長', hv: 'TRƯỜNG', mean: 'dài, trưởng', on: 'ちょう', kun: 'なが(い)', g: 'pos', lv: 5, w: [['長い', 'ながい', 'dài']] },
  { k: '新', hv: 'TÂN', mean: 'mới', on: 'しん', kun: 'あたら(しい)', g: 'pos', lv: 4, w: [['新しい', 'あたらしい', 'mới']] },
  { k: '古', hv: 'CỔ', mean: 'cũ', on: 'こ', kun: 'ふる(い)', g: 'pos', lv: 4, w: [['古い', 'ふるい', 'cũ']] },
  { k: '白', hv: 'BẠCH', mean: 'màu trắng', on: 'はく', kun: 'しろ', g: 'pos', lv: 5, w: [['白い', 'しろい', 'trắng']] },
  { k: '多', hv: 'ĐA', mean: 'nhiều', on: 'た', kun: 'おお(い)', g: 'pos', lv: 4, w: [['多い', 'おおい', 'nhiều']] },
  { k: '少', hv: 'THIỂU', mean: 'ít', on: 'しょう', kun: 'すく(ない)・すこ(し)', g: 'pos', lv: 4, w: [['少ない', 'すくない', 'ít'], ['少し', 'すこし', 'một chút']] },

  // ---- Cơ thể
  { k: '手', hv: 'THỦ', mean: 'tay', on: 'しゅ', kun: 'て', g: 'body', lv: 4, w: [['手', 'て', 'bàn tay'], ['手紙', 'てがみ', 'lá thư']] },
  { k: '足', hv: 'TÚC', mean: 'chân, đủ', on: 'そく', kun: 'あし', g: 'body', lv: 4, w: [['足', 'あし', 'bàn chân']] },
  { k: '目', hv: 'MỤC', mean: 'mắt', on: 'もく', kun: 'め', g: 'body', lv: 4, w: [['目', 'め', 'con mắt']] },
  { k: '耳', hv: 'NHĨ', mean: 'tai', on: 'じ', kun: 'みみ', g: 'body', lv: 4, w: [['耳', 'みみ', 'cái tai']] },
  { k: '口', hv: 'KHẨU', mean: 'miệng', on: 'こう', kun: 'くち', g: 'body', lv: 4, w: [['口', 'くち', 'cái miệng']] }
];

// Các nhóm Kanji trông giống nhau: dùng làm đáp án nhiễu ưu tiên
const KANJI_SIMILAR = [
  ['人', '入', '八'], ['大', '天'], ['土', '上'], ['木', '本', '休'], ['右', '左', '友'],
  ['日', '目', '白'], ['間', '聞'], ['語', '話', '読', '言'], ['毎', '母'], ['小', '少'],
  ['東', '車'], ['千', '十'], ['午', '年'], ['名', '多', '外'], ['先', '生'], ['口', '中']
];
