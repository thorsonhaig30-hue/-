// Web Audio API Sound Synthesizer for Retro Game Style Cute Bubbly SFX

let audioCtx: AudioContext | null = null;
let isMutedValue = false;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    // Avoid error if browser doesn't support AudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  // Resume if suspended (browsers suspend audio contexts until first interaction)
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function setMute(muted: boolean) {
  isMutedValue = muted;
}

export function isMuted(): boolean {
  return isMutedValue;
}

// Play a cute soft popup/click sound
export function playClickSfx() {
  if (isMutedValue) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08);

  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.08);
}

// Play a beautiful "Success" sweet chime
export function playSuccessSfx() {
  if (isMutedValue) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  
  // Note 1 (E.g., G5)
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(783.99, now); // G5
  gain1.gain.setValueAtTime(0, now);
  gain1.gain.linearRampToValueAtTime(0.15, now + 0.02);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.3);

  // Note 2 (E.g., C6) with a tiny delay (0.07s)
  setTimeout(() => {
    if (isMutedValue) return;
    const ctxDelayed = getAudioContext();
    if (!ctxDelayed) return;
    const delayedTime = ctxDelayed.currentTime;
    
    const osc2 = ctxDelayed.createOscillator();
    const gain2 = ctxDelayed.createGain();
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1046.50, delayedTime); // C6
    
    gain2.gain.setValueAtTime(0, delayedTime);
    gain2.gain.linearRampToValueAtTime(0.18, delayedTime + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.001, delayedTime + 0.4);
    
    osc2.connect(gain2);
    gain2.connect(ctxDelayed.destination);
    
    osc2.start(delayedTime);
    osc2.stop(delayedTime + 0.4);
  }, 70);
}

// Play a funny, soft cartoon cartoon-boing/downward-slide for mistake
export function playFailureSfx() {
  if (isMutedValue) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // Low funny boing sound
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, now); // A3
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.25); // Slides down a full octave

  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.25);
}

// Play absolute victory celebration chords (Fanfare!)
export function playFanfareSfx() {
  if (isMutedValue) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const chords = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

  chords.forEach((freq, idx) => {
    setTimeout(() => {
      if (isMutedValue) return;
      const delayedCtx = getAudioContext();
      if (!delayedCtx) return;
      const subNow = delayedCtx.currentTime;

      const osc = delayedCtx.createOscillator();
      const gain = delayedCtx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, subNow);

      gain.gain.setValueAtTime(0, subNow);
      gain.gain.linearRampToValueAtTime(0.12, subNow + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, subNow + 0.6);

      osc.connect(gain);
      gain.connect(delayedCtx.destination);

      osc.start(subNow);
      osc.stop(subNow + 0.6);
    }, idx * 120);
  });
}
