const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

// Mỗi cỡ máy: nút Chơi luôn thấy ở trang chủ; cả 6 màn và bảng kết quả vừa khít màn hình, không phải cuộn
for (const [w, h] of [[390, 844], [375, 667], [844, 390], [667, 375]]) {
  test(`điện thoại ${w}x${h}: nút Chơi ghim đáy, 6 màn vừa màn hình, HUD đọc được`, async () => {
    const g = await openGame({ width: w, height: h });
    try {
      const p = g.page;
      const go = await p.evaluate(() => { const r = $('go').getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; });
      assert.ok(go.top > 0 && go.bottom <= h, `nút Chơi ngoài màn hình: ${JSON.stringify(go)}`);
      for (const st of [1, 2, 3, 4, 5, 6]) {
        await p.evaluate(n => { selectStageMode(n, true); start(); window.__SPEED = 10; }, st);
        await p.waitForFunction(() => mode === 'quiz', null, { timeout: 10000 });
        const r = await p.evaluate(() => {
          window.__SPEED = 1; updateDomHud();
          const box = $('p').getBoundingClientRect();
          return { sh: document.documentElement.scrollHeight, over: document.documentElement.scrollWidth > innerWidth, top: box.top, bottom: box.bottom, hdr: $('topHdr').getBoundingClientRect().bottom,
            hud: parseFloat(getComputedStyle($('hudLeft')).fontSize), txt: $('hudLeft').textContent + $('hudCount').textContent, view: [COMPACT.left, COMPACT.right], rainX: RAIN.x };
        });
        assert.ok(r.sh <= h, `Màn ${st} phải cuộn: ${r.sh} > ${h}`);
        assert.ok(r.bottom <= h && r.top >= r.hdr - 1, `Màn ${st}: khung câu hỏi ${r.top}-${r.bottom}`);
        assert.equal(r.over, false);
        assert.ok(r.hud >= 12); assert.match(r.txt, /🪙 0/); assert.match(r.txt, /1\//);
        // nhân vật (Màn 1: x=210, màn khác: 262, rộng khoảng 100) luôn nằm trong phần cảnh nhìn thấy
        assert.ok(r.view[0] <= (st === 1 ? 210 : 262) - 50 && r.view[1] > 600, `Màn ${st} cắt mất nhân vật: ${r.view}`);
        if (st === 4) assert.ok(r.rainX >= r.view[0] + 50 && r.rainX <= r.view[1] - 50, 'giọt mưa rơi sát mép bị cắt');
      }
      await p.evaluate(() => { selectStageMode(1, true); start(); end(true); });
      const e = await p.evaluate(() => ({ sh: document.documentElement.scrollHeight, top: $('p').getBoundingClientRect().top, hdr: $('topHdr').getBoundingClientRect().bottom, view: COMPACT.right - COMPACT.left }));
      assert.ok(e.sh <= h, `bảng kết quả phải cuộn: ${e.sh}`); assert.ok(e.top >= e.hdr - 1, 'bảng kết quả đè lên header');
      assert.ok(Math.round(e.view) >= 879, 'lúc thắng phải thấy toàn cảnh');
      assert.deepEqual(g.errors, []);
    } finally { await g.close(); }
  });
}

test('máy tính vẫn dùng HUD trên canvas; đổi cỡ cửa sổ qua lại không kẹt kiểu điện thoại', async () => {
  const g = await openGame({ width: 1280, height: 800 });
  try {
    const p = g.page;
    await p.evaluate(() => { selectStageMode(2, true); start(); });
    const get = () => p.evaluate(() => ({ on: COMPACT.on, hud: getComputedStyle($('hud')).display, tf: $('cv').style.transform, cw: $('cv').offsetWidth, bw: $('stageBox').clientWidth }));
    const a = await get();
    assert.equal(a.on, false); assert.equal(a.hud, 'none');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForFunction(() => COMPACT.on);
    assert.equal((await get()).hud, 'grid');
    await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForFunction(() => !COMPACT.on);
    assert.deepEqual(await get(), a);
  } finally { await g.close(); }
});

test('Kanji có nghĩa dài hoặc nhiều âm đọc vẫn vừa màn hình nhỏ (quét toàn bộ chữ)', async () => {
  await Promise.all([[375, 667], [667, 375]].map(async ([w, h]) => {
    const g = await openGame({ width: w, height: h });
    try {
      const bad = await g.page.evaluate(() => {
        selectStageMode(3, true); start(); running = false; mode = 'quiz';
        const label = k => `${k.hv} · ${k.mean}`, orig = mk, out = [];
        const byLen = [...KANJI_ALL].sort((a, b) => label(b).length - label(a).length);
        KANJI_ALL.forEach((k, n) => { // mỗi chữ đi kèm 3 đáp án thuộc nhóm dài nhất
          const opts = [label(k), ...[0, 1, 2].map(j => label(byLen[(n + j) % 12]))];
          window.mk = () => ({ pr: '', big: k.k, opts, ans: opts[0], say: '', read: { kind: 'char', on: k.on, kun: k.kun } });
          ask();
          const b = Math.round($('p').getBoundingClientRect().bottom);
          if (b > innerHeight || document.documentElement.scrollWidth > innerWidth) out.push(k.k + ':' + b);
        });
        window.mk = orig;
        return out;
      });
      assert.deepEqual(bad, [], `${w}x${h}`);
    } finally { await g.close(); }
  }));
});
