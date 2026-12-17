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

## Thư viện chạy trong trình duyệt

- [canvas-confetti](https://github.com/catdad/canvas-confetti) (ISC), copy vào `public/vendor/` khi build.
- Font Nunito, Be Vietnam Pro, M PLUS Rounded 1c qua `@fontsource/*` (SIL Open Font License 1.1), tự host trong `public/fonts/` khi build.
