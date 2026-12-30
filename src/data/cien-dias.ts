export interface Etapa {
  dias: number;
  titulo: string;
  puntos: string[];
}

/** Texto del Plan de Gobierno 2027-2031, tal como lo pasó la campaña. No reescribir sin su pedido. */
export const ETAPAS: Etapa[] = [
  {
    dias: 30,
    titulo: 'Diagnóstico y organización',
    puntos: [
      'Relevamiento financiero municipal.',
      'Revisión de contratos vigentes.',
      'Auditoría de personal, funciones y estructura municipal.',
      'Inventario de bienes y obras pendientes.',
      'Diagnóstico de la situación turística.',
      'Evaluación de los servicios públicos.',
      'Reuniones con organismos provinciales.',
      'Publicación del estado de situación municipal.',
    ],
  },
  {
    dias: 60,
    titulo: 'Planificación y puesta en marcha',
    puntos: [
      'Elaboración del presupuesto de promoción turística.',
      'Inicio del procedimiento de contratación de una agencia profesional de promoción.',
      'Presentación del calendario anual de eventos.',
      'Simplificación de habilitaciones comerciales.',
      'Gestión de convenios institucionales y universitarios.',
      'Definición de responsables y prioridades presupuestarias.',
    ],
  },
  {
    dias: 100,
    titulo: 'Ejecución y rendición de cuentas',
    puntos: [
      'Inicio de las acciones de promoción turística nacional e internacional.',
      'Presentación de los proyectos prioritarios.',
      'Puesta en funcionamiento del Observatorio Turístico.',
      'Presentación de cronogramas y fuentes de financiamiento para los proyectos de infraestructura.',
      'Publicación del primer informe de gestión, gastos y compromisos asumidos.',
    ],
  },
];

export const CIERRE =
  'El vecino tiene derecho a conocer qué Municipalidad recibimos, qué decisiones tomamos y cómo administramos sus recursos.';
