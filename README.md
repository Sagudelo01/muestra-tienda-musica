# Clave de Niebla · sitio de ejemplo

Muestra de diseño de una tienda de instrumentos musicales **ficticia** en Pereira, Colombia. Los precios, horarios y la dirección no son reales. El sitio lleva `noindex`.

Stack: Astro, TypeScript, Tailwind CSS 4, GSAP con ScrollTrigger, Lenis y Web Audio.

## Uso

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + build estático en dist/
npm run preview
```

## Fases

- [x] **A.** Portada: entrada animada, profundidad al hacer scroll y estructura base
- [ ] **B.** Catálogo con filtros, ficha y WhatsApp; asistente «¿Cuál es mi primer instrumento?»
- [ ] **C.** Batería y piano tocables; afinador de guitarra con micrófono
- [ ] **D.** Horarios con festivos, ubicación, pagos, preguntas frecuentes; pulido, pruebas y publicación

## Decisiones

- **Entrada en CSS, scroll con GSAP.** La animación inicial corre desde el primer pintado (sin esperar al JS) usando `translate`, `rotate` y `scale` individuales; GSAP mueve `transform`, así que no se pisan.
- **Movimiento reducido.** Con `prefers-reduced-motion: reduce` no hay entrada, parallax ni scroll suavizado.
- **Celulares.** Lenis deja el scroll táctil nativo; el parallax con el puntero solo se activa con mouse.
- **Sonido.** Nada suena hasta que el usuario activa el interruptor; el `AudioContext` se crea en ese clic.
- **Imágenes.** Dirección de arte con un recorte horizontal y otro vertical, en AVIF y WebP con `srcset`.

Créditos y licencias en [CREDITOS.md](CREDITOS.md).
