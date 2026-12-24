const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

test('bảng chữ: đủ chữ, đúng màu theo tiến độ, không ghi tiến độ, đóng bằng Esc trả focus', async () => {
  const g = await openGame({ width: 390, height: 844 });
  try {
    const p = g.page;
    await p.evaluate(() => { for (let k = 0; k < 3; k++) progRecord('hira:a', true); progRecord('hira:i', true); progRecord('hira:u', false); });
    await p.click('#learnBtn');
    const cls = id => p.evaluate(i => document.querySelector(`[data-learn="${i}"]`).className, id);
    assert.equal(await p.locator('.learn-cell').count(), 46 + 25 + 33);
    assert.match(await cls('あ'), /is-done/); assert.match(await cls('い'), /is-learning/);
    assert.match(await cls('う'), /is-weak/); assert.match(await cls('え'), /is-none/);
    const before = await p.evaluate(() => JSON.stringify(PROG));
    await p.click('[data-learn="ぬ"]');
    assert.match(await p.textContent('#learnDetail'), /nu.*ヌ.*Dễ nhầm với め me/s);
    await p.click('[data-learn-tab="kata"]');
    assert.equal(await p.textContent('[data-learn="し"] b'), 'シ');
    await p.click('[data-learn-tab="kanji"]');
    assert.equal(await p.locator('.learn-cell').count(), 79);
    await p.click('[data-learn-lv="4"]');
    assert.equal(await p.locator('.learn-cell').count(), 168);
    await p.click('.learn-cell >> nth=0');
    assert.ok(await p.locator('.learn-word').count() >= 1);
    assert.equal(await p.evaluate(() => JSON.stringify(PROG)), before);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await p.keyboard.press('Escape');
    assert.deepEqual(await p.evaluate(() => [$('learn').classList.contains('hidden'), document.activeElement.id]), [true, 'learnBtn']);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('mọi âm phát từ bảng chữ đều có giọng thu sẵn; mọi mục mở được', async () => {
  const g = await openGame();
  try {
    await g.page.waitForFunction(() => VOICE.ready);
    const r = await g.page.evaluate(() => {
      const said = new Set(); window.say = t => said.add(t);
      let n = 0;
      for (const [tab, lv] of [['hira', 5], ['kata', 5], ['kanji', 5], ['kanji', 4]]) {
        LEARN.tab = tab; LEARN.lv = lv; renderLearn();
        [...document.querySelectorAll('.learn-cell')].forEach(c => { showLearn(c.dataset.learn); n++; document.querySelectorAll('#learnDetail [data-say]').forEach(b => said.add(b.dataset.say)); });
      }
      return { n, miss: [...said].filter(t => !voicePlaylist(t)) };
    });
    assert.equal(r.n, 104 * 2 + 247);
    assert.deepEqual(r.miss, []);
  } finally { await g.close(); }
});

test('chữ sai cuối ván: gộp trùng, giữ đáp án chọn nhầm, đủ cả cụm chữ và Kanji, xoá ở ván mới', async () => {
  const g = await openGame({ width: 390, height: 844 });
  try {
    const p = g.page;
    // trả lời sai một câu của mỗi loại; trả về các mục đã ghi
    const play = (st, kinds) => p.evaluate(([st, kinds]) => {
      selectStageMode(st, true); start();
      const at0 = MISS.size;
      for (const k of kinds) { mode = 'quiz'; lives = 99; ev[i].kind = k; ask(); const bad = cur.opts.findIndex(o => o !== cur.ans); document.querySelectorAll('#opts button')[bad].click(); }
      return { at0, items: [...MISS.values()] };
    }, [st, kinds]);
    for (const [st, kinds] of [[1, ['r1', 'ls', 'rn', 'r5']], [2, ['m2_read_syllable', 'm2_read_word', 'm2_listen_word']], [3, ['k_mean', 'k_read', 'k_listen']]]) {
      const r = await play(st, kinds);
      assert.equal(r.at0, 0, 'ván mới phải xoá danh sách cũ');
      assert.equal(r.items.reduce((a, e) => a + e.n, 0), kinds.length);
      for (const e of r.items) { assert.match(e.jp, /[぀-ヿ一-龯]/); assert.ok(e.sub && e.picked && e.say, JSON.stringify(e)); if (st === 3) assert.ok(e.mean); }
    }
    await p.evaluate(() => { missAdd({ jp: 'あ', sub: 'a', say: 'あ' }); missAdd({ jp: 'あ', sub: 'a', say: 'あ' }); end(false); });
    const n = await p.evaluate(() => MISS.size);
    assert.equal(await p.locator('.miss-item').count(), n);
    assert.match(await p.textContent('#missTitle'), new RegExp(`\\(${n}\\)`));
    assert.match(await p.textContent('.miss-item >> nth=0'), /あ/, 'chữ sai nhiều nhất đứng đầu');
    await p.click('#missReview');
    assert.deepEqual(await p.evaluate(() => [REVIEW.type, MISS.size, mode]), ['kanji', 0, 'walk']);
    // không sai câu nào thì không hiện
    await p.evaluate(() => end(true));
    assert.ok(await p.evaluate(() => $('missBox').classList.contains('hidden')));
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Màn 4, 5, 6 cũng ghi chữ sai', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    const begin = async st => { await p.evaluate(n => { selectStageMode(n, true); start(); window.__SPEED = 10; }, st); await p.waitForFunction(() => mode === 'quiz'); await p.evaluate(() => { window.__SPEED = 1; }); };
    await begin(4);
    const r4 = await p.evaluate(() => { const b = cur.opts.findIndex(o => o !== cur.ans); document.querySelectorAll('#opts button')[b].click(); return [cur.big, [...MISS.keys()]]; });
    assert.deepEqual(r4[1], [r4[0]]);
    await begin(5);
    const r5 = await p.evaluate(() => { const [a, b] = MATCH.pairs; a.tileEl.click(); b.slotEl.click(); return [a.jp, [...MISS.values()].map(e => [e.jp, e.picked]), b.rom]; });
    assert.deepEqual(r5[1], [[r5[0], r5[2]]]);
    await begin(6);
    const jp = await p.evaluate(() => TYPE.cur.jp);
    await p.keyboard.type('q'); await p.keyboard.type(await p.evaluate(() => TYPE.cur.rom));
    assert.deepEqual(await p.evaluate(() => [...MISS.keys()]), [jp]);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('điện thoại: bảng kết quả có chữ sai vẫn vừa màn hình', async () => {
  await Promise.all([[390, 844], [375, 667], [844, 390], [667, 375]].map(async ([w, h]) => {
    const g = await openGame({ width: w, height: h });
    try {
      const sh = await g.page.evaluate(() => [1, 3].flatMap(st => [true, false].map(win => {
        selectStageMode(st, true); start(); progRecord('hira:a', false); progRecord('k:日', false);
        KANJI_ALL.slice(0, 9).forEach(k => missFromQuestion({ big: k.k, ans: `${k.hv} · ${k.mean}`, say: k.w[0][1], read: { kind: 'char', on: k.on, kun: k.kun } }, 'NGUYỆT · tháng, mặt trăng'));
        end(win); return document.documentElement.scrollHeight;
      })));
      assert.ok(Math.max(...sh) <= h, `${w}x${h}: ${sh}`);
    } finally { await g.close(); }
  }));
});
