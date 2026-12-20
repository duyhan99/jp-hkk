const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

const weakKana = ['hira:a', 'hira:ka', 'hira:sa', 'hira:ne', 'hira:wa', 'hira:nu', 'hira:ru', 'hira:re'];

// Trả lời từng câu (đúng hoặc sai) cho tới khi ván kết thúc; tua nhanh thời gian game
async function playOut(p, correct) {
  await p.evaluate(() => { window.__SPEED = 8; });
  for (let guard = 0; guard < 400; guard++) {
    const m = await p.evaluate(() => mode);
    if (m === 'win' || m === 'over') return m;
    await p.evaluate(want => {
      if (mode !== 'quiz' || lives <= 0) return;
      const bs = [...document.querySelectorAll('#opts button:not([disabled])')];
      if (!bs.length) return;
      const good = bs.find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans);
      if (!good && want) return;
      (want ? good : bs.find(b => b !== good) || good).click();
    }, correct);
    await p.waitForTimeout(25);
  }
  throw new Error('ván không kết thúc');
}

test('Boss chữ cái: dựng đúng số đòn, chơi thắng, tổng kết và dọn trạng thái', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    await p.evaluate(units => units.forEach(u => { progRecord(u, false); progRecord(u, false); }), weakKana);
    await p.evaluate(() => renderProgress());
    // nút Boss ở bảng tiến độ bật khi có chữ hay sai
    assert.equal(await p.evaluate(() => !document.getElementById('bossKana').disabled), true);
    const info = await p.evaluate(() => { document.getElementById('bossKana').click(); return { boss: REVIEW.boss, n: ev.length, kinds: [...new Set(ev.map(e => e.kind))].sort(), stage: CFG.stageMode, hdr: $('hdrTitle').textContent }; });
    assert.equal(info.boss, true);
    assert.ok(info.n >= 8 && info.n <= 14, 'số đòn: ' + info.n);
    assert.deepEqual(info.kinds, ['ls', 'r1']);
    assert.match(info.hdr, /BOSS/);
    assert.equal(await playOut(p, true), 'win');
    const end = await p.evaluate(() => ({ badge: $('endBadge').textContent, desc: $('endDesc').textContent, sw: $('btnSwitchStage').style.display, hp: bossHpShown }));
    assert.match(end.badge, /モジバケ/);
    assert.match(end.desc, /hay sai: (8 → \d+|còn \d+)/);
    assert.equal(end.sw, 'none');
    assert.ok(end.hp < 0.05, 'máu boss phải cạn: ' + end.hp);
    // về màn hình chính: thoát chế độ Boss, tiêu đề trở lại bình thường, nút "sang màn kế" hiện lại ở ván sau
    await p.evaluate(() => $('homeBtn').click());
    const home = await p.evaluate(() => ({ boss: !!(REVIEW && REVIEW.boss), hdr: $('hdrTitle').textContent }));
    assert.equal(home.boss, false);
    assert.doesNotMatch(home.hdr, /BOSS/);
    await p.evaluate(() => { selectStageMode(1); start(); });
    await p.waitForFunction(() => mode === 'quiz');
    assert.equal(await p.evaluate(() => { end(true); return $('btnSwitchStage').style.display; }), '');
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Boss thắng khi hết tim; Boss Kanji dùng câu Kanji', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    await p.evaluate(units => units.forEach(u => { progRecord(u, false); progRecord(u, false); }), weakKana);
    await p.evaluate(() => { startReview('kana', true); start(); });
    assert.equal(await playOut(p, false), 'over');
    assert.match(await p.evaluate(() => $('endBadge').textContent), /HẾT TIM/);
    assert.match(await p.evaluate(() => $('endDesc').textContent), /モジバケ vẫn còn đứng vững/);

    await p.evaluate(() => { KANJI_N5.slice(0, 5).forEach(k => { progRecord('k:' + k.k, false); progRecord('k:' + k.k, false); }); });
    const k = await p.evaluate(() => { startReview('kanji', true); start(); return { stage: CFG.stageMode, kinds: [...new Set(ev.map(e => e.kind))].sort(), set: REVIEW.kanji.size }; });
    assert.equal(k.stage, 3);
    assert.deepEqual(k.kinds, ['k_listen', 'k_mean', 'k_read']);
    assert.equal(k.set, 5);
    assert.equal(await playOut(p, true), 'win');
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
