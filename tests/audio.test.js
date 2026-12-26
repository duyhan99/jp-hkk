const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { openGame, ROOT } = require('./helpers');

const KINDS = ['k_mean', 'k_read', 'k_listen', 'r1', 'ls', 'rn', 'r3', 'r5', 'm2_read_syllable', 'm2_read_word', 'm2_listen_word'];

test('manifest: mọi file mp3 có thật, đủ ghi công', () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', 'manifest.json'), 'utf8'));
  assert.equal(m.voice, 'VOICEVOX:四国めたん');
  const files = new Set(Object.values(m.files));
  assert.ok(files.size > 300);
  for (const f of files) assert.ok(fs.existsSync(path.join(ROOT, 'audio', f)), 'thiếu file ' + f);
  // Katakana dùng chung file với Hiragana
  assert.equal(m.files['ア'], m.files['あ']);
  assert.equal(m.files['キャ'], m.files['きゃ']);
});

test('mọi câu game có thể đọc đều có sẵn giọng thu (không rơi về giọng trình duyệt)', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    await p.waitForFunction(() => VOICE.ready);
    const miss = await p.evaluate(kinds => {
      const bad = new Set();
      CFG.m3_levels = [5, 4]; CFG.m3_groups = Object.keys(KANJI_GROUPS); // Màn 3: cả Kanji N5 và N4
      for (const sc of ['hira', 'kata', 'mix']) {
        CFG.script = sc;
        for (const st of [1, 2, 3]) {
          CFG.stageMode = st;
          try { start(); } catch (e) {}
          for (const k of kinds) for (let i = 0; i < 150; i++) { const q = mk(k); if (q && q.say && !voicePlaylist(q.say)) bad.add(k + ':' + q.say); }
        }
      }
      return [...bad];
    }, KINDS);
    assert.deepEqual(miss, []);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('say(): chữ đơn phát 1 file, cụm ghép từ âm tiết, tắt giọng thu thì dùng giọng trình duyệt', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    await p.waitForFunction(() => VOICE.ready);
    const r = await p.evaluate(async () => {
      const played = [], spoken = [];
      window.Audio = function (src) { this.src = src; this.play = () => { played.push(src); setTimeout(() => this.onended && this.onended(), 5); return Promise.resolve(); }; this.pause = () => {}; };
      window.speechSynthesis.speak = u => spoken.push(u.text);
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const until = async (n, ms = 4000) => { const t0 = performance.now(); while (played.length < n && performance.now() - t0 < ms) await wait(10); };
      const out = {};
      say('あ'); await until(1); out.one = played.splice(0);
      say('アイウ'); await until(3); await wait(100); out.seq = played.splice(0);
      say('きゃ'); await until(1); await wait(100); out.yoon = played.splice(0);
      say('zzz'); await wait(40); out.unknown = { played: played.splice(0), spoken: spoken.splice(0) };
      CFG.voice = false; say('あ'); await wait(40); out.off = { played: played.splice(0), spoken: spoken.splice(0) };
      CFG.voice = true; CFG.rate = 1.2; say('あ'); await wait(40); out.manifest = VOICE.files['あ'];
      return out;
    });
    assert.equal(r.one.length, 1); assert.match(r.one[0], /^audio\/[0-9a-f]{10}\.mp3$/);
    assert.equal(r.seq.length, 3);
    assert.equal(r.yoon.length, 1);
    assert.deepEqual(r.unknown.played, []); assert.deepEqual(r.unknown.spoken, ['zzz']);
    assert.deepEqual(r.off.played, []); assert.deepEqual(r.off.spoken, ['あ']);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('âm thanh được lưu sẵn để chơi offline (có trong danh sách precache của sw.js)', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', 'manifest.json'), 'utf8'));
  assert.ok(sw.includes('audio/manifest.json'));
  for (const f of new Set(Object.values(m.files))) assert.ok(sw.includes('audio/' + f), 'sw.js thiếu ' + f);
});

test('màn kéo thả: giọng các chữ trong vòng được nạp sẵn, thả đúng là phát ngay; đổi tốc độ vẫn đọc được', async () => {
  const g = await openGame();
  try {
    const p = g.page;
    await p.waitForFunction(() => VOICE.ready);
    await p.evaluate(() => { selectStageMode(5, true); });
    await p.click('body', { position: { x: 5, y: 5 } }); // thao tác thật để trình duyệt cho phát tiếng
    await p.evaluate(() => { window.__made = 0; const A = window.Audio; window.Audio = function (s) { window.__made++; return new A(s); }; start(); });
    await p.waitForFunction(() => mode === 'quiz' && MATCH.pairs.every(it => voicePlaylist(it.jp).every(f => (voiceWarm.get(f) || {}).buf)) && audioCtx.state === 'running');
    const r = await p.evaluate(() => {
      let at = -1; const s0 = AudioBufferSourceNode.prototype.start;
      const t0 = performance.now();
      AudioBufferSourceNode.prototype.start = function (...a) { at = performance.now() - t0; return s0.apply(this, a); };
      const it = MATCH.pairs[0]; matchAttempt(it, it);
      AudioBufferSourceNode.prototype.start = s0;
      const web = { started: at >= 0, made: window.__made, size: voiceWarm.size };
      CFG.rate = 1; const n = MATCH.pairs[1]; voicePreload(n.jp); const el = voiceWarm.get(voicePlaylist(n.jp)[0]).el; say(n.jp);
      return { web, reused: VOICE.cur === el, rate: el.playbackRate };
    });
    assert.deepEqual([r.web.started, r.web.made], [true, 0]); // phát trong cùng lượt xử lý, không tạo thẻ Audio mới
    assert.ok(r.web.size <= 60);
    assert.equal(r.reused, true); assert.ok(r.rate > 1.3);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
