// Plays the two music loops made by tools/make-music.mjs.
const LOOPS = { lobby: 32 * 4 * 60 / 92, battle: 24 * 4 * 60 / 144 }, SPARE = 0.25; // seconds in one loop; the files have half a second extra on both sides
const got = {}; let now = null, level = null, volume = 0.5, wanted = '';
const loud = () => 0.9 * volume ** 1.6;
export const fetchSong = (ac, name) => (got[name] ??= fetch(`/music/${name}.mp3`).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).catch(() => { delete got[name]; return null; }));
export function setVolume(v) { volume = v; if (level) { const t = level.context.currentTime; level.gain.cancelScheduledValues(t); level.gain.setTargetAtTime(document.hidden ? 0 : loud(), t, 0.05); } }
export function dip(t, secs) { if (level && !document.hidden) { level.gain.cancelScheduledValues(t); level.gain.setTargetAtTime(loud() * 0.45, t, 0.05); level.gain.setTargetAtTime(loud(), t + secs, 0.3); } } // make room for the announcer
export const heat = (on) => { if (now && now.hot !== on) { now.hot = on; now.src.playbackRate.setTargetAtTime(on ? 1.07 : 1, now.src.context.currentTime, 0.4); } }; // the last minute runs faster
// Switch songs with a short crossfade. An empty name stops the music.
export async function play(ac, name) {
  if (wanted === name) return; wanted = name;
  if (!level) { level = ac.createGain(); level.gain.value = loud(); level.connect(ac.destination); document.addEventListener('visibilitychange', () => setVolume(volume)); }
  if (now) { const { src, out } = now, t = ac.currentTime; now = null; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.25); src.stop(t + 1.5); }
  if (!name) return;
  const buffer = await fetchSong(ac, name); if (!buffer || wanted !== name || now) { if (!buffer && wanted === name) wanted = ''; return; }
  const src = ac.createBufferSource(), out = ac.createGain(), t = ac.currentTime; src.buffer = buffer; src.loop = true; src.loopStart = SPARE; src.loopEnd = SPARE + LOOPS[name];
  out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(1, t + (name === 'lobby' ? 1.2 : 0.1)); src.connect(out).connect(level); src.start(t, 0.5); now = { src, out, hot: false };
}
