# Kiến trúc dự án jp-hkk (だいこん Kana World)

Game học tiếng Nhật (Hiragana, Katakana, Kanji N5 và N4) chạy hoàn toàn trên trình duyệt: không có server, không có cơ sở dữ liệu. Tổng khoảng 5.700 dòng JS, phần lớn là code vẽ hình bằng canvas. Chạy được offline và cài lên điện thoại như app (PWA).

## 1. Cấu trúc thư mục

```
jp-hkk/
├─ public/                 ← toàn bộ website, GitHub Pages deploy thư mục này
│  ├─ index.html           ← khung giao diện: header, trang chủ, khung game, ô câu hỏi, bảng cài đặt
│  ├─ css/style.css        ← CSS tự viết (thẻ, nút, bảng cài đặt…)
│  ├─ css/tailwind.css     ← sinh khi build, KHÔNG sửa tay
│  ├─ css/fonts.css        ← sinh khi build (khai báo font tự host), không commit
│  ├─ fonts/               ← sinh khi build (file .woff2 đã cắt gọn), không commit
│  ├─ assets/*.webp        ← ảnh vườn rau và 4 ảnh nền "bake" sẵn (xem mục 8)
│  ├─ audio/               ← khoảng 360 file mp3 giọng VOICEVOX + manifest.json (chữ → file)
│  ├─ icons/               ← icon PWA (192, 512, maskable, apple-touch)
│  ├─ manifest.webmanifest ← khai báo app cài được
│  ├─ sw.js                ← service worker, sinh khi build, không commit
│  ├─ vendor/              ← canvas-confetti, copy từ node_modules khi build
│  ├─ _headers             ← header/cache cho Cloudflare (GitHub Pages bỏ qua)
│  └─ js/                  ← 18 file JS (xem mục 2)
├─ src/tailwind.css        ← file nguồn để build css/tailwind.css
├─ tools/                  ← script build: build-fonts, build-sw, build-icons, bake-scenery; tạo âm thanh: collect-say.js, gen-audio.py
├─ tests/                  ← test tự động (node:test + Playwright)
├─ .github/workflows/      ← test.yml (CI) và pages.yml (deploy)
├─ docs/ARCHITECTURE.md    ← tài liệu này
├─ package.json            ← các lệnh build / test / dev
└─ README.md
```

## 2. Cách trang chạy

`index.html` nạp các file JS **theo thứ tự cố định** ở cuối trang. Đây là script thường (không phải ES module), nên mọi biến dùng chung một phạm vi toàn cục: file sau dùng được biến của file trước (`CFG`, `H`, `KANJI_N5`…).

| Thứ tự | File | Vai trò |
|---|---|---|
| 1 | `icons.js` | Bộ icon SVG; tự thay các thẻ `<span data-icon="…">`, hàm `icon(name)` dùng trong JS |
| 2 | `assets.js` | Polyfill `roundRect`, nạp ảnh webp (nhân vật và 4 ảnh nền bake) |
| 3 | `config.js` | Cài đặt mặc định (`DEFAULT`), tên các đợt (`STG_M1/M2/M3`), lời thoại nhân vật (`CHAR_INFO`) |
| 4 | `data/hiragana.js` | 46 chữ (`H`), âm đục, âm ghép, từ vựng Hiragana |
| 5 | `data/katakana.js` | `toKata()`, cặp chữ dễ nhầm (`KATA_CONFUSE`), từ ngoại lai |
| 6 | `data/kanji-n5.js` | 102 Kanji viết tay (`KANJI_N5`: 79 chữ `lv: 5` + 23 chữ `lv: 4`), nhóm chủ đề (`KANJI_GROUPS`), chữ giống nhau (`KANJI_SIMILAR`) |
| 6b | `data/kanji-n4.js` | 145 Kanji N4 (`KANJI_N4`), **file sinh tự động** bởi `tools/build-kanji.js` (mục 6d) |
| 6c | `data/kanji-all.js` | Gộp `KANJI_ALL = KANJI_N5 + KANJI_N4`, mở rộng `KANJI_SIMILAR`, dựng `KANJI_WORDS` (từ ví dụ không trùng, kèm `lv`) |
| 6d | `data/vocab.js` | `VOCAB_TOPICS` (55 chủ đề, mỗi chủ đề có cấp `lv` 5 hoặc 4) và `VOCAB_ALL` (1025 từ: chữ viết, cách đọc, nghĩa, `lv`) |
| 7 | `core.js` | Canvas, biến trạng thái game, `load()` / `savec()` cài đặt, mức chất lượng `QUALITY`, màu viền `SOFT_EDGE` |
| 8 | `audio.js` | Hiệu ứng gõ gỗ và chuông tự tạo bằng Web Audio (`SFX`, `playSfx()`), cùng phần phát giọng đọc |
| 9–11 | `draw/veggies.js`, `draw/scenery.js`, `draw/characters.js` | Vẽ rau củ, phong cảnh, nhân vật bằng canvas |
| 11b | `draw/thieves.js` | Băng trộm rau (`THIEVES`, `THIEF_TYPES`) và dấu vết hiện trường ở Màn 1 (`CLUES`, `CLUE_TYPES`). Dùng bộ cọ `KIT` nên nạp sau `draw/characters.js` |
| 12 | `ui.js` | Chọn nhân vật / màn / bảng chữ, cập nhật tiêu đề và nút Chơi |
| 12b | `progress.js` | Theo dõi tiến độ từng chữ, chọn câu ưu tiên chữ hay sai, ván ôn tập (mục 5b). Nạp **trước** `quiz.js` |
| 13 | `quiz.js` | Tạo câu hỏi, hiện đáp án, chấm đúng/sai (có ghi tiến độ), màn kết thúc, phát âm `say()` (mục 6c) |
| 14 | `settings.js` | Bảng cài đặt |
| 15 | `draw/stage.js` | Vẽ sân khấu từng màn và thanh điểm/tiến độ (HUD) |
| 15b | `draw/rain.js` | Màn 4 Mưa kana: cập nhật, vẽ và chấm câu (mục 5b-3). Nạp sau `draw/stage.js` |
| 15c | `match.js` | Màn 5 Ghép cặp kéo thả: bảng DOM, kéo thả, gợi ý, cảnh canvas (mục 5b-4). Nạp sau `draw/rain.js` |
| 15d | `typing.js` | Màn 6 Gõ romaji tốc độ: ô nhập, đo thời gian/CPM/chính xác, hạng, kỷ lục (mục 5b-5). Nạp sau `match.js` |
| 15e | `reading.js` | `kanaToRomaji()` và dòng phiên âm `#bigRead` dưới chữ Kanji ở Màn 3 (`CFG.kanjiReading`). Nạp sau `progress.js` |
| 15f | `learn.js` | Bảng chữ `#learn` và danh sách chữ sai cuối ván `#missBox` (mục 5b-7). Nạp sau `typing.js` |
| 15g | `daily.js` | Lịch ôn, chuỗi ngày, ví xu, cửa hàng (mục 5b-8). Nạp sau `progress.js` |
| 15h | `draw/hats.js` | 9 phụ kiện đội đầu và `drawWornHat()`. Nạp sau `draw/characters.js` |
| 16 | `main.js` | Vòng lặp game (`requestAnimationFrame`, 60 hoặc 30 lần/giây), tự hạ chất lượng khi máy chậm, khởi tạo |
| 17 | `pwa.js` | Đăng ký service worker, thông báo có bản mới, nút Cài app |

**Thêm file JS mới thì phải chèn đúng vị trí trong `index.html`**: file định nghĩa biến phải đứng trước file chạy code dùng biến đó ngay khi nạp.

## 3. Luồng một ván chơi

```
Trang chủ ──[Chơi]──► start(): tạo danh sách câu hỏi ev[] theo màn
                         │
     ┌──────────────► walk: nhân vật đi tới / kẻ trộm tiến vào
     │                   │
     │                quiz: ask() → mk(kind) tạo 1 câu → hiện 4 đáp án
     │                   │ choose()
     │        đúng ──► anim: nhổ củ cải / đánh bay kẻ trộm ──┐
     │        sai  ──► trừ 1 tim (hết tim → end(false))       │
     └───────────────────────────────────────────────────────┘
                 hết câu → end(true): bác Guma đến thu mua, bắn pháo hoa
```

- Biến `mode` (`idle` / `walk` / `quiz` / `anim` / `win` / `over`) quyết định game đang ở bước nào. `update(dt)` trong `main.js` chuyển trạng thái, `draw()` vẽ lại mỗi khung hình.
- **Màn 1** vẽ cảnh nhổ củ cải. **Màn 2 và Màn 3 dùng chung cảnh bảo vệ vườn rau**: chỗ nào trong code ghi `CFG.stageMode >= 2` là phần dùng chung.

## 4. Tạo câu hỏi

`mk(kind)` trong `quiz.js` trả về `{ big, opts, ans, say }`: chữ hiện to, 4 lựa chọn, đáp án đúng, nội dung đọc to.

| Màn | `kind` | Ví dụ |
|---|---|---|
| 1 | `r1`, `rn`, `ls`, `r5` | せ → se · ちす → chi-su · nghe → chọn chữ · đọc đoạn 5 chữ |
| 2 | `m2_read_syllable`, `m2_read_word`, `m2_listen_word` | ギャ → gya · コーヒー → koohii · nghe → chọn từ |
| 3 | `k_mean`, `k_read`, `k_listen` (qua `mkKanji`) | 雨 → VŨ · mưa · 学校 → がっこう · nghe → chọn 先生 |

- **Bộ chia bài:** `drawFromDeck()` xáo danh sách rồi rút dần, nên câu không lặp lại cho tới khi rút hết. Bộ bài reset mỗi lần `start()`.
- **Đáp án sai có chủ đích:**
  - Katakana: ưu tiên cặp dễ nhầm trong `KATA_CONFUSE` (シ/ツ, ソ/ン, ク/ケ…).
  - Kanji: ưu tiên chữ giống nhau trong `KANJI_SIMILAR` (人/入, 日/目, 間/聞…) và cách đọc sai soạn sẵn (phần tử thứ 4 của từ ví dụ, ví dụ 学校 → がくこう).
- **Katakana ở Màn 1 và âm đục/âm ghép Màn 2** không cần bảng riêng: đổi từ Hiragana bằng `toKata()` (cộng 0x60 vào mã Unicode). Từ vựng Màn 2 thì dùng danh sách từ ngoại lai riêng (`K_*_WORDS`).
- Chế độ **Trộn**: `pickScript()` chọn ngẫu nhiên Hiragana hoặc Katakana cho từng câu.

## 5. Lưu cài đặt

- Mọi cài đặt nằm trong biến `CFG`, lưu vào `localStorage` với key `hira-chiikawa-mario-v4` (giữ tên từ bản Google Sites để người chơi cũ không mất cài đặt).
- `load()` ghép `DEFAULT` với dữ liệu đã lưu, nên **cài đặt mới thêm vào `DEFAULT` tự có giá trị mặc định** mà không làm hỏng dữ liệu cũ.
- Cài đặt nằm trên từng máy/trình duyệt; không có tài khoản, không đồng bộ.

### 5b. Theo dõi tiến độ và ôn chữ hay sai (`progress.js`)

- Lưu riêng ở `localStorage` key `hira-progress-v1`. Mỗi "đơn vị" học có bộ đếm đúng/sai và một **hộp** (kiểu Leitner) từ 0 đến 4. Khóa đơn vị: `hira:shi`, `kata:tsu`, `k:友` (Kanji), `kw:友だち` (từ Kanji), `w:…` (từ).
- Chỉ tính **lần trả lời đầu** của mỗi câu. Đúng thì lên hộp, sai thì về hộp 0. Từ hộp 3 trở lên là "đã thuộc" (hằng `PROG_MASTER_BOX`).
- `drawFromDeck()` trong `quiz.js` xáo bài **có trọng số** (`weightedShuffle`, trọng số theo hộp `[6, 3, 1.5, 0.7, 0.4]`), nên chữ hay sai xuất hiện sớm hơn. Trả lời sai thì chữ đó được chèn lại sau khoảng 2 câu.
- Ván **ôn tập** (`startReview`) dùng lại Màn 1 (20 câu) hoặc Màn 3 (18 câu) với nhóm chữ yếu, biến `REVIEW` đang bật. Nếu quá ít chữ yếu thì đệm thêm chữ chưa thuộc cho đủ 8 để có đáp án nhiễu. Chọn màn thủ công thì thoát ôn tập.
- Câu đọc cụm nhiều chữ chưa được ghi từng chữ (khó biết sai chữ nào).
- Giao diện: mục 4 trên trang chủ (`#progPanel`) có thanh tiến độ, danh sách chữ yếu, nút ôn và nút xóa tiến độ.
- **Sao lưu:** hàng "Sao lưu" dưới bảng tiến độ có **Xuất file** (tải `kana-tien-do-<ngày>.json`), **Nhập file** và **Xóa tiến độ**. Nhập là **gộp**: mỗi mục giữ bản ghi có `t` (lần chơi cuối) mới hơn, không xóa tiến độ hiện có. `progParse()` kiểm tra định dạng (`app: "jp-hkk"`), giới hạn kích thước và làm sạch số liệu trước khi gộp. Đây cũng là cách chuyển tiến độ sang máy khác.
- **Giữ dữ liệu lâu dài:** khi nạp, `progress.js` gọi `navigator.storage.persist()` để trình duyệt ít tự dọn `localStorage` khi thiếu bộ nhớ. Trình duyệt có thể từ chối, game bỏ qua. Trên iPhone, app cài lên Màn hình chính và Safari có kho lưu riêng nên không chia sẻ tiến độ cho nhau.

### 5b-2. Boss ôn chữ hay sai (モジバケ)

- Vào bằng `startReview(type, true)` (nút `#bossKana` / `#bossKanji` ở bảng tiến độ). Không có `stageMode` riêng: Boss là **cờ `REVIEW.boss`** chạy trên engine Màn 2/3 (nhân vật bên trái, kẻ địch bên phải), nên tự reset cùng `REVIEW` (khi chọn màn, về trang chủ, `go`).
- `start()`: nhánh `REVIEW.boss` dựng `ev` gồm 8–14 đòn (`2 × số chữ yếu`), kind `r1`/`ls` (chữ cái, `stageMode` = 2) hoặc `k_mean`/`k_read`/`k_listen` (Kanji, `stageMode` = 3), `thiefType: 'boss'`. Câu hỏi lấy từ `REVIEW.kana` / `REVIEW.kanji` như chế độ ôn thường.
- Vẽ: `drawBoss()` trong `draw/stage.js` (vẽ bằng canvas, nhân vật gốc). Tái dùng `m2ThiefFly` (0→1 = trúng đòn: rung, mắt ✕) và `m2StolenAnim` (đòn phản công khi sai: lao tới). Thanh máu = `bossHpShown` (làm mượt trong `update()` về `(ev.length - i) / ev.length`). Thắng: boss mờ dần, không vẽ Shisa.
- `end()`: `bossEndText()` tổng kết số chữ hay sai trước/sau ván (một chữ chỉ ra khỏi danh sách hay sai khi lên hộp 2), ẩn nút "sang màn kế". Test: `tests/boss.test.js`.

### 5b-3. Màn 4: Mưa kana (`draw/rain.js`)

- `stageMode = 4`, có engine riêng, được chọn **trước** nhánh `stageMode >= 2` ở `update()`, `draw()`, `start()` và `choose()` (các chỗ đó đều có nhánh `=== 4` đứng đầu). Nút "sang màn kế" quay vòng 1→2→3→4→1 (`% 4 + 1`).
- Mỗi chữ là một câu `r1` (đọc 1 chữ, dùng lại `mk()` nên đáp án nhiễu, bảng chữ và `CFG.pool` đều như Màn 1). Số chữ mỗi ván: `CFG.rainN` (30).
- `mode`: `walk` = nghỉ giữa 2 câu, `quiz` = chữ đang rơi, `anim` = hiệu ứng ngắn sau đáp án, `win`/`over`. Trạng thái nằm trong đối tượng `RAIN` (vị trí, combo, số chữ hứng được).
- Tốc độ rơi: 8,5 giây, giảm 0,35 giây mỗi combo, tối thiểu 3,4 giây. Chạm đất: mất tim, tô đáp án đúng, ghi chữ sai vào tiến độ. Chọn sai: mất tim, chữ vẫn rơi. Hết tim: `RAIN.over` rồi `end(false)`.
- Vẽ: nền vườn của Màn 2 phủ màu mưa, nhân vật chạy tới dưới chữ đang rơi. Test: `tests/rain.test.js`.

### 5b-4. Màn 5: Ghép cặp kéo thả (`match.js`)

- `stageMode = 5`, có nhánh `=== 5` đứng đầu ở `update`, `draw`, `start`. `choose()` bỏ qua Màn 5 (không dùng 4 nút đáp án, phím 1 đến 4 không tác dụng). Nút "sang màn kế" quay vòng 5 màn (`% 5 + 1`).
- Giao diện là **DOM** trong `#matchBody` (ẩn ở các màn khác, `start()` luôn ẩn trước rồi `matchPrepareUI()` hiện cho Màn 5): `#matchTiles` (ô chữ) và `#matchSlots` (ô cách đọc), đều là `<button>` nên dùng được bàn phím (Tab, Enter).
- Kéo thả bằng **pointer events** (chuột, cảm ứng, bút) có ô "ma" bám theo con trỏ; không kéo thì chạm-chọn-chạm (`MATCH.sel`). Ô chữ có `touch-action: none` để kéo không làm cuộn trang. Click phát sinh sau khi thả được nuốt (`MATCH.justDragged`).
- Mỗi vòng rút 6 chữ từ bộ bài `m1_r1` (ưu tiên chữ hay sai, không trùng cách đọc), nên tiến độ ghi như Màn 1: sai lần đầu hoặc được gợi ý thì **không** tính là nhớ. Gợi ý tối đa 2 lần mỗi vòng.
- Không có tim và không thua: HUD hiện số lần sai (`✗`), cuối ván xếp loại `matchGrade()`: 満点 (không sai) / 合格 / がんばった.
- Cảnh canvas: nhân vật và rổ cà chua, mỗi cặp đúng thêm một quả. CSS ở `css/style.css` (`.match-tile`, `.match-slot`). Test: `tests/match.test.js`.

### 5b-5. Màn 6: Gõ romaji tốc độ (`typing.js`)

- `stageMode = 6`, nhánh `=== 6` đứng đầu ở `update`, `draw`, `start`; `choose()` bỏ qua Màn 5 và 6. Không có tim và không thua (HUD hiện số lần gõ sai, dùng chung chỗ với Màn 5).
- Nhập liệu qua một `<input id="typeInput">` thật (để hiện bàn phím ảo trên điện thoại), xử lý ở sự kiện `input`: lọc chỉ a–z, so với tập cách gõ chấp nhận (`typeAccepted()`: Hepburn + Kunrei `si/ti/tu/hu/zi`). Phím không dẫn tới đáp án nào bị **từ chối** (khôi phục ô nhập, tính 1 lỗi), gõ đủ một cách gõ hợp lệ là qua chữ kế tiếp ngay (không có độ trễ).
- Đồng hồ là **thời gian game** (`TYPE.clock`, chạy từ phím đầu tiên), nên tua nhanh bằng `__SPEED` khi test. CPM = số chữ / thời gian × 60; độ chính xác = phím đúng / (đúng + sai). Hạng `typeRank()`: S ≥ 45 CPM và ≥ 95%, A ≥ 30 và ≥ 90%, B ≥ 18 và ≥ 80%, còn lại C.
- Kỷ lục lưu theo bảng chữ ở `localStorage` key `hira-typing-v1` (`{hira|kata|mix: {cpm, acc, time}}`), chỉ ghi đè khi CPM cao hơn.
- Chữ lấy từ bộ bài `m1_r1` (ưu tiên chữ hay sai). Chữ gõ sai phím nào thì tính là sai trong tiến độ, gõ đúng liền mạch tính là đúng. Nếu ô nhập mất focus, phím chữ cái đầu tiên đưa focus về ô nhập. Test: `tests/typing.test.js`.

### 5b-6. Bố cục điện thoại (`core.js`, `style.css`)

- `syncStageSizeAndHiDPI()` bật `COMPACT.on` và class `body.compact` khi màn hẹp dưới 640 px hoặc xoay ngang cao tối đa 500 px (khớp media query trong `style.css`).
- Cảnh được **phóng to và cắt hai mép** bằng CSS (canvas vẫn vẽ đủ 880×400). Vùng cần thấy của từng màn khai báo ở `STAGE_VIEW` (`[bề rộng, tâm]`). **Thêm màn mới thì thêm một dòng ở đây**, nếu không sẽ hiện toàn cảnh. Màn 6 và lúc thắng luôn hiện toàn cảnh.
- Vật quan trọng phải nằm trong `COMPACT.left..COMPACT.right` (Mưa kana giới hạn chỗ rơi theo khoảng này).
- HUD canvas được thay bằng `#hud` HTML (`updateDomHud()`, chỉ chạm DOM khi nội dung đổi). Nhãn dùng chung `hudLabel()`.
- Xoay ngang: lưới hai cột, cảnh trái, câu hỏi phải. Dọc: khung câu hỏi lấp phần còn lại của màn hình.
- Chỉ `html` được cuộn. Đặt `overflow` khác `clip` lên `body` sẽ làm nút Chơi (`.cta-bar`, sticky) mất tác dụng ghim đáy. Test: `tests/mobile.test.js`.

### 5b-7. Bảng chữ và chữ sai cuối ván (`learn.js`)

- **Bảng chữ** dựng từ dữ liệu có sẵn (`H`, `DAKU_POOL`, `YOON_POOL`, `KANJI_ALL`), không có dữ liệu riêng ngoài `HIRA_CONFUSE` (cặp Hiragana dễ nhầm). Màu ô lấy từ `PROG` qua `learnState()`. Mở bảng không ghi tiến độ.
- じ/ぢ và ず/づ dùng chung một đơn vị tiến độ vì cùng romaji (`ji`, `zu`), nên luôn cùng màu.
- **Chữ sai**: `MISS` xoá ở `start()`, hiện ở `end()`. Màn trắc nghiệm gọi `missFromQuestion(cur, op)`, Màn 5 và 6 gọi `missAdd()`. **Màn mới phải tự gọi một trong hai hàm này** khi người chơi sai.
- Khác với danh sách "hay sai" ở trang chủ: danh sách này ghi cả cụm chữ và từ, chỉ trong ván vừa chơi. Nút *Ôn ngay* gọi `startReview()`.
- Test: `tests/learn.test.js` (gồm kiểm tra mọi âm phát từ bảng đều có mp3).

### 5b-8. Hằng ngày: lịch ôn, chuỗi ngày, xu (`daily.js`, `draw/hats.js`)

- **Lưu** ở khóa `hira-daily-v1`: `{ coins, own, hat, days: { số ngày: số câu đúng } }`. Có trong file sao lưu (trường `d`; file cũ không có vẫn nhập được). Khi nhập, xu lấy số lớn hơn chứ không cộng. Nút Xóa tiến độ không đụng tới phần này.
- **Lịch ôn không lưu riêng**: `dailyDue()` tính từ `PROG` (hộp `b`, lần gặp `t`) với khoảng cách `REVIEW_DAYS`. Ngày tính theo giờ địa phương (`dayNum`).
- **Ván ôn** là `REVIEW = { type: 'daily', queue, back }`, mượn khung Màn 3. Mỗi `ev` mang `unit`; `questionOfUnit()` dựng câu hỏi, biến `forced` trong `quiz.js` ép `drawFromDeck()` trả đúng mục đó. Sai thì hỏi lại một lần ở cuối ván. `back` là màn đang chọn trước đó, được trả lại khi về trang chủ.
- **Xu**: màn mới phải gọi `earnCoins(1)` cho mỗi câu đúng (thay cho `coins += 1`), nhờ vậy ví, mục tiêu ngày và chuỗi ngày đều cập nhật.
- **Phụ kiện**: thêm một mục vào `HATS`. `HAT_FIT` giữ đỉnh đầu và cỡ mũ của từng nhân vật; nhịp nhún lấy từ `crewBob()`.

### 5b-9. Đội thám tử vườn rau (`draw/characters.js`)

- 4 nhân vật chơi được: `poko` (tanuki, thám tử trưởng), `hari` (nhím, giám định), `kitsu` (cáo, điều tra), `kamo` (vịt trời, tuần tra). `guma` (gấu, chủ chợ) xuất hiện khi thắng màn. Không dùng ảnh.
- Mỗi hàm trong `CREW.draw` nhận `{ step, mood, armed }` và **trả về hàm vẽ tay phải**, để vẽ sau cùng cho tay nắm lấy vợt. `armed` = đang cầm vợt bắt trộm (thay cho đồ nghề ở tay phải).
- `crewMood()` chọn nét mặt từ trạng thái game: mất tim thì buồn, được xu hoặc thắng thì vui, còn lại thỉnh thoảng chớp mắt.
- Thêm nhân vật: hàm vẽ trong `CREW`, mục trong `CHAR_INFO` (`config.js`), `HAT_FIT`, `CREW_NET_COLOR`, thẻ `data-char` và `data-char-quick` trong `index.html`, danh sách trong `ui.js`.
- Người chơi cũ được đổi tự động trong `load()` (`core.js`): chiikawa → poko, hachiware → hari, usagi → kitsu, calcifer → kamo.

### 5b-9b. Băng trộm rau và dấu vết (`draw/thieves.js`)

- `uribo` (heo rừng con), `moguta` (chuột chũi), `kasuke` (quạ) lần lượt xuất hiện theo `thiefType`. Nét mặt: `sneak` lúc rình, `caught` khi bị hất bay, `gloat` khi người chơi trả lời sai.
- `kakashi`, `tracks`, `basket`, `crate` là dấu vết ở phần 2 và 3 của Màn 1 (`ev[].clue`). Mỗi hàm vẽ hai trạng thái theo `done`.
- Thêm loại mới: viết hàm trong `THIEVES` hoặc `CLUES` rồi thêm tên vào `THIEF_TYPES` hoặc `CLUE_TYPES`.

### 5b-10. Từ vựng theo chủ đề (`vocab.js`, `data/vocab.js`)

- **Màn hình `#vocab`** có nút chọn cấp N5/N4 (`CFG.vocabLv`) và 3 lớp: chủ đề → danh sách từ → thẻ ghi nhớ. Xem và lật thẻ **không** ghi tiến độ, giống bảng chữ.
- **Ván luyện** (`startVocab(id)`): `REVIEW = { type: 'vocab', topic, back }`, mượn khung Màn 3. 10 từ × 2 lượt = 20 câu, lượt đầu `v_mean`, lượt sau `v_listen` hoặc `v_jp`. Mỗi phần tử `ev` có `unit` và `ask` (ép kiểu câu hỏi). Từ sai được hỏi lại một lần cuối ván.
- **Cấp độ:** `lv` nằm ở chủ đề. Chuyển một từ sang cấp khác chỉ cần dời dòng, tiến độ không mất vì khóa là chữ viết. `tools/check-vocab.py` so cấp với danh sách tham khảo.
- **Đơn vị tiến độ** `v:<chữ viết>` nghĩa là nhớ nghĩa, tách khỏi `kw:` (nhớ cách đọc). `questionOfUnit()` trong `daily.js` dựng lại câu hỏi cho lịch ôn.
- **Đáp án nhiễu** lấy cùng chủ đề, thiếu thì cùng cấp, và bỏ từ đồng âm (花/鼻). Nghĩa phải khác nhau trên toàn danh sách.
- **Giọng đọc** dùng khóa là chữ viết để đúng trọng âm; `gen-audio.py` dùng lại file kana có sẵn khi trọng âm giống nhau.

### 5c. Chất lượng đồ họa tự động (`core.js`, `main.js`)

Game vẽ lại toàn canvas mỗi khung hình nên máy yếu dễ lag. Có 3 mức, tự hạ khi đo thấy chậm:

| Mức | Độ phân giải canvas | FPS | Bỏ bớt |
|---|---|---|---|
| 2 (mặc định) | tối đa 1.5x | 60 | không |
| 1 | 1x | 60 | lá phía trước, cỏ hoa, bóng nhân vật |
| 0 | 1x | 30 | thêm cả lớp ánh sáng |

- `qualityWatch()` trong `main.js` tính khoảng cách trung bình giữa các khung hình trong cửa sổ 60 khung (bỏ 20 khung đầu). Trên 24 ms thì hạ một mức. **Chỉ hạ, không tự nâng lại** để tránh nhảy qua nhảy lại.
- Mức hiện tại lưu ở `localStorage` key `hira-quality`, nên lần sau máy yếu vào thẳng mức phù hợp. Muốn đặt lại thì xóa khóa này.
- Ép mức để thử: thêm `?quality=0`, `?quality=1` hoặc `?quality=2` vào địa chỉ (không lưu).
- Chế độ "Giảm chuyển động" của hệ điều hành tắt các hiệu ứng trang trí (`REDUCE_MOTION`).

## 6. Build, test và deploy

| Lệnh | Làm gì |
|---|---|
| `npm install` | Cài Tailwind CLI, canvas-confetti, font, Playwright |
| `npm run build` | Chạy lần lượt: `build:css` (Tailwind), `vendor` (copy confetti), `build:fonts` (cắt font tự host), `build:sw` (sinh `sw.js`) |
| `npm run bake` | Xuất lại 4 ảnh nền bake từ code vẽ (cần Playwright). **Chạy khi sửa `draw/scenery.js`**, nếu quên thì game vẫn hiện ảnh cũ |
| `npm run build:icons` | Vẽ lại bộ icon PWA |
| `npm test` | Test đầy đủ (khoảng 45 giây; test chơi hết 3 màn tua nhanh thời gian game x8 qua `window.__SPEED`); chạy trước `build:fonts` và `build:sw` |
| `npm run test:quick` | Bản nhanh (khoảng 6 giây), bỏ phần chơi hết 3 màn |
| `npm run dev` | Chạy thử ở `http://localhost:5173` |

- **Test** (`tests/`): `data.test.js` kiểm tra dữ liệu chữ và Kanji N5; `kanji.test.js` kiểm tra Kanji N5+N4 (không trùng, nhóm hợp lệ, từ chứa đúng chữ), lọc theo cấp (kể cả đáp án nhiễu) và Cài đặt cấp; `game.test.js` kiểm tra 3 dạng bảng chữ × 200 câu, luật tim/xu, chơi hết 3 màn và chất lượng tự động; `progress.test.js` kiểm tra ghi tiến độ và ôn tập; `pwa.test.js` kiểm tra offline và cập nhật. Playwright ghim `1.63.0` để khớp trình duyệt cài sẵn.
- **CI** (`.github/workflows/test.yml`): mỗi lần push/PR chạy `npm ci`, cài Chromium, `npm run build`, `npm test`.
- **Deploy** (`.github/workflows/pages.yml`): push lên `main` thì chạy `npm ci && npm run build` rồi đăng `public/` lên **GitHub Pages**, địa chỉ `https://duyhan99.github.io/jp-hkk/`.
  - Settings → Pages → Source phải là **GitHub Actions**. Nếu để *Deploy from a branch* thì GitHub xuất bản README bằng Jekyll thay vì game.
  - Site chạy dưới đường dẫn con `/jp-hkk/`, nên mọi đường dẫn trong game phải là **tương đối** (không bắt đầu bằng `/`).
  - Các file sinh khi build (`sw.js`, `fonts/`, `css/fonts.css`) không commit; `css/tailwind.css` và `vendor/confetti.browser.js` có commit.
- Thêm class Tailwind mới vào HTML/JS thì phải build lại CSS khi chạy thử trên máy (Tailwind quét toàn bộ `public/`).
- Muốn nhúng vào Google Sites thì không đặt `X-Frame-Options`. Lưu ý trình duyệt có thể chặn service worker trong iframe, nên offline và cài app nên dùng link trực tiếp.

## 6b. PWA (chơi offline, cài như app)

- **`manifest.webmanifest`**: `start_url`, `scope`, `id` đều `./` (tương đối, hợp với `/jp-hkk/`), chế độ standalone, màu chủ đề `#f24d86`.
- **`sw.js`** do `tools/build-sw.js` sinh: danh sách `PRECACHE` (khoảng 100 file, 1,6 MB) và tên cache `kana-<hash>` tính từ nội dung, nên mỗi lần nội dung đổi thì bản service worker đổi theo. Chiến lược cache-first, trang lỗi mạng thì trả `./`.
- **Cập nhật an toàn:** bản mới cài ngầm và **không** tự kích hoạt. `pwa.js` hiện thông báo kèm nút "Tải lại"; bấm thì mới gửi lệnh `skipWaiting`. Nhờ vậy không cắt ngang ván đang chơi.
- **Font tự host** (`tools/build-fonts.js`): đọc `@fontsource/{nunito, be-vietnam-pro, m-plus-rounded-1c}`, chỉ giữ các "lát" (unicode-range) chứa ký tự thực sự dùng trong game (khoảng 0,9 MB). Không còn dùng Google Fonts.
- Nút **Cài app** (`#installBtn`) hiện trên Chrome/Edge/Android. iPhone/iPad dùng Safari → Chia sẻ → Thêm vào Màn hình chính.

## 6c. Phát âm (giọng thu sẵn VOICEVOX)

- `say(t)` trong `quiz.js` đọc chuỗi `t` theo thứ tự ưu tiên: (1) file mp3 thu sẵn trong `audio/manifest.json`; (2) nếu `t` là cụm kana (tối đa 8 âm tiết) thì **ghép từ các file âm tiết đơn**, mỗi file cách nhau 60 ms; (3) không có thì dùng `speechSynthesis` của trình duyệt. `CFG.voice = false` (Cài đặt) bỏ qua bước 1–2.
- Manifest: `{ voice, v, files: { "あ": "98fdfc0a74.mp3", "ア": "98fdfc0a74.mp3", "コーヒー": "….mp3", … } }`. Tên file là 10 ký tự đầu của SHA-1 chữ gốc. Katakana trỏ về file của Hiragana tương ứng.
- Tốc độ: `CFG.rate` 0.75 là bình thường; kéo thanh tốc độ thì `playbackRate = rate / 0.75` (kẹp 0.6–1.5, giữ nguyên cao độ).
- Trình duyệt chặn phát tự động thì bỏ qua lỗi (lần bấm loa sẽ phát). Âm thanh nằm trong danh sách precache nên chơi offline được.
- **Tạo lại:** `tools/collect-say.js` chạy game, sinh câu hỏi nhiều lần ở cả 3 màn và 3 bảng chữ, phân loại thành `units` (âm tiết đơn) và `words` (từ thật) vào `tools/audio-texts.json`; `tools/gen-audio.py` gọi VOICEVOX Core, cắt khoảng lặng, chuẩn hóa âm lượng, nén mp3 mono 40 kbps, và kiểm tra cách đọc từng từ.
- **Lưu ý:** VOICEVOX đọc `は` đứng một mình thành "wa" và `へ` thành "e", nên âm tiết đơn dùng ký hiệu kana (`ハ'`, `ヘ'`). `ぢ づ を` không có trong ký hiệu kana nên dùng `じ ず お` (phát âm trùng). Test `tests/audio.test.js` bảo đảm mọi câu game có thể đọc đều có sẵn file.
- **Bắt buộc ghi công** `VOICEVOX:四国めたん` (trang chủ và Cài đặt), xem `THIRD-PARTY-NOTICES.md`.

## 6d. Dữ liệu Kanji N4 và chọn cấp

- **Nguồn:** danh sách N4 kiểu mới (`jlpt_new` = 4) từ `davidluzgouveia/kanji-data` (MIT); âm On/Kun, Hán Việt (trường `vietnam`) từ KANJIDIC2; từ ví dụ kiểm tra bằng JMdict. KANJIDIC2/JMdict là dữ liệu EDRDG (CC BY-SA 4.0), nên `kanji-n4.js` mang thông báo ghi công và phải giữ cùng giấy phép khi phân phối lại (xem `THIRD-PARTY-NOTICES.md`).
- **`tools/build-kanji.js`:** đọc 3 file nguồn (đường dẫn qua biến môi trường, không nằm trong repo) và `tools/kanji-n4-authored.json` (nghĩa Việt, nhóm, từ ví dụ soạn tay). Báo **lỗi** nếu: thiếu/thừa chữ so với N4 còn thiếu, Hán Việt không có trong KANJIDIC2 (ngoại lệ có ghi lý do: 着 → Trước), hoặc từ ví dụ không có trong JMdict với đúng cách đọc. Cũng đối chiếu Hán Việt của 102 chữ N5.
- **Cấp (`lv`):** `5` hoặc `4`. `KANJI_N5` có 79 chữ `lv: 5` và 23 chữ `lv: 4` (trước đây xếp N5; gồm 分, 耳 ngoài danh sách N5/N4 mới nên tạm xếp N4).
- **Chọn cấp:** `CFG.m3_levels` (mặc định `[5]`; Cài đặt → Màn 3 → Cấp Kanji). `kanjiActive()` / `kanjiWordsActive()` lọc theo cấp; **đáp án nhiễu cũng chỉ lấy từ cấp đang bật** để không lộ chữ chưa học. Ván ôn tập lấy mọi cấp. Tiến độ có thanh riêng cho N5 và N4.
- **Nhóm chủ đề:** thêm 3 nhóm cho N4 (`place`, `life`, `study`) ngoài 7 nhóm cũ.

## 7. Muốn sửa X thì sửa ở đâu

| Muốn… | Sửa |
|---|---|
| Thêm từ vựng Katakana | `js/data/katakana.js` |
| Thêm/sửa Kanji N5 | `js/data/kanji-n5.js` (trường `lv: 5`) |
| Thêm/sửa Kanji N4 | `tools/kanji-n4-authored.json` rồi chạy `tools/build-kanji.js` (không sửa tay `kanji-n4.js`) |
| Đổi cấp Kanji mặc định | `js/config.js` → `m3_levels` |
| Đổi số câu, số tim mặc định | `js/config.js` → `DEFAULT` |
| Đổi lời thoại nhân vật | `js/config.js` → `CHAR_INFO` |
| Thêm dạng câu hỏi | `js/quiz.js` → `mk()` / `mkKanji()`, rồi khai báo đợt trong `start()` |
| Đổi giao diện trang chủ / cài đặt | `index.html` + `css/style.css` |
| Thêm icon | `js/icons.js` → `ICON_PATHS`, dùng `<span data-icon="tên" class="icon"></span>` |
| Chỉnh ngưỡng "đã thuộc", trọng số chữ yếu, số câu ôn | `js/progress.js` (đầu file) |
| Chỉnh ngưỡng tự hạ chất lượng | `js/main.js` → `qualityWatch()` |
| Sửa cảnh nền (núi, bụi, vườn) | `js/draw/scenery.js` rồi chạy `npm run bake` |
| Thêm/bớt file được lưu offline | tự động: `tools/build-sw.js` quét `public/` khi build |
| Thêm font hoặc ký tự đặc biệt | `tools/build-fonts.js` (danh sách gói font và nguồn ký tự) |

## 8. Cảnh nền "bake" sẵn

Cảnh nền (núi và bụi Màn 1, nền và tiền cảnh vườn Màn 2/3) được vẽ một lần thành ảnh WebP trong `public/assets/` rồi dán lên canvas mỗi khung hình. Việc này nhẹ hơn nhiều so với vẽ lại hàng nghìn nét mỗi khung.

- `tools/bake-scenery.js` mở trang, chạy chính code vẽ trong `draw/scenery.js` rồi xuất ảnh ở **1.5x** (`SCALE = 1.5`) cho khớp trần độ phân giải của canvas, để dán 1:1 không phải thu phóng.
- Hàm vẽ nền (`drawStage1Parallax`, `drawStage2Backdrop`) dùng ảnh khi đã nạp xong, nếu chưa thì **tự quay về vẽ trực tiếp**. Tắt bake để so sánh: gõ `USE_BAKED_STAGE1 = false` hoặc `USE_BAKED_STAGE2 = false` trong console.
- Những thứ chuyển động (củ cải đung đưa, nhân vật, khói bếp, cỏ hoa tiền cảnh) vẫn vẽ trực tiếp. Củ cải Màn 1 dùng bộ nhớ đệm sprite (`drawCachedRadish`), lớp ánh sáng tĩnh được vẽ sẵn vào một buffer.
- **Sửa `scenery.js` mà quên `npm run bake` thì người chơi vẫn thấy hình cũ.**

## 9. Điểm yếu và nợ kỹ thuật

1. **Test chưa kiểm tra giao diện** (ảnh chụp, bố cục, hiệu ứng): chỉ kiểm tra logic và lỗi. Sửa hình ảnh vẫn cần xem bằng mắt.
2. **Biến toàn cục + thứ tự nạp file:** dễ trùng tên (ví dụ `cv` là canvas, `sh` là hàm xáo bài). Nếu app lớn thêm nên chuyển sang ES module.
3. **Phát âm** dùng giọng thu sẵn (mục 6c) nên đã ổn định. Chữ mới thêm vào mà chưa tạo lại âm thanh sẽ rơi về giọng của trình duyệt (chất lượng tùy máy). Cụm ghép từ âm tiết đơn nghe hơi "rời" so với đọc liền.
4. **Dữ liệu Kanji chưa được người dò lại.** N5: Hán Việt đã đối chiếu với KANJIDIC2 (khớp 100%) nhưng nghĩa và từ ví dụ do dự án soạn. N4: chữ, On/Kun, Hán Việt lấy từ KANJIDIC2 và từ ví dụ khớp JMdict, nhưng nghĩa tiếng Việt, nhóm chủ đề và việc chọn từ ví dụ chưa có giáo viên dò. Danh sách N5/N4 là của cộng đồng (JLPT không công bố chính thức).
5. **Code vẽ rất dài** (khoảng 3.200 dòng canvas, lớn nhất `draw/scenery.js`): ít khi cần sửa nhưng khó đọc.
6. **Tiến độ học chỉ nằm trong trình duyệt:** xóa dữ liệu trình duyệt hoặc đổi máy là mất nếu chưa **Xuất file** sao lưu; không có tài khoản hay đồng bộ tự động.
7. **Hiệu năng trên máy rất yếu** mới đo bằng giả lập. Màn 1 vẫn nặng nhất (hàng củ cải đung đưa vẫn vẽ trực tiếp).
8. **Bản quyền:** nhân vật, kẻ trộm, đồ vật và hiệu ứng âm thanh đều là bản gốc. Ảnh nhân vật cũ vẫn còn trong lịch sử git. Hình mới thêm vào cũng nên tự thiết kế.

## 10. Hướng mở rộng (theo thứ tự nên làm)

Đã làm: test và CI, deploy GitHub Pages, tiến độ và ôn chữ hay sai, PWA offline, tự hạ chất lượng khi máy chậm, sao lưu tiến độ, giọng thu sẵn VOICEVOX.

1. Thay nhân vật bằng linh vật gốc (ví dụ củ cải), kèm nền và ảnh tự thiết kế.
2. Nhờ người giỏi tiếng Nhật dò dữ liệu Kanji N4/N5; thêm từ vựng. (Kanji N4 đã có.)
3. Bản đồ chọn màn, bảng đáp án đè lên cảnh (đổi bố cục, cần bàn trước).
4. Đồng bộ tự động tiến độ giữa các thiết bị (cần tài khoản và máy chủ, là bước lớn; hiện đã có xuất/nhập file thủ công).
