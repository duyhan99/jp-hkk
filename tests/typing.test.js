const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

const ready = p => p.waitForFunction(() => mode === 'quiz' && TYPE.cur, null, { timeout: 8000 });
async function playAll(p, { alt = false, typo = false } = {}) {
  for (let guard = 0; guard < 200; guard++) {
    if (await p.evaluate(() => mode) === 'win') return;
    const cur = await p.evaluate(() => TYPE.cur && { rom: TYPE.cur.rom, acc: TYPE.cur.acc });
    if (!cur) { await p.waitForTimeout(20); continue; }
    if (typo && guard % 5 === 0) await p.keyboard.type('q'); // phím sai: bị từ chối
    await p.keyboard.type(alt && cur.acc.length > 1 ? cur.acc[1] : cur.rom);
  }
  throw new Error('ván không kết thúc');
}

test('Màn 6: gõ đúng hết 30 chữ, tính thời gian, chữ/phút, hạng, kỷ lục', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    const info = await p.evaluate(() => { selectStageMode(6, true); start(); return { n: ev.length, quizHidden: $('quizBody').classList.contains('hidden'), typeShown: !$('typeBody').classList.contains('hidden') }; });
    assert.deepEqual(info, { n: 30, quizHidden: true, typeShown: true });
    await ready(p);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'typeInput', 'ô nhập phải được focus');
    await p.evaluate(() => { window.__SPEED = 1; });
    await playAll(p);
    const r = await p.evaluate(() => ({ mode, glyphs: TYPE.glyphs, miss: TYPE.miss, res: TYPE.result, badge: $('endBadge').textContent, desc: $('endDesc').textContent, next: $('btnSwitchStage').textContent, best: JSON.parse(localStorage.getItem('hira-typing-v1')), over: document.documentElement.scrollWidth > innerWidth }));
    assert.equal(r.mode, 'win'); assert.equal(r.glyphs, 30); assert.equal(r.miss, 0);
    assert.equal(r.res.acc, 100); assert.equal(r.res.perfect, true); assert.equal(r.res.rank, 'S');
    assert.match(r.badge, /HẠNG S/); assert.match(r.desc, /30 chữ/); assert.match(r.desc, /Kỷ lục đầu tiên/); assert.match(r.next, /Về Màn 1/);
    assert.equal(r.best.hira.cpm, r.res.cpm); assert.equal(r.over, false);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Màn 6: phím sai bị từ chối và tính lỗi, chữ gõ sai không tính là nhớ, chấp nhận cách gõ Kunrei', async () => {
  const g = await openGame({ width: 1000, height: 900 });
  try {
    const p = g.page;
    await p.evaluate(() => { selectStageMode(6, true); start(); });
    await ready(p);
    // một phím sai: bị từ chối, ô nhập giữ nguyên, đếm 1 lỗi, hiện đáp án
    const u0 = await p.evaluate(() => TYPE.cur.unit);
    await p.keyboard.type('1'); // không phải chữ cái: bị lọc, không tính
    assert.equal(await p.evaluate(() => TYPE.miss), 0);
    const bad = await p.evaluate(() => 'xyz'.split('').find(c => !TYPE.cur.acc.some(a => a.startsWith(c))));
    await p.keyboard.type(bad);
    const s = await p.evaluate(() => ({ miss: TYPE.miss, val: $('typeInput').value, hint: $('typeAcc').textContent, wrong: TYPE.cur.wrong }));
    assert.equal(s.miss, 1); assert.equal(s.val, ''); assert.match(s.hint, /đọc là/); assert.equal(s.wrong, true);
    await p.keyboard.type(await p.evaluate(() => TYPE.cur.rom));
    assert.equal(await p.evaluate(u => PROG.u[u] && PROG.u[u].w, u0), 1, 'chữ gõ sai phím phải tính là sai');
    // Kunrei: gõ si/ti/tu/hu/zi cho shi/chi/tsu/fu/ji
    const alt = await p.evaluate(() => {
      const out = [];
      for (const [rom, k] of [['shi', 'si'], ['chi', 'ti'], ['tsu', 'tu'], ['fu', 'hu']]) {
        TYPE.cur = { jp: 'x', rom, unit: 'hira:' + rom, acc: typeAccepted(rom), wrong: false }; TYPE.buf = ''; $('typeInput').value = ''; mode = 'quiz';
        const before = TYPE.glyphs;
        for (const ch of k) { $('typeInput').value += ch; typeHandleInput(); }
        out.push(rom + ':' + (TYPE.glyphs === before + 1));
      }
      return out;
    });
    assert.deepEqual(alt, ['shi:true', 'chi:true', 'tsu:true', 'fu:true']);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('Màn 6: kỷ lục chỉ được ghi đè khi nhanh hơn; gõ lại focus khi bấm ra ngoài', async () => {
  const g = await openGame({ width: 390, height: 844 });
  try {
    const p = g.page;
    await p.evaluate(() => { localStorage.setItem('hira-typing-v1', JSON.stringify({ hira: { cpm: 9999, acc: 100, time: 1 } })); CFG.typeN = 5; selectStageMode(6, true); start(); });
    await ready(p);
    // bấm ra ngoài rồi gõ: ô nhập lấy lại focus
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.press('Shift');
    await p.keyboard.type(await p.evaluate(() => TYPE.cur.rom));
    await playAll(p, { alt: true });
    const r = await p.evaluate(() => ({ desc: $('endDesc').textContent, best: JSON.parse(localStorage.getItem('hira-typing-v1')).hira.cpm, glyphs: TYPE.glyphs, over: document.documentElement.scrollWidth > innerWidth }));
    assert.equal(r.glyphs, 5);
    assert.match(r.desc, /Kỷ lục: 9999/);
    assert.equal(r.best, 9999);
    assert.equal(r.over, false);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
