// Theo dõi tiến độ và ôn chữ hay sai
const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

test('ghi nhận đúng/sai theo hộp Leitner, "đã thuộc" sau 3 lần đúng liên tiếp', async () => {
  const g = await openGame();
  try {
    const r = await g.page.evaluate(() => {
      progRecord('hira:shi', false);
      const afterWrong = { ...PROG.u['hira:shi'] };
      for (let n = 0; n < 3; n++) progRecord('hira:a', true);
      const s = progSummary();
      progRecord('hira:a', false);
      return { afterWrong, mastered: s.hira, boxAfterMiss: PROG.u['hira:a'].b, wShi: progWeight('hira:shi'), wA: progWeight('hira:a'), wNew: progWeight('hira:ka') };
    });
    assert.equal(r.afterWrong.w, 1);
    assert.equal(r.afterWrong.b, 0);
    assert.equal(r.mastered, 1);
    assert.equal(r.boxAfterMiss, 0);
    assert.ok(r.wShi > r.wNew, 'chữ vừa sai phải có trọng số cao hơn chữ chưa gặp');
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('bộ bài ưu tiên chữ hay sai (xáo có trọng số)', async () => {
  const g = await openGame();
  try {
    const r = await g.page.evaluate(() => {
      // 5 chữ yếu, còn lại chưa gặp: trong 12 lá đầu của bộ bài, đa số lần phải có chữ yếu
      const weak = ['hira:shi', 'hira:tsu', 'hira:so', 'hira:n', 'hira:nu'];
      weak.forEach(u => { progRecord(u, false); progRecord(u, false); });
      let hits = 0;
      const RUNS = 60;
      for (let run = 0; run < RUNS; run++) {
        m2Decks = {};
        const firstTen = [];
        for (let n = 0; n < 10; n++) firstTen.push(`hira:${drawFromDeck('m1_r1', () => poolArr())[1]}`);
        hits += firstTen.filter(u => weak.includes(u)).length;
      }
      // ngẫu nhiên thuần: 10 lá × 5/46 ≈ 1.1 chữ yếu mỗi ván
      return { avgWeakInTen: hits / RUNS };
    });
    assert.ok(r.avgWeakInTen > 2.5, `trung bình chữ yếu trong 10 lá đầu = ${r.avgWeakInTen}`);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('trả lời sai rồi đúng: chỉ tính 1 lần sai, không tính đúng; câu sai được xếp lại sớm', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    await p.evaluate(() => { CFG.lives = 99; selectStageMode(1); start(); });
    await p.waitForFunction(() => document.querySelectorAll('#opts button:not([disabled])').length === 4 && cur);
    const unit = await p.evaluate(() => cur.unit);
    const click = which => p.evaluate(w => {
      const bs = [...document.querySelectorAll('#opts button')];
      const good = bs.find(b => b.querySelector('.jp-text').textContent.trim() === cur.ans);
      (w === 'good' ? good : bs.find(b => b !== good && !b.disabled)).click();
    }, which);
    await click('bad');
    const requeued = await p.evaluate(() => { const dk = m2Decks[cur.deckKey]; return dk.length - 1 - dk.lastIndexOf(cur.item); });
    assert.ok(requeued >= 0 && requeued <= 2, `chữ sai phải quay lại trong ~2 câu, vị trí từ cuối = ${requeued}`);
    await click('bad');           // sai lần 2 cùng câu: không tính thêm
    await click('good');          // đúng sau khi sai: không tính đúng
    const e = await p.evaluate(u => ({ ...PROG.u[u] }), unit);
    assert.equal(e.w, 1);
    assert.equal(e.c, 0);
    assert.equal(e.b, 0);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('ôn tập chữ cái: chỉ dùng nhóm chữ yếu (đệm đủ 8), ván ngắn', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    await p.evaluate(() => { ['hira:shi', 'hira:tsu', 'hira:so'].forEach(u => { progRecord(u, false); }); renderProgress(); });
    await p.click('#reviewKana');
    const r = await p.evaluate(() => ({ type: REVIEW.type, pool: REVIEW.kana.map(x => x[1]), stage: CFG.stageMode, n: ev.length }));
    assert.equal(r.type, 'kana');
    assert.ok(['shi', 'tsu', 'so'].every(x => r.pool.includes(x)));
    assert.equal(r.pool.length, 8);
    assert.equal(r.stage, 1);
    assert.equal(r.n, 20);
    // chọn màn thủ công thì thoát ôn tập
    await p.evaluate(() => selectStageMode(2));
    assert.equal(await p.evaluate(() => REVIEW), null);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('ôn tập Kanji dùng Màn 3 với nhóm Kanji yếu; xóa tiến độ làm sạch', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    p.on('dialog', d => d.accept());
    await p.evaluate(() => { progRecord('k:日', false); progRecord('kw:友だち', false); renderProgress(); });
    await p.click('#reviewKanji');
    const r = await p.evaluate(() => ({ type: REVIEW.type, kanji: [...REVIEW.kanji], stage: CFG.stageMode, n: ev.length }));
    assert.equal(r.type, 'kanji');
    assert.ok(r.kanji.includes('日') && r.kanji.includes('友'));
    assert.equal(r.stage, 3);
    assert.equal(r.n, 18);
    await p.evaluate(() => $('homeBtn').onclick());
    await p.click('#progReset');
    assert.equal(await p.evaluate(() => Object.keys(PROG.u).length), 0);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('sao lưu: xuất rồi nhập lại, gộp theo bản mới hơn, từ chối file sai', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    p.on('dialog', d => d.accept());
    await p.evaluate(() => { progRecord('hira:shi', false); progRecord('k:日', true); });
    // Xuất: file tải về hợp lệ
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#progExport')]);
    const text = require('fs').readFileSync(await dl.path(), 'utf8');
    const parsed = JSON.parse(text);
    assert.equal(parsed.app, 'jp-hkk');
    assert.ok(parsed.u['hira:shi'] && parsed.u['k:日']);
    // Xóa rồi nhập lại bằng file
    await p.click('#progReset');
    assert.equal(await p.evaluate(() => Object.keys(PROG.u).length), 0);
    const fs = require('fs'), path = require('path'), os = require('os');
    const f = path.join(os.tmpdir(), 'kana-backup-test.json'); fs.writeFileSync(f, text);
    await p.setInputFiles('#progFile', f);
    await p.waitForFunction(() => Object.keys(PROG.u).length === 2);
    assert.equal(await p.evaluate(() => PROG.u['hira:shi'].w), 1);
    // Gộp: bản cũ hơn không đè bản mới hơn
    const old = JSON.stringify({ app: 'jp-hkk', v: 1, u: { 'hira:shi': { c: 9, w: 9, b: 4, t: 1 } } });
    const n = await p.evaluate((t) => progMerge(progParse(t)), old);
    assert.equal(n, 0);
    assert.equal(await p.evaluate(() => PROG.u['hira:shi'].w), 1);
    // File sai: bị từ chối, dữ liệu giữ nguyên; dữ liệu bẩn được làm sạch
    const r = await p.evaluate(() => ({
      bad1: progParse('khong phai json'), bad2: progParse('{"app":"khac","u":{}}'), bad3: progParse('{"app":"jp-hkk","u":[1]}'),
      clean: progParse('{"app":"jp-hkk","u":{"a":{"c":"x","w":-5,"b":99,"t":1},"b":null}}')
    }));
    assert.equal(r.bad1, null); assert.equal(r.bad2, null); assert.equal(r.bad3, null);
    assert.deepEqual(r.clean.u, { a: { c: 0, w: 0, b: 4, t: 1 } });
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('xin trình duyệt giữ dữ liệu lâu dài (storage.persist) không gây lỗi', async () => {
  const g = await openGame();
  try {
    const ok = await g.page.evaluate(async () => !navigator.storage || typeof (await navigator.storage.persisted()) === 'boolean');
    assert.ok(ok);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
