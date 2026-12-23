const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

test('kanaToRomaji: Hepburn cho từ thường gặp, mọi từ Kanji đều đổi được hết', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    const r = await p.evaluate(() => ({
      s: ['にほん', 'べんきょう', 'がっこう', 'しゃしん', 'ちょっと', 'まっちゃ', 'コーヒー', 'ほんや', 'じゅう', 'いっぽん', 'ひゃく'].map(kanaToRomaji),
      bad: KANJI_WORDS.filter(w => !/^[a-z']+$/.test(kanaToRomaji(w.kana))).map(w => w.jp + '=' + w.kana + '>' + kanaToRomaji(w.kana)),
      badChar: KANJI_ALL.flatMap(k => [...(k.on || '').split('・'), ...(k.kun || '').split('・')]).filter(x => x && x !== '-' && !/^[a-z'()-]+$/.test(kanaToRomaji(x))),
    }));
    assert.deepEqual(r.s, ['nihon', 'benkyou', 'gakkou', 'shashin', 'chotto', 'matcha', 'koohii', "hon'ya", 'juu', 'ippon', 'hyaku']);
    assert.deepEqual(r.bad, []);
    assert.deepEqual(r.badChar.slice(0, 5), []);
  } finally { await g.close(); }
});

test('Màn 3: phiên âm dưới Kanji. Hỏi nghĩa hiện luôn On/Kun, hỏi cách đọc/nghe chỉ hiện sau khi đúng, tắt được trong cài đặt', async () => {
  const g = await openGame({ width: 390, height: 844 });
  try {
    const p = g.page;
    await p.evaluate(() => { selectStageMode(3, true); start(); });
    const ask = kind => p.evaluate(k => {
      ev[i].kind = k; ask();
      const b = $('bigRead');
      return { hidden: b.classList.contains('hidden'), text: b.textContent.replace(/\s+/g, ' ').trim(), big: $('big').textContent, ans: cur.ans, over: document.documentElement.scrollWidth > innerWidth };
    }, kind);
    await p.waitForFunction(() => mode === 'walk' || mode === 'quiz');
    await p.evaluate(() => { mode = 'quiz'; });

    const m = await ask('k_mean');
    assert.equal(m.hidden, false); assert.match(m.text, /音/); assert.match(m.text, /[a-z]/);
    assert.ok(!m.text.includes(m.ans.split(' · ')[1] || '§§'), 'không được lộ đáp án nghĩa');

    const r = await ask('k_read');
    assert.equal(r.hidden, true, 'k_read: chưa trả lời thì phải ẩn');
    await p.evaluate(() => { const b = [...document.querySelectorAll('#opts button')].find(x => x.textContent.includes(cur.ans)); b.click(); });
    const r2 = await p.evaluate(() => ({ hidden: $('bigRead').classList.contains('hidden'), text: $('bigRead').textContent.replace(/\s+/g, ' ').trim(), kana: cur.read.kana }));
    assert.equal(r2.hidden, false); assert.ok(r2.text.includes(r2.kana)); assert.match(r2.text, /[a-z]{2}/);

    await p.evaluate(() => { mode = 'quiz'; });
    const l = await ask('k_listen');
    assert.equal(l.hidden, true, 'k_listen: chưa trả lời thì phải ẩn');

    // tắt trong cài đặt: không hiện gì, kể cả sau khi đúng
    await p.evaluate(() => { CFG.kanjiReading = false; });
    const off = await ask('k_mean');
    assert.equal(off.hidden, true);
    // Màn 1 không có phiên âm
    await p.evaluate(() => { CFG.kanjiReading = true; });
    const k = await p.evaluate(() => { ev[i].kind = 'r1'; ask(); return $('bigRead').classList.contains('hidden'); });
    assert.equal(k, true);
    assert.equal(m.over || r.over || l.over, false);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
