// Kiểm tra dữ liệu chữ/từ vựng (không cần trình duyệt)
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ROOT } = require('./helpers');

const ctx = vm.createContext({});
for (const f of ['data/hiragana.js', 'data/katakana.js', 'data/kanji-n5.js'])
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), ctx, { filename: f });
const get = expr => vm.runInContext(expr, ctx);

test('Hiragana và Katakana đủ 46 chữ, romaji không rỗng', () => {
  assert.equal(get('H.length'), 46);
  assert.equal(get('K.length'), 46);
  assert.ok(get('H.every(([jp, ro]) => jp && ro)'));
});

test('Kanji N5: không trùng chữ, đủ trường, cách đọc sai không trùng đáp án', () => {
  const list = get('KANJI_N5');
  assert.ok(list.length >= 100);
  assert.equal(new Set(list.map(k => k.k)).size, list.length, 'có Kanji bị trùng');
  for (const k of list) {
    assert.ok(k.hv && k.mean && k.g, `${k.k} thiếu hv/mean/nhóm`);
    for (const [word, reading, , wrong] of k.w || []) {
      assert.ok(word && reading, `${k.k}: từ thiếu cách đọc`);
      // Cách đọc sai là tùy chọn (game tự bù từ từ khác), nhưng nếu có thì không được trùng đáp án
      assert.ok(!(wrong || []).includes(reading), `${word}: cách đọc sai trùng đáp án`);
    }
  }
});
