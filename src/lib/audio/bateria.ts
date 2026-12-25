// Batería sintetizada con Web Audio: sin muestras grabadas, así que no hay archivos que descargar ni licencias.

export type Pieza = 'crash' | 'tomAlto' | 'tomBajo' | 'ride' | 'hihat' | 'caja' | 'bombo' | 'tomPiso';

let ruido: AudioBuffer | null = null;

function bufferRuido(ctx: BaseAudioContext): AudioBuffer {
  if (!ruido || ruido.sampleRate !== ctx.sampleRate) {
    ruido = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ruido;
}

function envolvente(ctx: BaseAudioContext, t: number, pico: number, caida: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pico, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + caida);
  return g;
}

function fuenteRuido(ctx: BaseAudioContext, t: number, dur: number): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = bufferRuido(ctx);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur);
  return src;
}

function filtro(ctx: BaseAudioContext, tipo: BiquadFilterType, frecuencia: number, q = 0.7): BiquadFilterNode {
  const f = ctx.createBiquadFilter();
  f.type = tipo;
  f.frequency.value = frecuencia;
  f.Q.value = q;
  return f;
}

/** Banco de osciladores cuadrados en proporciones inarmónicas: el truco clásico para platillos metálicos. */
function metal(ctx: BaseAudioContext, t: number, dur: number, destino: AudioNode, base = 40): void {
  for (const r of [2, 3, 4.16, 5.43, 6.79, 8.21]) {
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.value = base * r;
    o.connect(destino);
    o.start(t);
    o.stop(t + dur);
  }
}

function tom(ctx: BaseAudioContext, out: AudioNode, t: number, f0: number, caida: number): void {
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(f0 * 1.5, t);
  o.frequency.exponentialRampToValueAtTime(f0, t + 0.12);
  const g = envolvente(ctx, t, 0.85, caida);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + caida + 0.05);
  const n = fuenteRuido(ctx, t, 0.05);
  n.connect(filtro(ctx, 'bandpass', f0 * 4, 1.2)).connect(envolvente(ctx, t, 0.25, 0.04)).connect(out);
}

export function tocarPieza(ctx: BaseAudioContext, out: AudioNode, pieza: Pieza, t = ctx.currentTime, intensidad = 1): void {
  const salida = ctx.createGain();
  salida.gain.value = intensidad;
  salida.connect(out);

  switch (pieza) {
    case 'bombo': {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(155, t);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.13);
      o.connect(envolvente(ctx, t, 1, 0.5)).connect(salida);
      o.start(t);
      o.stop(t + 0.55);
      fuenteRuido(ctx, t, 0.02).connect(filtro(ctx, 'lowpass', 2800)).connect(envolvente(ctx, t, 0.35, 0.015)).connect(salida);
      break;
    }
    case 'caja': {
      fuenteRuido(ctx, t, 0.25).connect(filtro(ctx, 'highpass', 1400)).connect(envolvente(ctx, t, 0.7, 0.2)).connect(salida);
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(240, t);
      o.frequency.exponentialRampToValueAtTime(175, t + 0.06);
      o.connect(envolvente(ctx, t, 0.55, 0.11)).connect(salida);
      o.start(t);
      o.stop(t + 0.15);
      break;
    }
    case 'hihat': {
      const g = envolvente(ctx, t, 0.32, 0.07);
      const hp = filtro(ctx, 'highpass', 7000);
      hp.connect(g).connect(salida);
      metal(ctx, t, 0.1, filtro(ctx, 'bandpass', 10000, 0.8).connect(hp));
      break;
    }
    case 'crash': {
      fuenteRuido(ctx, t, 1.8).connect(filtro(ctx, 'highpass', 3800)).connect(envolvente(ctx, t, 0.4, 1.7)).connect(salida);
      const g = envolvente(ctx, t, 0.16, 1.3);
      g.connect(salida);
      metal(ctx, t, 1.4, filtro(ctx, 'bandpass', 7500, 0.6).connect(g), 52);
      break;
    }
    case 'ride': {
      const g = envolvente(ctx, t, 0.22, 1.1);
      g.connect(salida);
      metal(ctx, t, 1.2, filtro(ctx, 'bandpass', 5800, 1.6).connect(filtro(ctx, 'highpass', 3500)).connect(g), 61);
      const ping = ctx.createOscillator();
      ping.frequency.value = 3700;
      ping.connect(envolvente(ctx, t, 0.05, 0.5)).connect(salida);
      ping.start(t);
      ping.stop(t + 0.55);
      break;
    }
    case 'tomAlto':
      tom(ctx, salida, t, 210, 0.45);
      break;
    case 'tomBajo':
      tom(ctx, salida, t, 155, 0.55);
      break;
    case 'tomPiso':
      tom(ctx, salida, t, 98, 0.75);
      break;
  }
}

/** Ritmo de ejemplo: cumbia a 16 pasos por compás (semicorcheas). */
export const CUMBIA: { bpm: number; pasos: number; patron: Partial<Record<Pieza, number[]>> } = {
  bpm: 96,
  pasos: 16,
  patron: {
    bombo: [0, 8],
    caja: [4, 12],
    hihat: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15],
    tomBajo: [7],
    tomPiso: [15],
  },
};
