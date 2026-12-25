import { CUMBIA, tocarPieza, type Pieza } from '../lib/audio/bateria';
import { esNegra, nombreNota, NOMBRES, tocarNota, type Voz } from '../lib/audio/piano';
import { getAudio, isSoundOn, onSoundChange } from './sound';

// Teclas físicas (event.code), así funcionan igual en teclados en español o en inglés.
const PIANO_CODES: Record<string, number> = {
  KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11,
  KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16,
};
const LETRAS: Record<number, string> = { 0: 'A', 2: 'S', 4: 'D', 5: 'F', 7: 'G', 9: 'H', 11: 'J', 12: 'K', 14: 'L', 16: 'Ñ', 1: 'W', 3: 'E', 6: 'T', 8: 'Y', 10: 'U', 13: 'O', 15: 'P' };

const escribiendo = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName));

function reiniciarAnimacion(el: Element | null | undefined): void {
  if (!el) return;
  el.classList.remove('golpe');
  void (el as HTMLElement).getBoundingClientRect();
  el.classList.add('golpe');
}

// ───────────── Batería ─────────────

function initBateria(root: HTMLElement) {
  const pads = new Map<string, HTMLButtonElement>();
  root.querySelectorAll<HTMLButtonElement>('[data-pad]').forEach((b) => pads.set(b.dataset.pad!, b));
  const partes = new Map<string, Element>();
  root.querySelectorAll('.kit [data-parte]').forEach((g) => partes.set(g.getAttribute('data-parte')!, g));
  const codes = new Map<string, string>();
  pads.forEach((b, pieza) => codes.set(b.dataset.code!, pieza));

  const marcar = (pieza: string) => {
    reiniciarAnimacion(pads.get(pieza));
    reiniciarAnimacion(partes.get(pieza));
  };

  const golpe = (pieza: Pieza) => {
    marcar(pieza);
    const audio = getAudio();
    if (audio) tocarPieza(audio.ctx, audio.out, pieza);
  };

  pads.forEach((b, pieza) => {
    // pointerdown en vez de click: responde al instante, también con varios dedos a la vez.
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      golpe(pieza as Pieza);
    });
    // Teclado (Enter/Espacio sobre el pad enfocado).
    b.addEventListener('click', (e) => {
      if (e.detail === 0) golpe(pieza as Pieza);
    });
  });

  // Ritmo de ejemplo con un programador que se adelanta al reloj del audio.
  const btn = root.querySelector<HTMLButtonElement>('[data-ritmo]')!;
  const texto = root.querySelector<HTMLElement>('[data-ritmo-texto]')!;
  let timer = 0;
  let paso = 0;
  let siguiente = 0;
  const durPaso = 60 / CUMBIA.bpm / 4;

  const detener = () => {
    window.clearInterval(timer);
    timer = 0;
    btn.setAttribute('aria-pressed', 'false');
    texto.textContent = 'Ritmo de cumbia';
  };

  const programar = () => {
    const audio = getAudio();
    if (!audio) return detener();
    while (siguiente < audio.ctx.currentTime + 0.12) {
      for (const [pieza, pasos] of Object.entries(CUMBIA.patron) as [Pieza, number[]][]) {
        if (!pasos.includes(paso)) continue;
        const acento = pieza === 'hihat' && paso % 4 !== 0 ? 0.55 : 1;
        tocarPieza(audio.ctx, audio.out, pieza, siguiente, acento);
        const retraso = Math.max(0, (siguiente - audio.ctx.currentTime) * 1000);
        window.setTimeout(() => timer && marcar(pieza), retraso);
      }
      siguiente += durPaso;
      paso = (paso + 1) % CUMBIA.pasos;
    }
  };

  btn.addEventListener('click', () => {
    if (timer) return detener();
    const audio = getAudio();
    if (!audio) return;
    paso = 0;
    siguiente = audio.ctx.currentTime + 0.05;
    timer = window.setInterval(programar, 25);
    programar();
    btn.setAttribute('aria-pressed', 'true');
    texto.textContent = 'Detener ritmo';
  });

  const actualizar = (on: boolean) => {
    btn.disabled = !on;
    btn.title = on ? '' : 'Activa el sonido para escuchar el ritmo';
    if (!on) detener();
  };
  actualizar(isSoundOn());
  onSoundChange(actualizar);

  return {
    tecla: (code: string) => {
      const pieza = codes.get(code);
      if (!pieza) return false;
      golpe(pieza as Pieza);
      return true;
    },
    pausar: detener,
  };
}

// ───────────── Piano ─────────────

function initPiano(root: HTMLElement) {
  const teclado = root.querySelector<HTMLElement>('[data-teclado]')!;
  const rango = root.querySelector<HTMLElement>('[data-rango]')!;
  const pedalBtn = root.querySelector<HTMLButtonElement>('[data-pedal]')!;
  const botonesOctava = root.querySelectorAll<HTMLButtonElement>('[data-octava]');
  let inicio = 60; // Do4
  let blancas = 15;
  let pedal = false;
  const voces = new Map<number, Voz>();
  const porPuntero = new Map<number, number>();
  const sostenidas = new Set<number>();

  const tecla = (midi: number) => teclado.querySelector<HTMLElement>(`[data-midi="${midi}"]`);

  const encender = (midi: number) => {
    tecla(midi)?.classList.add('activa');
    voces.get(midi)?.apagar();
    const audio = getAudio();
    if (audio) voces.set(midi, tocarNota(audio.ctx, audio.out, midi));
  };
  const apagar = (midi: number) => {
    tecla(midi)?.classList.remove('activa');
    voces.get(midi)?.soltar(pedal);
    if (!pedal) voces.delete(midi);
  };

  const construir = () => {
    const ancho = teclado.clientWidth || 800;
    blancas = ancho < 560 ? 8 : ancho < 1100 ? 15 : 22;
    const notas: number[] = [];
    let m = inicio;
    let b = 0;
    while (b < blancas) {
      notas.push(m);
      if (!esNegra(m)) b++;
      m++;
    }
    const fin = notas[notas.length - 1];
    const anchoBlanca = 100 / blancas;
    let iBlanca = 0;
    teclado.replaceChildren(
      ...notas.map((midi) => {
        const el = document.createElement('div');
        el.dataset.midi = String(midi);
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', nombreNota(midi));
        const off = midi - inicio;
        const letra = LETRAS[off];
        if (esNegra(midi)) {
          el.className = 'tecla tecla-negra';
          el.style.left = `calc(${iBlanca * anchoBlanca}% - ${anchoBlanca * 0.31}%)`;
          el.style.width = `${anchoBlanca * 0.62}%`;
          if (letra) el.innerHTML = `<span class="tecla-letra">${letra}</span>`;
        } else {
          el.className = 'tecla tecla-blanca';
          const esDo = midi % 12 === 0;
          el.innerHTML = `${letra ? `<span class="tecla-letra">${letra}</span>` : ''}<span class="${esDo ? 'tecla-nota' : ''}">${NOMBRES[midi % 12]}${esDo ? Math.floor(midi / 12) - 1 : ''}</span>`;
          iBlanca++;
        }
        return el;
      }),
    );
    rango.textContent = `${nombreNota(inicio).replace(' ', '')} – ${nombreNota(fin).replace(' ', '')}`;
    botonesOctava[0].disabled = inicio <= 36;
    botonesOctava[1].disabled = inicio >= 84 - (blancas > 8 ? 12 : 0);
  };

  const soltarTodo = () => {
    porPuntero.clear();
    sostenidas.clear();
    voces.forEach((v) => v.apagar());
    voces.clear();
    teclado.querySelectorAll('.activa').forEach((el) => el.classList.remove('activa'));
  };

  const moverOctava = (dir: number) => {
    const nuevo = inicio + dir * 12;
    if (nuevo < 36 || nuevo > 84) return;
    soltarTodo();
    inicio = nuevo;
    construir();
  };

  const midiEn = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-midi]');
    return el && teclado.contains(el) ? Number(el.dataset.midi) : null;
  };

  teclado.addEventListener('pointerdown', (e) => {
    const midi = midiEn(e.clientX, e.clientY);
    if (midi === null) return;
    e.preventDefault();
    porPuntero.set(e.pointerId, midi);
    encender(midi);
  });
  // Deslizar el dedo o el mouse sobre las teclas toca un glissando.
  teclado.addEventListener('pointermove', (e) => {
    const actual = porPuntero.get(e.pointerId);
    if (actual === undefined) return;
    const midi = midiEn(e.clientX, e.clientY);
    if (midi === null || midi === actual) return;
    apagar(actual);
    porPuntero.set(e.pointerId, midi);
    encender(midi);
  });
  const fin = (e: PointerEvent) => {
    const midi = porPuntero.get(e.pointerId);
    if (midi === undefined) return;
    porPuntero.delete(e.pointerId);
    apagar(midi);
  };
  window.addEventListener('pointerup', fin);
  window.addEventListener('pointercancel', fin);

  pedalBtn.addEventListener('click', () => {
    pedal = !pedal;
    pedalBtn.setAttribute('aria-pressed', String(pedal));
    if (!pedal) {
      voces.forEach((v, midi) => {
        if (!sostenidas.has(midi) && ![...porPuntero.values()].includes(midi)) {
          v.soltar(false);
          voces.delete(midi);
        }
      });
    }
  });
  botonesOctava.forEach((b) => b.addEventListener('click', () => moverOctava(Number(b.dataset.octava))));

  construir();
  let ultimoAncho = teclado.clientWidth;
  new ResizeObserver(() => {
    if (Math.abs(teclado.clientWidth - ultimoAncho) < 40) return;
    ultimoAncho = teclado.clientWidth;
    soltarTodo();
    construir();
  }).observe(teclado);

  return {
    tecla: (code: string, abajo: boolean) => {
      if (code === 'KeyZ' || code === 'KeyX') {
        if (abajo) moverOctava(code === 'KeyZ' ? -1 : 1);
        return true;
      }
      const off = PIANO_CODES[code];
      if (off === undefined) return false;
      const midi = inicio + off;
      if (abajo) {
        sostenidas.add(midi);
        encender(midi);
      } else {
        sostenidas.delete(midi);
        apagar(midi);
      }
      return true;
    },
    pausar: soltarTodo,
  };
}

// ───────────── Sección ─────────────

export function initToca(): void {
  const root = document.querySelector<HTMLElement>('[data-toca]');
  if (!root) return;
  const bateria = initBateria(root.querySelector('[data-panel="bateria"]')!);
  const piano = initPiano(root.querySelector('[data-panel="piano"]')!);
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const gate = root.querySelector<HTMLElement>('[data-sound-gate]');
  let activo: 'bateria' | 'piano' = 'bateria';
  let visible = false;

  const elegir = (id: 'bateria' | 'piano', enfocar = false) => {
    activo = id;
    tabs.forEach((t) => {
      const sel = t.dataset.tab === id;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
      if (sel && enfocar) t.focus();
    });
    root.querySelectorAll<HTMLElement>('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== id));
    bateria.pausar();
    piano.pausar();
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(t.dataset.tab as 'bateria' | 'piano'));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      elegir(tabs[j].dataset.tab as 'bateria' | 'piano', true);
    });
  });

  const mostrarGate = (on: boolean) => {
    if (gate) gate.hidden = on;
  };
  mostrarGate(isSoundOn());
  onSoundChange(mostrarGate);

  // El teclado del computador solo toca cuando la sección está a la vista.
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.35 }).observe(root);

  const manejar = (e: KeyboardEvent, abajo: boolean) => {
    if (!visible || e.metaKey || e.ctrlKey || e.altKey || escribiendo(e.target) || document.querySelector('dialog[open]')) return;
    if (abajo && e.repeat) {
      if (activo === 'piano' && e.code in PIANO_CODES) e.preventDefault();
      return;
    }
    const usado = activo === 'bateria' ? abajo && bateria.tecla(e.code) : piano.tecla(e.code, abajo);
    if (usado) e.preventDefault();
  };
  document.addEventListener('keydown', (e) => manejar(e, true));
  document.addEventListener('keyup', (e) => manejar(e, false));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      bateria.pausar();
      piano.pausar();
    }
  });
}
