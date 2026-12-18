const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

// Đáp án romaji dài ở màn ~1064 px (laptop) không được xuống dòng giữa từ; đáp án ngắn vẫn 4 cột
async function askWith(p, opts) {
  return p.evaluate(o => {
    CFG.stageMode = 1; start();
    const e = ev[i];
    const orig = mk;
    window.mk = () => ({ pr: '', big: 'くきえつち', opts: o, ans: o[0], say: 'くきえつち' });
    ask();
    window.mk = orig;
    const cols = getComputedStyle($('opts')).gridTemplateColumns.split(' ').length;
    const heights = [...document.querySelectorAll('#opts .jp-text')].map(el => Math.round(el.getBoundingClientRect().height));
    return { cols, heights, over: document.documentElement.scrollWidth > innerWidth };
  }, opts);
}

test('đáp án romaji dài: 2 cột, mỗi đáp án một dòng ở màn 1064 px', async () => {
  const g = await openGame({ width: 1064, height: 900 });
  try {
    const r = await askWith(g.page, ['ku-ki-ku-tsu-chi', 'ku-ki-e-tsu-chi', 'ku-e-e-tsu-chi', 'ku-ki-e-i-chi']);
    assert.equal(r.cols, 2);
    assert.ok(Math.max(...r.heights) <= 28, 'đáp án bị xuống dòng: ' + r.heights);
    assert.equal(r.over, false, 'trang bị tràn ngang');
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('đáp án ngắn: 4 cột từ màn rộng, 2 cột ở điện thoại, không tràn ngang', async () => {
  for (const [w, cols] of [[1064, 4], [390, 2]]) {
    const g = await openGame({ width: w, height: 800 });
    try {
      const r = await askWith(g.page, ['あ', 'い', 'う', 'え']);
      assert.equal(r.cols, cols, `rộng ${w}px`);
      assert.equal(r.over, false, `tràn ngang ở ${w}px`);
    } finally { await g.close(); }
  }
});

test('biển báo "Gần đến chợ" nằm trọn trong khung, kể cả khi cột ở sát mép', async () => {
  const g = await openGame({ width: 1000, height: 600 });
  try {
    const bad = await g.page.evaluate(() => {
      const out = [];
      for (const x of [20, 440, LOGICAL_W - 20]) {
        const c = document.createElement('canvas'); c.width = LOGICAL_W; c.height = 200;
        const ctx = c.getContext('2d');
        drawStage1NearMarketDecor(ctx, x, 180, true);
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        let l = c.width, r = 0;
        for (let y = 58; y < 90; y++) for (let xx = 0; xx < c.width; xx++) if (d[(y * c.width + xx) * 4 + 3]) { l = Math.min(l, xx); r = Math.max(r, xx); }
        if (l < 2 || r > c.width - 3) out.push(`x=${x}: ${l}..${r}`);
      }
      return out;
    });
    assert.deepEqual(bad, [], 'biển bị cắt mép');
  } finally { await g.close(); }
});
