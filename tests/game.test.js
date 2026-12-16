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

// Chơi hết từng màn bằng cách luôn chọn đúng. Đặt QUICK=1 để bỏ qua (chậm ~2 phút).
describe('chơi hết cả 3 màn', { concurrency: true }, () => {
for (const [stage, total] of [[1, 32], [2, 45], [3, 30]]) {
  it(`Màn ${stage} (${total} câu) không lỗi`, { skip: !!process.env.QUICK, timeout: 120000 }, async () => {
    const g = await openGame();
    try {
      const p = g.page;
      await p.evaluate(s => { selectStageMode(s); start(); }, stage);
      let n = 0;
      while (n <= total + 5) {
        if (await p.evaluate(() => !document.getElementById('endBanner').classList.contains('hidden'))) break;
        const ready = await p.evaluate(() => document.querySelectorAll('#opts button:not([disabled])').length === 4 && cur);
        if (ready) {
          await p.evaluate(() => [...document.querySelectorAll('#opts button')].find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans).click());
          n++;
        }
        await p.waitForTimeout(ready ? 120 : 80);
      }
      assert.equal(n, total);
      assert.ok(await p.evaluate(() => !document.getElementById('endBanner').classList.contains('hidden')), 'không thấy bảng kết thúc');
      assert.deepEqual(g.errors, []);
    } finally { await g.close(); }
  });
}
});
