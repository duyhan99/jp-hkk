const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

test('dữ liệu từ vựng: đủ trường, không trùng, có giọng thu, romaji đúng, đủ hai cấp', async () => {
  const g = await openGame();
  try {
    await g.page.waitForFunction(() => VOICE.ready);
    const r = await g.page.evaluate(() => {
      const dup = k => VOCAB_ALL.map(w => w[k]).filter((x, i, a) => a.indexOf(x) !== i);
      return {
        dup: [...dup('jp'), ...dup('mean')],
        bad: VOCAB_ALL.filter(w => !w.mean || !/^[ぁ-んァ-ヶー]+$/.test(w.kana) || !/^[a-z' ]+$/.test(vRomaji(w)) || !VOICE.files[w.jp]).map(w => w.jp),
        small: VOCAB_TOPICS.filter(t => t.words.length < 10).map(t => t.id),
        n: [5, 4].map(lv => vOfLv(lv).length), ids: new Set(VOCAB_TOPICS.map(t => t.id)).size === VOCAB_TOPICS.length,
        rom: ['フォーク', 'こんにちは', 'パーティー', 'チェック'].map(k => vRomaji(VOCAB_ALL.find(w => w.jp === k) || { kana: k }))
      };
    });
    assert.deepEqual([r.dup, r.bad, r.small], [[], [], []]);
    assert.ok(r.n[0] > 550 && r.n[1] > 400, 'số từ mỗi cấp: ' + r.n);
    assert.ok(r.ids);
    assert.deepEqual(r.rom, ['fooku', 'konnichiwa', 'paatii', 'chekku']);
  } finally { await g.close(); }
});

test('câu hỏi: 4 đáp án khác nhau, một đáp án đúng, không có từ đồng âm, chưa trả lời thì không lộ nghĩa', async () => {
  const g = await openGame();
  try {
    const bad = await g.page.evaluate(() => {
      const out = [];
      for (const w of VOCAB_ALL) for (const kind of ['v_mean', 'v_jp', 'v_listen']) {
        forced = { kind, item: w }; const q = mk(kind); forced = null;
        const words = q.opts.map(o => VOCAB_ALL.find(x => (kind === 'v_jp' ? x.jp : x.mean) === o));
        readingShowForQuestion(q);
        const shown = $('bigRead').textContent;
        if (new Set(q.opts).size !== 4 || !q.opts.includes(q.ans) || words.some(x => x.lv !== w.lv) || words.filter(x => x.kana === w.kana).length !== 1 || q.unit !== 'v:' + w.jp
          || (kind === 'v_mean' ? !shown || shown.includes(w.mean) : shown)) out.push(kind + ':' + w.jp);
      }
      return out;
    });
    assert.deepEqual(bad, []);
  } finally { await g.close(); }
});

test('danh sách → lật thẻ không ghi tiến độ → luyện một ván: ghi tiến độ, hỏi lại từ sai, trả về màn cũ', async () => {
  const g = await openGame({ width: 390, height: 844 });
  try {
    const p = g.page;
    await p.evaluate(() => { selectStageMode(2, true); savec(); });
    await p.click('#vocabBtn');
    const names = () => p.evaluate(() => [...document.querySelectorAll('.vocab-topic')].map(b => VOCAB_TOPICS.find(t => t.id === b.dataset.topic).lv));
    const n5 = await names();
    await p.click('[data-vlv="4"]'); // đổi sang N4: chỉ còn chủ đề N4, lựa chọn được nhớ
    const n4 = await names();
    assert.deepEqual([new Set(n5), new Set(n4), n5.length + n4.length], [new Set([5]), new Set([4]), await p.evaluate(() => VOCAB_TOPICS.length)]);
    assert.deepEqual(await p.evaluate(() => [JSON.parse(localStorage.getItem('hira-chiikawa-mario-v4')).vocabLv, document.activeElement.dataset.vlv]), [4, '4']);
    await p.click('[data-vlv="5"]');
    await p.click('[data-topic="color"]');
    assert.equal(await p.locator('.vocab-row').count(), 12);
    await p.click('[data-v="cards"]');
    const first = await p.textContent('.vocab-card b');
    await p.click('.vocab-card'); await p.click('[data-v="again"]'); // chưa nhớ: thẻ quay lại cuối chồng
    assert.deepEqual(await p.evaluate(() => [VOCAB.deck.length, VOCAB.deck.at(-1).jp]), [12, first]);
    for (let k = 0; k < 12; k++) { await p.click('.vocab-card'); await p.click('[data-v="know"]'); }
    assert.match(await p.textContent('.vocab-end'), /nhớ hết 12 thẻ/);
    assert.equal(await p.evaluate(() => Object.keys(PROG.u).length), 0);

    await p.click('[data-v="play"]');
    const r = await p.evaluate(async () => {
      window.__SPEED = 8;
      const wait = async f => { while (!f()) await new Promise(r => setTimeout(r, 15)); };
      const click = ok => [...document.querySelectorAll('#opts button')].find((b, k) => !b.disabled && (cur.opts[k] === cur.ans) === ok).click();
      const saved = JSON.parse(localStorage.getItem('hira-chiikawa-mario-v4')).stageMode, kinds = new Set(), units = new Set();
      const n0 = ev.length; let missed = null;
      for (let n = 0; n < 40 && mode !== 'win'; n++) {
        const at = i; await wait(() => (mode === 'quiz' && cur && cur.unit === ev[i].unit) || mode === 'win'); if (mode === 'win') break;
        kinds.add(ev[i].ask); units.add(cur.unit);
        if (n === 1) { missed = cur.unit; click(false); }
        click(true); await wait(() => mode !== 'quiz' && (i > at || mode === 'win') || mode === 'win' || i > at);
      }
      return { saved, n0, n1: ev.length, again: ev.at(-1).unit === missed, kinds: [...kinds].sort(), units: units.size, box: PROG.u[missed].b, w: PROG.u[missed].w, end: $('endDesc').textContent, next: $('btnSwitchStage').style.display, label: $('replayLabel').textContent };
    });
    assert.deepEqual([r.saved, r.n0, r.n1, r.again, r.units, r.w], [2, 20, 21, true, 10, 1]);
    assert.deepEqual(r.kinds, ['v_jp', 'v_listen', 'v_mean']);
    assert.match(r.end, /Màu sắc: đã thuộc \d+\/12 từ.*Chuỗi 1 ngày/);
    assert.deepEqual([r.next, r.label], ['none', 'Luyện tiếp']);
    await p.click('#homeBtn');
    assert.deepEqual(await p.evaluate(() => [CFG.stageMode, REVIEW]), [2, null]);
    // từ đã học vào lịch ôn hằng ngày
    const due = await p.evaluate(() => { Object.values(PROG.u).forEach(e => { e.t -= 20 * PROG_DAY; }); const d = dailyDue(); return [d.length, startDaily(), REVIEW.type]; });
    assert.deepEqual(due, [10, true, 'daily']);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('mọi từ nằm gọn trong thẻ, danh sách và ô câu hỏi trên điện thoại', async () => {
  await Promise.all([[360, 740], [390, 844], [667, 375]].map(async ([w, h]) => {
    const g = await openGame({ width: w, height: h });
    try {
      const bad = await g.page.evaluate(() => {
        const out = [], over = (el, box, tag) => { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.right > b.right + 1 || a.left < b.left - 1 || el.scrollWidth > el.clientWidth + 1 && el.clientWidth) out.push(tag); };
        openVocab();
        for (const t of VOCAB_TOPICS) {
          VOCAB.topic = t; VOCAB.view = 'list'; renderVocab();
          document.querySelectorAll('.vocab-row').forEach(r => over(r, $('vocabBody'), 'list ' + r.dataset.vsay));
          for (const x of t.words) { Object.assign(VOCAB, { view: 'card', deck: [x], total: 1, flipped: true }); renderVocab(); const c = document.querySelector('.vocab-card'); over(c, $('vocabBody'), 'card ' + x.jp); over(c.querySelector('b'), c, 'card b ' + x.jp); if (c.scrollHeight > c.clientHeight + 1) out.push('card h ' + x.jp); }
        }
        closeVocab(); startVocab('greet'); mode = 'quiz';
        const long = [...VOCAB_ALL].sort((a, b) => b.jp.length - a.jp.length || b.mean.length - a.mean.length).slice(0, 12).concat([...VOCAB_ALL].sort((a, b) => b.mean.length - a.mean.length).slice(0, 12));
        for (const x of long) for (const ask_ of ['v_mean', 'v_jp']) {
          ev[i].unit = 'v:' + x.jp; ev[i].ask = ask_; ask();
          over($('big'), $('p'), ask_ + ' ' + x.jp);
          document.querySelectorAll('#opts button').forEach(b => over(b.lastElementChild, b, ask_ + ' opt ' + x.jp));
        }
        if (document.documentElement.scrollWidth > innerWidth) out.push('trang tràn ngang');
        return out;
      });
      assert.deepEqual(bad, [], `${w}x${h}`);
    } finally { await g.close(); }
  }));
});
