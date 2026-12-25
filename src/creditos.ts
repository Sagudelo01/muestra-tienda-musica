// Fuente única de atribuciones. Se muestra en el pie de página y se documenta en CREDITOS.md.
export interface Credito {
  archivo: string;
  titulo: string;
  autor: string;
  fuente: string;
  licencia: string;
  licenciaUrl: string;
  cambios: string;
}

export const CREDITOS: Credito[] = [
  {
    archivo: 'src/assets/fotos/tienda-pasillo-ancha.webp, src/assets/fotos/tienda-pasillo-alta.webp',
    titulo: 'Guitars and basses on display inside a music shop in the evening',
    autor: 'Shixart1985',
    fuente: 'https://commons.wikimedia.org/wiki/File:Guitars_and_basses_on_display_inside_a_music_shop_in_the_evening.jpg',
    licencia: 'CC BY 2.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/deed.es',
    cambios: 'Recortada, redimensionada y convertida a AVIF y WebP.',
  },
  {
    archivo: 'src/assets/fotos/guitarras-electricas.webp',
    titulo: 'Electric guitars displayed in a music shop during indoor retail hours',
    autor: 'Shixart1985',
    fuente: 'https://commons.wikimedia.org/wiki/File:Electric_guitars_displayed_in_a_music_shop_during_indoor_retail_hours.jpg',
    licencia: 'CC BY 2.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/deed.es',
    cambios: 'Recortada, redimensionada y convertida a AVIF y WebP.',
  },
];
