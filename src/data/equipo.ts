export interface Integrante {
  nombre: string;
  /** Qué hace en el pueblo, en una línea. Si falta, se muestra solo el nombre. */
  linea?: string;
}

// Nombres de la lista oficial. No agregar DNI ni otros datos personales.
export const TITULARES: Integrante[] = [
  { nombre: 'César Augusto Silva Croome' },
  { nombre: 'Andrea Fabiana Tourn' },
  { nombre: 'Pedro Mario Soto' },
  { nombre: 'Diana Belén Cuevas' },
  { nombre: 'Gerardo Miguel Conrado De Monte' },
];

export const SUPLENTES: Integrante[] = [
  { nombre: 'María del Carmen Zalazar' },
  { nombre: 'Enzo Franco Sergio' },
  { nombre: 'Ileana Raquel Massini' },
  { nombre: 'Milton Antonio Cáceres' },
];
