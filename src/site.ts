// Datos centrales del sitio de ejemplo. Todo es ficticio salvo el número de contacto del desarrollador.
export const SITE = {
  name: 'Clave de Niebla',
  tagline: 'Casa de instrumentos',
  city: 'Pereira, Risaralda',
  coords: '4°48′ N · 75°41′ O',
  whatsapp: '573015256172',
} as const;

export function whatsappUrl(message: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_GENERAL = whatsappUrl(
  'Hola, vengo del sitio de ejemplo de Clave de Niebla y me gustaría recibir más información.',
);
