const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

test('dữ liệu Kanji N5+N4: không trùng, đủ trường, nhóm hợp lệ, từ ví dụ chứa đúng chữ', async () => {
  const g = await openGame();
  try {
    const r = await g.page.evaluate(() => {
      const bad = [], seen = new Set();
      for (const k of KANJI_ALL) {
        if (seen.has(k.k)) bad.push('trùng ' + k.k); seen.add(k.k);
        if (!k.hv || !k.mean) bad.push(k.k + ' thiếu hv/mean');
        if (![5, 4].includes(k.lv)) bad.push(k.k + ' lv=' + k.lv);
        if (!KANJI_GROUPS[k.g]) bad.push(k.k + ' nhóm lạ ' + k.g);
        if (!k.w || !k.w.length) bad.push(k.k + ' không có từ ví dụ');
        for (const [jp, kana, mean, wrong] of k.w || []) {
          if (!jp || !kana || !mean) bad.push(k.k + ' từ thiếu trường');
          if (!jp.includes(k.k)) bad.push(`${k.k}: từ "${jp}" không chứa chữ này`);
          if (!/^[぀-ゟー]+$/.test(kana)) bad.push(`${jp}: cách đọc "${kana}" không phải hiragana`);
          if ((wrong || []).includes(kana)) bad.push(`${jp}: cách đọc sai trùng đáp án`);
        }
      }
      return { bad, n5: KANJI_ALL.filter(k => k.lv === 5).length, n4: KANJI_ALL.filter(k => k.lv === 4).length };
    });
    assert.deepEqual(r.bad, []);
    assert.equal(r.n5, 79);                 // N5 theo danh sách JLPT kiểu mới
    assert.ok(r.n4 >= 160, 'N4: ' + r.n4);  // 145 chữ sinh từ KANJIDIC2 + 23 chữ chuyển từ N5 cũ
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('cấp Kanji: chỉ N5 thì không ra chữ N4 (kể cả đáp án nhiễu); chỉ N4, hoặc cả hai thì đúng cấp', async () => {
  const g = await openGame();
  try {
    const r = await g.page.evaluate(() => {
      const out = {};
      const lvOf = Object.fromEntries(KANJI_ALL.map(k => [k.k, k.lv]));
      const lvOfWord = Object.fromEntries(KANJI_WORDS.map(w => [w.jp, w.lv]));
      for (const lv of [[5], [4], [5, 4]]) {
        CFG.m3_levels = lv; CFG.m3_groups = Object.keys(KANJI_GROUPS); CFG.stageMode = 3;
        const bad = [], seenLv = new Set();
        for (let i = 0; i < 250; i++) {
          m2Decks = {};
          const a = mk('k_mean'), b = mk('k_read'), c = mk('k_listen');
          seenLv.add(lvOf[a.big]);
          if (!lv.includes(lvOf[a.big])) bad.push('mean ' + a.big);
          const labels = new Set(KANJI_ALL.filter(k => lv.includes(k.lv)).map(kanjiLabel));
          a.opts.forEach(o => { if (!labels.has(o)) bad.push('mean-đáp án ' + o); });
          if (!lv.includes(lvOfWord[b.big])) bad.push('read ' + b.big);
          if (!lv.includes(lvOfWord[c.ans])) bad.push('listen ' + c.ans);
          c.opts.forEach(o => { if (!lv.includes(lvOfWord[o])) bad.push('listen-đáp án ' + o); });
          [a, b, c].forEach(q => { if (q.opts.length !== 4 || new Set(q.opts).size !== 4 || !q.opts.includes(q.ans)) bad.push('4 đáp án khác nhau'); });
        }
        out[lv.join('+')] = { bad: [...new Set(bad)].slice(0, 6), seenLv: [...seenLv].sort() };
      }
      return out;
    });
    assert.deepEqual(r['5'].bad, []);   assert.deepEqual(r['5'].seenLv, [5]);
    assert.deepEqual(r['4'].bad, []);   assert.deepEqual(r['4'].seenLv, [4]);
    assert.deepEqual(r['5+4'].bad, []); assert.deepEqual(r['5+4'].seenLv, [4, 5]);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Cài đặt: chọn cấp Kanji được lưu; bỏ chọn hết thì về N5; tiến độ có thanh N4', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    p.on('dialog', d => d.accept());
    await p.evaluate(() => openSettings());
    await p.evaluate(() => { $('chk_lv5').checked = false; $('chk_lv4').checked = true; });
    await p.click('#save');
    assert.deepEqual(await p.evaluate(() => CFG.m3_levels), [4]);
    await p.evaluate(() => selectStageMode(3));
    assert.match(await p.evaluate(() => $('hdrTitle').textContent), /KANJI N4/);
    await p.evaluate(() => openSettings());
    await p.evaluate(() => { $('chk_lv5').checked = false; $('chk_lv4').checked = false; });
    await p.click('#save');
    assert.deepEqual(await p.evaluate(() => CFG.m3_levels), [5]);
    await p.evaluate(() => { CFG.m3_levels = [5, 4]; selectStageMode(3); });
    assert.match(await p.evaluate(() => $('hdrTitle').textContent), /KANJI N5\+N4/);
    const bars = await p.evaluate(() => { renderProgress(); return [...document.querySelectorAll('#progPanel .prog-label')].map(e => e.textContent); });
    assert.deepEqual(bars, ['Hiragana', 'Katakana', 'Kanji N5', 'Kanji N4', 'Từ vựng N5', 'Từ vựng N4']);
    const s = await p.evaluate(() => progSummary());
    assert.equal(s.totalKanji, 79); assert.ok(s.totalKanji4 >= 160);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
