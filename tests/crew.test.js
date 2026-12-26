const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

test('đội thám tử: đổi nhân vật cũ, 4 nét mặt khác nhau, không còn tên hay ảnh nhân vật cũ', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    for (const [old, now] of [['chiikawa', 'poko'], ['hachiware', 'hari'], ['usagi', 'kitsu'], ['calcifer', 'kamo'], ['haru', 'kamo'], ['xyz', 'poko'], ['kitsu', 'kitsu']]) {
      await p.evaluate(c => { CFG.char = c; CFG.rate = 1.1; savec(); }, old);
      await p.reload(); await p.waitForFunction(() => typeof start === 'function');
      assert.deepEqual(await p.evaluate(() => [CFG.char, CFG.rate, document.querySelector('.char-card.selected').dataset.char]), [now, 1.1, now]);
    }
    const kinds = await p.evaluate(() => Object.keys(CHAR_INFO).map(n => {
      const shot = (h, c2, t) => { hit = h; coinPulse = c2; T = t; const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 160; drawSelectedCharRaw(cv2.getContext('2d'), n, 80, 140, false, false, 1, false); return cv2.toDataURL(); };
      const set = new Set([shot(0, 0, 0), shot(1, 0, 0), shot(0, 1, 0), shot(0, 0, 3.55)]); hit = coinPulse = 0;
      return set.size;
    }));
    assert.deepEqual(kinds, [4, 4, 4, 4]);
    const text = await p.evaluate(() => document.documentElement.outerHTML);
    assert.doesNotMatch(text, /chiikawa|hachiware|usagi|calcifer|shisa|ちいかわ|シーサー/i);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('trang chủ trên điện thoại: không thẻ nào tràn mép', async () => {
  await Promise.all([[360, 740], [375, 667], [390, 844], [844, 390]].map(async ([w, h]) => {
    const g = await openGame({ width: w, height: h });
    try {
      // chữ to hơn 15%: bù cho font emoji và font hệ thống rộng hẹp khác nhau giữa các máy
      const bad = await g.page.evaluate(() => {
        document.head.insertAdjacentHTML('beforeend', '<style>.daily-streak { font-size: 1.15rem !important } .daily-goal, .daily-actions .mario-btn { font-size: .95rem !important }</style>');
        DAILY.coins = 123456; const t = dayNum(); for (let k = 0; k < 120; k++) DAILY.days[t - k] = 20; renderDaily(); // số dài nhất hợp lý
        const card = $('dailyCard').getBoundingClientRect();
        return [...document.querySelectorAll('#dailyCard *')].filter(e => !e.classList.contains('sr-only') && e.getBoundingClientRect().right > card.right - 4).map(e => e.className || e.id);
      });
      assert.deepEqual(bad, [], `${w}x${h}`);
    } finally { await g.close(); }
  }));
});

test('băng trộm và dấu vết: mỗi loại một hình, đổi hình theo diễn biến, đủ âm thanh, không còn tên cũ', async () => {
  const g = await openGame();
  try {
    const r = await g.page.evaluate(async () => {
      const snap = fn => { const c = document.createElement('canvas'); c.width = c.height = 200; T = 1; fn(c.getContext('2d')); return c.toDataURL(); };
      const thieves = THIEF_TYPES.flatMap(t => [snap(x => drawVeggieThief(x, 100, 150, t)), snap(x => drawVeggieThief(x, 100, 150, t, 0, 1)), snap(x => drawVeggieThief(x, 80, 180, t, .05))]);
      const clues = CLUE_TYPES.flatMap(t => [snap(x => drawClue(x, 100, 150, t)), snap(x => drawClue(x, 100, 150, t, true))]);
      const real = ensureAudio, peaks = {}; ensureAudio = () => {};
      for (const k of ['coin', 'kick', 'jump', 'bad', 'win', 'select']) {
        audioCtx = new OfflineAudioContext(1, 44100, 44100); playSfx(k);
        peaks[k] = (await audioCtx.startRendering()).getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
      }
      audioCtx = null; ensureAudio = real;
      CFG.stageMode = 1; REVIEW = null; start();
      const used = new Set(ev.map(e => e.clue)); $('homeBtn').click();
      return { shapes: new Set([...thieves, ...clues]).size, total: thieves.length + clues.length, peaks: Object.values(peaks), used: [...used].every(c => CLUE_TYPES.includes(c)) && used.size === CLUE_TYPES.length,
        src: [drawVeggieThief, drawClue, start, playSfx].map(String).join('') };
    });
    assert.equal(r.shapes, r.total);
    assert.ok(r.peaks.every(v => v > .05 && v < .9), 'âm lượng: ' + r.peaks);
    assert.ok(r.used);
    assert.doesNotMatch(r.src, /goomba|koopa|mario/i);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
