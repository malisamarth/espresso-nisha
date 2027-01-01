// Café music, played live by the browser: soft electric piano, bass, a wandering tune and a brush.
// Change the chords, speed or instruments in MOODS. Notes are MIDI numbers (60 is middle C).
window.Music = (() => {
  const MOODS = {
    day: { bpm: 84, brush: 1, tune: .62, tone: 2400, scale: [65, 67, 69, 72, 74, 77, 79, 81], chords: [[41, 57, 60, 64, 67], [45, 55, 60, 64, 67], [46, 57, 60, 62, 65], [48, 55, 58, 62, 65], [50, 57, 60, 65, 69], [43, 53, 58, 62, 65], [48, 58, 62, 64, 67], [41, 57, 60, 64, 67]] },
    eve: { bpm: 64, brush: 0, tune: .42, tone: 1700, scale: [62, 65, 67, 69, 72, 74, 77], chords: [[38, 53, 57, 60, 64], [46, 53, 57, 60, 62], [43, 53, 58, 62, 65], [45, 55, 60, 64, 67], [46, 53, 57, 60, 62], [41, 57, 60, 64, 67], [43, 53, 58, 62, 65], [48, 53, 58, 62, 67]] },
    club: { bpm: 72, brush: .6, tune: .5, tone: 1900, scale: [65, 67, 70, 72, 74, 77, 79], chords: [[46, 57, 60, 62, 65], [43, 53, 58, 62, 65], [39, 55, 58, 62, 65], [41, 55, 58, 60, 63], [50, 53, 57, 60, 65], [43, 53, 58, 62, 65], [48, 55, 58, 62, 63], [41, 55, 58, 60, 63]] },
  };
  const LEVEL = 1, hz = n => 440 * 2 ** ((n - 69) / 12);
  let ctx, bus, mood = 'eve', on = true, next = 0, bar = 0, tunes = [], timer;

  // Everything runs through a warm filter with a quiet echo.
  function rig(c) {
    const input = c.createGain(), tone = c.createBiquadFilter(), echo = c.createDelay(1), back = c.createGain(), out = c.createGain();
    tone.type = 'lowpass'; tone.frequency.value = 2000; echo.delayTime.value = .36; back.gain.value = .24;
    input.connect(tone); tone.connect(out); tone.connect(echo); echo.connect(back); back.connect(echo); back.connect(out); out.connect(c.destination);
    const noise = c.createBuffer(1, c.sampleRate * .2, c.sampleRate), d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return { c, input, tone, out, noise };
  }
  function note(b, n, t, len, vol, type = 'sine') {
    const g = b.c.createGain(); g.connect(b.input);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .018); g.gain.exponentialRampToValueAtTime(.0004, t + len);
    for (const [mult, type2, v] of [[1, type, 1], [2, 'sine', .16]]) {
      const o = b.c.createOscillator(), og = b.c.createGain(); o.type = type2; o.frequency.value = hz(n) * mult; o.detune.value = Math.random() * 6 - 3; og.gain.value = v;
      o.connect(og).connect(g); o.start(t); o.stop(t + len + .05);
    }
  }
  function brush(b, t, vol) {
    const s = b.c.createBufferSource(), f = b.c.createBiquadFilter(), g = b.c.createGain(); s.buffer = b.noise; f.type = 'bandpass'; f.frequency.value = 3800; f.Q.value = .6;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.0004, t + .17); s.connect(f).connect(g).connect(b.out); s.start(t);
  }
  // A two-bar tune of eighth notes that mostly moves by step. null is a rest.
  function phrase(m) {
    let i = 2 + Math.random() * 3 | 0;
    return Array.from({ length: 16 }, (_, k) => { i = Math.max(0, Math.min(m.scale.length - 1, i + (Math.random() * 3 | 0) - 1 + (Math.random() < .12 ? 2 : 0))); return Math.random() < m.tune * (k % 2 ? .55 : .9) ? i : null; });
  }
  function playBar(b, t, name, n) {
    const m = MOODS[name], beat = 60 / m.bpm, k = n % 8, c = m.chords[k], at = e => t + beat * ((e >> 1) + (e % 2 ? .6 : 0)); // gently swung
    b.tone.frequency.setTargetAtTime(m.tone, t, .5);
    if (k === 0 || tunes.mood !== name) { tunes = [phrase(m), phrase(m)]; tunes.mood = name; } // a new pair of tunes each time round
    c.slice(1).forEach((x, i) => { note(b, x, t + i * .022, beat * 3.6, .05); if (n % 2) note(b, x, at(5) + i * .012, beat * 1.4, .026); });
    note(b, c[0], t, beat * 1.9, .12, 'triangle'); note(b, c[0] + (k % 2 ? 12 : 7), at(4), beat * 1.7, .075, 'triangle');
    const p = tunes[k === 4 || k === 5 ? 1 : 0].slice(k % 2 * 8, k % 2 * 8 + 8); // tune pattern: A A B A
    p.forEach((i, e) => { if (i != null) note(b, m.scale[i], at(e) + Math.random() * .015, beat * 1.5, .06 + Math.random() * .02); });
    if (m.brush) for (const e of [2, 3, 6]) brush(b, at(e), (e === 3 ? .010 : .022) * m.brush);
    return beat * 4;
  }
  function tick() {
    if (!on || !ctx || ctx.state !== 'running') return;
    if (next < ctx.currentTime) next = ctx.currentTime + .12;
    while (next < ctx.currentTime + .7) next += playBar(bus, next, mood, bar++);
  }
  const fade = (v, s) => bus && (bus.out.gain.cancelScheduledValues(ctx.currentTime), bus.out.gain.setTargetAtTime(v, ctx.currentTime, s));
  return {
    // Browsers only allow sound after a tap, so the game calls this from one.
    start(c) { if (!ctx) { ctx = c; bus = rig(c); bus.out.gain.value = 0; fade(on ? LEVEL : 0, .8); timer = setInterval(tick, 200); } tick(); },
    set(v) { if (on === v) return; on = v; fade(v ? LEVEL : 0, v ? .5 : .15); tick(); },
    mood(m) { if (MOODS[m]) mood = m; },
    get state() { return { on, mood, bar, ctx: ctx?.state }; },
    // For checking loudness: renders some bars without playing them.
    async render(name, bars = 8) { const c = new OfflineAudioContext(1, 44100 * Math.ceil(bars * 240 / MOODS[name].bpm + 2), 44100), b = rig(c); b.out.gain.value = LEVEL; let t = .1; for (let i = 0; i < bars; i++) t += playBar(b, t, name, i); tunes = []; return (await c.startRendering()).getChannelData(0); },
  };
})();
