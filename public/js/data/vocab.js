/* ============================================================================================
   TỪ VỰNG THEO CẤP ĐỘ (khoảng N5, N4) VÀ CHỦ ĐỀ, dùng ở vocab.js
   Mỗi chủ đề: [mã, biểu tượng, tên, cấp, các từ]. JLPT không công bố danh sách chính thức; cấp độ tham khảo danh sách
   của Jonathan Waller (tanos.co.uk, CC BY), riêng vài từ đời thường (コンビニ, 赤ちゃん...) dự án tự xếp vào N5.
   Mỗi dòng: chữ viết | cách đọc (bỏ trống nếu chữ viết đã là kana) | nghĩa tiếng Việt | romaji (chỉ khi khác quy tắc)
   Chữ viết và nghĩa không được trùng nhau trong toàn bộ danh sách (tests/vocab.test.js kiểm tra).
   Nghĩa do dự án tự soạn; cách đọc đã đối chiếu với JMdict bằng tools/check-vocab.py.
   Thêm/sửa từ xong thì tạo giọng đọc: xem mục "Âm thanh" trong README.
   ============================================================================================ */
const VOCAB_TOPICS = [
  ['greet', '👋', 'Chào hỏi', 5, `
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
  ['number', '🔢', 'Số đếm', 5, `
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
  ['family', '👪', 'Gia đình', 5, `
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
  ['people', '🧑‍🏫', 'Con người, nghề nghiệp', 5, `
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
警官|けいかん|cảnh sát
外国人|がいこくじん|người nước ngoài
留学生|りゅうがくせい|du học sinh`],
  ['question', '❓', 'Từ để hỏi', 5, `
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
  ['time', '⏰', 'Thời gian', 5, `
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
  ['calendar', '📅', 'Thứ, mùa, ngày lễ', 5, `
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
  ['food', '🍚', 'Đồ ăn', 5, `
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
お菓子|おかし|bánh kẹo
塩|しお|muối
砂糖|さとう|đường (gia vị)
朝ご飯|あさごはん|bữa sáng
昼ご飯|ひるごはん|bữa trưa
晩ご飯|ばんごはん|bữa tối`],
  ['drink', '☕', 'Đồ uống, quán ăn', 5, `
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
  ['home', '🏠', 'Nhà cửa', 5, `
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
  ['things', '🎒', 'Đồ dùng hằng ngày', 5, `
本|ほん|sách
辞書|じしょ|từ điển
ノート||quyển vở
鉛筆|えんぴつ|bút chì
ペン||bút mực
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
  ['clothes', '👕', 'Quần áo', 5, `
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
  ['place', '🏫', 'Nơi chốn', 5, `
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
  ['travel', '🚃', 'Đi lại', 5, `
駅|えき|nhà ga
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
  ['position', '🧭', 'Vị trí, phương hướng', 5, `
上|うえ|phía trên
下|した|phía dưới
中|なか|bên trong
外|そと|bên ngoài
前|まえ|phía trước
後ろ|うしろ|phía sau
右|みぎ|bên phải
左|ひだり|bên trái
隣|となり|bên cạnh
近く|ちかく|gần đây
ここ||chỗ này
そこ||chỗ đó
あそこ||chỗ kia
東|ひがし|phía đông
西|にし|phía tây
南|みなみ|phía nam
北|きた|phía bắc`],
  ['nature', '⛅', 'Thời tiết, thiên nhiên', 5, `
天気|てんき|thời tiết
晴れ|はれ|trời nắng
曇り|くもり|trời nhiều mây
雨|あめ|mưa
雪|ゆき|tuyết
風|かぜ|gió
空|そら|bầu trời
山|やま|núi
川|かわ|sông
海|うみ|biển
木|き|cây
花|はな|hoa`],
  ['animal', '🐶', 'Động vật', 5, `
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
ペット||thú cưng`],
  ['color', '🎨', 'Màu sắc', 5, `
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
  ['body', '🖐️', 'Cơ thể, sức khỏe', 5, `
体|からだ|cơ thể
頭|あたま|đầu
顔|かお|khuôn mặt
目|め|mắt
耳|みみ|tai
鼻|はな|mũi
口|くち|miệng
歯|は|răng
手|て|bàn tay
お腹|おなか|bụng
足|あし|chân
声|こえ|giọng nói
病気|びょうき|bệnh
薬|くすり|thuốc
痛い|いたい|đau`],
  ['adj1', '📏', 'Tính từ: to nhỏ, dài ngắn', 5, `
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
  ['adj2', '😊', 'Tính từ: cảm giác, cảm xúc', 5, `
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
  ['verb1', '🏃', 'Động từ: sinh hoạt', 5, `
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
  ['verb2', '✋', 'Động từ: hành động', 5, `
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
教える|おしえる|dạy, chỉ
習う|ならう|học (từ ai đó)
覚える|おぼえる|ghi nhớ
忘れる|わすれる|quên`],
  ['count', '🧮', 'Đếm đồ vật, đếm người', 5, `
一つ|ひとつ|một cái
二つ|ふたつ|hai cái
三つ|みっつ|ba cái
四つ|よっつ|bốn cái
五つ|いつつ|năm cái
六つ|むっつ|sáu cái
七つ|ななつ|bảy cái
八つ|やっつ|tám cái
九つ|ここのつ|chín cái
一人|ひとり|một người
二人|ふたり|hai người
二十歳|はたち|20 tuổi
全部|ぜんぶ|tất cả
一番|いちばん|nhất, số một`],
  ['date', '🗓️', 'Ngày trong tháng', 5, `
一日|ついたち|ngày mùng 1
二日|ふつか|ngày mùng 2
三日|みっか|ngày mùng 3
四日|よっか|ngày mùng 4
五日|いつか|ngày mùng 5
六日|むいか|ngày mùng 6
七日|なのか|ngày mùng 7
八日|ようか|ngày mùng 8
九日|ここのか|ngày mùng 9
十日|とおか|ngày mùng 10
二十日|はつか|ngày 20
先月|せんげつ|tháng trước
毎月|まいつき|mỗi tháng`],
  ['time2', '🌙', 'Thời gian (tiếp theo)', 5, `
今朝|けさ|sáng nay
今晩|こんばん|tối nay
昨夜|ゆうべ|tối qua
一昨日|おととい|hôm kia
あさって||ngày kia
一昨年|おととし|năm kia
再来年|さらいねん|năm sau nữa
毎朝|まいあさ|mỗi sáng
毎晩|まいばん|mỗi tối
毎週|まいしゅう|mỗi tuần
毎年|まいとし|mỗi năm
夏休み|なつやすみ|kỳ nghỉ hè`],
  ['study', '📖', 'Học tập, công việc', 5, `
仕事|しごと|công việc
宿題|しゅくだい|bài tập về nhà
授業|じゅぎょう|giờ học
質問|しつもん|câu hỏi
問題|もんだい|vấn đề, bài tập
練習|れんしゅう|sự luyện tập
テスト||bài kiểm tra
作文|さくぶん|bài văn
言葉|ことば|từ, lời nói
意味|いみ|ý nghĩa
漢字|かんじ|chữ Hán (Kanji)
日本語|にほんご|tiếng Nhật
英語|えいご|tiếng Anh
名前|なまえ|tên
話|はなし|câu chuyện
電話|でんわ|điện thoại, cuộc gọi
クラス||lớp (nhóm học)
ページ||trang (sách)`],
  ['hobby', '🎸', 'Sinh hoạt, giải trí', 5, `
映画|えいが|phim
音楽|おんがく|âm nhạc
歌|うた|bài hát
絵|え|bức tranh
スポーツ||thể thao
散歩|さんぽ|đi dạo
買い物|かいもの|mua sắm
料理|りょうり|món ăn, việc nấu ăn
洗濯|せんたく|giặt giũ
掃除|そうじ|dọn dẹp, lau chùi
結婚|けっこん|kết hôn
パーティー||bữa tiệc
プール||hồ bơi
ギター||đàn ghi-ta
ニュース||tin tức
ラジオ||đài radio
シャワー||vòi sen`],
  ['things2', '📦', 'Đồ vật quanh ta', 5, `
箱|はこ|cái hộp
荷物|にもつ|hành lý
花瓶|かびん|lọ hoa
本棚|ほんだな|kệ sách
カレンダー||tờ lịch
せっけん||xà phòng
ハンカチ||khăn tay
ポケット||túi (áo, quần)
ボタン||nút, cúc áo
スリッパ||dép đi trong nhà
お弁当|おべんとう|cơm hộp
葉書|はがき|bưu thiếp
封筒|ふうとう|phong bì
ポスト||hòm thư
物|もの|đồ vật`],
  ['place2', '🏙️', 'Tòa nhà, thành phố', 5, `
建物|たてもの|tòa nhà
アパート||căn hộ chung cư
入口|いりぐち|lối vào
出口|でぐち|lối ra
階段|かいだん|cầu thang
エレベーター||thang máy
廊下|ろうか|hành lang
門|もん|cổng
池|いけ|cái ao
村|むら|ngôi làng
国|くに|đất nước
外国|がいこく|nước ngoài
大使館|たいしかん|đại sứ quán
八百屋|やおや|cửa hàng rau quả
交差点|こうさてん|ngã tư
向こう|むこう|phía bên kia`],
  ['adj3', '🌟', 'Tính từ: đánh giá, trạng thái', 5, `
いい||tốt, hay
悪い|わるい|xấu, tệ
おもしろい||thú vị
つまらない||chán, tẻ nhạt
かわいい||dễ thương
汚い|きたない|bẩn
危ない|あぶない|nguy hiểm
うるさい||ồn ào
明るい|あかるい|sáng sủa
暗い|くらい|tối (thiếu sáng)
若い|わかい|trẻ
丸い|まるい|tròn
太い|ふとい|to, mập (vật dài)
細い|ほそい|mảnh, thon
厚い|あつい|dày
薄い|うすい|mỏng, nhạt
有名|ゆうめい|nổi tiếng
大切|たいせつ|quan trọng, quý giá
大変|たいへん|vất vả
大丈夫|だいじょうぶ|ổn, không sao
丈夫|じょうぶ|bền, chắc
同じ|おなじ|giống nhau
欲しい|ほしい|muốn có
暇|ひま|rảnh rỗi`],
  ['verb3', '🤲', 'Động từ: tay làm, miệng nói', 5, `
する||làm (việc gì đó)
ある||có, ở (đồ vật)
いる||có, ở (người, con vật)
言う|いう|nói (điều gì)
分かる|わかる|hiểu
知る|しる|biết
持つ|もつ|cầm, mang
置く|おく|đặt, để
押す|おす|ấn, đẩy
引く|ひく|kéo
取る|とる|lấy
撮る|とる|chụp (ảnh)
切る|きる|cắt
見せる|みせる|cho xem
渡す|わたす|trao, đưa
返す|かえす|trả lại
呼ぶ|よぶ|gọi
答える|こたえる|trả lời
頼む|たのむ|nhờ vả
入れる|いれる|cho vào
出す|だす|lấy ra, nộp
売る|うる|bán`],
  ['verb4', '🚶', 'Động từ: diễn ra, thay đổi', 5, `
始まる|はじまる|bắt đầu (tự diễn ra)
終わる|おわる|kết thúc
開く|あく|mở ra (tự mở)
閉まる|しまる|đóng lại (tự đóng)
降る|ふる|rơi (mưa, tuyết)
咲く|さく|nở (hoa)
飛ぶ|とぶ|bay
着く|つく|đến nơi
止まる|とまる|dừng lại
曲がる|まがる|rẽ
渡る|わたる|băng qua
登る|のぼる|leo
出かける|でかける|ra ngoài
住む|すむ|sinh sống (ở đâu)
歌う|うたう|hát
弾く|ひく|chơi (đàn)
磨く|みがく|đánh, chải (răng)
疲れる|つかれる|mệt
困る|こまる|gặp khó khăn
違う|ちがう|khác, sai
できる||có thể làm được
生まれる|うまれる|được sinh ra
死ぬ|しぬ|chết`],
  ['adverb', '💬', 'Trạng từ, từ nối', 5, `
これ||cái này
それ||cái đó
あれ||cái kia
とても||rất
もっと||hơn nữa
たくさん||rất nhiều (số lượng)
少し|すこし|một ít
いつも||luôn luôn
時々|ときどき|thỉnh thoảng
よく||hay, thường xuyên
まだ||vẫn chưa, vẫn còn
もう||đã, rồi
すぐに||ngay lập tức
ゆっくり||chậm rãi, thong thả
まっすぐ||thẳng
一緒に|いっしょに|cùng nhau
多分|たぶん|có lẽ
初めて|はじめて|lần đầu tiên
もう一度|もういちど|một lần nữa
だんだん||dần dần
でも||nhưng
そして||và rồi
それから||sau đó
みんな||mọi người
自分|じぶん|bản thân`],

  /* ---------------- KHOẢNG N4 ---------------- */
  ['n4_people', '🧑‍🤝‍🧑', 'Con người, quan hệ', 4, `
夫|おっと|chồng (của mình)
妻|つま|vợ (của mình)
息子|むすこ|con trai
娘|むすめ|con gái
祖父|そふ|ông (của mình)
祖母|そぼ|bà (của mình)
親|おや|cha hoặc mẹ
赤ん坊|あかんぼう|trẻ sơ sinh
彼|かれ|anh ấy
彼女|かのじょ|cô ấy, bạn gái
彼ら|かれら|bọn họ
僕|ぼく|tớ (nam xưng)
君|きみ|cậu, em (thân mật)
先輩|せんぱい|đàn anh, đàn chị
男性|だんせい|nam giới
女性|じょせい|nữ giới
客|きゃく|khách
市民|しみん|người dân thành phố
お金持ち|おかねもち|người giàu
泥棒|どろぼう|kẻ trộm`],
  ['n4_work', '💼', 'Nghề nghiệp, công ty', 4, `
社長|しゃちょう|giám đốc
部長|ぶちょう|trưởng phòng
課長|かちょう|trưởng nhóm, trưởng bộ phận
店員|てんいん|nhân viên cửa hàng
公務員|こうむいん|công chức
運転手|うんてんしゅ|tài xế
歯医者|はいしゃ|nha sĩ
警察|けいさつ|cơ quan cảnh sát
アルバイト||việc làm thêm
会議|かいぎ|cuộc họp
会議室|かいぎしつ|phòng họp
事務所|じむしょ|văn phòng
受付|うけつけ|quầy tiếp tân
工場|こうじょう|nhà máy
パソコン||máy tính cá nhân
用事|ようじ|việc bận
予定|よてい|dự định, lịch trình
計画|けいかく|kế hoạch
準備|じゅんび|sự chuẩn bị
連絡|れんらく|liên lạc`],
  ['n4_society', '🌏', 'Xã hội', 4, `
社会|しゃかい|xã hội
世界|せかい|thế giới
国際|こくさい|quốc tế
経済|けいざい|kinh tế
政治|せいじ|chính trị
法律|ほうりつ|pháp luật
文化|ぶんか|văn hóa
人口|じんこう|dân số
工業|こうぎょう|công nghiệp
生産|せいさん|sản xuất
貿易|ぼうえき|ngoại thương
輸出|ゆしゅつ|xuất khẩu
輸入|ゆにゅう|nhập khẩu
技術|ぎじゅつ|kỹ thuật
戦争|せんそう|chiến tranh
規則|きそく|quy tắc
習慣|しゅうかん|thói quen, tập quán
西洋|せいよう|phương Tây`],
  ['n4_school', '🎓', 'Trường lớp', 4, `
小学校|しょうがっこう|trường tiểu học
中学校|ちゅうがっこう|trường cấp hai
高校|こうこう|trường cấp ba
高校生|こうこうせい|học sinh cấp ba
大学生|だいがくせい|sinh viên đại học
校長|こうちょう|hiệu trưởng
入学|にゅうがく|nhập học
卒業|そつぎょう|tốt nghiệp
試験|しけん|kỳ thi
点|てん|điểm số
予習|よしゅう|chuẩn bị bài trước
復習|ふくしゅう|ôn bài
講義|こうぎ|bài giảng đại học
研究|けんきゅう|nghiên cứu
消しゴム|けしゴム|cục tẩy
教育|きょういく|giáo dục
字|じ|chữ viết
文法|ぶんぽう|ngữ pháp
発音|はつおん|phát âm
会話|かいわ|hội thoại
日記|にっき|nhật ký`],
  ['n4_subject', '🔬', 'Môn học, sách báo', 4, `
数学|すうがく|toán học
科学|かがく|khoa học
歴史|れきし|lịch sử
地理|ちり|địa lý
文学|ぶんがく|văn học
医学|いがく|y học
小説|しょうせつ|tiểu thuyết
漫画|まんが|truyện tranh
番組|ばんぐみ|chương trình (tivi)
放送|ほうそう|phát sóng
翻訳|ほんやく|biên dịch
説明|せつめい|giải thích
意見|いけん|ý kiến
理由|りゆう|lý do
原因|げんいん|nguyên nhân`],
  ['n4_health', '🩺', 'Cơ thể, sức khỏe', 4, `
髪|かみ|tóc
首|くび|cổ
喉|のど|cổ họng
指|ゆび|ngón tay
腕|うで|cánh tay
背中|せなか|lưng
毛|け|lông
ひげ||râu
血|ち|máu
心|こころ|trái tim, tấm lòng
力|ちから|sức mạnh
熱|ねつ|cơn sốt, nhiệt
怪我|けが|vết thương
注射|ちゅうしゃ|tiêm
入院|にゅういん|nhập viện
退院|たいいん|xuất viện
お見舞い|おみまい|thăm người ốm
具合|ぐあい|tình trạng (sức khỏe)
眠い|ねむい|buồn ngủ
太る|ふとる|béo lên
痩せる|やせる|gầy đi`],
  ['n4_nature', '🌳', 'Thiên nhiên', 4, `
雲|くも|đám mây
月|つき|mặt trăng
星|ほし|ngôi sao
森|もり|rừng
林|はやし|rừng thưa, lùm cây
草|くさ|cỏ
葉|は|chiếc lá
枝|えだ|cành cây
石|いし|hòn đá
砂|すな|cát
島|しま|hòn đảo
湖|みずうみ|hồ nước
海岸|かいがん|bờ biển
虫|むし|côn trùng
小鳥|ことり|chú chim nhỏ
空気|くうき|không khí
光|ひかり|ánh sáng
火|ひ|lửa
景色|けしき|phong cảnh
季節|きせつ|mùa trong năm
天気予報|てんきよほう|dự báo thời tiết
台風|たいふう|bão
地震|じしん|động đất
火事|かじ|hỏa hoạn`],
  ['n4_house', '🛋️', 'Trong nhà', 4, `
壁|かべ|bức tường
棚|たな|kệ, giá
鏡|かがみ|tấm gương
カーテン||rèm cửa
引き出し|ひきだし|ngăn kéo
押し入れ|おしいれ|tủ âm tường
布団|ふとん|chăn nệm
畳|たたみ|chiếu tatami
屋上|おくじょう|sân thượng
隅|すみ|góc (phòng)
表|おもて|mặt trước
裏|うら|mặt sau
ガス||khí ga
水道|すいどう|nước máy
暖房|だんぼう|máy sưởi
冷房|れいぼう|máy điều hòa (làm lạnh)
ごみ||rác
下宿|げしゅく|nhà trọ (ở thuê)
留守|るす|vắng nhà`],
  ['n4_items', '🧸', 'Đồ dùng, quần áo', 4, `
道具|どうぐ|dụng cụ
ガラス||kính, thủy tinh
糸|いと|sợi chỉ
人形|にんぎょう|búp bê
おもちゃ||đồ chơi
プレゼント||quà tặng
着物|きもの|áo kimono
スーツ||bộ vest
下着|したぎ|đồ lót
手袋|てぶくろ|găng tay
指輪|ゆびわ|chiếc nhẫn
アクセサリー||đồ trang sức
サンダル||dép xăng-đan
ハンドバッグ||túi xách tay
スーツケース||va li
品物|しなもの|hàng hóa
値段|ねだん|giá tiền
お釣り|おつり|tiền thối lại`],
  ['n4_food', '🥪', 'Ăn uống', 4, `
ケーキ||bánh kem
サラダ||món rau trộn
サンドイッチ||bánh mì kẹp
ステーキ||bít tết
ジャム||mứt
米|こめ|gạo
味噌|みそ|tương miso
ぶどう||nho
味|あじ|mùi vị (khi nếm)
匂い|におい|mùi (khi ngửi)
苦い|にがい|đắng
食事|しょくじ|bữa ăn
ごちそう||bữa thịnh soạn
食料品|しょくりょうひん|thực phẩm
湯|ゆ|nước nóng
焼く|やく|nướng
沸かす|わかす|đun sôi
噛む|かむ|nhai, cắn`],
  ['n4_place', '🗾', 'Địa điểm', 4, `
場所|ばしょ|địa điểm
住所|じゅうしょ|địa chỉ
近所|きんじょ|khu gần nhà
田舎|いなか|quê, nông thôn
郊外|こうがい|ngoại ô
空港|くうこう|sân bay
港|みなと|bến cảng
駐車場|ちゅうしゃじょう|bãi đỗ xe
旅館|りょかん|nhà trọ kiểu Nhật
美術館|びじゅつかん|bảo tàng mỹ thuật
動物園|どうぶつえん|sở thú
神社|じんじゃ|đền Thần đạo
寺|てら|chùa
教会|きょうかい|nhà thờ
会場|かいじょう|hội trường
売り場|うりば|quầy bán hàng
ビル||nhà cao tầng
坂|さか|con dốc
真ん中|まんなか|chính giữa
周り|まわり|xung quanh
間|あいだ|ở giữa (hai vật)`],
  ['n4_travel', '🧳', 'Giao thông, du lịch', 4, `
乗り物|のりもの|phương tiện đi lại
急行|きゅうこう|tàu nhanh
特急|とっきゅう|tàu tốc hành
オートバイ||xe máy
運転|うんてん|lái xe
交通|こうつう|giao thông
事故|じこ|tai nạn
故障|こしょう|hỏng hóc
ガソリン||xăng
出発|しゅっぱつ|xuất phát
途中|とちゅう|giữa chừng, trên đường
予約|よやく|đặt chỗ trước
案内|あんない|hướng dẫn, dẫn đường
お土産|おみやげ|quà lưu niệm
忘れ物|わすれもの|đồ bỏ quên
乗り換える|のりかえる|đổi tàu, chuyển xe
泊まる|とまる|trọ lại
迎える|むかえる|đón
間に合う|まにあう|kịp giờ
遅れる|おくれる|trễ giờ`],
  ['n4_event', '🎎', 'Sự kiện, giải trí', 4, `
お祭り|おまつり|lễ hội
花見|はなみ|ngắm hoa anh đào
お祝い|おいわい|lời chúc mừng, việc ăn mừng
コンサート||buổi hòa nhạc
ピアノ||đàn piano
踊り|おどり|điệu múa
テニス||quần vợt
水泳|すいえい|môn bơi lội
柔道|じゅうどう|judo (nhu đạo)
運動|うんどう|vận động, thể dục
試合|しあい|trận đấu
競争|きょうそう|cạnh tranh
趣味|しゅみ|sở thích
約束|やくそく|lời hứa, cuộc hẹn
招待|しょうたい|mời (dự tiệc)
紹介|しょうかい|giới thiệu
相談|そうだん|bàn bạc, xin lời khuyên
返事|へんじ|hồi âm
お礼|おれい|lời cảm ơn, quà cảm ơn
喧嘩|けんか|cãi nhau
経験|けいけん|kinh nghiệm
失敗|しっぱい|thất bại
機会|きかい|cơ hội
関係|かんけい|mối quan hệ`],
  ['n4_feeling', '💗', 'Cảm xúc', 4, `
気持ち|きもち|cảm giác, tâm trạng
うれしい||vui mừng
悲しい|かなしい|buồn
寂しい|さびしい|cô đơn
怖い|こわい|đáng sợ
恥ずかしい|はずかしい|xấu hổ
残念|ざんねん|đáng tiếc
心配|しんぱい|lo lắng
安心|あんしん|yên tâm
親切|しんせつ|tốt bụng
熱心|ねっしん|nhiệt tình
興味|きょうみ|sự hứng thú, quan tâm
楽しみ|たのしみ|niềm mong chờ
夢|ゆめ|giấc mơ
笑う|わらう|cười
泣く|なく|khóc
怒る|おこる|nổi giận
驚く|おどろく|ngạc nhiên`],
  ['n4_adj', '⚖️', 'Tính từ', 4, `
美しい|うつくしい|đẹp (trang trọng)
すばらしい||tuyệt vời
珍しい|めずらしい|hiếm có
正しい|ただしい|đúng đắn
深い|ふかい|sâu
浅い|あさい|nông, cạn
固い|かたい|cứng
柔らかい|やわらかい|mềm
細かい|こまかい|nhỏ nhặt, chi tiết
厳しい|きびしい|nghiêm khắc
ひどい||tồi tệ, quá đáng
おかしい||buồn cười
変|へん|lạ, kỳ quặc
普通|ふつう|bình thường
特別|とくべつ|đặc biệt
簡単|かんたん|đơn giản
複雑|ふくざつ|phức tạp
必要|ひつよう|cần thiết
不便|ふべん|bất tiện
安全|あんぜん|an toàn
危険|きけん|mối nguy hiểm
自由|じゆう|tự do
丁寧|ていねい|lịch sự, cẩn thận
まじめ||nghiêm túc, chăm chỉ
十分|じゅうぶん|đầy đủ
無理|むり|quá sức, không thể`],
  ['n4_verb1', '🛠️', 'Động từ: thao tác', 4, `
あげる||tặng, cho
もらう||nhận
くれる||(ai đó) cho mình
選ぶ|えらぶ|chọn
決める|きめる|quyết định
調べる|しらべる|tra cứu, điều tra
探す|さがす|tìm kiếm
見つける|みつける|tìm thấy
拾う|ひろう|nhặt
捨てる|すてる|vứt đi
片付ける|かたづける|dọn cho gọn
飾る|かざる|trang trí
植える|うえる|trồng (cây)
育てる|そだてる|nuôi dưỡng
手伝う|てつだう|giúp một tay
直す|なおす|sửa chữa
壊す|こわす|làm hỏng
落とす|おとす|đánh rơi
投げる|なげる|ném
打つ|うつ|đánh, gõ
包む|つつむ|gói, bọc
塗る|ぬる|sơn, bôi
触る|さわる|chạm vào
踏む|ふむ|giẫm lên
運ぶ|はこぶ|vận chuyển
払う|はらう|trả tiền`],
  ['n4_verb2', '🔄', 'Động từ: thay đổi, trạng thái', 4, `
始める|はじめる|bắt đầu (làm gì)
続ける|つづける|tiếp tục (làm gì)
変わる|かわる|thay đổi
増える|ふえる|tăng lên
動く|うごく|chuyển động
進む|すすむ|tiến lên
戻る|もどる|quay lại
移る|うつる|chuyển sang (chỗ khác)
通る|とおる|đi ngang qua
過ぎる|すぎる|vượt quá, trôi qua
残る|のこる|còn lại
足りる|たりる|đủ dùng
無くなる|なくなる|hết, biến mất
壊れる|こわれる|bị hỏng
割れる|われる|bị vỡ
折れる|おれる|bị gãy
汚れる|よごれる|bị bẩn
濡れる|ぬれる|bị ướt
乾く|かわく|khô đi
揺れる|ゆれる|rung lắc
光る|ひかる|tỏa sáng
鳴る|なる|kêu, reo
見える|みえる|nhìn thấy được
聞こえる|きこえる|nghe thấy được
止む|やむ|tạnh, ngừng`],
  ['n4_verb3', '🧠', 'Động từ: suy nghĩ, giao tiếp', 4, `
思う|おもう|nghĩ, cho rằng
考える|かんがえる|suy nghĩ kỹ
伝える|つたえる|truyền đạt
知らせる|しらせる|thông báo
比べる|くらべる|so sánh
間違える|まちがえる|nhầm lẫn
慣れる|なれる|quen với
謝る|あやまる|nhận lỗi, tạ lỗi
褒める|ほめる|khen ngợi
叱る|しかる|la mắng
祈る|いのる|cầu nguyện
騒ぐ|さわぐ|làm ồn
勝つ|かつ|thắng
負ける|まける|thua
逃げる|にげる|chạy trốn
捕まえる|つかまえる|bắt giữ
盗む|ぬすむ|lấy trộm
急ぐ|いそぐ|vội vàng`],
  ['n4_verb4', '🕺', 'Động từ: đời sống', 4, `
集まる|あつまる|tụ tập
集める|あつめる|thu thập
起こす|おこす|đánh thức
眠る|ねむる|chìm vào giấc ngủ
踊る|おどる|nhảy múa
釣る|つる|câu (cá)
訪ねる|たずねる|ghé thăm
引っ越す|ひっこす|chuyển nhà
通う|かよう|đi học, đi làm đều đặn
連れる|つれる|dẫn theo
別れる|わかれる|chia tay
似る|にる|giống (ai, cái gì)
受ける|うける|dự (thi), tiếp nhận
送る|おくる|gửi, tiễn
届ける|とどける|giao đến tận nơi
建てる|たてる|xây dựng
生きる|いきる|sống, tồn tại
倒れる|たおれる|ngã, đổ
喜ぶ|よろこぶ|mừng rỡ`],
  ['n4_adverb', '🧩', 'Trạng từ, từ nối', 4, `
きっと||chắc là, chắc chắn sẽ
必ず|かならず|nhất định
ぜひ||rất mong, nhớ hãy
やっと||cuối cùng cũng
もうすぐ||sắp sửa
そろそろ||đã đến lúc
たまに||lâu lâu một lần
ほとんど||hầu như
全然|ぜんぜん|hoàn toàn không
特に|とくに|nhất là
大体|だいたい|đại khái
ずいぶん||khá là
どんどん||ùn ùn, liên tục
はっきり||rõ ràng
しっかり||chắc chắn, vững vàng
なるべく||nếu được thì
もし||nếu
もちろん||đương nhiên
だから||vì vậy
例えば|たとえば|ví dụ như
または||hoặc là`],
  ['n4_time', '⌛', 'Thời gian, thứ tự', 4, `
昔|むかし|ngày xưa
最近|さいきん|dạo này
今度|こんど|lần này, lần tới
これから||từ bây giờ
将来|しょうらい|tương lai
最初|さいしょ|đầu tiên
最後|さいご|sau cùng
昼間|ひるま|ban ngày
今夜|こんや|đêm nay
昼休み|ひるやすみ|giờ nghỉ trưa
再来週|さらいしゅう|tuần sau nữa
再来月|さらいげつ|tháng sau nữa
久しぶり|ひさしぶり|lâu rồi mới gặp
時代|じだい|thời đại
場合|ばあい|trường hợp
以上|いじょう|trở lên
以下|いか|trở xuống
以内|いない|trong vòng`]
].map(([id, icon, name, lv, text]) => ({
  id, icon, name, lv,
  words: text.trim().split('\n').map(l => { const [jp, kana, mean, romaji] = l.split('|'); return { jp, kana: kana || jp, mean, romaji, t: id, lv }; })
}));
const VOCAB_ALL = VOCAB_TOPICS.flatMap(t => t.words);
