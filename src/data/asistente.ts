// Asistente «¿Cuál es mi primer instrumento?»: tres preguntas que suman puntos por familia.
import type { Categoria, Familia } from './catalogo';

export interface Opcion {
  id: string;
  texto: string;
  resumen: string; // cómo se nombra la respuesta en el mensaje de WhatsApp
  puntos?: Partial<Record<Familia, number>>;
  presupuestoMax?: number;
}

export interface Pregunta {
  id: string;
  titulo: string;
  corto: string;
  opciones: Opcion[];
}

export const PREGUNTAS: Pregunta[] = [
  {
    id: 'musica',
    titulo: '¿Qué te imaginas tocando?',
    corto: 'La música',
    opciones: [
      { id: 'amigos', texto: 'Canciones para cantar con amigos', resumen: 'canciones para cantar con amigos', puntos: { guitarra: 4, ukelele: 4, tiple: 2 } },
      { id: 'ritmo', texto: 'Ritmos que pongan a bailar a todos', resumen: 'ritmos para bailar', puntos: { bateria: 4, cajon: 4, bajo: 2 } },
      { id: 'melodias', texto: 'Melodías tranquilas o música clásica', resumen: 'melodías tranquilas o música clásica', puntos: { piano: 4, violin: 4, guitarra: 1 } },
      { id: 'colombiana', texto: 'Música colombiana: bambucos, pasillos, carranga', resumen: 'música colombiana', puntos: { tiple: 5, guitarra: 3, violin: 1 } },
      { id: 'banda', texto: 'Rock, jazz o funk con una banda', resumen: 'rock, jazz o funk con banda', puntos: { bajo: 4, saxo: 4, bateria: 3, guitarra: 3 } },
    ],
  },
  {
    id: 'lugar',
    titulo: '¿Dónde vas a practicar?',
    corto: 'El lugar',
    opciones: [
      { id: 'apartamento', texto: 'En un apartamento, con vecinos cerca', resumen: 'practicaría en un apartamento', puntos: { piano: 2, ukelele: 1, guitarra: 1, bajo: 1, tiple: 1, bateria: -3, saxo: -2, violin: -1 } },
      { id: 'casa', texto: 'En una casa con espacio para hacer ruido', resumen: 'practicaría en una casa con espacio', puntos: { bateria: 2, saxo: 2, cajon: 1, bajo: 1 } },
      { id: 'viaje', texto: 'Quiero llevarlo a todas partes', resumen: 'quiero llevarlo a todas partes', puntos: { ukelele: 3, cajon: 2, guitarra: 1, tiple: 1, violin: 1, piano: -3, bateria: -4, bajo: -1 } },
    ],
  },
  {
    id: 'presupuesto',
    titulo: '¿Cuánto quieres invertir para empezar?',
    corto: 'El presupuesto',
    opciones: [
      { id: 'p1', texto: 'Hasta $500.000', resumen: 'presupuesto hasta $500.000', presupuestoMax: 500_000 },
      { id: 'p2', texto: 'Entre $500.000 y $1.500.000', resumen: 'presupuesto entre $500.000 y $1.500.000', presupuestoMax: 1_500_000 },
      { id: 'p3', texto: 'Entre $1.500.000 y $4.000.000', resumen: 'presupuesto entre $1.500.000 y $4.000.000', presupuestoMax: 4_000_000 },
      { id: 'p4', texto: 'Más de $4.000.000', resumen: 'presupuesto de más de $4.000.000', presupuestoMax: Number.MAX_SAFE_INTEGER },
    ],
  },
];

export const FAMILIAS: Record<Familia, { nombre: string; articulo: string; categoria: Categoria; porQue: string }> = {
  guitarra: {
    nombre: 'guitarra',
    articulo: 'la',
    categoria: 'guitarra',
    porQue: 'Es la puerta de entrada más versátil: con cuatro acordes ya acompañas cientos de canciones. Si nunca has tocado, empieza con una clásica de cuerdas de nailon, más suaves para los dedos.',
  },
  ukelele: {
    nombre: 'ukelele',
    articulo: 'el',
    categoria: 'ukelele',
    porQue: 'Pequeño, liviano y con solo cuatro cuerdas de nailon. En una tarde aprendes tu primera canción y cabe en cualquier maleta.',
  },
  tiple: {
    nombre: 'tiple',
    articulo: 'el',
    categoria: 'tiple',
    porQue: 'Es el alma del bambuco y la carranga. Sus doce cuerdas en cuatro órdenes suenan brillantes y te conectan con la música de nuestras montañas.',
  },
  piano: {
    nombre: 'piano',
    articulo: 'el',
    categoria: 'teclado',
    porQue: 'Ves toda la música frente a ti, tecla por tecla. Un piano digital o un teclado te dejan practicar con audífonos a cualquier hora sin molestar a nadie.',
  },
  bateria: {
    nombre: 'batería',
    articulo: 'la',
    categoria: 'bateria',
    porQue: 'Si sientes el ritmo en el cuerpo, este es tu lugar. Coordinar manos y pies se aprende rápido cuando cada golpe suena tan bien.',
  },
  cajon: {
    nombre: 'cajón',
    articulo: 'el',
    categoria: 'bateria',
    porQue: 'Ritmo puro en una caja de madera: te sientas encima y tocas con las manos. Es portátil, económico y suena bien en cualquier rincón.',
  },
  violin: {
    nombre: 'violín',
    articulo: 'el',
    categoria: 'violin',
    porQue: 'Pide paciencia, pero pocas cosas se comparan con sacarle una melodía. Es ideal si te mueve la música clásica, la llanera o el folclor.',
  },
  bajo: {
    nombre: 'bajo',
    articulo: 'el',
    categoria: 'bajo',
    porQue: 'Es el puente entre el ritmo y la armonía, lo que hace que una banda suene grande. Con cuatro cuerdas ya puedes tocar con otros.',
  },
  saxo: {
    nombre: 'saxofón',
    articulo: 'el',
    categoria: 'vientos',
    porQue: 'Tiene una voz cálida y expresiva, protagonista en el jazz, el funk y la salsa. Requiere algo de aire, pero las primeras notas llegan rápido.',
  },
};

/** Orden de desempate: primero los instrumentos más fáciles de empezar. */
export const PRIORIDAD: Familia[] = ['guitarra', 'ukelele', 'piano', 'cajon', 'tiple', 'bajo', 'bateria', 'violin', 'saxo'];
