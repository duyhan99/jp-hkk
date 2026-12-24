const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

test('lịch ôn: đến hạn theo hộp; mọi đơn vị học đều dựng được đúng câu hỏi', async () => {
  const g = await openGame();
  try {
    const r = await g.page.evaluate(() => {
      const ago = n => Date.now() - n * 864e5;
      PROG = { u: {
        'hira:a': { c: 1, w: 0, b: 1, t: ago(1) }, 'hira:i': { c: 1, w: 0, b: 1, t: Date.now() },
        'kata:u': { c: 2, w: 0, b: 2, t: ago(2) }, 'kata:e': { c: 2, w: 0, b: 2, t: ago(5) },
        'k:日': { c: 9, w: 0, b: 4, t: ago(13) }, 'k:月': { c: 9, w: 0, b: 4, t: ago(14) }, 'hira:khongco': { c: 1, w: 0, b: 0, t: ago(9) } } };
      const due = dailyDue();
      const words = [DAKU_YOON_WORDS, CHOON_WORDS, SOKUON_HATSUON_WORDS, K_DAKU_YOON_WORDS, K_CHOON_WORDS, K_SOKUON_HATSUON_WORDS].flat();
      const units = [...['hira', 'kata'].flatMap(s => [...H, ...DAKU_POOL, ...YOON_POOL].map(x => `${s}:${x[1]}`)), ...KANJI_ALL.map(k => 'k:' + k.k), ...KANJI_WORDS.map(w => 'kw:' + w.jp), ...words.map(w => 'w:' + w.jp)];
      REVIEW = { type: 'daily', queue: [] };
      const bad = [];
      for (const u of units) for (let n = 0; n < 4; n++) {
        forced = questionOfUnit(u);
        const q = forced && mk(forced.kind);
        if (!q || q.unit !== u || q.opts.length !== 4 || new Set(q.opts).size !== 4 || !q.opts.includes(q.ans)) { bad.push(u); break; }
      }
      forced = null; REVIEW = null;
      return { due, bad };
    });
    assert.deepEqual(r.due, ['kata:e', 'hira:a', 'k:月']);
    assert.deepEqual(r.bad, []);
  } finally { await g.close(); }
});

test('ván ôn hằng ngày: đủ chữ, sai thì hỏi lại cuối ván, xong hết hạn, về đúng màn cũ', async () => {
  const g = await openGame({ width: 390, height: 844 });
  try {
    const p = g.page;
    await p.evaluate(() => {
      selectStageMode(1, true);
      for (const u of ['hira:a', 'kata:tsu', 'k:日', 'kw:友だち']) PROG.u[u] = { c: 1, w: 0, b: 1, t: Date.now() - 2 * 864e5 };
      renderProgress(); window.__SPEED = 10;
    });
    assert.match(await p.textContent('#dailyGo'), /Ôn 4 chữ/);
    await p.click('#dailyGo');
    const seen = [];
    for (let k = 0; k < 5; k++) {
      await p.waitForFunction(n => mode === 'quiz' && i === n, k);
      seen.push(await p.evaluate(first => {
        const bs = [...document.querySelectorAll('#opts button')], ok = cur.opts.indexOf(cur.ans);
        if (first) bs[(ok + 1) % 4].click();
        bs[ok].click();
        return cur.unit;
      }, k === 0));
    }
    await p.waitForFunction(() => mode === 'win');
    assert.equal(new Set(seen).size, 4);
    assert.equal(seen[4], seen[0], 'chữ sai được hỏi lại ở cuối');
    assert.equal(await p.evaluate(() => dailyDue().length), 0);
    assert.match(await p.textContent('#endDesc'), /Đã ôn xong 4 chữ.*không còn chữ nào đến hạn/);
    assert.equal(await p.isVisible('#btnReplaySame'), false);
    assert.equal(await p.isVisible('#btnSwitchStage'), false);
    await p.click('#btnBackMenu');
    assert.deepEqual(await p.evaluate(() => [CFG.stageMode, REVIEW, $('dailyGo').disabled]), [1, null, true]);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('chuỗi ngày và xu: đạt 20 câu mới tính, thưởng một lần, đứt khi bỏ ngày, lưu sau khi tải lại', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    const r = await p.evaluate(() => {
      const t = dayNum();
      DAILY.days = { [t - 1]: 20, [t - 2]: 25, [t - 4]: 30 };
      const before = dailyStreak();
      for (let k = 0; k < 19; k++) earnCoins(1);
      const at19 = [dailyStreak(), DAILY.coins];
      earnCoins(1); const at20 = [dailyStreak(), DAILY.coins];
      earnCoins(1); earnCoins(10, false);
      const end = [dailyStreak(), DAILY.coins, DAILY.days[t]];
      const keep = DAILY.days; DAILY.days = { [t - 2]: 20 }; const broken = dailyStreak(); DAILY.days = keep;
      return { before, at19, at20, end, broken };
    });
    assert.deepEqual(r, { before: 2, at19: [2, 19], at20: [3, 40], end: [3, 51, 21], broken: 0 });
    await p.reload(); await p.waitForFunction(() => typeof start === 'function');
    assert.deepEqual(await p.evaluate(() => [DAILY.coins, dailyStreak()]), [51, 3]);
  } finally { await g.close(); }
});

test('cả 6 màn đều cộng xu vào ví khi trả lời đúng', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    for (const st of [1, 2, 3, 4, 5, 6]) {
      await p.evaluate(n => { DAILY.coins = 0; selectStageMode(n, true); start(); window.__SPEED = 10; }, st);
      await p.waitForFunction(() => mode === 'quiz');
      await p.evaluate(() => { window.__SPEED = 1; });
      if (st === 6) await p.keyboard.type(await p.evaluate(() => TYPE.cur.rom));
      else await p.evaluate(s => { if (s === 5) { const a = MATCH.pairs[0]; a.tileEl.click(); a.slotEl.click(); } else document.querySelectorAll('#opts button')[cur.opts.indexOf(cur.ans)].click(); }, st);
      assert.equal(await p.evaluate(() => DAILY.coins), 1, 'Màn ' + st);
    }
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('cửa hàng: thiếu xu thì khóa, mua thì trừ xu và đội, cất được, vẽ lên cả 4 nhân vật', async () => {
  const g = await openGame({ width: 375, height: 667 });
  try {
    const p = g.page;
    await p.evaluate(() => { DAILY.coins = 100; renderDaily(); });
    await p.click('#shopBtn');
    assert.equal(await p.isDisabled('[data-hat="crown"]'), true);
    await p.click('[data-hat="bow"]');
    assert.deepEqual(await p.evaluate(() => [DAILY.coins, DAILY.own, DAILY.hat]), [10, ['bow'], 'bow']);
    const diff = await p.evaluate(() => ['chiikawa', 'hachiware', 'usagi', 'calcifer'].map(n => HATS.map(h => {
      const shot = id => { DAILY.hat = id; const c2 = document.createElement('canvas'); c2.width = c2.height = 160; drawSelectedChar(c2.getContext('2d'), n, 80, 140, false, false, 1, false); return c2.toDataURL(); };
      const same = shot(h.id) === shot(''); DAILY.hat = 'bow'; return same;
    }).filter(Boolean).length));
    assert.deepEqual(diff, [0, 0, 0, 0]);
    await p.click('[data-hat="bow"]');
    assert.deepEqual(await p.evaluate(() => [DAILY.coins, DAILY.hat]), [10, '']);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await p.keyboard.press('Escape');
    assert.deepEqual(await p.evaluate(() => [$('shop').classList.contains('hidden'), document.activeElement.id]), [true, 'shopBtn']);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('sao lưu gồm xu và chuỗi ngày: nhập hai lần không nhân xu, dữ liệu bẩn bị làm sạch, file cũ vẫn nhập được', async () => {
  const g = await openGame();
  try {
    const r = await g.page.evaluate(() => {
      const mkFile = d => JSON.stringify({ app: 'jp-hkk', u: { 'hira:a': { c: 1, w: 0, b: 1, t: 1 } }, d });
      const t = dayNum();
      DAILY = cleanDaily({ coins: 50, own: ['leaf'], hat: 'leaf', days: { [t]: 5 } });
      const f = mkFile({ coins: 80, own: ['bow', 'hack'], hat: 'hack', days: { [t]: 21, abc: 9, [t - 1]: -4 } });
      progMerge(progParse(f)); progMerge(progParse(f));
      const a = [DAILY.coins, DAILY.own, DAILY.hat, DAILY.days[t], 'abc' in DAILY.days];
      progMerge(progParse(mkFile(undefined)));
      return { a, after: DAILY.coins, junk: cleanDaily({ coins: 'x', own: 'y', days: [1] }).coins };
    });
    assert.deepEqual(r.a, [80, ['leaf', 'bow'], 'leaf', 21, false]);
    assert.equal(r.after, 80); assert.equal(r.junk, 0);
  } finally { await g.close(); }
});
