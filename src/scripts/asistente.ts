import { FAMILIAS, PREGUNTAS, PRIORIDAD, type Opcion } from '../data/asistente';
import { PRODUCTOS, formatoPrecio, type Familia, type Producto } from '../data/catalogo';
import { whatsappUrl } from '../site';
import { FICHA_EVENT, FILTRAR_EVENT, type Filtros } from './catalogo';

interface Resultado {
  familia: Familia;
  alterna?: { familia: Familia; desde: number };
  productos: Producto[];
  filtros: Filtros;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function recomendar(respuestas: Opcion[]): Resultado {
  const max = respuestas.find((o) => o.presupuestoMax)?.presupuestoMax ?? Number.MAX_SAFE_INTEGER;
  const afinidad = new Map<Familia, number>(PRIORIDAD.map((f) => [f, 0]));
  for (const o of respuestas) {
    for (const [f, pts] of Object.entries(o.puntos ?? {}) as [Familia, number][]) afinidad.set(f, (afinidad.get(f) ?? 0) + pts);
  }
  const desde = (f: Familia) => Math.min(...PRODUCTOS.filter((p) => p.familia === f).map((p) => p.precio));
  const total = (f: Familia) => (afinidad.get(f) ?? 0) + (desde(f) <= max ? 1 : -5);
  const ranking = (score: (f: Familia) => number) =>
    [...PRIORIDAD].sort((a, b) => score(b) - score(a) || PRIORIDAD.indexOf(a) - PRIORIDAD.indexOf(b));

  const familia = ranking(total)[0];
  const favorita = ranking((f) => afinidad.get(f) ?? 0)[0];
  const alterna = favorita !== familia && desde(favorita) > max ? { familia: favorita, desde: desde(favorita) } : undefined;

  const productos = PRODUCTOS.filter((p) => p.familia === familia && p.precio <= max)
    .sort((a, b) => (a.nivel === 'principiante' ? 0 : 1) - (b.nivel === 'principiante' ? 0 : 1) || a.precio - b.precio)
    .slice(0, 2);

  // En el catálogo se filtra solo por instrumento y se ordena por precio: los rangos son franjas
  // y filtrar por una sola ocultaría opciones más económicas que también caben en el presupuesto.
  return { familia, alterna, productos, filtros: { categoria: FAMILIAS[familia].categoria, orden: 'precio-asc' } };
}

function plantillaResultado(r: Resultado, respuestas: Opcion[]): string {
  const f = FAMILIAS[r.familia];
  const mensaje = `Hola, vengo del sitio de ejemplo de Clave de Niebla. Hice el asistente de primer instrumento y me recomendó ${f.articulo} ${f.nombre} (${respuestas.map((o) => o.resumen).join('; ')}). ¿Me ayudan a elegir?`;
  const alterna = r.alterna
    ? `<p class="mt-4 rounded-xl border border-white/10 px-4 py-3 text-sm text-bone/70">También encajas con ${FAMILIAS[r.alterna.familia].articulo} <strong class="font-semibold text-bone">${FAMILIAS[r.alterna.familia].nombre}</strong>, que arranca en ${formatoPrecio(r.alterna.desde)} (precio de ejemplo).</p>`
    : '';
  const productos = r.productos
    .map(
      (p) => `<li>
        <button type="button" data-ver-ficha="${p.slug}" class="group flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-coal p-2.5 pr-4 text-left transition-colors hover:border-amber/60">
          <span class="plano relative block aspect-square w-16 shrink-0 overflow-clip rounded-xl" data-mini="${p.slug}"></span>
          <span class="min-w-0 flex-1">
            <span class="block font-display text-xl leading-tight">${esc(p.nombre)}</span>
            <span class="mt-0.5 block text-sm text-bone/60">${formatoPrecio(p.precio)} <span class="text-[0.62rem] tracking-[0.14em] text-amber uppercase">· Ejemplo</span></span>
          </span>
          <span class="text-sm text-amber transition-transform group-hover:translate-x-1" aria-hidden="true">Ver ficha →</span>
        </button>
      </li>`,
    )
    .join('');

  return `
    <p class="text-[0.72rem] font-medium tracking-[0.2em] text-amber uppercase">Tu resultado</p>
    <h3 data-titulo tabindex="-1" class="mt-5 font-display text-[clamp(1.7rem,3vw,2.2rem)] leading-[1.05] text-bone/80 outline-none">
      Te recomendamos empezar con
      <span class="mt-1 block text-[clamp(3rem,7vw,4.6rem)] leading-[0.95] text-amber italic">${f.articulo} ${f.nombre}.</span>
    </h3>
    <p class="mt-5 leading-relaxed text-bone/75">${f.porQue}</p>
    ${alterna}
    ${productos ? `<ul class="mt-6 grid gap-2.5" aria-label="Opciones del catálogo">${productos}</ul>` : ''}
    <div class="mt-7 flex flex-wrap items-center gap-3">
      <button type="button" data-ver-catalogo class="inline-flex h-12 items-center rounded-full bg-amber px-5 text-[0.95rem] font-semibold text-ink transition-colors hover:bg-bone">Ver opciones en el catálogo</button>
      <a href="${esc(whatsappUrl(mensaje))}" target="_blank" rel="noopener" class="inline-flex h-12 items-center rounded-full border border-white/20 px-5 text-[0.95rem] font-semibold text-bone transition-colors hover:border-[#25d366] hover:text-[#25d366]">Pedir asesoría por WhatsApp</a>
    </div>
    <button type="button" data-reiniciar class="mt-6 inline-flex items-center gap-2 text-sm text-bone/60 hover:text-bone">
      <svg viewBox="0 0 24 24" class="size-4" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Volver a empezar
    </button>
  `;
}

export function initAsistente(): void {
  const root = document.querySelector<HTMLElement>('[data-asistente]');
  if (!root) return;
  const pasos = Array.from(root.querySelectorAll<HTMLElement>('[data-paso]'));
  const resultado = root.querySelector<HTMLElement>('[data-resultado]')!;
  const indices = Array.from(document.querySelectorAll<HTMLElement>('.paso-indice'));
  const respuestas: (Opcion | undefined)[] = [];
  let ultimo: Resultado | null = null;

  const entrar = (el: HTMLElement) => {
    el.classList.remove('is-entrando');
    void el.offsetWidth;
    el.classList.add('is-entrando');
  };

  const mostrar = (i: number, enfocar = true) => {
    pasos.forEach((p, j) => (p.hidden = j !== i));
    resultado.hidden = i < pasos.length;
    indices.forEach((el, j) => {
      el.classList.toggle('is-activo', j === i);
      el.classList.toggle('is-hecho', j < i);
    });
    const actual = i < pasos.length ? pasos[i] : resultado;
    entrar(actual);
    if (enfocar) actual.querySelector<HTMLElement>('[data-titulo]')?.focus({ preventScroll: true });
  };

  const terminar = () => {
    const elegidas = respuestas.filter(Boolean) as Opcion[];
    ultimo = recomendar(elegidas);
    resultado.innerHTML = plantillaResultado(ultimo, elegidas);
    // Miniaturas: copia de la ilustración de cada tarjeta del catálogo.
    resultado.querySelectorAll<HTMLElement>('[data-mini]').forEach((slot) => {
      const svg = document.querySelector(`[data-slug="${slot.dataset.mini}"] svg.ilus`);
      if (svg) {
        const copia = svg.cloneNode(true) as SVGElement;
        copia.setAttribute('class', 'ilus absolute inset-[6%] h-[88%] w-[88%]');
        copia.querySelectorAll('.cota').forEach((c) => c.remove());
        slot.append(copia);
      }
    });
    mostrar(pasos.length);
  };

  pasos.forEach((paso, i) => {
    paso.addEventListener('click', (e) => {
      const target = e.target as Element;
      const btn = target.closest<HTMLButtonElement>('[data-opcion]');
      if (btn) {
        respuestas[i] = PREGUNTAS[i].opciones.find((o) => o.id === btn.dataset.opcion);
        paso.querySelectorAll('[data-opcion]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        if (i + 1 < pasos.length) mostrar(i + 1);
        else terminar();
      }
      if (target.closest('[data-atras]')) mostrar(i - 1);
    });
  });

  resultado.addEventListener('click', (e) => {
    const target = e.target as Element;
    const ficha = target.closest<HTMLElement>('[data-ver-ficha]');
    if (ficha?.dataset.verFicha) document.dispatchEvent(new CustomEvent(FICHA_EVENT, { detail: ficha.dataset.verFicha }));
    if (target.closest('[data-ver-catalogo]') && ultimo) {
      document.dispatchEvent(new CustomEvent<Filtros>(FILTRAR_EVENT, { detail: ultimo.filtros }));
    }
    if (target.closest('[data-reiniciar]')) {
      respuestas.length = 0;
      root.querySelectorAll('[data-opcion]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      mostrar(0);
    }
  });

  mostrar(0, false);
}
