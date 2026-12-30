/** Lo comparten el formulario, el panel y el Worker. */
export const TIPOS = {
  queja: 'Algo que me duele',
  propuesta: 'Una propuesta',
  cuidar: 'Algo para cuidar',
} as const;

export const TEMAS = [
  'Salud',
  'Agua, luz y cloacas',
  'Calles y transporte',
  'Vivienda',
  'Trabajo y comercio',
  'Turismo',
  'Educación y jóvenes',
  'Municipalidad',
  'Otro',
];

export const MAX = { texto: 2000, nombre: 80, telefono: 30, planteo: 600, respuesta: 3000 };

export type Tipo = keyof typeof TIPOS;
export type Estado = 'nuevo' | 'leido' | 'respondido' | 'archivado';

export interface Mensaje {
  id: number;
  creado_en: string;
  tipo: Tipo;
  tema: string | null;
  texto: string;
  nombre: string | null;
  telefono: string | null;
  estado: Estado;
  respuesta_privada: string | null;
}

export interface Respuesta {
  id: number;
  mensaje_id: number | null;
  creado_en: string;
  tema: string | null;
  planteo: string;
  respuesta: string;
  sumada: number;
  publicada: number;
}

/**
 * Lleva un teléfono escrito a mano al formato de wa.me. Devuelve null si no es seguro adivinarlo:
 * mejor no ofrecer el enlace que escribirle a otra persona.
 */
export function telefonoWhatsapp(crudo: string): string | null {
  let n = crudo.replace(/\D/g, '');
  const internacional = crudo.trim().startsWith('+') || n.startsWith('00');
  n = n.replace(/^00/, '');
  if (internacional && !n.startsWith('54')) return n.length >= 10 && n.length <= 15 ? n : null;
  if (n.startsWith('54') && n.length >= 12) n = n.slice(2).replace(/^9/, '');
  n = n.replace(/^0/, '');
  // Característica + 15 + número: 2942 15 123456
  if (n.length === 12) {
    const largo = n.startsWith('11') ? 2 : [4, 3].find((l) => n.slice(l, l + 2) === '15');
    if (!largo || n.slice(largo, largo + 2) !== '15') return null;
    n = n.slice(0, largo) + n.slice(largo + 2);
  }
  return /^[1-3]\d{9}$/.test(n) ? `549${n}` : null;
}
