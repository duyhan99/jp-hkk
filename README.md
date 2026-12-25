# だいこん Kana World

Game học **Hiragana, Katakana & Kanji N5/N4** cùng **đội thám tử vườn rau**: Poko, Hari, Kitsu, Kamo và bác Guma. Đây là bản tách file từ app nhúng trên Google Sites, đã thêm Katakana và Kanji N5.

Giải thích chi tiết cách code hoạt động: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Deploy lên GitHub Pages

Workflow `.github/workflows/pages.yml` tự build (`npm run build`) và đăng thư mục `public/` mỗi lần push lên `main`.
Bật một lần: **Settings → Pages → Source: GitHub Actions**. Link: `https://<tên-github>.github.io/<tên-repo>/`.
Mọi đường dẫn trong game là tương đối nên chạy được dưới đường dẫn con. Repo Free cần ở chế độ **public** thì Pages mới hoạt động.
(Vẫn deploy được lên Cloudflare Pages như mô tả ở trên.)

## PWA: cài lên thiết bị và học offline

- Sau lần mở đầu tiên có mạng, toàn bộ game (code, hình, font) được lưu sẵn trong trình duyệt nên mở lại **không cần mạng**. Tiến độ học vẫn lưu trong localStorage như bình thường.
- **Cài lên máy:** Chrome/Edge/Android có nút **Cài app** trên thanh đầu trang (hoặc menu trình duyệt → Cài đặt ứng dụng). Trên iPhone/iPad: Safari → Chia sẻ → **Thêm vào Màn hình chính**.
- **Bản cập nhật:** khi deploy bản mới, game hiện thông báo "Có bản cập nhật mới" kèm nút **Tải lại** (không tự tải lại để khỏi cắt ngang ván đang chơi).
- Font được tự host (không còn gọi Google Fonts): `npm run build` chỉ lấy các "lát" font chứa ký tự thật sự dùng (~0,9 MB). Dela Gothic One đã bỏ (chỉ dùng cho vài chữ nổi, có font dự phòng).
- File sinh ra khi build, không commit: `public/sw.js` (danh sách file + phiên bản theo nội dung), `public/fonts/`, `public/css/fonts.css`. Mã nguồn: `tools/build-sw.js`, `tools/build-fonts.js`, `public/js/pwa.js`, `public/manifest.webmanifest`.
- Muốn vẽ lại icon: `npm run build:icons` (cần Playwright).
- Service worker chỉ chạy trên HTTPS hoặc localhost. Khi trang bị nhúng trong iframe của Google Sites, trình duyệt có thể chặn lưu trữ nên offline/cài app có thể không hoạt động; mở trực tiếp link GitHub Pages thì bình thường.

## Dữ liệu Kanji (N5 và N4)

- Cấp N5/N4 theo **danh sách JLPT kiểu mới** của [davidluzgouveia/kanji-data](https://github.com/davidluzgouveia/kanji-data) (N5 = 79 chữ, N4 = 166 chữ). JLPT không công bố danh sách Kanji chính thức nên đây là danh sách của cộng đồng. 23 chữ trước đây xếp N5 (会, 口, 古, 多, 安…) nay thuộc N4; mặc định Màn 3 chỉ ra N5 (79 chữ).
- **Kanji N4 (145 chữ mới)** nằm ở `public/js/data/kanji-n4.js`, là **file sinh tự động**: chữ, âm On/Kun và Hán Việt lấy từ **KANJIDIC2**; từ ví dụ được kiểm tra có trong **JMdict** với đúng cách đọc. Nghĩa tiếng Việt, nhóm chủ đề và từ ví dụ do dự án soạn trong `tools/kanji-n4-authored.json`.
- **Phần N4 chưa được giáo viên/người bản ngữ dò lại**, nên dùng tham khảo (Cài đặt có ghi chú). Đối chiếu Hán Việt của cả 102 chữ N5 hiện có với KANJIDIC2: khớp 100%.
- Tạo lại: tải KANJIDIC2 JSON và JMdict JSON (từ GitHub `scriptin/jmdict-simplified`, mục Releases) và `kanji.json`, rồi
  `KANJIDIC2_JSON=… KANJI_DATA_JSON=… JMDICT_JSON=… node tools/build-kanji.js` (script báo lỗi nếu Hán Việt hoặc từ ví dụ không khớp nguồn).
  Sau đó chạy lại phần "Âm thanh" bên dưới để có mp3 cho từ mới.
- Dữ liệu KANJIDIC2/JMdict thuộc EDRDG, giấy phép CC BY-SA 4.0: xem `THIRD-PARTY-NOTICES.md`.

## Âm thanh (giọng VOICEVOX thu sẵn)

Game phát âm bằng file mp3 thu sẵn, giọng **VOICEVOX:四国めたん**, nên giống nhau trên mọi máy (giọng đọc của trình duyệt khác nhau theo máy, có máy không có tiếng Nhật). Gồm khoảng 1360 file (khoảng 3,9 MB): âm tiết đơn (Katakana dùng chung file với Hiragana) và từ vựng thật; cụm chữ ngẫu nhiên được ghép từ các âm tiết đơn. Chữ nào chưa có file thì tự dùng giọng của trình duyệt. Tắt trong **Cài đặt → Giọng đọc thu sẵn**.

- **Bắt buộc ghi công** `VOICEVOX:四国めたん` (đã có ở trang chủ). Xem `THIRD-PARTY-NOTICES.md`, và tự đọc điều khoản hiện hành của VOICEVOX trước khi phát hành rộng hoặc thương mại.
- File mp3 được commit nên build/deploy **không** cần VOICEVOX. Chỉ khi thêm/sửa chữ:
  1. `node tools/collect-say.js > tools/audio-texts.json` (thu thập mọi chữ game có thể đọc).
  2. Cài VOICEVOX Core (Python) và tải `0.vvm`, ONNX Runtime, từ điển Open JTalk vào một thư mục, rồi chạy
     `VOICEVOX_DIR=<thư mục> python3 tools/gen-audio.py` (xem đầu file để biết chi tiết).
     Chỉnh giọng: `--speed-unit`, `--speed-word` (mặc định 0,95 / 1,0), `--intonation` (1,0), `--pitch` (0), `--style` (2 = 四国めたん ノーマル). Nghe thử không ghi đè game: `--out /tmp/thu --only あ,はは,がっこう`.
  3. Script tự kiểm tra cách đọc của từng từ và in ra các từ đọc sai (ví dụ `は` trong `はは` bị đọc thành "wa" nên được ép đọc theo kana).

## Theo dõi tiến độ & ôn chữ hay sai

- Mỗi chữ cái, từ và Kanji có bộ đếm đúng/sai và một "hộp" kiểu Leitner (0–4). Trả lời đúng ngay lần đầu thì lên hộp, sai thì về hộp 0; đạt hộp 3 (3 lần đúng liên tiếp) là "đã thuộc".
- Bộ bài được xáo có trọng số: chữ hay sai hoặc lâu chưa gặp có xu hướng xuất hiện sớm hơn. Câu vừa sai sẽ quay lại sau khoảng 2 câu.
- Màn hình chính có bảng **Tiến độ & ôn chữ hay sai**: thanh tiến độ (Hiragana, Katakana, Kanji N5, Kanji N4), các chữ đang yếu, và nút **Ôn chữ cái** / **Ôn Kanji** (ván ngắn dùng lại Màn 1 hoặc Màn 3 với nhóm chữ yếu).
- **Boss ôn chữ hay sai:** hai nút **👹 Boss chữ cái** / **👹 Boss Kanji** dưới bảng mở một ván đấu với モジバケ (nhân vật gốc của dự án). 8–14 đòn, mỗi câu đúng làm Boss tụt máu, câu sai Boss phản công và mất tim. Câu hỏi chỉ lấy từ chữ bạn hay sai. Cuối ván có tổng kết số chữ hay sai trước và sau.
- Dữ liệu lưu trong localStorage (`hira-progress-v1`), không gửi đi đâu. Mã nguồn: `public/js/progress.js`. Chữ ở Màn 2 (âm đục, từ) cũng được ghi nhận để ưu tiên câu hỏi, nhưng chưa có nút ôn riêng.
- **Sao lưu tiến độ:** hàng "Sao lưu" dưới bảng có **Xuất file** (tải file `.json`), **Nhập file** (gộp vào tiến độ hiện có, mục mới hơn được giữ) và **Xóa tiến độ**. Dùng để chuyển sang máy khác hoặc phòng khi xóa dữ liệu trình duyệt. Game cũng xin trình duyệt giữ dữ liệu lâu dài (`navigator.storage.persist()`).
- Trên iPhone/iPad, app cài lên Màn hình chính và Safari có kho lưu riêng, nên không chia sẻ tiến độ cho nhau.

## Chất lượng đồ họa tự thích ứng

Game đo tốc độ khung hình. Nếu máy chậm thì tự hạ mức và nhớ lại (localStorage `hira-quality`):

| Mức | Độ phân giải | FPS | Bỏ bớt |
|---|---|---|---|
| 2 (cao, mặc định) | tối đa 1.5x | 60 | không |
| 1 (vừa) | 1x | 60 | lá phía trước, cỏ hoa, bóng nhân vật |
| 0 (thấp) | 1x | 30 | thêm cả lớp ánh sáng |

Ép một mức để thử: `?quality=0`, `?quality=1` hoặc `?quality=2` (không tự đổi). Muốn quay lại mức cao: xóa khóa `hira-quality` trong localStorage.

## Test

```bash
npm install
npx playwright install chromium   # lần đầu
npm test            # đầy đủ (~45 giây): dữ liệu, câu hỏi, đúng/sai, chơi hết 3 màn (tua nhanh x8)
npm run test:quick  # ~6 giây: bỏ phần chơi hết 3 màn
```

GitHub Actions tự chạy `npm test` mỗi lần push (`.github/workflows/test.yml`).

## Cấu trúc

```
public/                  ← toàn bộ website (deploy thư mục này)
  index.html             ← giao diện
  css/style.css          ← CSS riêng của game
  css/tailwind.css       ← CSS Tailwind ĐÃ BUILD (sinh tự động, đừng sửa tay)
  assets/*.webp          ← ảnh vườn rau, nền đã bake sẵn
  vendor/                ← thư viện confetti (copy từ node_modules)
  js/
    icons.js             ← bộ icon SVG (phong cách Lucide), dùng <span data-icon="tên">
    config.js            ← cài đặt mặc định, lời thoại nhân vật
    data/hiragana.js     ← 46 chữ + âm đục/ghép + từ vựng Hiragana
    data/katakana.js     ← Katakana, cặp chữ dễ nhầm, từ ngoại lai
    data/kanji-n5.js     ← 102 Kanji viết tay (79 N5 + 23 chữ N4; Hán Việt, nghĩa, On/Kun, từ ví dụ)
    data/kanji-n4.js     ← 145 Kanji N4, FILE SINH TỰ ĐỘNG (tools/build-kanji.js)
    data/vocab.js        ← 1025 từ vựng: 34 chủ đề N5, 21 chủ đề N4
    data/kanji-all.js    ← gộp N5+N4 (KANJI_ALL), KANJI_SIMILAR mở rộng, KANJI_WORDS
    core.js              ← canvas, trạng thái game, lưu localStorage
    audio.js             ← âm thanh 8-bit
    draw/*.js            ← vẽ rau củ, phong cảnh, nhân vật, sân khấu
    ui.js                ← chọn nhân vật / màn / bảng chữ
    quiz.js              ← tạo câu hỏi, xử lý trả lời
    settings.js          ← bảng cài đặt
    main.js              ← vòng lặp game
src/tailwind.css         ← file nguồn Tailwind
```

Các file JS là script thường (không phải module) nạp theo thứ tự trong `index.html`, nên chúng dùng chung biến toàn cục.

## Chạy trên máy

```bash
npm install
npm run build      # build Tailwind CSS + copy confetti
npm run dev        # mở http://localhost:5173
```

Thêm class Tailwind mới vào HTML/JS thì chạy lại `npm run build:css` (hoặc `npm run watch:css` khi đang sửa).

## Các màn chơi

| Màn | Nội dung |
|---|---|
| 1 | 46 chữ cái (Hiragana / Katakana / Trộn): đọc chữ, đọc cụm, nghe chọn chữ |
| 2 | Âm đục, âm ghép, trường âm, っ/ッ, ん/ン qua từ vựng |
| 3 | Kanji N5/N4: Kanji → Hán Việt & nghĩa, đọc từ Kanji, nghe chọn Kanji. Chọn cấp trong **Cài đặt → Màn 3 → Cấp Kanji** (mặc định N5) | Có dòng **phiên âm (hiragana + romaji)** dưới chữ Kanji, bật/tắt trong Cài đặt: câu hỏi nghĩa hiện luôn âm On/Kun, câu hỏi cách đọc và nghe chỉ hiện sau khi trả lời đúng (không lộ đáp án).
| 4 | **Mưa kana**: mỗi lần một chữ kana rơi từ trời, chọn đúng cách đọc trước khi chạm đất. Combo càng cao chữ rơi càng nhanh; chọn sai mất tim nhưng chữ vẫn rơi. Dùng bảng chữ đã chọn ở bước 3 (Hiragana / Katakana / Trộn). Số chữ mỗi ván: `CFG.rainN` (mặc định 30). |
| 5 | **Ghép cặp kéo thả**: mỗi vòng 6 chữ kana và 6 cách đọc, kéo chữ thả vào cách đọc đúng (chuột, cảm ứng) hoặc chạm chữ rồi chạm cách đọc (điện thoại, bàn phím). Có nút Gợi ý (2 lần mỗi vòng). Không bị thua: sai thì ô chữ rung và hiện cách đọc thật, cuối ván xếp loại 満点 / 合格. Mỗi cặp đúng thêm một quả cà chua vào rổ. 4 vòng (`CFG.matchRounds`), 6 cặp (`CFG.matchPairs`). |
| 6 | **Gõ romaji tốc độ**: hiện từng chữ kana lớn, gõ cách đọc bằng bàn phím (hoặc bàn phím ảo trên điện thoại). Không bị thua: tính thời gian, chữ/phút và độ chính xác phím, cuối ván xếp hạng S/A/B/C và lưu kỷ lục theo bảng chữ (`hira-typing-v1`). Phím sai bị từ chối (tính lỗi), chấp nhận cả cách gõ si/ti/tu/hu/zi. 30 chữ mỗi ván (`CFG.typeN`). |

**Hôm nay** (thẻ ở đầu trang chủ):
- **Lịch ôn:** chữ đã gặp được hẹn ôn lại sau 1, 3, 7 rồi 14 ngày tùy mức thuộc; sai thì hôm sau gặp lại. Mỗi ván ôn tối đa 20 chữ, trộn Kana, từ và Kanji.
- **Chuỗi ngày học:** mỗi ngày đúng đủ 20 câu ở bất kỳ màn nào thì được tính, thưởng 20 xu.
- **Cửa hàng:** xu kiếm được trong mọi ván được giữ lại để đổi 9 phụ kiện đội đầu cho nhân vật.

**Từ vựng** (nút cạnh Bảng chữ): 1025 từ, chia hai cấp (khoảng N5: 595 từ, khoảng N4: 430 từ) rồi theo chủ đề. Cấp độ tham khảo danh sách của Jonathan Waller, vì JLPT không công bố danh sách chính thức. Mỗi chủ đề có danh sách từ bấm để nghe, thẻ ghi nhớ, và ván luyện 10 từ trong vườn (nhìn từ chọn nghĩa, nghe chọn nghĩa, thấy nghĩa chọn từ). Từ đã luyện vào chung tiến độ và lịch ôn hằng ngày.

**Bảng chữ** (nút ở đầu trang chủ): học trước khi chơi. Hiragana, Katakana (chữ cơ bản, âm đục, âm ghép) và Kanji N5/N4; chạm để nghe, xem chữ dễ nhầm, âm On/Kun và từ ví dụ. Màu ô theo tiến độ học.

**Chữ cần nhớ lại**: cuối mỗi ván ở mọi màn, game liệt kê các chữ đã sai kèm cách đọc, nghĩa, đáp án đã chọn nhầm và nút Ôn ngay.

## Thêm nội dung

- **Từ vựng Katakana**: thêm object `{ jp, romaji, mean, wrongR, wrongJ }` vào `K_CHOON_WORDS`, `K_SOKUON_HATSUON_WORDS` hoặc `K_DAKU_YOON_WORDS` trong `public/js/data/katakana.js`. `wrongR` là 3 cách đọc sai, `wrongJ` là 3 cách viết sai (dùng cho dạng nghe).
- **Cặp chữ dễ nhầm**: sửa `KATA_CONFUSE` (theo romaji).
- **Từ vựng**: thêm dòng `chữ viết|cách đọc|nghĩa` vào `public/js/data/vocab.js` (trong chủ đề đúng cấp), kiểm tra cách đọc bằng `tools/check-vocab.py`, rồi tạo giọng đọc.
- **Kanji N5**: thêm object vào `KANJI_N5` trong `public/js/data/kanji-n5.js` (nhớ trường `lv: 5`). **Kanji N4**: thêm vào `tools/kanji-n4-authored.json` rồi chạy `tools/build-kanji.js`. Từ ví dụ dạng `['学校', 'がっこう', 'trường học', ['がくこう', ...]]`, phần tử thứ 4 (không bắt buộc) là các cách đọc sai hay gặp, sẽ được ưu tiên làm đáp án nhiễu. Chữ trông giống nhau khai báo trong `KANJI_SIMILAR`. Muốn làm N4 có thể tạo file `kanji-n4.js` cùng cấu trúc.
- Trường âm ー ghi romaji bằng nguyên âm đôi: コーヒー = `koohii`.

## Deploy lên Cloudflare Pages

1. Đẩy repo này lên GitHub.
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → chọn repo.
3. Cấu hình build:
   - Framework preset: **None**
   - Build command: `npm run build`
   - Build output directory: `public`
4. **Save and Deploy**. Mỗi lần push lên `main` sẽ tự deploy; nhánh khác có link xem thử riêng.

Vẫn có thể giữ Google Sites: Insert → Embed → **By URL** → dán link `https://<tên>.pages.dev`.

## Lưu ý

Nhân vật (Poko, Hari, Kitsu, Kamo, bác Guma, モジバケ) là hình gốc của dự án, vẽ bằng code. Kẻ trộm hình nấm và vài chướng ngại vật vẫn còn kiểu Mario, thuộc bên khác; nên thay nếu chia sẻ rộng hoặc thương mại hóa.

## Giấy phép

Mã nguồn: **MIT** (xem `LICENSE`). Không áp dụng cho dữ liệu `kanji-n4.js` (CC BY-SA 4.0, EDRDG), âm thanh VOICEVOX (cần ghi công `VOICEVOX:四国めたん`), hình ảnh mô phỏng của bên thứ ba, và thư viện/font có giấy phép riêng. Chi tiết: `THIRD-PARTY-NOTICES.md`.
