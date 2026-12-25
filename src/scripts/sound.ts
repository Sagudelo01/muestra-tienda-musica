// Motor de audio compartido. El AudioContext solo se crea tras un gesto del usuario
// y nada suena mientras el interruptor esté apagado.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;

export const SOUND_EVENT = 'cdn:sound';

export function isSoundOn(): boolean {
  return enabled;
}

export function getAudio(): { ctx: AudioContext; out: GainNode } | null {
  if (!enabled || !ctx || !master) return null;
  return { ctx, out: master };
}

function ensureContext(): void {
  if (ctx) return;
  ctx = new AudioContext({ latencyHint: 'interactive' });
  master = ctx.createGain();
  master.gain.value = 0.7;
  // Compresor suave: evita saturar cuando suenan muchas notas o golpes a la vez.
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 12;
  comp.ratio.value = 4;
  comp.attack.value = 0.003;
  comp.release.value = 0.2;
  master.connect(comp).connect(ctx.destination);
}

// Acorde corto y suave (Cmaj9 arpegiado) para confirmar que el sonido quedó activo.
function confirmChime(): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx: ac, out } = audio;
  const now = ac.currentTime + 0.02;
  [261.63, 329.63, 392.0, 493.88, 587.33].forEach((freq, i) => {
    const t = now + i * 0.06;
    const osc = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(500, t + 1.2);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    osc.connect(filter).connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 1.7);
  });
}

export function onSoundChange(cb: (enabled: boolean) => void): void {
  document.addEventListener(SOUND_EVENT, (e) => cb((e as CustomEvent<{ enabled: boolean }>).detail.enabled));
}

export function initSoundToggle(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      enabled = !enabled;
      if (enabled) {
        ensureContext();
        await ctx?.resume();
        confirmChime();
      } else {
        await ctx?.suspend();
      }
      buttons.forEach((b) => {
        b.setAttribute('aria-pressed', String(enabled));
        const label = b.querySelector('[data-sound-label]');
        if (label) label.textContent = enabled ? 'encendido' : 'apagado';
      });
      document.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: { enabled } }));
    });
  });
}
