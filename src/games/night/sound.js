// Short square-wave sounds, made on the spot. Off stays off: the choice is kept in this browser.
const KEY = 'qa-practice-game-sound-v1';
let on = (() => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } })();
let audio = null;
const NOTES = {
  move: [[180, 0.03]], turn: [[240, 0.03]], grab: [[520, 0.05], [780, 0.09]], open: [[330, 0.08], [440, 0.08], [660, 0.14]],
  home: [[523, 0.09], [659, 0.09], [784, 0.16]], star: [[880, 0.12]], bad: [[200, 0.12], [130, 0.24]],
};
export const soundOn = () => on;
export function setSound(next) {
  on = next;
  try { localStorage.setItem(KEY, next ? '1' : '0'); } catch { /* storage off */ }
}
export function sound(name) {
  if (!on || !NOTES[name]) return;
  try {
    audio ||= new AudioContext();
    let at = audio.currentTime;
    for (const [hz, long] of NOTES[name]) {
      const tone = audio.createOscillator();
      const loud = audio.createGain();
      tone.type = 'square';
      tone.frequency.value = hz;
      loud.gain.setValueAtTime(0.035, at);
      loud.gain.exponentialRampToValueAtTime(0.0005, at + long);
      tone.connect(loud).connect(audio.destination);
      tone.start(at);
      tone.stop(at + long);
      at += long;
    }
  } catch { /* no audio here */ }
}
