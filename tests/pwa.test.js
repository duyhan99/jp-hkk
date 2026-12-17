// PWA: manifest, icon, service worker precache và chạy offline
const test = require('node:test'), assert = require('node:assert/strict');
const { openGame } = require('./helpers');

// sw.js và font là file sinh ra khi build; `npm test` (pretest) đã dựng sẵn trước khi chạy các test song song.

test('manifest hợp lệ và mọi icon tải được', async () => {
  const g = await openGame();
  try {
    const r = await g.page.evaluate(async () => {
      const href = document.querySelector('link[rel=manifest]').href;
      const m = await (await fetch(href)).json();
      const icons = await Promise.all(m.icons.map(async i => {
        const res = await fetch(new URL(i.src, href));
        return { src: i.src, ok: res.ok, type: res.headers.get('content-type'), purpose: i.purpose };
      }));
      return { m, icons, themeColor: document.querySelector('meta[name=theme-color]').content };
    });
    assert.equal(r.m.display, 'standalone');
    assert.equal(r.m.start_url, './');
    assert.ok(r.m.name && r.m.short_name);
    assert.ok(r.icons.some(i => i.purpose === 'maskable'), 'thiếu icon maskable');
    assert.ok(r.icons.every(i => i.ok && i.type === 'image/png'), JSON.stringify(r.icons));
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('service worker lưu sẵn toàn bộ game và chơi được khi mất mạng', { timeout: 60000 }, async () => {
  const g = await openGame();
  try {
    const p = g.page;
    await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 });
    const cached = await p.evaluate(async () => {
      const keys = await caches.keys();
      const c = await caches.open(keys[0]);
      return (await c.keys()).length;
    });
    assert.ok(cached >= 90, `chỉ lưu sẵn ${cached} mục`);

    await p.context().setOffline(true);
    await p.reload();
    await p.waitForFunction(() => typeof start === 'function');
    await p.evaluate(() => { selectStageMode(2); start(); });
    await p.waitForFunction(() => document.querySelectorAll('#opts button:not([disabled])').length === 4);
    const info = await p.evaluate(async () => {
      await document.fonts.ready;
      return {
        title: document.title,
        css: [...document.styleSheets].length >= 3,
        bakedBg: stage2BakedReady(),
        fontsLoaded: [...document.fonts].filter(f => f.status === 'loaded').length
      };
    });
    assert.ok(info.title.includes('Kana'));
    assert.ok(info.css);
    assert.ok(info.bakedBg, 'ảnh nền offline chưa sẵn');
    assert.ok(info.fontsLoaded > 0, 'font tự host chưa nạp offline');
    assert.deepEqual(g.errors.filter(e => !/Failed to load resource|net::ERR/.test(e)), []);
  } finally { await g.close(); }
});
