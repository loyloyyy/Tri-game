// Soft background music generated with Web Audio (no audio files).
// A slow, warm chord loop with an occasional gentle melody note.
const CHORDS = [
  [48, 55, 59, 64], // Cmaj7
  [45, 52, 55, 60], // Am7
  [41, 48, 52, 57], // Fmaj7
  [43, 50, 53, 59]  // G7sus feel
];
const SCALE = [72, 74, 76, 79, 81, 84]; // C major pentatonic, upper octave
const BEAT = 60 / 66; // seconds per beat

const hz = m => 440 * 2 ** ((m - 69) / 12);

export const music = {
  ctx: null, out: null, on: false, vol: 0.4, timer: null, next: 0, bar: 0,

  ensure() {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.out = this.ctx.createGain(); this.out.gain.value = 0;
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
      this.out.connect(lp); lp.connect(this.ctx.destination);
      return true;
    } catch (e) { return false; }
  },

  // Call from a click or key handler: browsers only allow audio after a gesture.
  start(vol) {
    if (vol != null) this.vol = vol;
    if (!this.ensure()) return;
    this.ctx.resume?.().catch(() => { });
    if (this.on) { this.setVolume(this.vol); return; }
    this.on = true;
    this.next = this.ctx.currentTime + 0.1; this.bar = 0;
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setTargetAtTime(this.vol * 0.22, this.ctx.currentTime, 0.8);
    this.timer = setInterval(() => this.schedule(), 250);
    this.schedule();
  },

  stop() {
    if (!this.ctx || !this.on) return;
    this.on = false; clearInterval(this.timer);
    this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
  },

  setVolume(v) {
    this.vol = v;
    if (this.ctx && this.on) this.out.gain.setTargetAtTime(v * 0.22, this.ctx.currentTime, 0.2);
  },

  tone(freq, t, dur, type, gain, attack) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.out);
    o.start(t); o.stop(t + dur + 0.05);
  },

  schedule() {
    const c = this.ctx;
    while (this.next < c.currentTime + 1.2) {
      const t = this.next, chord = CHORDS[this.bar % CHORDS.length];
      const barLen = BEAT * 4;
      // Pad: soft sustained chord
      chord.forEach((m, i) => this.tone(hz(m), t, barLen * 1.05, i ? 'sine' : 'triangle', i ? 0.16 : 0.22, 0.6));
      // Gentle arpeggio on beats 2 and 4
      this.tone(hz(chord[2] + 12), t + BEAT, BEAT * 1.6, 'sine', 0.08, 0.02);
      this.tone(hz(chord[3] + 12), t + BEAT * 3, BEAT * 1.6, 'sine', 0.08, 0.02);
      // Sparse melody
      if (this.bar % 2 === 0 || Math.random() < 0.4) {
        const n = SCALE[Math.floor(Math.random() * SCALE.length)];
        this.tone(hz(n), t + BEAT * (Math.random() < 0.5 ? 0.5 : 2.5), BEAT * 2, 'triangle', 0.07, 0.03);
      }
      this.next += barLen; this.bar++;
    }
  }
};
