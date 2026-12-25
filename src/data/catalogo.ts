// Inventario ficticio. Todos los precios son de ejemplo y no corresponden a productos reales.
import type { TipoIlustracion } from '../lib/ilustraciones';

export type Categoria = 'guitarra' | 'bajo' | 'tiple' | 'ukelele' | 'teclado' | 'bateria' | 'violin' | 'vientos';
export type Nivel = 'principiante' | 'intermedio' | 'profesional';
export type Familia = 'guitarra' | 'ukelele' | 'tiple' | 'piano' | 'bateria' | 'cajon' | 'violin' | 'bajo' | 'saxo';

export interface Producto {
  slug: string;
  nombre: string;
  categoria: Categoria;
  familia: Familia;
  nivel: Nivel;
  precio: number;
  resumen: string;
  descripcion: string;
  ficha: [string, string][];
  idealPara: string;
  ilustracion: TipoIlustracion;
  variante?: string;
  orden: number; // posición en «Recomendados»
}

export const CATEGORIAS: { id: Categoria; nombre: string }[] = [
  { id: 'guitarra', nombre: 'Guitarras' },
  { id: 'bajo', nombre: 'Bajos' },
  { id: 'tiple', nombre: 'Tiples' },
  { id: 'ukelele', nombre: 'Ukeleles' },
  { id: 'teclado', nombre: 'Pianos y teclados' },
  { id: 'bateria', nombre: 'Baterías y percusión' },
  { id: 'violin', nombre: 'Violines' },
  { id: 'vientos', nombre: 'Vientos' },
];

export const NIVELES: { id: Nivel; nombre: string }[] = [
  { id: 'principiante', nombre: 'Principiante' },
  { id: 'intermedio', nombre: 'Intermedio' },
  { id: 'profesional', nombre: 'Profesional' },
];

export const PRESUPUESTOS = [
  { id: 'hasta-500', nombre: 'Hasta $500.000', min: 0, max: 500_000 },
  { id: '500-1500', nombre: '$500.000 a $1.500.000', min: 500_001, max: 1_500_000 },
  { id: '1500-4000', nombre: '$1.500.000 a $4.000.000', min: 1_500_001, max: 4_000_000 },
  { id: 'mas-4000', nombre: 'Más de $4.000.000', min: 4_000_001, max: Number.MAX_SAFE_INTEGER },
] as const;

export function formatoPrecio(valor: number): string {
  return `$${valor.toLocaleString('es-CO')}`;
}

export const PRODUCTOS: Producto[] = [
  {
    slug: 'guitarra-clasica-estudio',
    nombre: 'Guitarra clásica de estudio',
    categoria: 'guitarra',
    familia: 'guitarra',
    nivel: 'principiante',
    precio: 390_000,
    resumen: 'Cuerdas de nailon, suaves para empezar.',
    descripcion:
      'Pensada para las primeras clases: cuerdas de nailon que no lastiman los dedos, mástil cómodo y un sonido cálido que invita a seguir practicando.',
    ficha: [
      ['Tapa', 'Abeto laminado'],
      ['Aros y fondo', 'Caoba laminada'],
      ['Diapasón', 'Nogal'],
      ['Escala', '650 mm'],
    ],
    idealPara: 'Niños desde los 10 años, adultos que empiezan y clases de música.',
    ilustracion: 'clasica',
    orden: 1,
  },
  {
    slug: 'ukelele-soprano',
    nombre: 'Ukelele soprano de caoba',
    categoria: 'ukelele',
    familia: 'ukelele',
    nivel: 'principiante',
    precio: 260_000,
    resumen: 'Cuatro cuerdas y mucha alegría.',
    descripcion:
      'El instrumento más amable para empezar: liviano, de afinación sencilla y con cuerdas de nailon. Incluye funda acolchada y afinador de clip.',
    ficha: [
      ['Tamaño', 'Soprano, 21″'],
      ['Madera', 'Caoba laminada'],
      ['Cuerdas', 'Nailon fluorocarbono'],
      ['Incluye', 'Funda y afinador'],
    ],
    idealPara: 'Niños, viajeros y cualquiera que quiera tocar hoy mismo.',
    ilustracion: 'ukelele',
    orden: 2,
  },
  {
    slug: 'piano-digital-88',
    nombre: 'Piano digital de 88 teclas con mueble',
    categoria: 'teclado',
    familia: 'piano',
    nivel: 'intermedio',
    precio: 3_900_000,
    resumen: 'Teclas con peso y salida para audífonos.',
    descripcion:
      'Teclado contrapesado de acción de martillo, tres pedales y mueble de madera. Practica de noche con audífonos y conéctalo al celular para usar aplicaciones de aprendizaje.',
    ficha: [
      ['Teclas', '88, acción de martillo'],
      ['Polifonía', '192 notas'],
      ['Pedales', 'Resonancia, sordina y tonal'],
      ['Conexión', 'USB y Bluetooth'],
    ],
    idealPara: 'Estudiantes de piano y familias que quieren un piano en casa.',
    ilustracion: 'piano',
    orden: 3,
  },
  {
    slug: 'tiple-colombiano',
    nombre: 'Tiple colombiano de 12 cuerdas',
    categoria: 'tiple',
    familia: 'tiple',
    nivel: 'intermedio',
    precio: 980_000,
    resumen: 'Hecho a mano por un taller colombiano.',
    descripcion:
      'Doce cuerdas en cuatro órdenes para el sonido brillante del bambuco, el pasillo y la carranga. Cada pieza sale de un taller artesanal colombiano.',
    ficha: [
      ['Tapa', 'Pino abeto'],
      ['Aros y fondo', 'Cedro'],
      ['Cuerdas', '12 en 4 órdenes'],
      ['Escala', '540 mm'],
    ],
    idealPara: 'Quien quiere tocar música andina colombiana.',
    ilustracion: 'tiple',
    orden: 4,
  },
  {
    slug: 'guitarra-electrica-paquete',
    nombre: 'Guitarra eléctrica con amplificador',
    categoria: 'guitarra',
    familia: 'guitarra',
    nivel: 'principiante',
    precio: 1_190_000,
    resumen: 'Paquete listo para conectar y tocar.',
    descripcion:
      'Guitarra de cuerpo sólido con tres pastillas sencillas y un amplificador de práctica de 15 W con salida para audífonos. Todo lo necesario para empezar con el rock, el pop o el blues.',
    ficha: [
      ['Cuerpo', 'Álamo'],
      ['Pastillas', '3 sencillas'],
      ['Amplificador', '15 W con audífonos'],
      ['Escala', '648 mm'],
    ],
    idealPara: 'Adolescentes y adultos que quieren tocar en banda desde el principio.',
    ilustracion: 'electrica',
    orden: 5,
  },
  {
    slug: 'bateria-acustica-5',
    nombre: 'Batería acústica de 5 piezas',
    categoria: 'bateria',
    familia: 'bateria',
    nivel: 'principiante',
    precio: 2_700_000,
    resumen: 'Con platillos, banco y baquetas.',
    descripcion:
      'Bombo, redoblante, dos toms aéreos y tom de piso, con platillos de práctica, banco y herrajes. Te la entregamos armada y afinada si la recoges en la tienda.',
    ficha: [
      ['Bombo', '22″ × 16″'],
      ['Redoblante', '14″ × 5,5″'],
      ['Platillos', 'Hi-hat de 14″ y crash-ride de 16″'],
      ['Incluye', 'Banco, pedal y baquetas'],
    ],
    idealPara: 'Quien tiene espacio y quiere tocar en serio.',
    ilustracion: 'bateria',
    orden: 6,
  },
  {
    slug: 'violin-4-4',
    nombre: 'Violín 4/4 de estudio con estuche',
    categoria: 'violin',
    familia: 'violin',
    nivel: 'principiante',
    precio: 690_000,
    resumen: 'Arco, estuche y resina incluidos.',
    descripcion:
      'Violín de tamaño completo tallado en abeto y arce, con clavijas de ébano y cuerdas de núcleo sintético. Viene ajustado y listo para la primera clase.',
    ficha: [
      ['Tamaño', '4/4'],
      ['Tapa', 'Abeto macizo'],
      ['Fondo', 'Arce flameado'],
      ['Incluye', 'Arco, estuche y resina'],
    ],
    idealPara: 'Estudiantes desde los 12 años y adultos.',
    ilustracion: 'violin',
    orden: 7,
  },
  {
    slug: 'cajon-peruano',
    nombre: 'Cajón peruano con bordonero',
    categoria: 'bateria',
    familia: 'cajon',
    nivel: 'principiante',
    precio: 350_000,
    resumen: 'Portátil, cálido y sin cables.',
    descripcion:
      'Cajón de madera con bordonero ajustable para sumar chasquido a cada golpe. Perfecto para acompañar guitarras en reuniones y ensayos acústicos.',
    ficha: [
      ['Medidas', '48 × 30 × 30 cm'],
      ['Tapa', 'Abedul'],
      ['Bordonero', 'Ajustable'],
      ['Incluye', 'Funda'],
    ],
    idealPara: 'Percusionistas que empiezan y guitarristas que quieren sumar ritmo.',
    ilustracion: 'cajon',
    orden: 8,
  },
  {
    slug: 'guitarra-acustica-tapa-solida',
    nombre: 'Guitarra acústica de tapa sólida',
    categoria: 'guitarra',
    familia: 'guitarra',
    nivel: 'intermedio',
    precio: 1_250_000,
    resumen: 'Cuerdas de acero, sonido amplio.',
    descripcion:
      'Cuerpo dreadnought de sonido profundo, ideal para rasguear y acompañar voces. La tapa sólida mejora con los años a medida que la madera se asienta.',
    ficha: [
      ['Tapa', 'Cedro macizo'],
      ['Aros y fondo', 'Sapele'],
      ['Cuerdas', 'Acero, calibre 0,12'],
      ['Escala', '645 mm'],
    ],
    idealPara: 'Quien ya domina los acordes básicos y quiere un sonido más grande.',
    ilustracion: 'acustica',
    orden: 9,
  },
  {
    slug: 'teclado-61',
    nombre: 'Teclado portátil de 61 teclas',
    categoria: 'teclado',
    familia: 'piano',
    nivel: 'principiante',
    precio: 790_000,
    resumen: 'Con lecciones integradas y ritmos.',
    descripcion:
      'Teclas sensibles al toque, cientos de sonidos y un modo de lecciones que te guía canción por canción. Funciona con adaptador o con pilas.',
    ficha: [
      ['Teclas', '61, sensibles al toque'],
      ['Sonidos', '400'],
      ['Ritmos', '150'],
      ['Alimentación', 'Adaptador o 6 pilas AA'],
    ],
    idealPara: 'Niños y principiantes que quieren explorar.',
    ilustracion: 'teclado',
    orden: 10,
  },
  {
    slug: 'bajo-4-cuerdas',
    nombre: 'Bajo eléctrico de 4 cuerdas',
    categoria: 'bajo',
    familia: 'bajo',
    nivel: 'principiante',
    precio: 1_350_000,
    resumen: 'Pastilla partida, sonido redondo.',
    descripcion:
      'Un bajo de escala larga con pastilla partida que suena firme en cualquier género. Mástil delgado para manos que apenas empiezan.',
    ficha: [
      ['Cuerpo', 'Aliso'],
      ['Pastillas', '1 partida'],
      ['Mástil', 'Arce'],
      ['Escala', '864 mm'],
    ],
    idealPara: 'Quien quiere sostener el ritmo de una banda.',
    ilustracion: 'bajo',
    orden: 11,
  },
  {
    slug: 'saxofon-alto',
    nombre: 'Saxofón alto en mi bemol',
    categoria: 'vientos',
    familia: 'saxo',
    nivel: 'intermedio',
    precio: 4_300_000,
    resumen: 'Lacado dorado y estuche rígido.',
    descripcion:
      'Saxofón alto con llave de fa sostenido agudo, lacado dorado y una boquilla de estudio fácil de controlar. Su voz cálida brilla en el jazz, el funk y la salsa.',
    ficha: [
      ['Afinación', 'Mi bemol'],
      ['Acabado', 'Lacado dorado'],
      ['Llaves', 'Hasta fa sostenido agudo'],
      ['Incluye', 'Boquilla, abrazadera y estuche'],
    ],
    idealPara: 'Estudiantes de banda y músicos que dan el salto a un instrumento propio.',
    ilustracion: 'saxo',
    orden: 12,
  },
  {
    slug: 'bajo-activo-5',
    nombre: 'Bajo activo de 5 cuerdas',
    categoria: 'bajo',
    familia: 'bajo',
    nivel: 'profesional',
    precio: 4_900_000,
    resumen: 'Electrónica activa y cuerda si grave.',
    descripcion:
      'Cinco cuerdas para ampliar el registro hacia los graves, electrónica activa de tres bandas y un mástil atornillado que aguanta giras.',
    ficha: [
      ['Cuerpo', 'Fresno'],
      ['Electrónica', 'Activa, ecualizador de 3 bandas'],
      ['Pastillas', '2 dobles'],
      ['Escala', '889 mm'],
    ],
    idealPara: 'Músicos de sesión, iglesias y bandas que tocan seguido.',
    ilustracion: 'bajo',
    variante: 'cinco',
    orden: 13,
  },
  {
    slug: 'guitarra-clasica-concierto',
    nombre: 'Guitarra clásica de concierto',
    categoria: 'guitarra',
    familia: 'guitarra',
    nivel: 'profesional',
    precio: 5_600_000,
    resumen: 'Tapa maciza de abeto, hecha a mano.',
    descripcion:
      'Construida a mano con maderas macizas y varetaje en abanico. Proyecta con claridad en salas pequeñas y responde a cada matiz de la mano derecha.',
    ficha: [
      ['Tapa', 'Abeto alemán macizo'],
      ['Aros y fondo', 'Palosanto macizo'],
      ['Acabado', 'Goma laca a muñeca'],
      ['Escala', '650 mm'],
    ],
    idealPara: 'Estudiantes avanzados, conservatorio y conciertos.',
    ilustracion: 'clasica',
    variante: 'concierto',
    orden: 14,
  },
];
