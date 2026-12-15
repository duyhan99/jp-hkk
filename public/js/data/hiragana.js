// 46 chữ cái cơ bản cho Màn 1
const H = "あ a,い i,う u,え e,お o,か ka,き ki,く ku,け ke,こ ko,さ sa,し shi,す su,せ se,そ so,た ta,ち chi,つ tsu,て te,と to,な na,に ni,ぬ nu,ね ne,の no,は ha,ひ hi,ふ fu,へ he,ほ ho,ま ma,み mi,む mu,め me,も mo,や ya,ゆ yu,よ yo,ら ra,り ri,る ru,れ re,ろ ro,わ wa,を wo,ん n"
  .split(",")
  .map(s => s.split(" "));

// Kho dữ liệu Màn 2 mở rộng phong phú:
// 1. Âm đục (Dakuten) & Bán đục (Handakuten)
const DAKU_POOL = [
  ['が', 'ga', ['ka', 'ba', 'da']], ['ぎ', 'gi', ['ki', 'ji', 'bi']], ['ぐ', 'gu', ['ku', 'zu', 'bu']], ['げ', 'ge', ['ke', 'ze', 'de']], ['ご', 'go', ['ko', 'zo', 'bo']],
  ['ざ', 'za', ['sa', 'da', 'ga']], ['じ', 'ji', ['shi', 'chi', 'gi']], ['ず', 'zu', ['su', 'tsu', 'gu']], ['ぜ', 'ze', ['se', 'de', 'ge']], ['ぞ', 'zo', ['so', 'do', 'go']],
  ['だ', 'da', ['ta', 'za', 'ba']], ['ぢ', 'ji', ['chi', 'shi', 'bi']], ['づ', 'zu', ['tsu', 'su', 'bu']], ['で', 'de', ['te', 'ze', 'be']], ['ど', 'do', ['to', 'zo', 'bo']],
  ['ば', 'ba', ['ha', 'pa', 'ma']], ['び', 'bi', ['hi', 'pi', 'mi']], ['ぶ', 'bu', ['fu', 'pu', 'mu']], ['べ', 'be', ['he', 'pe', 'me']], ['ぼ', 'bo', ['ho', 'po', 'mo']],
  ['ぱ', 'pa', ['ba', 'ha', 'ta']], ['ぴ', 'pi', ['bi', 'hi', 'ki']], ['ぷ', 'pu', ['bu', 'fu', 'ku']], ['ぺ', 'pe', ['be', 'he', 'te']], ['ぽ', 'po', ['bo', 'ho', 'to']]
];

// 2. Âm ghép (Yoon - ゃ, ゅ, ょ nhỏ)
const YOON_POOL = [
  ['きゃ', 'kya', ['kiya', 'sha', 'cha']], ['きゅ', 'kyu', ['kiyu', 'shu', 'chu']], ['きょ', 'kyo', ['kiyo', 'sho', 'cho']],
  ['しゃ', 'sha', ['shiya', 'cha', 'ja']], ['しゅ', 'shu', ['shiyu', 'chu', 'ju']], ['しょ', 'sho', ['shiyo', 'cho', 'jo']],
  ['ちゃ', 'cha', ['chiya', 'sha', 'kya']], ['ちゅ', 'chu', ['chiyu', 'shu', 'kyu']], ['ちょ', 'cho', ['chiyo', 'sho', 'kyo']],
  ['にゃ', 'nya', ['niya', 'mya', 'rya']], ['にゅ', 'nyu', ['niyu', 'myu', 'ryu']], ['にょ', 'nyo', ['niyo', 'myo', 'ryo']],
  ['ひゃ', 'hya', ['hiya', 'bya', 'pya']], ['ひゅ', 'hyu', ['hiyu', 'byu', 'pyu']], ['ひょ', 'hyo', ['hiyo', 'byo', 'pyo']],
  ['みゃ', 'mya', ['miya', 'nya', 'rya']], ['みゅ', 'myu', ['miyu', 'nyu', 'ryu']], ['みょ', 'myo', ['miyo', 'nyo', 'ryo']],
  ['りゃ', 'rya', ['riya', 'nya', 'mya']], ['りゅ', 'ryu', ['riyu', 'nyu', 'myu']], ['りょ', 'ryo', ['riyo', 'nyo', 'myo']],
  ['ぎゃ', 'gya', ['kya', 'ja', 'bya']], ['ぎゅ', 'gyu', ['kyu', 'ju', 'byu']], ['ぎょ', 'gyo', ['kyo', 'jo', 'byo']],
  ['じゃ', 'ja', ['sha', 'cha', 'gya']], ['じゅ', 'ju', ['shu', 'chu', 'gyu']], ['じょ', 'jo', ['sho', 'cho', 'gyo']],
  ['びゃ', 'bya', ['pya', 'hya', 'gya']], ['びゅ', 'byu', ['pyu', 'hyu', 'gyu']], ['びょ', 'byo', ['pyo', 'hyo', 'gyo']],
  ['ぴゃ', 'pya', ['bya', 'hya', 'kya']], ['ぴゅ', 'pyu', ['byu', 'hyu', 'kyu']], ['ぴょ', 'pyo', ['byo', 'hyo', 'kyo']]
];

// Từ vựng Âm đục & Âm ghép bổ sung cho Đợt 1 & Đợt 3 Màn 2
const DAKU_YOON_WORDS = [
  { jp: 'かばん', romaji: 'kaban', mean: 'Cặp sách (Âm đục ば)', wrongR: ['kapan', 'kahan', 'gaban'], wrongJ: ['かぱん', 'かはん', 'がばん'] },
  { jp: 'めがね', romaji: 'megane', mean: 'Mắt kính (Âm đục が)', wrongR: ['mekane', 'mebane', 'megani'], wrongJ: ['めかね', 'めばね', 'めっがね'] },
  { jp: 'ぶどう', romaji: 'budou', mean: 'Quả nho (Âm đục + Trường âm)', wrongR: ['pudou', 'fudou', 'budo'], wrongJ: ['ぷどう', 'ふどう', 'ぶど'] },
  { jp: 'いちご', romaji: 'ichigo', mean: 'Dâu tây (Âm đục ご)', wrongR: ['ichiko', 'ijigo', 'ishigo'], wrongJ: ['いちこ', 'いじご', 'いしご'] },
  { jp: 'かぞく', romaji: 'kazoku', mean: 'Gia đình (Âm đục ぞ)', wrongR: ['kasoku', 'kadoku', 'gazoku'], wrongJ: ['かそく', 'かどく', 'がぞく'] },
  { jp: 'まど', romaji: 'mado', mean: 'Cửa sổ (Âm đục ど)', wrongR: ['mato', 'mazo', 'bado'], wrongJ: ['まと', 'まぞ', 'ばど'] },
  { jp: 'みどり', romaji: 'midori', mean: 'Màu xanh lá (Âm đục ど)', wrongR: ['mitori', 'mizori', 'midoli'], wrongJ: ['みとり', 'みぞり', 'みっどり'] },
  { jp: 'でんしゃ', romaji: 'densha', mean: 'Tàu điện (Âm đục + Âm ghép)', wrongR: ['tencha', 'denja', 'denshiya'], wrongJ: ['てんしゃ', 'でんちゃ', 'でんしや'] },
  { jp: 'いしゃ', romaji: 'isha', mean: 'Bác sĩ (Âm ghép しゃ)', wrongR: ['ishiya', 'icha', 'ija'], wrongJ: ['いしや', 'いちゃ', 'いじゃ'] },
  { jp: 'じてんしゃ', romaji: 'jitensha', mean: 'Xe đạp (Âm đục + Âm ghép)', wrongR: ['shitensha', 'jidensha', 'jitennsha'], wrongJ: ['してんしゃ', 'じでんしゃ', 'じてんしや'] },
  { jp: 'きんぎょ', romaji: 'kingyo', mean: 'Cá vàng (Âm ん + Âm ghép ぎょ)', wrongR: ['kinkyo', 'kingiyo', 'gingyo'], wrongJ: ['きんきょ', 'きんぎよ', 'ぎんぎょ'] },
  { jp: 'じしょ', romaji: 'jisho', mean: 'Từ điển (Âm đục + Âm ghép)', wrongR: ['shisho', 'jishiyo', 'chisho'], wrongJ: ['ししょ', 'じしよ', 'ちしょ'] },
  { jp: 'おもちゃ', romaji: 'omocha', mean: 'Đồ chơi (Âm ghép ちゃ)', wrongR: ['omochiya', 'omosha', 'omoja'], wrongJ: ['おもちや', 'おもしゃ', 'おもじゃ'] },
  { jp: 'かぼちゃ', romaji: 'kabocha', mean: 'Bí ngô (Âm đục + Âm ghép)', wrongR: ['kapocha', 'kabochiya', 'kabosha'], wrongJ: ['かぽちゃ', 'かぼちや', 'かぼしゃ'] }
];

// 3. Từ vựng Trường âm (Choon) - Mở rộng lên 29 từ
const CHOON_WORDS = [
  { jp: 'おかあさん', romaji: 'okaasan', mean: 'Mẹ', wrongR: ['okasan', 'okaasann', 'okassan'], wrongJ: ['おかさん', 'おっかさん', 'おあかさん'] },
  { jp: 'おにいさん', romaji: 'oniisan', mean: 'Anh trai', wrongR: ['onisan', 'onissan', 'oneesan'], wrongJ: ['おにさん', 'おっにさん', 'おねいさん'] },
  { jp: 'おねえさん', romaji: 'oneesan', mean: 'Chị gái', wrongR: ['onesan', 'oniisan', 'onessan'], wrongJ: ['おねさん', 'おにいさん', 'おっねさん'] },
  { jp: 'せんせい', romaji: 'sensei', mean: 'Giáo viên', wrongR: ['sense', 'sennsei', 'sensai'], wrongJ: ['せんせ', 'せいせん', 'せえんせい'] },
  { jp: 'くうき', romaji: 'kuuki', mean: 'Không khí', wrongR: ['kuki', 'kukki', 'kuugi'], wrongJ: ['くき', 'くっき', 'ぐうき'] },
  { jp: 'とけい', romaji: 'tokei', mean: 'Đồng hồ', wrongR: ['toke', 'tokkei', 'dokei'], wrongJ: ['とけ', 'とっけい', 'とうけい'] },
  { jp: 'がくせい', romaji: 'gakusei', mean: 'Học sinh', wrongR: ['gakuse', 'kakusei', 'gakkusei'], wrongJ: ['がくせ', 'かくせい', 'がっくせい'] },
  { jp: 'おとうさん', romaji: 'otousan', mean: 'Bố', wrongR: ['otosan', 'otossan', 'odousan'], wrongJ: ['おとさん', 'おっとさん', 'おうとさん'] },
  { jp: 'ひこうき', romaji: 'hikouki', mean: 'Máy bay', wrongR: ['hikoki', 'hikkouki', 'bigouki'], wrongJ: ['ひこき', 'ひっこうき', 'びこうき'] },
  { jp: 'おばあさん', romaji: 'obaasan', mean: 'Bà', wrongR: ['obasan', 'obassan', 'opaasan'], wrongJ: ['おばさん', 'おっぱさん', 'おあばさん'] },
  { jp: 'おじいさん', romaji: 'ojiisan', mean: 'Ông', wrongR: ['ojisan', 'ojissan', 'ochiisan'], wrongJ: ['おじさん', 'おっじさん', 'おちいさん'] },
  { jp: 'すうがく', romaji: 'suugaku', mean: 'Môn Toán', wrongR: ['sugaku', 'suukaku', 'suggaku'], wrongJ: ['すがく', 'すうかく', 'すっがく'] },
  { jp: 'えいが', romaji: 'eiga', mean: 'Bộ phim', wrongR: ['ega', 'eika', 'eigaa'], wrongJ: ['えが', 'えいか', 'えっが'] },
  { jp: 'りょうり', romaji: 'ryouri', mean: 'Món ăn / Nấu ăn', wrongR: ['ryori', 'riyori', 'ryoori'], wrongJ: ['りょり', 'りようり', 'りゅうり'] },
  { jp: 'ぎゅうにゅう', romaji: 'gyuunyuu', mean: 'Sữa bò', wrongR: ['gyunyu', 'kyuunyuu', 'gyuunu'], wrongJ: ['ぎゅにゅ', 'きゅうにゅう', 'ぎゅうにゅ'] },
  { jp: 'ぼうし', romaji: 'boushi', mean: 'Chiếc mũ', wrongR: ['boshi', 'poushi', 'bousi'], wrongJ: ['ぼし', 'ぽうし', 'ぼっし'] },
  { jp: 'れいぞうこ', romaji: 'reizouko', mean: 'Tủ lạnh', wrongR: ['rezoko', 'reisouko', 'reizzoko'], wrongJ: ['れぞうこ', 'れいぞこ', 'れいそうこ'] },
  { jp: 'せんぷうき', romaji: 'senpuuki', mean: 'Quạt máy', wrongR: ['senpuki', 'senbuuki', 'sepuuki'], wrongJ: ['せんぷき', 'せんぶうき', 'せぷうき'] },
  { jp: 'ふうせん', romaji: 'fuusen', mean: 'Bóng bay', wrongR: ['fusen', 'puusen', 'fussen'], wrongJ: ['ふせん', 'ぷうせん', 'ふっせん'] },
  { jp: 'こうえん', romaji: 'kouen', mean: 'Công viên', wrongR: ['koen', 'gouen', 'kouenn'], wrongJ: ['こえん', 'ごうえん', 'こうえ'] },
  { jp: 'びょういん', romaji: 'byouin', mean: 'Bệnh viện', wrongR: ['byoin', 'biyouin', 'pyouin'], wrongJ: ['びょいん', 'びよういん', 'ぴょういん'] },
  { jp: 'ゆうびんきょく', romaji: 'yuubinkyoku', mean: 'Bưu điện', wrongR: ['yubinkyoku', 'yuupinkyoku', 'yuubinkoku'], wrongJ: ['ゆびんきょく', 'ゆうぴんきょく', 'ゆうびんきよく'] },
  { jp: 'としょかん', romaji: 'toshokan', mean: 'Thư viện', wrongR: ['toshyokan', 'doshokan', 'toshoukan'], wrongJ: ['としよかん', 'どしょかん', 'としょうかん'] },
  { jp: 'きゅうり', romaji: 'kyuuri', mean: 'Dưa chuột', wrongR: ['kyuri', 'kiyuuri', 'gyuuri'], wrongJ: ['きゅり', 'きゆうり', 'ぎゅうり'] },
  { jp: 'ほうれんそう', romaji: 'hourensou', mean: 'Rau chân vịt (Bó xôi)', wrongR: ['horensou', 'hourenso', 'bourensou'], wrongJ: ['ほれんそう', 'ほうれんそ', 'ぼうれんそう'] },
  { jp: 'とうもろこし', romaji: 'toumorokoshi', mean: 'Bắp ngô', wrongR: ['tomorokoshi', 'doumorokoshi', 'toumoroko'], wrongJ: ['ともろこし', 'どうもろこし', 'とうもろこ'] },
  { jp: 'たいよう', romaji: 'taiyou', mean: 'Mặt trời', wrongR: ['taiyo', 'daiyou', 'taio'], wrongJ: ['たいよ', 'だいよう', 'たいお'] },
  { jp: 'きょうしつ', romaji: 'kyoushitsu', mean: 'Lớp học', wrongR: ['kyoshitsu', 'kiyoushitsu', 'gyoushitsu'], wrongJ: ['きょしつ', 'きようしつ', 'ぎょうしつ'] },
  { jp: 'りょこう', romaji: 'ryokou', mean: 'Du lịch', wrongR: ['ryoko', 'riyokou', 'ryoukou'], wrongJ: ['りょこ', 'りよこう', 'りょうこう'] }
];

// 4. Từ vựng Âm ngắt (っ nhỏ - Sokuon) & Âm chữ ん (Hatsuon) - Mở rộng lên 30 từ
const SOKUON_HATSUON_WORDS = [
  { jp: 'きって', romaji: 'kitte', mean: 'Con tem (Âm ngắt っ)', wrongR: ['kite', 'kitsute', 'kide'], wrongJ: ['きて', 'きつて', 'きっで'] },
  { jp: 'ざっし', romaji: 'zasshi', mean: 'Tạp chí (Âm đục + っ)', wrongR: ['zashi', 'sasshi', 'zatsushi'], wrongJ: ['ざし', 'さっし', 'ざつし'] },
  { jp: 'がっこう', romaji: 'gakkou', mean: 'Trường học (っ + Trường âm)', wrongR: ['gakou', 'gako', 'kakkou'], wrongJ: ['がこう', 'がっこ', 'かっこう'] },
  { jp: 'きっぷ', romaji: 'kippu', mean: 'Vé tàu/xe (っ + Bán đục)', wrongR: ['kipu', 'kifu', 'kibbu'], wrongJ: ['きぷ', 'きつぷ', 'ぎっぷ'] },
  { jp: 'しんぶん', romaji: 'shinbun', mean: 'Tờ báo (Âm ん)', wrongR: ['shibun', 'shinpun', 'jinbun'], wrongJ: ['しぶん', 'しんぷん', 'じぶん'] },
  { jp: 'えんぴつ', romaji: 'enpitsu', mean: 'Bút chì (ん + Bán đục)', wrongR: ['epitsu', 'enbitsu', 'enhitsu'], wrongJ: ['えぴつ', 'えんびつ', 'えんひつ'] },
  { jp: 'りんご', romaji: 'ringo', mean: 'Quả táo (ん + Âm đục)', wrongR: ['rigo', 'rinko', 'ningo'], wrongJ: ['りご', 'りんこ', 'りっご'] },
  { jp: 'てんき', romaji: 'tenki', mean: 'Thời tiết (Âm ん)', wrongR: ['teki', 'tengi', 'denki'], wrongJ: ['てき', 'てんぎ', 'てっき'] },
  { jp: 'しゃしん', romaji: 'shashin', mean: 'Bức ảnh (Âm ghép + ん)', wrongR: ['shasin', 'chashin', 'shiyashin'], wrongJ: ['しやしん', 'ちゃしん', 'しゃし'] },
  { jp: 'おちゃ', romaji: 'ocha', mean: 'Trà xanh (Âm ghép)', wrongR: ['ochiya', 'osha', 'oja'], wrongJ: ['おちや', 'おしゃ', 'おっちゃ'] },
  { jp: 'かっぱ', romaji: 'kappa', mean: 'Áo mưa / Thủy quái Kappa (っ + ぱ)', wrongR: ['kapa', 'kabba', 'kahha'], wrongJ: ['かぱ', 'かば', 'かっぱあ'] },
  { jp: 'だいこん', romaji: 'daikon', mean: 'Củ cải trắng (Âm đục + ん)', wrongR: ['taikon', 'daiko', 'daigon'], wrongJ: ['たいこん', 'だいこ', 'だっこん'] },
  { jp: 'にんじん', romaji: 'ninjin', mean: 'Củ cà rốt (Âm ん + Âm đục)', wrongR: ['nijin', 'ninshin', 'ninnin'], wrongJ: ['にじん', 'にんしん', 'にっじん'] },
  { jp: 'せっけん', romaji: 'sekken', mean: 'Xà phòng (っ + ん)', wrongR: ['seken', 'sekkon', 'zekken'], wrongJ: ['せけん', 'せっけ', 'ぜっけん'] },
  { jp: 'こっぷ', romaji: 'koppu', mean: 'Chiếc cốc (っ + Bán đục)', wrongR: ['kopu', 'kobbu', 'goppu'], wrongJ: ['こぷ', 'こつぷ', 'ごっぷ'] },
  { jp: 'きっさてん', romaji: 'kissaten', mean: 'Quán giải khát (っ + ん)', wrongR: ['kisaten', 'kissade', 'gissaten'], wrongJ: ['きさてん', 'きっさて', 'ぎっさてん'] },
  { jp: 'でんわ', romaji: 'denwa', mean: 'Điện thoại (Âm đục + ん)', wrongR: ['tenwa', 'dewa', 'denba'], wrongJ: ['てんわ', 'でわ', 'でっわ'] },
  { jp: 'さんぽ', romaji: 'sanpo', mean: 'Đi dạo (ん + Bán đục)', wrongR: ['sapo', 'sanbo', 'zanpo'], wrongJ: ['さぽ', 'さんぼ', 'さっぽ'] },
  { jp: 'にっき', romaji: 'nikki', mean: 'Nhật ký (Âm ngắt っ)', wrongR: ['niki', 'nikkii', 'niggi'], wrongJ: ['にき', 'にっきい', 'にっぎ'] },
  { jp: 'がっき', romaji: 'gakki', mean: 'Nhạc cụ (Âm đục + っ)', wrongR: ['gaki', 'kakki', 'gaggi'], wrongJ: ['がき', 'かっき', 'がっぎ'] },
  { jp: 'はっぱ', romaji: 'happa', mean: 'Chiếc lá (っ + Bán đục ぱ)', wrongR: ['hapa', 'habba', 'pappa'], wrongJ: ['はぱ', 'はっば', 'ぱっぱ'] },
  { jp: 'しっぽ', romaji: 'shippo', mean: 'Cái đuôi (っ + Bán đục ぽ)', wrongR: ['shipo', 'shibbo', 'chippo'], wrongJ: ['しぽ', 'しっぼ', 'ちっぽ'] },
  { jp: 'ねっこ', romaji: 'nekko', mean: 'Rễ cây (Âm ngắt っ)', wrongR: ['neko', 'neggo', 'nikko'], wrongJ: ['ねこ', 'ねっご', 'にっこ'] },
  { jp: 'まっちゃ', romaji: 'matcha', mean: 'Trà xanh Matcha (っ + Âm ghép)', wrongR: ['macha', 'massha', 'mattsucha'], wrongJ: ['まちゃ', 'まっしゃ', 'まつちゃ'] },
  { jp: 'れっしゃ', romaji: 'ressha', mean: 'Tàu hỏa (っ + Âm ghép しゃ)', wrongR: ['resha', 'recha', 'retsusha'], wrongJ: ['れしゃ', 'れっちゃ', 'れつしゃ'] },
  { jp: 'みかん', romaji: 'mikan', mean: 'Quả quýt (Âm ん)', wrongR: ['mika', 'migan', 'mikkan'], wrongJ: ['みか', 'みがん', 'みっかん'] },
  { jp: 'れんこん', romaji: 'renkon', mean: 'Củ sen (2 âm ん)', wrongR: ['rekon', 'rengon', 'renko'], wrongJ: ['れこん', 'れんごん', 'れんこ'] },
  { jp: 'さくらんぼ', romaji: 'sakuranbo', mean: 'Quả anh đào / Cherry (ん + ぼ)', wrongR: ['sakurabo', 'sakuranpo', 'zaguranbo'], wrongJ: ['さくらぼ', 'さくらんぽ', 'ざくらんぼ'] },
  { jp: 'とんぼ', romaji: 'tonbo', mean: 'Con chuồn chuồn (ん + ぼ)', wrongR: ['tobo', 'tonpo', 'donbo'], wrongJ: ['とぼ', 'とんぽ', 'どんぼ'] },
  { jp: 'しんかんせん', romaji: 'shinkansen', mean: 'Tàu siêu tốc Shinkansen (3 âm ん)', wrongR: ['shikansen', 'shingansen', 'shinkanse'], wrongJ: ['しかんせん', 'しんがんせん', 'しんかんせ'] },
  { jp: 'うんどうかい', romaji: 'undoukai', mean: 'Hội thao (ん + Âm đục + Trường âm)', wrongR: ['udoukai', 'untoukai', 'undokai'], wrongJ: ['うどうかい', 'うんとうかい', 'うんどかい'] }
];
