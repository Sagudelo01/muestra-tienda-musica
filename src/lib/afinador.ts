// Detección de tono para el afinador (algoritmo YIN). Funciones puras: no tocan el DOM ni el micrófono.

export interface Cuerda {
  numero: number;
  nombre: string;
  octava: number;
  frecuencia: number;
}

/** Afinación estándar de guitarra, de la sexta (más grave) a la primera. */
export const CUERDAS: Cuerda[] = [
  { numero: 6, nombre: 'Mi', octava: 2, frecuencia: 82.41 },
  { numero: 5, nombre: 'La', octava: 2, frecuencia: 110.0 },
  { numero: 4, nombre: 'Re', octava: 3, frecuencia: 146.83 },
  { numero: 3, nombre: 'Sol', octava: 3, frecuencia: 196.0 },
  { numero: 2, nombre: 'Si', octava: 3, frecuencia: 246.94 },
  { numero: 1, nombre: 'Mi', octava: 4, frecuencia: 329.63 },
];

export const cents = (frecuencia: number, referencia: number) => 1200 * Math.log2(frecuencia / referencia);

export function cuerdaMasCercana(frecuencia: number): Cuerda {
  return CUERDAS.reduce((mejor, c) =>
    Math.abs(cents(frecuencia, c.frecuencia)) < Math.abs(cents(frecuencia, mejor.frecuencia)) ? c : mejor,
  );
}

export function rms(buf: Float32Array): number {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}

let x = new Float32Array(0);
let dif = new Float32Array(0);

/**
 * Devuelve la frecuencia fundamental en Hz o null si la señal no es periódica.
 * Diezma la señal ×2 para que el cálculo quepa holgado en celulares de gama media
 * y busca entre 60 Hz y 1000 Hz, suficiente para la guitarra.
 */
export function detectarTono(entrada: Float32Array, sampleRate: number, umbral = 0.12): number | null {
  const n = entrada.length >> 1;
  if (x.length !== n) x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = (entrada[2 * i] + entrada[2 * i + 1]) * 0.5;
  const sr = sampleRate / 2;

  const tauMin = Math.max(2, Math.floor(sr / 1000));
  const tauMax = Math.min(Math.floor(sr / 60), n >> 1);
  const ventana = n - tauMax;
  if (dif.length !== tauMax + 2) dif = new Float32Array(tauMax + 2);

  // Función de diferencia.
  for (let tau = 1; tau <= tauMax; tau++) {
    let s = 0;
    for (let i = 0; i < ventana; i++) {
      const d = x[i] - x[i + tau];
      s += d * d;
    }
    dif[tau] = s;
  }

  // Diferencia normalizada por la media acumulada.
  dif[0] = 1;
  let acumulado = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    acumulado += dif[tau];
    dif[tau] = acumulado > 0 ? (dif[tau] * tau) / acumulado : 1;
  }

  // Primer mínimo bajo el umbral.
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (dif[t] < umbral) {
      while (t + 1 <= tauMax && dif[t + 1] < dif[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau < 1 || tau >= tauMax) return null;

  // Interpolación parabólica para afinar el periodo entre muestras.
  const a = dif[tau - 1];
  const b = dif[tau];
  const c = dif[tau + 1];
  const den = a + c - 2 * b;
  const ajuste = den !== 0 ? (a - c) / (2 * den) : 0;
  return sr / (tau + ajuste);
}
