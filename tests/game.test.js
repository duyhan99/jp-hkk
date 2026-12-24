// Kiểm tra game trong trình duyệt thật: câu hỏi hợp lệ, đúng/sai, chơi hết cả 3 màn
const test = require('node:test'), { describe, it } = test, assert = require('node:assert/strict');
const { openGame } = require('./helpers');

const KINDS = ['k_mean', 'k_read', 'k_listen', 'r1', 'ls', 'rn', 'r3', 'm2_read_syllable', 'm2_read_word', 'm2_listen_word'];

test('mọi dạng câu hỏi (3 bảng chữ) luôn có đáp án đúng và 4 lựa chọn khác nhau', async () => {
  const g = await openGame();
  try {
    const bad = await g.page.evaluate(kinds => {
      const out = [];
      for (const s of ['hira', 'kata', 'mix']) {
        CFG.script = s;
        for (const k of kinds) {
          m2Decks = {};
          for (let n = 0; n < 200; n++) {
            const q = mk(k);
            if (q.opts.length !== 4 || new Set(q.opts).size !== 4 || !q.opts.includes(q.ans)) out.push(`${s}/${k}: ${q.big}`);
          }
        }
      }
      return out.slice(0, 10);
    }, KINDS);
    assert.deepEqual(bad, []);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('trả lời sai trừ 1 tim và không cộng xu; trả lời đúng cộng xu và điểm', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    const click = which => p.evaluate(which => {
      const bs = [...document.querySelectorAll('#opts button')];
      const good = bs.find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans);
      (which === 'good' ? good : bs.find(b => b !== good)).click();
    }, which);
    const ready = () => p.waitForFunction(() => document.querySelectorAll('#opts button:not([disabled])').length === 4 && cur);

    await p.evaluate(() => { selectStageMode(2); start(); });
    await ready();
    const s0 = await p.evaluate(() => ({ lives, coins, score }));
    await click('bad');
    const s1 = await p.evaluate(() => ({ lives, coins, score }));
    assert.equal(s1.lives, s0.lives - 1);
    assert.equal(s1.coins, s0.coins);
    assert.equal(s1.score, s0.score);

    await p.evaluate(() => { start(); });
    await ready();
    await click('good');
    const s2 = await p.evaluate(() => ({ lives, coins, score }));
    assert.equal(s2.coins, 1);
    assert.ok(s2.score > 0);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

// Chơi hết từng màn bằng cách luôn chọn đúng (tua nhanh thời gian game x8). Đặt QUICK=1 để bỏ qua.
describe('chơi hết cả 3 màn', { concurrency: true }, () => {
for (const [stage, total] of [[1, 32], [2, 45], [3, 30]]) {
  it(`Màn ${stage} (${total} câu) không lỗi`, { skip: !!process.env.QUICK, timeout: 90000 }, async () => {
    const g = await openGame();
    try {
      const p = g.page;
      await p.evaluate(s => { window.__SPEED = 8; selectStageMode(s); start(); }, stage); // tua nhanh thời gian game
      let n = 0;
      while (n <= total + 5) {
        if (await p.evaluate(() => !document.getElementById('endBanner').classList.contains('hidden'))) break;
        const ready = await p.evaluate(() => document.querySelectorAll('#opts button:not([disabled])').length === 4 && cur);
        if (ready) {
          await p.evaluate(() => [...document.querySelectorAll('#opts button')].find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans).click());
          n++;
        }
        await p.waitForTimeout(ready ? 40 : 25);
      }
      assert.equal(n, total);
      assert.ok(await p.evaluate(() => !document.getElementById('endBanner').classList.contains('hidden')), 'không thấy bảng kết thúc');
      assert.deepEqual(g.errors, []);
    } finally { await g.close(); }
  });
}
});

// Chất lượng tự thích ứng
test('?quality=0 ép mức thấp: không tự đổi, vẽ 30fps, chơi được', async () => {
  const g = await openGame();
  try {
    await g.page.goto(g.page.url().split('?')[0] + '?quality=0');
    await g.page.waitForFunction(() => typeof start === 'function');
    await g.page.evaluate(() => { selectStageMode(2); start(); });
    await g.page.waitForFunction(() => document.querySelectorAll('#opts button:not([disabled])').length === 4);
    const info = await g.page.evaluate(() => new Promise(r => {
      let n = 0; const o = window.draw; window.draw = function () { n++; return o.apply(this, arguments); };
      setTimeout(() => { window.draw = o; r({ level: QUALITY.level, locked: QUALITY.locked, fps: QUALITY.fps, frames: n }); }, 2000);
    }));
    assert.equal(info.level, 0);
    assert.ok(info.locked);
    assert.ok(info.frames >= 40 && info.frames <= 75, `khung/2s = ${info.frames}`); // ~60 (30fps)
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

// Bộ theo dõi khung hình (qualityWatch): kiểm tra bằng khoảng thời gian khung GIẢ để kết quả không phụ thuộc tốc độ CPU
// của máy chạy test (bản cũ giả lập CPU chậm 8x rồi chờ, nên lúc đạt lúc không tuỳ máy).
test('máy chậm (khung hình trung bình trên 24ms) thì tự hạ chất lượng và nhớ lại sau khi tải lại', { timeout: 60000 }, async () => {
  const g = await openGame({ width: 1000, height: 760 });
  try {
    const p = g.page;
    // Dừng vòng lặp thật để chỉ có các khung giả đi vào bộ theo dõi
    const feed = (gaps) => p.evaluate(gs => { window.requestAnimationFrame = () => 0; mode = 'walk'; qWin.n = 0; qWin.sum = 0; gs.forEach(gp => qualityWatch(gp)); return { level: QUALITY.level, saved: localStorage.getItem('hira-quality'), n: qWin.n }; }, gaps);
    const rep = (v, n) => Array(n).fill(v);

    assert.equal(await p.evaluate(() => QUALITY.level), 2, 'mặc định mức cao');
    // 60 khung ~16ms: máy khoẻ, giữ nguyên
    let r = await feed(rep(16, 60));
    assert.equal(r.level, 2); assert.equal(r.saved, null);
    // khung dừng quá 250ms (đổi tab, giật 1 lần): xoá cửa sổ đo, không hạ nhầm
    r = await feed([...rep(16, 30), 400, ...rep(16, 25)]);
    assert.equal(r.level, 2); assert.ok(r.n < 60);
    // 60 khung 40ms (25fps): hạ 1 mức và lưu lại
    r = await feed(rep(40, 60));
    assert.equal(r.level, 1); assert.equal(r.saved, '1');
    // vẫn chậm thì hạ tiếp tới mức thấp nhất rồi dừng
    r = await feed(rep(40, 60));
    assert.equal(r.level, 0); assert.equal(r.saved, '0');
    r = await feed(rep(40, 60));
    assert.equal(r.level, 0);

    // Tải lại: mức đã lưu được nhớ
    await p.reload();
    await p.waitForFunction(() => typeof start === 'function');
    assert.equal(await p.evaluate(() => QUALITY.level), 0);
    assert.equal(await p.evaluate(() => QUALITY.fps), 30);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

// Trước đây hẹn giờ của ván cũ vẫn chạy: về trang chủ ngay sau khi hết tim thì bảng thua hiện đè lên, mở ván mới thì bị nhảy câu
test('rời ván ngay sau khi trả lời: hẹn giờ của ván cũ không ảnh hưởng trang chủ hay ván mới', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    const answer = (ok) => p.evaluate(ok => {
      selectStageMode(2, true); start(); mode = 'quiz'; ask(); if (!ok) lives = 1;
      document.querySelectorAll('#opts button')[cur.opts.findIndex(o => (o === cur.ans) === ok)].click();
    }, ok);
    await answer(false);
    await p.evaluate(() => $('homeBtn').onclick());
    await p.waitForTimeout(600);
    assert.deepEqual(await p.evaluate(() => [mode, $('p').classList.contains('hidden')]), ['idle', true]);
    await answer(true);
    await p.evaluate(() => { start(); running = false; });
    await p.waitForTimeout(400);
    assert.deepEqual(await p.evaluate(() => [mode, i]), ['walk', 0]);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
