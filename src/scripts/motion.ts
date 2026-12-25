import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

// Instancia activa de Lenis (null con movimiento reducido): otros módulos la usan para bloquear o desplazar.
let active: Lenis | null = null;

export function lockScroll(lock: boolean): void {
  if (lock) active?.stop();
  else active?.start();
}

export function scrollToTarget(target: HTMLElement): void {
  if (active) active.scrollTo(target, { offset: -72 });
  else target.scrollIntoView({ block: 'start' });
}

function initSmoothScroll(): { lenis: Lenis; destroy: () => void } {
  // En pantallas táctiles Lenis deja el scroll nativo (syncTouch desactivado): más fluido en gama media.
  const lenis = new Lenis({ anchors: { offset: -72 }, lerp: 0.1, autoRaf: false });
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return {
    lenis,
    destroy: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}

function heroDepth(): void {
  const hero = $('[data-hero]');
  if (!hero) return;
  // Cuatro planos a distinta velocidad: fondo lento, texto medio, tarjeta rápida, sombra que cae.
  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    })
    .to('[data-depth="bg"]', { yPercent: 24, scale: 1.1 }, 0)
    .to('[data-depth="copy"]', { yPercent: -28, opacity: 0.1 }, 0)
    .to('[data-depth="card"]', { yPercent: -55 }, 0)
    .to('[data-depth="side"]', { yPercent: -120, opacity: 0 }, 0)
    .to('[data-depth="shade"]', { opacity: 0.75 }, 0);
}

function pointerParallax(): () => void {
  const layers = $$('[data-pointer]').map((el) => ({
    depth: Number(el.dataset.pointer) || 1,
    x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
    y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }),
  }));
  const onMove = (e: PointerEvent) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    for (const l of layers) {
      l.x(nx * -14 * l.depth);
      l.y(ny * -10 * l.depth);
    }
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  return () => window.removeEventListener('pointermove', onMove);
}

function marquees(): void {
  for (const row of $$('[data-marquee]')) {
    const dir = Number(row.dataset.marquee) || 1;
    gsap.fromTo(
      row,
      { xPercent: dir > 0 ? -12 : 0 },
      {
        xPercent: dir > 0 ? 0 : -12,
        ease: 'none',
        scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  }
}

function reveals(): void {
  // Solo desplazamiento, sin opacidad: el contenido se lee completo aunque nunca se haga scroll.
  const items = $$('[data-reveal]');
  gsap.set(items, { y: 44 });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }),
  });
}

function headerState(): void {
  const header = $('[data-header]');
  if (!header) return;
  ScrollTrigger.create({
    start: 80,
    onToggle: (self) => header.classList.toggle('is-scrolled', self.isActive),
  });
}

function mobileMenu(): void {
  const btn = $<HTMLButtonElement>('[data-menu-toggle]');
  const menu = $('[data-menu]');
  if (!btn || !menu) return;
  const label = btn.querySelector('.sr-only');
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';
    lockScroll(open);
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  $$('[data-menu-link]', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      set(false);
      btn.focus();
    }
  });
}

export function initMotion(): void {
  const mm = gsap.matchMedia();

  headerState();

  mm.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      finePointer: '(hover: hover) and (pointer: fine)',
    },
    (context) => {
      const { motion, finePointer } = context.conditions as { motion: boolean; finePointer: boolean };
      // Movimiento reducido: sin parallax ni scroll suavizado (la entrada CSS ya se desactiva sola).
      if (!motion) return;
      const smooth = initSmoothScroll();
      active = smooth.lenis;
      heroDepth();
      marquees();
      reveals();
      const offPointer = finePointer ? pointerParallax() : null;
      return () => {
        offPointer?.();
        smooth.destroy();
        active = null;
      };
    },
  );

  mobileMenu();
}
