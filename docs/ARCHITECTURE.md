# Kiến trúc dự án jp-hkk (だいこん Kana World)

Game học tiếng Nhật (Hiragana, Katakana, Kanji N5) chạy hoàn toàn trên trình duyệt: không có server, không có cơ sở dữ liệu. Tổng khoảng 6.000 dòng, phần lớn là code vẽ hình bằng canvas.

## 1. Cấu trúc thư mục

```
jp-hkk/
├─ public/                 ← toàn bộ website, Cloudflare Pages deploy thư mục này
│  ├─ index.html           ← khung giao diện: header, trang chủ, khung game, ô câu hỏi, bảng cài đặt
│  ├─ css/style.css        ← CSS tự viết (thẻ, nút, bảng cài đặt…)
│  ├─ css/tailwind.css     ← file sinh tự động khi build, KHÔNG sửa tay
│  ├─ assets/*.webp        ← 3 ảnh: Calcifer, Shisa, vườn rau
│  ├─ vendor/              ← thư viện pháo hoa (canvas-confetti), copy từ node_modules
│  ├─ _headers             ← cấu hình header/cache cho Cloudflare
│  └─ js/                  ← 17 file JS (xem mục 2)
├─ src/tailwind.css        ← file nguồn để build css/tailwind.css
├─ docs/ARCHITECTURE.md    ← tài liệu này
├─ package.json            ← các lệnh build / dev
└─ README.md
```

## 2. Cách trang chạy

`index.html` nạp các file JS **theo thứ tự cố định** ở cuối trang. Đây là script thường (không phải ES module), nên mọi biến dùng chung một phạm vi toàn cục: file sau dùng được biến của file trước (`CFG`, `H`, `KANJI_N5`…).

| Thứ tự | File | Vai trò |
|---|---|---|
| 1 | `icons.js` | Bộ icon SVG; tự thay các thẻ `<span data-icon="…">`, hàm `icon(name)` dùng trong JS |
| 2 | `assets.js` | Polyfill `roundRect`, nạp 3 ảnh webp |
| 3 | `config.js` | Cài đặt mặc định (`DEFAULT`), tên các đợt (`STG_M1/M2/M3`), lời thoại nhân vật (`CHAR_INFO`) |
| 4 | `data/hiragana.js` | 46 chữ (`H`), âm đục, âm ghép, từ vựng Hiragana |
| 5 | `data/katakana.js` | `toKata()`, cặp chữ dễ nhầm (`KATA_CONFUSE`), từ ngoại lai |
| 6 | `data/kanji-n5.js` | 102 Kanji (`KANJI_N5`), nhóm chủ đề, chữ giống nhau (`KANJI_SIMILAR`), 150 từ ví dụ |
| 7 | `core.js` | Canvas, biến trạng thái game, `load()` / `savec()` cài đặt |
| 8 | `audio.js` | Âm thanh 8-bit tự tạo bằng Web Audio (không dùng file mp3) |
| 9–11 | `draw/veggies.js`, `draw/scenery.js`, `draw/characters.js` | Vẽ rau củ, phong cảnh, nhân vật bằng canvas |
| 12 | `ui.js` | Chọn nhân vật / màn / bảng chữ, cập nhật tiêu đề và nút Chơi |
| 13 | `quiz.js` | Tạo câu hỏi, hiện đáp án, chấm đúng/sai, màn kết thúc |
| 14 | `settings.js` | Bảng cài đặt |
| 15 | `draw/stage.js` | Vẽ sân khấu từng màn và thanh điểm/tiến độ (HUD) |
| 16 | `main.js` | Vòng lặp game (`requestAnimationFrame`, ~60 lần/giây), khởi tạo |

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
                 hết câu → end(true): Shisa đến thu mua, bắn pháo hoa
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

## 6. Build và deploy

| Lệnh | Làm gì |
|---|---|
| `npm install` | Cài Tailwind CLI và canvas-confetti |
| `npm run build` | Sinh `public/css/tailwind.css` (chỉ giữ class thực sự dùng) và copy confetti vào `public/vendor/` |
| `npm run watch:css` | Tự build lại CSS khi đang sửa |
| `npm run dev` | Chạy thử ở `http://localhost:5173` |

- **Cloudflare Pages:** Framework preset *None*, Build command `npm run build`, Build output directory `public`. Push lên `main` là tự deploy.
- **Thêm class Tailwind mới vào HTML/JS thì phải build lại CSS** khi chạy thử trên máy (Cloudflare tự build khi deploy). Tailwind quét toàn bộ `public/` để tìm class.
- Không đặt `X-Frame-Options` trong `_headers` để vẫn nhúng được vào Google Sites.

## 7. Muốn sửa X thì sửa ở đâu

| Muốn… | Sửa |
|---|---|
| Thêm từ vựng Katakana | `js/data/katakana.js` |
| Thêm/sửa Kanji | `js/data/kanji-n5.js` |
| Thêm Kanji N4 | Tạo `js/data/kanji-n4.js` cùng cấu trúc, nạp trong `index.html` sau `kanji-n5.js` |
| Đổi số câu, số tim mặc định | `js/config.js` → `DEFAULT` |
| Đổi lời thoại nhân vật | `js/config.js` → `CHAR_INFO` |
| Thêm dạng câu hỏi | `js/quiz.js` → `mk()` / `mkKanji()`, rồi khai báo đợt trong `start()` |
| Đổi giao diện trang chủ / cài đặt | `index.html` + `css/style.css` |
| Thêm icon | `js/icons.js` → `ICON_PATHS`, dùng `<span data-icon="tên" class="icon"></span>` |

## 8. Điểm yếu và nợ kỹ thuật

1. **Chưa có test tự động trong repo.** Các lần sửa trước được kiểm tra bằng script Playwright chạy ngoài repo (chơi hết 3 màn, kiểm tra 300 câu mỗi dạng, đo vùng chạm ≥ 44px). Nên đưa vào `tests/` kèm lệnh `npm test`.
2. **Biến toàn cục + thứ tự nạp file:** dễ trùng tên (ví dụ `cv` là canvas, `sh` là hàm xáo bài). Nếu app lớn thêm nên chuyển sang ES module.
3. **Cách xáo bài** `sort(() => Math.random() - 0.5)` hơi lệch xác suất; thay bằng Fisher–Yates sẽ chuẩn hơn.
4. **Phát âm** dùng giọng đọc có sẵn của trình duyệt (`speechSynthesis`, `ja-JP`): chất lượng tùy máy, có máy không có giọng tiếng Nhật.
5. **Dữ liệu Kanji chưa được người dò lại:** âm Hán Việt và cách đọc nên được người giỏi tiếng Nhật kiểm tra.
6. **Code vẽ rất dài** (~3.200 dòng canvas, lớn nhất `draw/scenery.js` 1.223 dòng): ít khi cần sửa nhưng khó đọc.
7. **Font tải từ Google Fonts:** cần mạng để hiện đúng font; muốn chạy offline (PWA) nên tự host font.
8. **Bản quyền:** Chiikawa, Calcifer và chướng ngại vật kiểu Mario thuộc bên khác. Dùng cá nhân/lớp học thì ổn; public rộng hoặc thương mại nên thay bằng nhân vật tự thiết kế.

## 9. Hướng mở rộng (theo thứ tự nên làm)

1. Đưa test vào repo (`npm test`) và chạy trên GitHub Actions mỗi lần push.
2. Theo dõi tiến độ từng chữ (đúng/sai) và ôn lại chữ hay sai (spaced repetition).
3. PWA: học offline, cài lên màn hình điện thoại.
4. Kanji N4; file mp3 phát âm chuẩn cho các chữ cơ bản.
