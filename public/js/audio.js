/* ============================================================================================
   2. BỘ TỔNG HỢP ÂM THANH 8-BIT KIỂU SUPER MARIO (WEB AUDIO API)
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

function playMarioSfx(type) {
  if (!CFG.sfx) return;
  try {
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;

    if (type === 'coin') {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(987.77, now);
      o.frequency.setValueAtTime(1318.51, now + 0.075);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start(now);
      o.stop(now + 0.35);
    } else if (type === 'kick') {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(140, now);
      o.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      g.gain.setValueAtTime(0.13, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start(now);
      o.stop(now + 0.22);
    } else if (type === 'jump') {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(180, now);
      o.frequency.exponentialRampToValueAtTime(620, now + 0.18);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start(now);
      o.stop(now + 0.19);
    } else if (type === 'bad') {
      const notes = [493.88, 698.46, 659.25, 587.33, 523.25];
      notes.forEach((f, idx) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, now + idx * 0.065);
        g.gain.setValueAtTime(0.12, now + idx * 0.065);
        g.gain.exponentialRampToValueAtTime(0.001, now + (idx + 1) * 0.065);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(now + idx * 0.065);
        o.stop(now + (idx + 1) * 0.065);
      });
    } else if (type === 'win') {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const durs = [0.1, 0.1, 0.1, 0.18, 0.12, 0.35];
      let t = now;
      notes.forEach((f, idx) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.1, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + durs[idx]);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(t);
        o.stop(t + durs[idx]);
        t += durs[idx];
      });
    } else if (type === 'select') {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(660, now);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start(now);
      o.stop(now + 0.07);
    }
  } catch (e) {}
}
