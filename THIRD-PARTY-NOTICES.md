# Thông báo bên thứ ba

## Giọng đọc: VOICEVOX:四国めたん

Các file trong `public/audio/` (âm tiết và từ vựng) được tạo bằng phần mềm tổng hợp giọng nói
[VOICEVOX](https://voicevox.hiroshiba.jp/) với giọng **四国めたん (ノーマル)**.

- **Bắt buộc ghi công** khi dùng/phát hành âm thanh này, theo dạng: `VOICEVOX:四国めたん`.
  Game hiển thị dòng này ở trang chủ và trong Cài đặt (mục "Giọng đọc thu sẵn").
- Điều khoản sử dụng của từng giọng và của VOICEVOX do bên phát hành quy định. Người duy trì dự án cần
  tự đọc điều khoản hiện hành của VOICEVOX và của giọng 四国めたん trước khi dùng cho mục đích
  thương mại hoặc phát hành rộng; file này chỉ ghi lại yêu cầu ghi công, không thay thế điều khoản gốc.
- Công cụ dùng để tạo: VOICEVOX Core 0.17.1, mô hình giọng `0.vvm`, VOICEVOX ONNX Runtime 1.23.2,
  từ điển Open JTalk 1.11. Các thành phần này **không** nằm trong repo, chỉ cần khi chạy
  `tools/gen-audio.py` để tạo lại âm thanh.

## Dữ liệu Kanji: KANJIDIC2 và JMdict (EDRDG)

`public/js/data/kanji-n4.js` được sinh từ các nguồn sau:

- **KANJIDIC2** và **JMdict**: © Electronic Dictionary Research and Development Group (EDRDG),
  giấy phép [Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)](https://www.edrdg.org/edrdg/licence.html).
  Dùng cho chữ, âm On/Kun, âm Hán Việt (KANJIDIC2) và để kiểm tra từ ví dụ (JMdict).
  **Yêu cầu:** ghi công như trên và phát hành dữ liệu phái sinh (file `kanji-n4.js`) theo cùng giấy phép CC BY-SA 4.0.
  Bản JSON dùng là bản phát hành của [scriptin/jmdict-simplified](https://github.com/scriptin/jmdict-simplified).
- **Danh sách cấp JLPT kiểu mới (N5/N4):** [davidluzgouveia/kanji-data](https://github.com/davidluzgouveia/kanji-data) (MIT).
  Danh sách này dựng từ KANJIDIC và các danh sách cộng đồng; JLPT không công bố danh sách Kanji chính thức.
  Dự án **không** dùng các trường dữ liệu WaniKani (`wk_*`) trong kho đó.
- Nghĩa tiếng Việt, nhóm chủ đề và từ ví dụ do dự án soạn, chưa được giáo viên dò lại.
- **Giấy phép dự án:** mã nguồn theo MIT (file `LICENSE`). Riêng `kanji-n4.js` (dữ liệu phái sinh từ EDRDG) giữ **CC BY-SA 4.0**, không thuộc phạm vi MIT.

## Thư viện chạy trong trình duyệt

- [canvas-confetti](https://github.com/catdad/canvas-confetti) (ISC), copy vào `public/vendor/` khi build.
- Font Nunito, Be Vietnam Pro, M PLUS Rounded 1c qua `@fontsource/*` (SIL Open Font License 1.1), tự host trong `public/fonts/` khi build.

## Từ vựng theo chủ đề

`public/js/data/vocab.js` do dự án tự chọn từ và tự soạn nghĩa tiếng Việt. JMdict (EDRDG) chỉ được dùng để kiểm tra cách đọc (`tools/check-vocab.py`), không có nội dung nào được chép vào file.

Việc xếp cấp N5/N4 tham khảo **JLPT Resources** của **Jonathan Waller** (http://www.tanos.co.uk/jlpt/, giấy phép Creative Commons BY), qua bản dữ liệu trong GitHub `stephenmk/yomitan-jlpt-vocab`. Dự án có điều chỉnh: xếp lại một số từ, bổ sung từ đời thường, tự chia chủ đề và tự soạn nghĩa tiếng Việt.

## Nhân vật và hình ảnh

Các nhân vật Poko, Hari, Kitsu, Kamo, bác Guma và モジバケ là hình gốc của dự án, vẽ bằng code và nằm trong giấy phép MIT.

Kẻ trộm hình nấm và một số chướng ngại vật mô phỏng phong cách Super Mario. Hình tượng này thuộc về chủ sở hữu tương ứng, **không** nằm trong giấy phép MIT của dự án.
Muốn phát hành rộng hoặc thương mại cần thay bằng hình gốc.
