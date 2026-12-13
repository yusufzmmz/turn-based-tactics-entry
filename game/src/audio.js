// Tiny WebAudio feedback: move, hit, crit, miss, heal, victory fanfare.
let ctx = null;
export function beep(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { move:[330,.06], hit:[160,.12], crit:[880,.18], miss:[220,.08],
      heal:[660,.16], down:[110,.3], win:[523,.4], select:[440,.05] }[kind] || [440,.06];
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = notes[0]; osc.type = kind === 'hit' ? 'square' : 'sine';
    gain.gain.setValueAtTime(.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + notes[1]);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + notes[1]);
  } catch { /* sound is a garnish, never a gate */ }
}
