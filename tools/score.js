// Original music for the game: a tavern tune for the menus and a driving battle theme, written as notes and played by simple synths.
// Run in a browser by make-music.mjs, which saves public/music/*.mp3.
// Notes are [beat, length in beats, midi pitch], one list per bar of four beats.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const CH = { Dm: [50, 53, 57], Bb: [46, 50, 53], F: [41, 45, 48], C: [48, 52, 55], Gm: [43, 46, 50], A: [45, 49, 52] };
const LOBBY = { bpm: 92, chords: 'Dm Bb F C Dm Bb Gm A F C Dm Bb Gm F A A'.split(' '), tune: [
  [[0, 1.5, 69], [1.5, 0.5, 70], [2, 1, 69], [3, 1, 65]], [[0, 2, 70], [2, 1, 74], [3, 1, 72]], [[0, 1.5, 72], [1.5, 0.5, 70], [2, 2, 69]], [[0, 3, 67], [3, 1, 64]],
  [[0, 1.5, 69], [1.5, 0.5, 72], [2, 1, 74], [3, 1, 76]], [[0, 2, 77], [2, 1, 76], [3, 1, 74]], [[0, 1.5, 74], [1.5, 0.5, 72], [2, 1, 70], [3, 1, 67]], [[0, 3, 69], [3, 1, 73]],
  [[0, 2, 72], [2, 1, 77], [3, 1, 76]], [[0, 2, 76], [2, 1, 72], [3, 1, 74]], [[0, 1, 74], [1, 1, 76], [2, 2, 77]], [[0, 1.5, 74], [1.5, 0.5, 72], [2, 2, 70]],
  [[0, 1, 70], [1, 1, 72], [2, 1, 74], [3, 1, 70]], [[0, 2, 69], [2, 1, 72], [3, 1, 69]], [[0, 2, 76], [2, 2, 73]], [[0, 3, 69]]] };
const VERSE = 'Dm Dm Bb C Dm Dm Gm A'.split(' '), THEME = [
  [[0, 1.5, 74], [1.5, 0.5, 76], [2, 1, 77], [3, 1, 76]], [[0, 2, 74], [2, 1, 69], [3, 1, 72]], [[0, 1.5, 74], [1.5, 0.5, 72], [2, 2, 70]], [[0, 1.5, 72], [1.5, 0.5, 74], [2, 2, 76]],
  [[0, 1.5, 77], [1.5, 0.5, 79], [2, 1, 81], [3, 1, 77]], [[0, 2, 74], [2, 2, 77]], [[0, 1, 79], [1, 1, 77], [2, 1, 74], [3, 1, 70]], [[0, 3, 73], [3, 1, 76]]];
const BATTLE = { bpm: 144, chords: [...VERSE, ...VERSE, ...'Bb C Dm Dm Bb C Gm A'.split(' ')], tune: [...Array(8).fill([]), ...THEME,
  [[0, 3, 77], [3, 1, 74]], [[0, 3, 76], [3, 1, 72]], [[0, 2, 74], [2, 2, 81]], [[0, 4, 77]], [[0, 2, 74], [2, 2, 77]], [[0, 2, 79], [2, 2, 76]], [[0, 2, 74], [2, 2, 70]], [[0, 2, 73], [2, 2, 69]]] };
export const SONGS = { lobby: LOBBY, battle: BATTLE };

let noise = null, room = null;
function kit(ac) { // shared noise and a small hall echo
  if (noise?.ac === ac) return; const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = { ac, n };
  const len = Math.floor(ac.sampleRate * 1.5), r = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const e = r.getChannelData(c); for (let i = 0; i < len; i++) e[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; } room = r;
}
// One voice: a filtered oscillator or two with an attack and a fade.
function tone(ac, out, t, len, m, { type = 'triangle', vol = 0.1, attack = 0.005, cut = 3000, fall = 0, spread = 0, vib = 0 }) {
  const g = ac.createGain(), f = ac.createBiquadFilter(), end = t + len; f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); if (fall) f.frequency.exponentialRampToValueAtTime(fall, t + Math.min(len, 0.3));
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack);
  if (attack < 0.02) g.gain.exponentialRampToValueAtTime(0.0001, end); else { g.gain.setValueAtTime(vol, Math.max(t + attack, end - 0.08)); g.gain.linearRampToValueAtTime(0.0001, end + 0.06); }
  for (const s of spread ? [-spread, spread] : [0]) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = s;
    if (vib) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = 5; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vib, t + 0.35); l.connect(a).connect(o.detune); l.start(t); l.stop(end + 0.1); }
    o.connect(f); o.start(t); o.stop(end + 0.1);
  }
  f.connect(g).connect(out);
}
function drum(ac, out, t, from, to, len, vol) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len * 0.5); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); }
function hiss(ac, out, t, len, freq, vol, type = 'bandpass') { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise.n; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len); }

// Queue one eighth note of a song. `wet` is the echo, `hot` the last minute of a match.
export function eighth(ac, dry, wet, name, n, t, hot = false) {
  const song = SONGS[name], bars = song.chords.length, bar = Math.floor(n / 8) % bars, lap = Math.floor(n / 8 / bars), e = n % 8, beat = 60 / song.bpm, c = CH[song.chords[bar]], root = c[0];
  const lead = song.tune[bar].filter(([b]) => Math.floor(b * 2) === e);
  if (name === 'lobby') {
    const pick = [root - (root > 44 ? 12 : 0), c[2], c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[0] + 12, c[2]][e]; // a lute picking through the chord
    for (const o of [dry, wet]) tone(ac, o, t, beat * 1.6, pick, { type: 'triangle', vol: (e ? 0.13 : 0.2) * (o === wet ? 0.5 : 1), cut: 2600, fall: 700 });
    if (!e) for (const m of c) tone(ac, wet, t, beat * 3.9, m + 12, { type: 'sine', vol: 0.045, attack: 0.5, cut: 900, spread: 5 });
    if (lap % 2 === 0 ? bar >= 8 || lap > 0 : true) for (const [, len, m] of lead) for (const o of [dry, wet]) tone(ac, o, t, len * beat * 0.94, m + (lap % 2 ? 12 : 0), { type: 'triangle', vol: o === wet ? 0.07 : 0.085, attack: 0.05, cut: 2200, vib: 9 });
    if (e === 0) drum(ac, dry, t, 120, 62, 0.28, 0.2); if (e === 3 || e === 6) drum(ac, dry, t, 190, 110, 0.13, 0.07); if (e % 2 === 0 && e) hiss(ac, dry, t, 0.05, 6500, 0.028);
    return;
  }
  const half = beat / 4, b = root - (root > 44 ? 12 : 0), chorus = bar >= 16; // two sixteenths per call
  for (const k of e % 2 ? [0, 1] : [0, 1]) if (!(e % 2 === 0 && k === 1)) tone(ac, dry, t + k * half, half * 1.7, b + (e === 7 && k ? 12 : 0), { type: 'sawtooth', vol: k ? 0.12 : 0.17, cut: 900, fall: 180 }); // galloping bass
  if (chorus ? e % 2 === 0 : [0, 3, 6].includes(e)) for (const m of c) for (const o of [dry, wet]) tone(ac, o, t, beat * 0.45, m + 12, { type: 'sawtooth', vol: 0.032, cut: 2400, fall: 600, spread: 8 }); // string stabs
  if (!e && (chorus || bar % 2 === 0)) for (const m of c) tone(ac, wet, t, beat * 3.9, m + 12, { type: 'sawtooth', vol: 0.02, attack: 0.25, cut: 1100, spread: 9 });
  for (const [, len, m] of lead) { tone(ac, dry, t, len * beat * 0.9, m, { type: 'sawtooth', vol: 0.06, attack: 0.03, cut: 2300, spread: 7, vib: 7 }); tone(ac, wet, t, len * beat * 0.9, m, { type: 'square', vol: 0.026, attack: 0.03, cut: 1600 }); if (chorus) tone(ac, wet, t, len * beat * 0.9, m - 12, { type: 'sawtooth', vol: 0.04, attack: 0.03, cut: 1500, spread: 6 }); }
  if (e === 0 || e === 4 || e === 3 && bar % 2 || hot && e % 2 === 0) drum(ac, dry, t, 150, 48, 0.32, 0.5); // war drums
  if (e === 2 || e === 6) { hiss(ac, dry, t, 0.16, 1800, 0.24); hiss(ac, wet, t, 0.12, 2200, 0.1); drum(ac, dry, t, 230, 140, 0.12, 0.16); }
  hiss(ac, dry, t, 0.04, 8000, e % 2 ? 0.035 : 0.055, 'highpass'); if (hot) hiss(ac, dry, t + half, 0.03, 8000, 0.035, 'highpass');
  if (bar % 8 === 7 && e >= 4) for (const k of [0, 1]) drum(ac, dry, t + k * half, 260 - e * 18 - k * 9, 90, 0.18, 0.26); // roll into the next part
  if (bar % 8 === 0 && !e) hiss(ac, wet, t, 1.1, 5200, 0.16, 'highpass');
}


export const hall = (ac, out) => { kit(ac); const v = ac.createConvolver(), g = ac.createGain(); v.buffer = room; g.gain.value = 0.8; v.connect(g).connect(out); return v; };
// Renders `laps` times through a song after one bar and one extra lap of run-up, so the cut has no seam: the echo of the end is already in the start.
export async function render(name, laps, rate = 44100) {
  const step = 30 / SONGS[name].bpm, per = SONGS[name].chords.length * 8, len = laps * per * step, ac = new OfflineAudioContext(2, Math.ceil((len * 2 + 1.2) * rate), rate), wet = hall(ac, ac.destination);
  for (let n = 0; n < per * laps * 2; n++) eighth(ac, ac.destination, wet, name, n % (per * laps), n * step + 0.1);
  const buf = await ac.startRendering(), from = Math.round((len + 0.1 - 0.5) * rate), size = Math.round((len + 1) * rate); return [0, 1].map((c) => buf.getChannelData(c).slice(from, from + size)); // half a second spare on both sides
}
