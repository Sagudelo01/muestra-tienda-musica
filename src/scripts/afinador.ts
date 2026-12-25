import { CUERDAS, cents, cuerdaMasCercana, detectarTono, rms, type Cuerda } from '../lib/afinador';
import { tocarNota } from '../lib/audio/piano';
import { getAudio, isSoundOn, onSoundChange } from './sound';

const fmtHz = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const MIDI: Record<number, number> = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };

export function initAfinador(): void {
  const root = document.querySelector<HTMLElement>('[data-afinador] .afinador');
  if (!root) return;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const aguja = root.querySelector<SVGGElement>('[data-aguja]')!;
  const nota = $('[data-nota]');
  const octava = $('[data-octava]');
  const hz = $('[data-hz]');
  const centsEl = $('[data-cents]');
  const indicacion = $('[data-indicacion]');
  const micBtn = $<HTMLButtonElement>('[data-mic]');
  const micTexto = $('[data-mic-texto]');
  const refBtn = $<HTMLButtonElement>('[data-referencia]');
  const error = $('[data-error]');
  const botones = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-cuerda]'));

  let fija: Cuerda | null = null;
  let stream: MediaStream | null = null;
  let ctx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let buf = new Float32Array(0);
  let raf = 0;
  let ultimoAnalisis = 0;
  let ultimaDeteccion = 0;
  const historial: number[] = [];

  const estado = (e: 'inactivo' | 'silencio' | 'escuchando' | 'afinado') => (root.dataset.estado = e);

  const mostrarError = (msg: string | null) => {
    error.hidden = !msg;
    error.textContent = msg ?? '';
  };

  const pintar = (f: number) => {
    const objetivo = fija ?? cuerdaMasCercana(f);
    const c = cents(f, objetivo.frecuencia);
    const limitado = Math.max(-50, Math.min(50, c));
    aguja.style.rotate = `${(limitado / 50) * 60}deg`;
    nota.textContent = objetivo.nombre;
    octava.textContent = String(objetivo.octava);
    hz.textContent = `${fmtHz.format(f)} Hz`;
    const redondo = Math.round(c);
    centsEl.textContent = `${redondo > 0 ? '+' : redondo < 0 ? '−' : ''}${Math.abs(redondo)} cents`;
    const afinado = Math.abs(c) <= 5;
    estado(afinado ? 'afinado' : 'escuchando');
    indicacion.textContent = afinado
      ? 'Afinada'
      : Math.abs(c) > 50
        ? c < 0
          ? 'Muy grave: tensa la cuerda'
          : 'Muy aguda: afloja la cuerda'
        : c < 0
          ? 'Un poco grave: tensa un poco la cuerda'
          : 'Un poco aguda: afloja un poco la cuerda';
    botones.forEach((b) => b.classList.toggle('detectada', b.dataset.cuerda === String(objetivo.numero)));
  };

  const silencio = () => {
    estado('silencio');
    aguja.style.rotate = '0deg';
    indicacion.textContent = 'Toca una cuerda al aire…';
    botones.forEach((b) => b.classList.remove('detectada'));
  };

  const ciclo = (t: number) => {
    raf = requestAnimationFrame(ciclo);
    if (!analyser || !ctx || t - ultimoAnalisis < 40) return; // ~25 análisis por segundo
    ultimoAnalisis = t;
    analyser.getFloatTimeDomainData(buf);
    const f = rms(buf) > 0.008 ? detectarTono(buf, ctx.sampleRate) : null;
    if (f && f > 60 && f < 1000) {
      historial.push(f);
      if (historial.length > 5) historial.shift();
      const mediana = [...historial].sort((a, b) => a - b)[historial.length >> 1];
      ultimaDeteccion = t;
      pintar(mediana);
    } else if (t - ultimaDeteccion > 700) {
      historial.length = 0;
      silencio();
    }
  };

  const detener = () => {
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((tr) => tr.stop());
    void ctx?.close();
    stream = null;
    ctx = null;
    analyser = null;
    historial.length = 0;
    micTexto.textContent = 'Activar micrófono';
    micBtn.setAttribute('aria-pressed', 'false');
    estado('inactivo');
    aguja.style.rotate = '0deg';
    indicacion.textContent = 'Micrófono detenido.';
    botones.forEach((b) => b.classList.remove('detectada'));
  };

  const iniciar = async () => {
    mostrarError(null);
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      mostrarError('Este navegador no permite usar el micrófono aquí. El afinador necesita una conexión segura (https) y un navegador actualizado.');
      return;
    }
    micBtn.disabled = true;
    indicacion.textContent = 'Esperando el permiso del micrófono…';
    try {
      // Sin cancelación de eco ni control de ganancia: alteran el tono que queremos medir.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      ctx = new AudioContext();
      await ctx.resume();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      buf = new Float32Array(analyser.fftSize);
      // La señal va solo al analizador: no se reproduce, no se graba y no sale del navegador.
      ctx.createMediaStreamSource(stream).connect(analyser);
      micTexto.textContent = 'Detener micrófono';
      micBtn.setAttribute('aria-pressed', 'true');
      silencio();
      ultimaDeteccion = performance.now();
      raf = requestAnimationFrame(ciclo);
    } catch (e) {
      detener();
      const nombre = (e as DOMException)?.name;
      mostrarError(
        nombre === 'NotAllowedError'
          ? 'No diste permiso para usar el micrófono. Puedes habilitarlo desde el ícono del candado en la barra de direcciones y volver a intentarlo.'
          : nombre === 'NotFoundError'
            ? 'No encontramos un micrófono conectado a este dispositivo.'
            : 'No pudimos abrir el micrófono. Revisa que ninguna otra aplicación lo esté usando y vuelve a intentarlo.',
      );
      indicacion.textContent = 'Activa el micrófono para empezar.';
    } finally {
      micBtn.disabled = false;
    }
  };

  micBtn.addEventListener('click', () => (stream ? detener() : iniciar()));

  botones.forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.cuerda;
      fija = id === 'auto' ? null : (CUERDAS.find((c) => String(c.numero) === id) ?? null);
      botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      actualizarReferencia();
    }),
  );

  // Nota de referencia: usa el mismo motor de sonido del sitio, así que respeta el interruptor.
  const actualizarReferencia = () => {
    const on = isSoundOn();
    refBtn.disabled = !on || !fija;
    refBtn.title = !on ? 'Activa el sonido para escuchar la nota' : !fija ? 'Elige una cuerda para escuchar su nota' : '';
  };
  refBtn.addEventListener('click', () => {
    const audio = getAudio();
    if (!audio || !fija) return;
    const voz = tocarNota(audio.ctx, audio.out, MIDI[fija.numero], 0.9);
    window.setTimeout(() => voz.soltar(false), 1600);
  });
  actualizarReferencia();
  onSoundChange(actualizarReferencia);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && stream) detener();
  });
}
