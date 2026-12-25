// Piano sintetizado: tres parciales con un filtro que se cierra, como el brillo que pierde una cuerda al apagarse.

export const NOMBRES = ['Do', 'Do sostenido', 'Re', 'Re sostenido', 'Mi', 'Fa', 'Fa sostenido', 'Sol', 'Sol sostenido', 'La', 'La sostenido', 'Si'];

export const frecuenciaMidi = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const esNegra = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);
export const nombreNota = (midi: number) => `${NOMBRES[midi % 12]} ${Math.floor(midi / 12) - 1}`;

export interface Voz {
  soltar: (pedal: boolean) => void;
  apagar: () => void;
}

export function tocarNota(ctx: BaseAudioContext, out: AudioNode, midi: number, intensidad = 0.8): Voz {
  const t = ctx.currentTime;
  const f = frecuenciaMidi(midi);
  // Las notas graves duran más, como en un piano real.
  const caida = Math.max(1.1, 4.2 - (midi - 36) * 0.06);

  const salida = ctx.createGain();
  salida.gain.setValueAtTime(0.0001, t);
  salida.gain.exponentialRampToValueAtTime(0.6 * intensidad, t + 0.006);
  salida.gain.exponentialRampToValueAtTime(0.0001, t + caida);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.4;
  lp.frequency.setValueAtTime(Math.min(f * 9, 12000), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(f * 2.2, 500), t + caida * 0.6);
  lp.connect(salida).connect(out);

  const oscs = (
    [
      ['triangle', 1, 0.65, 0],
      ['sine', 2, 0.26, 4],
      ['sine', 3, 0.09, -3],
    ] as const
  ).map(([tipo, mult, g, detune]) => {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.value = f * mult;
    o.detune.value = detune;
    const gain = ctx.createGain();
    gain.gain.value = g;
    o.connect(gain).connect(lp);
    o.start(t);
    o.stop(t + caida + 0.1);
    return o;
  });

  // Golpe del martillo: un clic muy corto de ruido filtrado.
  const len = Math.floor(ctx.sampleRate * 0.02);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const clic = ctx.createBufferSource();
  clic.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = Math.min(f * 5, 6000);
  const gc = ctx.createGain();
  gc.gain.value = 0.06 * intensidad;
  clic.connect(bp).connect(gc).connect(out);
  clic.start(t);

  const cortar = (tiempo: number) => {
    const ahora = ctx.currentTime;
    salida.gain.cancelScheduledValues(ahora);
    salida.gain.setValueAtTime(Math.max(salida.gain.value, 0.0001), ahora);
    salida.gain.setTargetAtTime(0.0001, ahora, tiempo);
    oscs.forEach((o) => {
      try {
        o.stop(ahora + tiempo * 6);
      } catch {
        /* ya se detuvo */
      }
    });
  };

  return {
    // Con pedal la nota sigue sonando hasta su caída natural.
    soltar: (pedal) => {
      if (!pedal) cortar(0.07);
    },
    apagar: () => cortar(0.12),
  };
}
