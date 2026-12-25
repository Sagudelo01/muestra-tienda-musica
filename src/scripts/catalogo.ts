import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRESUPUESTOS } from '../data/catalogo';
import { lockScroll, scrollToTarget } from './motion';

gsap.registerPlugin(Flip);

interface Ficha {
  nombre: string;
  etiqueta: string;
  precio: string;
  descripcion: string;
  ficha: [string, string][];
  idealPara: string;
  whatsapp: string;
}

export interface Filtros {
  categoria?: string;
  nivel?: string;
  presupuesto?: string;
  orden?: string;
}

export const FILTRAR_EVENT = 'cdn:filtrar';
export const FICHA_EVENT = 'cdn:ficha';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initFiltros(form: HTMLFormElement): void {
  const items = Array.from(document.querySelectorAll<HTMLLIElement>('[data-producto]'));
  const conteo = document.querySelector<HTMLElement>('[data-conteo]');
  const limpiar = form.querySelector<HTMLButtonElement>('[data-limpiar]');
  const vacio = document.querySelector<HTMLElement>('[data-vacio]');
  const grid = document.querySelector<HTMLElement>('[data-grid]');
  const ancla = document.querySelector<HTMLElement>('[data-filtros-ancla]');

  const aplicar = (animar = true, reubicar = animar) => {
    const data = new FormData(form);
    const categoria = String(data.get('categoria') ?? '');
    const nivel = String(data.get('nivel') ?? '');
    const presupuesto = PRESUPUESTOS.find((p) => p.id === data.get('presupuesto'));
    const orden = String(data.get('orden') ?? 'recomendados');

    const state = animar && !reduceMotion() ? Flip.getState(items) : null;

    const visibles = items.filter((li) => {
      const precio = Number(li.dataset.precio);
      const ok =
        (!categoria || li.dataset.categoria === categoria) &&
        (!nivel || li.dataset.nivel === nivel) &&
        (!presupuesto || (precio >= presupuesto.min && precio <= presupuesto.max));
      li.hidden = !ok;
      return ok;
    });

    const clave = (li: HTMLElement) =>
      orden === 'precio-asc' ? Number(li.dataset.precio) : orden === 'precio-desc' ? -Number(li.dataset.precio) : Number(li.dataset.orden);
    [...visibles].sort((a, b) => clave(a) - clave(b)).forEach((li, i) => (li.style.order = String(i)));

    const n = visibles.length;
    if (conteo) conteo.textContent = n === 1 ? '1 instrumento' : `${n} instrumentos`;
    if (vacio) vacio.hidden = n > 0;
    if (grid) grid.hidden = n === 0;
    if (limpiar) limpiar.hidden = !(categoria || nivel || presupuesto || orden !== 'recomendados');

    // Si el usuario filtró desde la mitad de la cuadrícula, lo devolvemos al inicio de los resultados.
    if (reubicar && ancla && grid && grid.getBoundingClientRect().top < 0) scrollToTarget(ancla);

    if (state) {
      Flip.from(state, {
        duration: 0.6,
        ease: 'expo.out',
        absolute: true,
        nested: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.3, ease: 'power2.in' }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      ScrollTrigger.refresh();
    }
  };

  form.addEventListener('change', () => aplicar());
  form.addEventListener('submit', (e) => e.preventDefault());
  // El evento reset llega antes de que el formulario restablezca sus valores.
  form.addEventListener('reset', () => setTimeout(() => aplicar(), 0));
  document.querySelector('[data-limpiar-vacio]')?.addEventListener('click', () => form.reset());

  // El asistente puede aplicar filtros y llevar al usuario al catálogo.
  document.addEventListener(FILTRAR_EVENT, (e) => {
    const f = (e as CustomEvent<Filtros>).detail;
    form.reset();
    const set = (name: string, value?: string) => {
      if (!value) return;
      const field = form.elements.namedItem(name);
      if (field instanceof RadioNodeList) field.value = value;
      else if (field instanceof HTMLSelectElement) field.value = value;
    };
    set('categoria', f.categoria);
    set('nivel', f.nivel);
    set('presupuesto', f.presupuesto);
    set('orden', f.orden);
    setTimeout(() => {
      aplicar(false);
      const seccion = document.getElementById('catalogo');
      if (seccion) scrollToTarget(seccion);
    }, 0);
  });

  aplicar(false);
}

function initFicha(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-ficha]');
  const datosEl = document.getElementById('catalogo-datos');
  if (!dialog || !datosEl) return;
  const datos = JSON.parse(datosEl.textContent ?? '{}') as Record<string, Ficha>;
  const q = <T extends HTMLElement>(sel: string) => dialog.querySelector<T>(sel)!;

  const abrir = (slug: string) => {
    const d = datos[slug];
    if (!d) return;
    q('[data-ficha-etiqueta]').textContent = d.etiqueta;
    q('#ficha-nombre').textContent = d.nombre;
    q('[data-ficha-descripcion]').textContent = d.descripcion;
    q('[data-ficha-ideal]').textContent = d.idealPara;
    q('[data-ficha-precio]').textContent = d.precio;
    q<HTMLAnchorElement>('[data-ficha-wa]').href = d.whatsapp;
    q<HTMLAnchorElement>('[data-ficha-wa]').setAttribute('aria-label', `Preguntar por WhatsApp por ${d.nombre}`);

    const specs = q('[data-ficha-specs]');
    specs.replaceChildren(
      ...d.ficha.map(([k, v]) => {
        const wrap = document.createElement('div');
        wrap.className = 'bg-coal p-3.5 sm:p-4';
        const dt = document.createElement('dt');
        dt.className = 'text-[0.68rem] tracking-[0.14em] text-bone/50 uppercase';
        dt.textContent = k;
        const dd = document.createElement('dd');
        dd.className = 'mt-1 text-[0.95rem] text-bone';
        dd.textContent = v;
        wrap.append(dt, dd);
        return wrap;
      }),
    );

    // Reutiliza la ilustración ya renderizada en la tarjeta.
    const svg = document.querySelector(`[data-slug="${slug}"] svg.ilus`);
    const ilus = q('[data-ficha-ilus]');
    if (svg) {
      const copia = svg.cloneNode(true) as SVGElement;
      copia.setAttribute('class', 'ilus absolute inset-[8%] h-[84%] w-[84%]');
      ilus.replaceChildren(copia);
    }

    dialog.showModal();
    lockScroll(true);
    dialog.querySelector('.ficha-panel')?.scrollTo(0, 0);
  };

  dialog.addEventListener('close', () => lockScroll(false));
  dialog.querySelector('[data-cerrar]')?.addEventListener('click', () => dialog.close());
  // Clic fuera del panel cierra la ficha.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  document.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLElement>('[data-abrir]');
    if (btn?.dataset.abrir) abrir(btn.dataset.abrir);
  });
  document.addEventListener(FICHA_EVENT, (e) => abrir((e as CustomEvent<string>).detail));
}

export function initCatalogo(): void {
  const form = document.querySelector<HTMLFormElement>('[data-filtros]');
  if (form) initFiltros(form);
  initFicha();
}
