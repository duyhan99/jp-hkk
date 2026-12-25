/* Thu thập mọi thứ game có thể đọc to (cur.say) rồi phân loại, để tools/gen-audio.py tạo file mp3.
   Chạy: node tools/collect-say.js > tools/audio-texts.json
   - units: âm tiết đơn (viết bằng Hiragana; Katakana dùng chung file với Hiragana tương ứng)
   - words: từ thật (Kanji, từ Màn 2), giữ nguyên chữ viết
   - vocab: từ vựng theo chủ đề [chữ viết, cách đọc]; đọc theo chữ viết để đúng trọng âm (花 khác 鼻)
   Cụm 2–5 chữ ngẫu nhiên (r3/r5/rn) KHÔNG thu âm: trình duyệt ghép từ các âm tiết đơn. */
const { openGame } = require('../tests/helpers');
(async () => {
  const g = await openGame();
  const raw = await g.page.evaluate(() => {
    const out = {}, kinds = ['k_mean', 'k_read', 'k_listen', 'r1', 'ls', 'rn', 'r3', 'r5', 'm2_read_syllable', 'm2_read_word', 'm2_listen_word'];
    CFG.m3_levels = [5, 4]; // Màn 3: thu cả Kanji N5 và N4
    CFG.m3_groups = Object.keys(KANJI_GROUPS);
    for (const sc of ['hira', 'kata', 'mix']) {
      CFG.script = sc;
      for (const st of [1, 2, 3]) {
        CFG.stageMode = st;
        try { start(); } catch (e) {}
        for (const k of kinds) for (let i = 0; i < 400; i++) { try { const q = mk(k); if (q && q.say) (out[k] || (out[k] = new Set())).add(q.say); } catch (e) {} }
      }
    }
    return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v]]));
  });
  const vocab = await g.page.evaluate(() => VOCAB_ALL.map(w => [w.jp, w.kana]));
  await g.close();
  const toHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const isUnit = s => /^[぀-ゟ゠-ヿ][ゃゅょャュョ]?$/.test(s) && s !== 'ー';
  const units = new Set(), words = new Set();
  for (const [k, list] of Object.entries(raw)) {
    for (const s of list) {
      if (['rn', 'r3', 'r5'].includes(k)) { for (const m of s.match(/[぀-ゟ゠-ヿ][ゃゅょャュョ]?/g) || []) units.add(toHira(m)); }
      else if (['r1', 'ls'].includes(k) || (k === 'm2_read_syllable' && isUnit(s))) units.add(toHira(s));
      else words.add(s);
    }
  }
  console.log(JSON.stringify({ units: [...units].sort(), words: [...words].sort(), vocab }, null, 1));
})();
