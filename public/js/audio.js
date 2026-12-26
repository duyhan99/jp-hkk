/* ============================================================================================
   2. HIỆU ỨNG ÂM THANH: GÕ GỖ & CHUÔNG NHỎ (tự soạn, tổng hợp bằng WEB AUDIO API)
   ============================================================================================ */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Một nốt: tần số f (trượt tới f2 nếu có), bắt đầu sau at giây, tắt dần trong dur giây
function sfxTone(f, at, dur, vol, type = 'sine', f2 = 0) {
  const t = audioCtx.currentTime + at, o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * .6);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + .004);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur + .01);
}
// Chuông: âm gốc cùng một họa âm lệch cho ra tiếng kim loại; gõ gỗ: âm rất ngắn, tụt cao độ
const sfxBell = (f, at, vol = .14, dur = .5) => { sfxTone(f, at, dur, vol); sfxTone(f * 2.76, at, dur * .45, vol * .3); };
const sfxWood = (f, at, vol = .24) => { sfxTone(f, at, .07, vol, 'triangle', f * .7); sfxTone(f * 2.4, at, .025, vol * .35); };
const SFX = {
  coin: () => sfxBell(1174.66, 0),
  kick: () => { sfxWood(520, 0); sfxWood(780, .07); },
  jump: () => sfxTone(294, 0, .14, .13, 'triangle', 392),
  bad: () => { sfxWood(233, 0, .3); sfxWood(175, .16, .32); },
  win: () => { [587.33, 659.25, 880, 987.77].forEach((f, k) => { sfxWood(f / 2, k * .13, .16); sfxBell(f, k * .13, .1, .4); }); sfxBell(1174.66, .56, .12, .9); sfxBell(880, .56, .08, .9); },
  select: () => sfxWood(880, 0, .16),
};
function playSfx(type) {
  if (!CFG.sfx) return;
  try {
    ensureAudio();
    if (audioCtx && SFX[type]) SFX[type]();
  } catch (e) {}
}
