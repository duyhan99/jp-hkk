/* ============================================================================================
   TỪ VỰNG CƠ BẢN THEO CHỦ ĐỀ (trình độ khoảng N5), dùng ở vocab.js
   Mỗi dòng: chữ viết | cách đọc (bỏ trống nếu chữ viết đã là kana) | nghĩa tiếng Việt | romaji (chỉ khi khác quy tắc)
   Chữ viết và nghĩa không được trùng nhau trong toàn bộ danh sách (tests/vocab.test.js kiểm tra).
   Nghĩa do dự án tự soạn; cách đọc đã đối chiếu với JMdict bằng tools/check-vocab.py.
   Thêm/sửa từ xong thì tạo giọng đọc: xem mục "Âm thanh" trong README.
   ============================================================================================ */
const VOCAB_TOPICS = [
  ['greet', '👋', 'Chào hỏi', `
おはようございます||chào buổi sáng|ohayou gozaimasu
こんにちは||xin chào (ban ngày)|konnichiwa
こんばんは||chào buổi tối|konbanwa
おやすみなさい||chúc ngủ ngon
さようなら||tạm biệt
ありがとうございます||cảm ơn|arigatou gozaimasu
すみません||xin lỗi, làm phiền
ごめんなさい||xin lỗi (thân mật)
はじめまして||rất vui được gặp (lần đầu)
おねがいします||làm ơn, nhờ bạn
いただきます||mời cả nhà (trước khi ăn)
ごちそうさまでした||cảm ơn vì bữa ăn (ăn xong)
いってきます||con đi đây
いってらっしゃい||đi cẩn thận nhé
ただいま||con về rồi
おかえりなさい||mừng bạn về nhà
はい||vâng, có
いいえ||không`],
  ['number', '🔢', 'Số đếm', `
ゼロ||số 0
一|いち|số 1
二|に|số 2
三|さん|số 3
四|よん|số 4
五|ご|số 5
六|ろく|số 6
七|なな|số 7
八|はち|số 8
九|きゅう|số 9
十|じゅう|số 10
百|ひゃく|một trăm
千|せん|một nghìn
一万|いちまん|mười nghìn (một vạn)
半分|はんぶん|một nửa
番号|ばんごう|số hiệu, số thứ tự`],
  ['family', '👪', 'Gia đình', `
家族|かぞく|gia đình
両親|りょうしん|bố mẹ
父|ちち|bố (của mình)
母|はは|mẹ (của mình)
お父さん|おとうさん|bố (gọi hoặc của người khác)
お母さん|おかあさん|mẹ (gọi hoặc của người khác)
兄|あに|anh trai (của mình)
姉|あね|chị gái (của mình)
お兄さん|おにいさん|anh trai (gọi hoặc của người khác)
お姉さん|おねえさん|chị gái (gọi hoặc của người khác)
弟|おとうと|em trai
妹|いもうと|em gái
兄弟|きょうだい|anh chị em
おじいさん||ông
おばあさん||bà
おじさん||chú, bác, cậu
おばさん||cô, dì, bác gái
子ども|こども|trẻ con
赤ちゃん|あかちゃん|em bé`],
  ['people', '🧑‍🏫', 'Con người, nghề nghiệp', `
私|わたし|tôi
あなた||bạn (người đối diện)
人|ひと|người
男の人|おとこのひと|người đàn ông
女の人|おんなのひと|người phụ nữ
男の子|おとこのこ|bé trai
女の子|おんなのこ|bé gái
大人|おとな|người lớn
友だち|ともだち|bạn bè
先生|せんせい|giáo viên
学生|がくせい|sinh viên
生徒|せいと|học sinh
医者|いしゃ|bác sĩ
会社員|かいしゃいん|nhân viên công ty
店員|てんいん|nhân viên cửa hàng
警官|けいかん|cảnh sát
外国人|がいこくじん|người nước ngoài
留学生|りゅうがくせい|du học sinh`],
  ['question', '❓', 'Từ để hỏi', `
何|なに|cái gì
誰|だれ|ai
いつ||khi nào
どこ||ở đâu
どれ||cái nào (từ ba thứ trở lên)
どちら||cái nào (trong hai), phía nào
どう||như thế nào
どんな||loại nào, kiểu gì
どうして||tại sao
いくら||bao nhiêu tiền
いくつ||mấy cái, mấy tuổi
何時|なんじ|mấy giờ
何人|なんにん|mấy người`],
  ['time', '⏰', 'Thời gian', `
今|いま|bây giờ
今日|きょう|hôm nay
明日|あした|ngày mai
昨日|きのう|hôm qua
毎日|まいにち|mỗi ngày
朝|あさ|buổi sáng
昼|ひる|buổi trưa
夕方|ゆうがた|chiều tối
夜|よる|buổi tối, đêm
午前|ごぜん|trước 12 giờ trưa
午後|ごご|sau 12 giờ trưa
先週|せんしゅう|tuần trước
今週|こんしゅう|tuần này
来週|らいしゅう|tuần sau
今月|こんげつ|tháng này
来月|らいげつ|tháng sau
去年|きょねん|năm ngoái
今年|ことし|năm nay
来年|らいねん|năm sau
時間|じかん|thời gian, giờ`],
  ['calendar', '📅', 'Thứ, mùa, ngày lễ', `
月曜日|げつようび|thứ Hai
火曜日|かようび|thứ Ba
水曜日|すいようび|thứ Tư
木曜日|もくようび|thứ Năm
金曜日|きんようび|thứ Sáu
土曜日|どようび|thứ Bảy
日曜日|にちようび|Chủ nhật
春|はる|mùa xuân
夏|なつ|mùa hè
秋|あき|mùa thu
冬|ふゆ|mùa đông
休み|やすみ|ngày nghỉ
誕生日|たんじょうび|sinh nhật
お正月|おしょうがつ|Tết (năm mới)`],
  ['food', '🍚', 'Đồ ăn', `
ご飯|ごはん|cơm
パン||bánh mì
肉|にく|thịt
魚|さかな|cá
卵|たまご|trứng
野菜|やさい|rau
果物|くだもの|trái cây
りんご||táo
みかん||quýt
バナナ||chuối
寿司|すし|cơm giấm kèm cá sống
ラーメン||mì ramen
カレー||cà ri
ケーキ||bánh kem
お菓子|おかし|bánh kẹo
塩|しお|muối
砂糖|さとう|đường (gia vị)
朝ご飯|あさごはん|bữa sáng
昼ご飯|ひるごはん|bữa trưa
晩ご飯|ばんごはん|bữa tối`],
  ['drink', '☕', 'Đồ uống, quán ăn', `
水|みず|nước
お茶|おちゃ|trà
紅茶|こうちゃ|hồng trà
コーヒー||cà phê
牛乳|ぎゅうにゅう|sữa bò
ジュース||nước ép
ビール||bia
お酒|おさけ|rượu
レストラン||nhà hàng
喫茶店|きっさてん|quán cà phê
食堂|しょくどう|nhà ăn
メニュー||thực đơn
箸|はし|đũa
スプーン||thìa
フォーク||nĩa
ナイフ||dao
お皿|おさら|đĩa
コップ||cốc`],
  ['home', '🏠', 'Nhà cửa', `
家|いえ|ngôi nhà
部屋|へや|căn phòng
玄関|げんかん|cửa ra vào, tiền sảnh
台所|だいどころ|nhà bếp
お風呂|おふろ|bồn tắm, phòng tắm
トイレ||nhà vệ sinh
庭|にわ|sân vườn
窓|まど|cửa sổ
ドア||cánh cửa
机|つくえ|bàn học, bàn làm việc
椅子|いす|cái ghế
テーブル||bàn ăn
ベッド||giường
冷蔵庫|れいぞうこ|tủ lạnh
電気|でんき|điện, đèn điện
テレビ||tivi
エアコン||máy lạnh
鍵|かぎ|chìa khóa`],
  ['things', '🎒', 'Đồ dùng hằng ngày', `
本|ほん|sách
辞書|じしょ|từ điển
ノート||quyển vở
鉛筆|えんぴつ|bút chì
ペン||bút mực
消しゴム|けしゴム|cục tẩy
紙|かみ|giấy
かばん||cặp, túi xách
財布|さいふ|ví tiền
お金|おかね|tiền
傘|かさ|cái ô (dù)
時計|とけい|đồng hồ
眼鏡|めがね|mắt kính
携帯電話|けいたいでんわ|điện thoại di động
カメラ||máy ảnh
写真|しゃしん|bức ảnh
新聞|しんぶん|báo giấy
雑誌|ざっし|tạp chí
手紙|てがみ|lá thư
切手|きって|tem thư`],
  ['clothes', '👕', 'Quần áo', `
服|ふく|quần áo
シャツ||áo sơ mi
セーター||áo len
上着|うわぎ|áo khoác ngoài
コート||áo khoác dài
ズボン||quần dài
スカート||váy
靴|くつ|giày
靴下|くつした|tất (vớ)
帽子|ぼうし|mũ (nón)
ネクタイ||cà vạt
着る|きる|mặc (áo)
履く|はく|mang (giày), mặc (quần)
脱ぐ|ぬぐ|cởi ra`],
  ['place', '🏫', 'Nơi chốn', `
学校|がっこう|trường học
大学|だいがく|đại học
教室|きょうしつ|lớp học
図書館|としょかん|thư viện
会社|かいしゃ|công ty
病院|びょういん|bệnh viện
銀行|ぎんこう|ngân hàng
郵便局|ゆうびんきょく|bưu điện
交番|こうばん|đồn cảnh sát
公園|こうえん|công viên
映画館|えいがかん|rạp chiếu phim
店|みせ|cửa hàng
本屋|ほんや|nhà sách
スーパー||siêu thị
コンビニ||cửa hàng tiện lợi
デパート||trung tâm thương mại
ホテル||khách sạn
町|まち|thị trấn, khu phố`],
  ['travel', '🚃', 'Đi lại', `
駅|えき|nhà ga
空港|くうこう|sân bay
電車|でんしゃ|tàu điện
地下鉄|ちかてつ|tàu điện ngầm
新幹線|しんかんせん|tàu cao tốc
バス||xe buýt
車|くるま|ô tô
タクシー||taxi
自転車|じてんしゃ|xe đạp
飛行機|ひこうき|máy bay
船|ふね|con tàu, thuyền
道|みち|con đường
橋|はし|cây cầu
角|かど|góc đường
信号|しんごう|đèn giao thông
地図|ちず|bản đồ
切符|きっぷ|vé tàu xe
旅行|りょこう|chuyến du lịch
乗る|のる|lên xe, đi (xe)
降りる|おりる|xuống xe`],
  ['position', '🧭', 'Vị trí, phương hướng', `
上|うえ|phía trên
下|した|phía dưới
中|なか|bên trong
外|そと|bên ngoài
前|まえ|phía trước
後ろ|うしろ|phía sau
右|みぎ|bên phải
左|ひだり|bên trái
隣|となり|bên cạnh
間|あいだ|ở giữa (hai vật)
近く|ちかく|gần đây
ここ||chỗ này
そこ||chỗ đó
あそこ||chỗ kia
東|ひがし|phía đông
西|にし|phía tây
南|みなみ|phía nam
北|きた|phía bắc`],
  ['nature', '⛅', 'Thời tiết, thiên nhiên', `
天気|てんき|thời tiết
晴れ|はれ|trời nắng
曇り|くもり|trời nhiều mây
雨|あめ|mưa
雪|ゆき|tuyết
風|かぜ|gió
雲|くも|đám mây
空|そら|bầu trời
月|つき|mặt trăng
星|ほし|ngôi sao
山|やま|núi
川|かわ|sông
海|うみ|biển
森|もり|rừng
木|き|cây
花|はな|hoa`],
  ['animal', '🐶', 'Động vật', `
動物|どうぶつ|động vật
犬|いぬ|chó
猫|ねこ|mèo
鳥|とり|chim
牛|うし|bò
豚|ぶた|lợn (heo)
馬|うま|ngựa
羊|ひつじ|cừu
猿|さる|khỉ
熊|くま|gấu
うさぎ||thỏ
きつね||cáo
象|ぞう|voi
ライオン||sư tử
虫|むし|côn trùng
ペット||thú cưng`],
  ['color', '🎨', 'Màu sắc', `
色|いろ|màu sắc
赤|あか|màu đỏ
青|あお|màu xanh dương
緑|みどり|màu xanh lá
黄色|きいろ|màu vàng
白|しろ|màu trắng
黒|くろ|màu đen
茶色|ちゃいろ|màu nâu
灰色|はいいろ|màu xám
紫|むらさき|màu tím
ピンク||màu hồng
オレンジ||màu cam`],
  ['body', '🖐️', 'Cơ thể, sức khỏe', `
体|からだ|cơ thể
頭|あたま|đầu
髪|かみ|tóc
顔|かお|khuôn mặt
目|め|mắt
耳|みみ|tai
鼻|はな|mũi
口|くち|miệng
歯|は|răng
首|くび|cổ
手|て|bàn tay
指|ゆび|ngón tay
お腹|おなか|bụng
背中|せなか|lưng
足|あし|chân
声|こえ|giọng nói
病気|びょうき|bệnh
薬|くすり|thuốc
痛い|いたい|đau`],
  ['adj1', '📏', 'Tính từ: to nhỏ, dài ngắn', `
大きい|おおきい|to, lớn
小さい|ちいさい|nhỏ, bé
新しい|あたらしい|mới
古い|ふるい|cũ
高い|たかい|cao, đắt
低い|ひくい|thấp
安い|やすい|rẻ
長い|ながい|dài
短い|みじかい|ngắn
多い|おおい|nhiều
少ない|すくない|ít
広い|ひろい|rộng
狭い|せまい|hẹp
重い|おもい|nặng
軽い|かるい|nhẹ
早い|はやい|sớm
遅い|おそい|chậm, muộn
強い|つよい|mạnh
弱い|よわい|yếu
近い|ちかい|gần
遠い|とおい|xa`],
  ['adj2', '😊', 'Tính từ: cảm giác, cảm xúc', `
暑い|あつい|nóng (thời tiết)
寒い|さむい|lạnh (thời tiết)
暖かい|あたたかい|ấm áp
涼しい|すずしい|mát mẻ
熱い|あつい|nóng (chạm vào)
冷たい|つめたい|lạnh (chạm vào)
おいしい||ngon
まずい||dở, không ngon
甘い|あまい|ngọt
辛い|からい|cay
楽しい|たのしい|vui
忙しい|いそがしい|bận rộn
難しい|むずかしい|khó
易しい|やさしい|dễ
元気|げんき|khỏe mạnh
静か|しずか|yên tĩnh
にぎやか||nhộn nhịp
きれい||đẹp, sạch sẽ
便利|べんり|tiện lợi
好き|すき|thích
嫌い|きらい|ghét
上手|じょうず|giỏi
下手|へた|kém, vụng`],
  ['verb1', '🏃', 'Động từ: sinh hoạt', `
行く|いく|đi
来る|くる|đến
帰る|かえる|đi về
起きる|おきる|thức dậy
寝る|ねる|ngủ
食べる|たべる|ăn
飲む|のむ|uống
見る|みる|nhìn, xem
聞く|きく|nghe, hỏi
話す|はなす|nói chuyện
読む|よむ|đọc
書く|かく|viết
買う|かう|mua
会う|あう|gặp
待つ|まつ|chờ đợi
休む|やすむ|nghỉ ngơi
働く|はたらく|làm việc
遊ぶ|あそぶ|chơi
勉強する|べんきょうする|học bài`],
  ['verb2', '✋', 'Động từ: hành động', `
開ける|あける|mở (cửa)
閉める|しめる|đóng (cửa)
つける||bật (đèn, máy)
消す|けす|tắt, xóa
入る|はいる|đi vào
出る|でる|đi ra
立つ|たつ|đứng
座る|すわる|ngồi
歩く|あるく|đi bộ
走る|はしる|chạy
泳ぐ|およぐ|bơi
使う|つかう|sử dụng
作る|つくる|làm ra, nấu
洗う|あらう|rửa, giặt
貸す|かす|cho mượn
借りる|かりる|mượn, vay
あげる||tặng, cho
もらう||nhận
教える|おしえる|dạy, chỉ
習う|ならう|học (từ ai đó)
覚える|おぼえる|ghi nhớ
忘れる|わすれる|quên`]
].map(([id, icon, name, text]) => ({
  id, icon, name,
  words: text.trim().split('\n').map(l => { const [jp, kana, mean, romaji] = l.split('|'); return { jp, kana: kana || jp, mean, romaji, t: id }; })
}));
const VOCAB_ALL = VOCAB_TOPICS.flatMap(t => t.words);
