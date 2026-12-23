const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

async function waitFor(p, fn, ms = 20000) { await p.waitForFunction(fn, null, { timeout: ms }); }

test('Mưa kana: chơi thắng bằng cách luôn chọn đúng, combo và tổng kết', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    const info = await p.evaluate(() => { selectStageMode(4, true); start(); return { n: ev.length, kinds: [...new Set(ev.map(e => e.kind))], stage: CFG.stageMode }; });
    assert.equal(info.n, 30);
    assert.deepEqual(info.kinds, ['r1']);
    await p.evaluate(() => { window.__SPEED = 8; });
    for (let guard = 0; guard < 1500; guard++) {
      if (await p.evaluate(() => mode) === 'win') break;
      await p.evaluate(() => {
        if (mode !== 'quiz') return;
        const b = [...document.querySelectorAll('#opts button:not([disabled])')].find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans);
        if (b) b.click();
      });
      await p.waitForTimeout(15);
    }
    const r = await p.evaluate(() => ({ mode, caught: RAIN.caught, best: RAIN.best, lives, badge: $('endBadge').textContent, desc: $('endDesc').textContent, next: $('btnSwitchStage').textContent }));
    assert.equal(r.mode, 'win');
    assert.equal(r.caught, 30);
    assert.equal(r.best, 30);
    assert.equal(r.lives, 3);
    assert.match(r.badge, /HỨNG XONG/);
    assert.match(r.desc, /30\/30/);
    assert.match(r.next, /Sang Màn 5/);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Mưa kana: chữ chạm đất mất tim và ghi chữ sai vào tiến độ; hết tim thì thua', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    await p.evaluate(() => { selectStageMode(4, true); start(); });
    await waitFor(p, () => mode === 'quiz');
    const unit = await p.evaluate(() => cur.unit);
    assert.ok(unit, 'câu hỏi phải có đơn vị học');
    await p.evaluate(() => { window.__SPEED = 20; }); // không trả lời: để chữ rơi hết
    await waitFor(p, () => lives === 2, 30000);
    assert.equal(await p.evaluate(u => PROG.u[u] && PROG.u[u].w, unit), 1, 'chữ rơi chạm đất phải tính là sai');
    await waitFor(p, () => mode === 'over', 60000);
    const r = await p.evaluate(() => ({ lives, badge: $('endBadge').textContent }));
    assert.equal(r.lives, 0);
    assert.match(r.badge, /HẾT TIM/);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Mưa kana: trả lời sai mất tim nhưng chữ vẫn rơi, trả lời đúng sau đó vẫn được điểm', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    await p.evaluate(() => { selectStageMode(4, true); start(); });
    await waitFor(p, () => mode === 'quiz' && document.querySelectorAll('#opts button:not([disabled])').length === 4);
    await p.evaluate(() => {
      const bs = [...document.querySelectorAll('#opts button')];
      const good = bs.find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans);
      bs.find(b => b !== good).click();
    });
    let s = await p.evaluate(() => ({ lives, mode, combo: RAIN.combo }));
    assert.equal(s.lives, 2);
    assert.equal(s.mode, 'quiz', 'sai chưa làm hết lượt: chữ vẫn rơi');
    await p.evaluate(() => [...document.querySelectorAll('#opts button')].find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans).click());
    s = await p.evaluate(() => ({ score, coins, combo: RAIN.combo }));
    assert.ok(s.score >= 100 && s.coins === 1 && s.combo === 1);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
