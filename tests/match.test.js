const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

const ready = p => p.waitForFunction(() => mode === 'quiz' && MATCH.pairs.length === matchPairsN(), null, { timeout: 8000 });
const center = async (p, sel) => { const b = await p.locator(sel).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };

test('Màn 5: kéo chữ thả vào đúng ô cách đọc thì ghép được, thả sai thì rung và lộ cách đọc', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    await p.evaluate(() => { selectStageMode(5, true); start(); });
    await ready(p);
    const info = await p.evaluate(() => ({ tiles: document.querySelectorAll('#matchTiles .match-tile').length, slots: document.querySelectorAll('#matchSlots .match-slot').length, roms: new Set(MATCH.pairs.map(x => x.rom)).size, ev: ev.length, quizHidden: $('quizBody').classList.contains('hidden') }));
    assert.deepEqual(info, { tiles: 6, slots: 6, roms: 6, ev: 4, quizHidden: true });

    const drag = async (fromSel, toSel) => {
      const a = await center(p, fromSel), b = await center(p, toSel);
      await p.mouse.move(a.x, a.y); await p.mouse.down();
      await p.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 }); await p.mouse.move(b.x, b.y, { steps: 4 }); await p.mouse.up();
    };
    // thả sai: lấy ô chữ đầu tiên và một ô cách đọc khác
    const wrongIdx = await p.evaluate(() => {
      const t = document.querySelector('#matchTiles .match-tile'); const it = t._it;
      const slots = [...document.querySelectorAll('#matchSlots .match-slot')];
      return { tile: it.jp, slot: slots.findIndex(s => s._it.rom !== it.rom), good: slots.findIndex(s => s._it.rom === it.rom) };
    });
    await drag('#matchTiles .match-tile:nth-child(1)', `#matchSlots .match-slot:nth-child(${wrongIdx.slot + 1})`);
    let s = await p.evaluate(() => ({ miss: MATCH.miss, matched: MATCH.matched, peek: document.querySelector('#matchTiles .match-tile').classList.contains('peek'), unitWeak: PROG.u[MATCH.pairs.find(x => x.jp === document.querySelector('#matchTiles .match-tile').textContent).unit].w, ghosts: document.querySelectorAll('.match-ghost').length }));
    assert.equal(s.miss, 1); assert.equal(s.matched, 0); assert.equal(s.peek, true); assert.equal(s.unitWeak, 1); assert.equal(s.ghosts, 0);
    // thả đúng
    await drag('#matchTiles .match-tile:nth-child(1)', `#matchSlots .match-slot:nth-child(${wrongIdx.good + 1})`);
    s = await p.evaluate(() => ({ miss: MATCH.miss, matched: MATCH.matched, score, coins, okSlots: document.querySelectorAll('.match-slot.ok').length }));
    assert.deepEqual(s, { miss: 1, matched: 1, score: 100, coins: 1, okSlots: 1 });
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Màn 5: chạm chữ rồi chạm cách đọc (điện thoại), gợi ý tối đa 2 lần, chơi hết ván không bị thua', async () => {
  const g = await openGame({ width: 390, height: 844 });
  try {
    const p = g.page;
    await p.evaluate(() => { CFG.script = 'kata'; selectStageMode(5, true); start(); });
    await ready(p);
    // gợi ý
    await p.click('#matchPeek'); await p.click('#matchPeek');
    assert.equal(await p.evaluate(() => ({ h: MATCH.hints, dis: $('matchPeek').disabled })).then(x => x.h + ':' + x.dis), '2:true');
    // chạm-chọn-chạm
    await p.locator('#matchTiles .match-tile').first().tap().catch(() => p.click('#matchTiles .match-tile'));
    const sel = await p.evaluate(() => !!MATCH.sel);
    assert.equal(sel, true);
    const goodSlot = await p.evaluate(() => [...document.querySelectorAll('#matchSlots .match-slot')].findIndex(s => s._it === MATCH.sel));
    await p.click(`#matchSlots .match-slot:nth-child(${goodSlot + 1})`);
    assert.equal(await p.evaluate(() => MATCH.matched), 1);
    // phần còn lại và 3 vòng sau: ghép đúng hết
    await p.evaluate(() => { window.__SPEED = 8; });
    for (let guard = 0; guard < 600; guard++) {
      if (await p.evaluate(() => mode) === 'win') break;
      await p.evaluate(() => { if (mode === 'quiz') { const it = MATCH.pairs.find(x => !x.done); if (it) matchAttempt(it, it); } });
      await p.waitForTimeout(15);
    }
    const r = await p.evaluate(() => ({ mode, total: MATCH.total, miss: MATCH.miss, lives, badge: $('endBadge').textContent, desc: $('endDesc').textContent, next: $('btnSwitchStage').textContent, over: document.documentElement.scrollWidth > innerWidth, boardHidden: $('matchBody').classList.contains('hidden') }));
    assert.equal(r.mode, 'win'); assert.equal(r.total, 24); assert.equal(r.miss, 0);
    assert.match(r.badge, /満点/); assert.match(r.desc, /24 cặp/); assert.match(r.next, /Sang Màn 6/);
    assert.equal(r.over, false); assert.equal(r.boardHidden, true);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Màn 5: chuyển sang màn khác thì bảng ghép biến mất và câu hỏi trắc nghiệm hiện lại', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    await p.evaluate(() => { selectStageMode(5, true); start(); });
    await ready(p);
    await p.evaluate(() => { $('homeBtn').click(); selectStageMode(1, true); start(); });
    await p.waitForFunction(() => mode === 'quiz' && document.querySelectorAll('#opts button:not([disabled])').length === 4);
    const s = await p.evaluate(() => ({ board: $('matchBody').classList.contains('hidden'), quiz: !$('quizBody').classList.contains('hidden') }));
    assert.deepEqual(s, { board: true, quiz: true });
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
